'use client';

import React, { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileSpreadsheet,
  FileText,
  Landmark,
  Plus,
  RefreshCw,
  Search,
  TrendingUp,
  Users,
  Wallet,
  X,
  RotateCcw,
} from 'lucide-react';
import {
  CustomerLike,
  InvoiceRecord,
  InvoiceStatus,
  MBTransactionLike,
  TimeGranularity,
  addDaysIso,
  computeInvoiceStatus,
  formatIsoToVN,
  getPeriodBounds,
} from './invoice-types';

interface InvoiceDashboardTabProps {
  invoices: InvoiceRecord[];
  customers: CustomerLike[];
  mbTransactions: MBTransactionLike[];
  mbBalance: number;
  mbSyncing: boolean;
  onSyncMBBank: () => Promise<void>;
  onCreateInvoice: (invoice: InvoiceRecord) => void;
  onPayInvoice: (invoiceId: string, amount: number, method: 'MB_BANK' | 'CASH', note: string) => void;
  onResetDemoData?: () => void;
}

interface ChartBucket {
  key: string;
  label: string;
  invoiced: number;
  paid: number;
  unpaid: number;
  count: number;
}

interface CustomerPeriodSummary {
  customerId: string;
  customerCode: string;
  customerName: string;
  taxId: string;
  invoiceCount: number;
  totalInvoiced: number;
  totalPaid: number;
  totalRemaining: number;
  overdueCount: number;
  latestIssueDate: string;
  status: 'PAID' | 'PARTIAL' | 'UNPAID' | 'OVERDUE';
}

const fmtVND = (n: number) => `${Math.round(n).toLocaleString('vi-VN')} đ`;
const fmtShortVND = (n: number) => {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)} tỷ`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} tr`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}k`;
  return `${n}`;
};

const GRANULARITY_OPTIONS: { id: TimeGranularity; label: string }[] = [
  { id: 'DAY', label: 'Ngày' },
  { id: 'WEEK', label: 'Tuần' },
  { id: 'MONTH', label: 'Tháng' },
  { id: 'QUARTER', label: 'Quý' },
  { id: 'YEAR', label: 'Năm' },
  { id: 'ALL', label: 'Tất cả' },
];

export default function InvoiceDashboardTab({
  invoices,
  customers,
  mbTransactions,
  mbBalance,
  mbSyncing,
  onSyncMBBank,
  onCreateInvoice,
  onPayInvoice,
  onResetDemoData,
}: InvoiceDashboardTabProps) {
  // Default to YEAR 2026 so CEO immediately sees the full 2026 VNPIS picture
  const [granularity, setGranularity] = useState<TimeGranularity>('YEAR');
  const [selectedDate, setSelectedDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [selectedMonth, setSelectedMonth] = useState<number>(() => new Date().getMonth() + 1);
  const [selectedQuarter, setSelectedQuarter] = useState<number>(() => Math.floor(new Date().getMonth() / 3) + 1);
  const [selectedYear, setSelectedYear] = useState<number>(2026);

  // Table view & filters
  const [tableView, setTableView] = useState<'INVOICES' | 'CUSTOMERS'>('INVOICES');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PAID' | 'UNPAID_GROUP' | 'PARTIAL' | 'OVERDUE'>('ALL');

  // Create Invoice Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newInvCustomerId, setNewInvCustomerId] = useState<string>(customers[0]?.id || '');
  const [newInvNo, setNewInvNo] = useState<string>('');
  const [newInvIssueDate, setNewInvIssueDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [newInvDueDays, setNewInvDueDays] = useState<number>(30);
  const [newInvSubtotal, setNewInvSubtotal] = useState<number>(0);
  const [newInvVatRate, setNewInvVatRate] = useState<number>(8);
  const [newInvDesc, setNewInvDesc] = useState<string>('Cung cấp mực in công nghiệp & vật tư in ấn');
  const [newInvInitialStatus, setNewInvInitialStatus] = useState<'UNPAID' | 'PAID'>('UNPAID');

  // Pay Invoice Modal
  const [payingInvoice, setPayingInvoice] = useState<InvoiceRecord | null>(null);
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payMethod, setPayMethod] = useState<'MB_BANK' | 'CASH'>('MB_BANK');
  const [payNote, setPayNote] = useState<string>('');

  // Period bounds
  const period = useMemo(
    () => getPeriodBounds(granularity, selectedDate, selectedMonth, selectedQuarter, selectedYear),
    [granularity, selectedDate, selectedMonth, selectedQuarter, selectedYear]
  );

  // Navigate previous / next period
  const handleShiftPeriod = (direction: -1 | 1) => {
    if (granularity === 'DAY') {
      setSelectedDate(prev => addDaysIso(prev, direction));
    } else if (granularity === 'WEEK') {
      setSelectedDate(prev => addDaysIso(prev, direction * 7));
    } else if (granularity === 'MONTH') {
      let nextM = selectedMonth + direction;
      let nextY = selectedYear;
      if (nextM < 1) {
        nextM = 12;
        nextY -= 1;
      } else if (nextM > 12) {
        nextM = 1;
        nextY += 1;
      }
      setSelectedMonth(nextM);
      setSelectedYear(nextY);
    } else if (granularity === 'QUARTER') {
      let nextQ = selectedQuarter + direction;
      let nextY = selectedYear;
      if (nextQ < 1) {
        nextQ = 4;
        nextY -= 1;
      } else if (nextQ > 4) {
        nextQ = 1;
        nextY += 1;
      }
      setSelectedQuarter(nextQ);
      setSelectedYear(nextY);
    } else if (granularity === 'YEAR') {
      setSelectedYear(prev => prev + direction);
    }
  };

  // Invoices filtered by selected period
  const periodInvoices = useMemo(() => {
    return invoices.filter(inv => inv.issueDate >= period.start && inv.issueDate <= period.end);
  }, [invoices, period]);

  // KPI metrics for period
  const kpis = useMemo(() => {
    let totalInvoiced = 0;
    let totalPaid = 0;
    let totalUnpaid = 0;
    let totalOverdue = 0;
    let paidCount = 0;
    let partialCount = 0;
    let unpaidCount = 0;
    let overdueCount = 0;

    for (const inv of periodInvoices) {
      totalInvoiced += inv.totalAmount;
      totalPaid += inv.paidAmount;
      totalUnpaid += inv.remainingAmount;
      if (inv.status === 'PAID') {
        paidCount++;
      } else if (inv.status === 'OVERDUE') {
        overdueCount++;
        totalOverdue += inv.remainingAmount;
      } else if (inv.status === 'PARTIAL') {
        partialCount++;
      } else {
        unpaidCount++;
      }
    }

    const collectionRate = totalInvoiced > 0 ? Math.round((totalPaid / totalInvoiced) * 1000) / 10 : 0;
    return {
      totalCount: periodInvoices.length,
      totalInvoiced,
      totalPaid,
      totalUnpaid,
      totalOverdue,
      paidCount,
      partialCount,
      unpaidCount,
      overdueCount,
      unpaidAllCount: partialCount + unpaidCount + overdueCount,
      collectionRate,
    };
  }, [periodInvoices]);

  // Grouped chart buckets based on granularity
  const chartBuckets = useMemo<ChartBucket[]>(() => {
    const map = new Map<string, ChartBucket>();

    if (granularity === 'YEAR') {
      for (let m = 1; m <= 12; m++) {
        const key = `${selectedYear}-${String(m).padStart(2, '0')}`;
        map.set(key, { key, label: `T${m}`, invoiced: 0, paid: 0, unpaid: 0, count: 0 });
      }
      for (const inv of periodInvoices) {
        const key = inv.issueDate.slice(0, 7);
        const b = map.get(key);
        if (b) {
          b.invoiced += inv.totalAmount;
          b.paid += inv.paidAmount;
          b.unpaid += inv.remainingAmount;
          b.count++;
        }
      }
      return Array.from(map.values());
    }

    if (granularity === 'QUARTER') {
      const startM = (selectedQuarter - 1) * 3 + 1;
      for (let offset = 0; offset < 3; offset++) {
        const m = startM + offset;
        const key = `${selectedYear}-${String(m).padStart(2, '0')}`;
        map.set(key, { key, label: `Tháng ${m}`, invoiced: 0, paid: 0, unpaid: 0, count: 0 });
      }
      for (const inv of periodInvoices) {
        const key = inv.issueDate.slice(0, 7);
        const b = map.get(key);
        if (b) {
          b.invoiced += inv.totalAmount;
          b.paid += inv.paidAmount;
          b.unpaid += inv.remainingAmount;
          b.count++;
        }
      }
      return Array.from(map.values());
    }

    if (granularity === 'MONTH') {
      for (let w = 1; w <= 5; w++) {
        const key = `W${w}`;
        map.set(key, { key, label: `Tuần ${w}`, invoiced: 0, paid: 0, unpaid: 0, count: 0 });
      }
      for (const inv of periodInvoices) {
        const day = parseInt(inv.issueDate.slice(8, 10), 10) || 1;
        const weekIdx = Math.min(5, Math.ceil(day / 7));
        const b = map.get(`W${weekIdx}`);
        if (b) {
          b.invoiced += inv.totalAmount;
          b.paid += inv.paidAmount;
          b.unpaid += inv.remainingAmount;
          b.count++;
        }
      }
      return Array.from(map.values());
    }

    if (granularity === 'WEEK') {
      const dayLabels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
      for (let i = 0; i < 7; i++) {
        const iso = addDaysIso(period.start, i);
        map.set(iso, {
          key: iso,
          label: `${dayLabels[i]} (${iso.slice(8, 10)}/${iso.slice(5, 7)})`,
          invoiced: 0,
          paid: 0,
          unpaid: 0,
          count: 0,
        });
      }
      for (const inv of periodInvoices) {
        const b = map.get(inv.issueDate);
        if (b) {
          b.invoiced += inv.totalAmount;
          b.paid += inv.paidAmount;
          b.unpaid += inv.remainingAmount;
          b.count++;
        }
      }
      return Array.from(map.values());
    }

    if (granularity === 'DAY') {
      for (const inv of periodInvoices) {
        const key = inv.customerCode;
        const existing = map.get(key) || {
          key,
          label: inv.customerCode,
          invoiced: 0,
          paid: 0,
          unpaid: 0,
          count: 0,
        };
        existing.invoiced += inv.totalAmount;
        existing.paid += inv.paidAmount;
        existing.unpaid += inv.remainingAmount;
        existing.count++;
        map.set(key, existing);
      }
      return Array.from(map.values())
        .sort((a, b) => b.invoiced - a.invoiced)
        .slice(0, 8);
    }

    // ALL -> group by Quarter (YYYY-Q#)
    for (const inv of periodInvoices) {
      const y = inv.issueDate.slice(0, 4);
      const m = parseInt(inv.issueDate.slice(5, 7), 10) || 1;
      const q = Math.ceil(m / 3);
      const key = `${y}-Q${q}`;
      const existing = map.get(key) || {
        key,
        label: `Q${q}/${y}`,
        invoiced: 0,
        paid: 0,
        unpaid: 0,
        count: 0,
      };
      existing.invoiced += inv.totalAmount;
      existing.paid += inv.paidAmount;
      existing.unpaid += inv.remainingAmount;
      existing.count++;
      map.set(key, existing);
    }
    return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));
  }, [granularity, periodInvoices, selectedYear, selectedQuarter, period.start]);

  const maxBucketValue = useMemo(() => {
    const maxVal = Math.max(...chartBuckets.map(b => b.invoiced), 1);
    return maxVal;
  }, [chartBuckets]);

  // Customer breakdown for selected period
  const customerSummaries = useMemo<CustomerPeriodSummary[]>(() => {
    const map = new Map<string, CustomerPeriodSummary>();

    for (const inv of periodInvoices) {
      const existing = map.get(inv.customerId) || {
        customerId: inv.customerId,
        customerCode: inv.customerCode,
        customerName: inv.customerName,
        taxId: inv.taxId,
        invoiceCount: 0,
        totalInvoiced: 0,
        totalPaid: 0,
        totalRemaining: 0,
        overdueCount: 0,
        latestIssueDate: inv.issueDate,
        status: 'PAID' as const,
      };

      existing.invoiceCount++;
      existing.totalInvoiced += inv.totalAmount;
      existing.totalPaid += inv.paidAmount;
      existing.totalRemaining += inv.remainingAmount;
      if (inv.status === 'OVERDUE') existing.overdueCount++;
      if (inv.issueDate > existing.latestIssueDate) existing.latestIssueDate = inv.issueDate;

      map.set(inv.customerId, existing);
    }

    return Array.from(map.values())
      .map(s => {
        let status: CustomerPeriodSummary['status'] = 'PAID';
        if (s.totalRemaining > 0) {
          if (s.overdueCount > 0) status = 'OVERDUE';
          else if (s.totalPaid > 0) status = 'PARTIAL';
          else status = 'UNPAID';
        }
        return { ...s, status };
      })
      .sort((a, b) => b.totalRemaining - a.totalRemaining || b.totalInvoiced - a.totalInvoiced);
  }, [periodInvoices]);

  // Top 5 debtors in selected period
  const topDebtors = useMemo(
    () => customerSummaries.filter(c => c.totalRemaining > 0).slice(0, 5),
    [customerSummaries]
  );

  // Filtered invoices for table
  const filteredInvoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return periodInvoices.filter(inv => {
      const matchSearch =
        !q ||
        inv.invoiceNo.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q) ||
        inv.customerCode.toLowerCase().includes(q) ||
        inv.taxId.toLowerCase().includes(q) ||
        inv.description.toLowerCase().includes(q);
      const matchStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'PAID' && inv.status === 'PAID') ||
        (statusFilter === 'UNPAID_GROUP' && inv.remainingAmount > 0) ||
        (statusFilter === 'PARTIAL' && inv.status === 'PARTIAL') ||
        (statusFilter === 'OVERDUE' && inv.status === 'OVERDUE');
      return matchSearch && matchStatus;
    });
  }, [periodInvoices, searchQuery, statusFilter]);

  // Filtered customers for table
  const filteredCustomerSummaries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customerSummaries.filter(c => {
      const matchSearch =
        !q ||
        c.customerName.toLowerCase().includes(q) ||
        c.customerCode.toLowerCase().includes(q) ||
        c.taxId.toLowerCase().includes(q);
      const matchStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'PAID' && c.totalRemaining === 0) ||
        (statusFilter === 'UNPAID_GROUP' && c.totalRemaining > 0) ||
        (statusFilter === 'PARTIAL' && c.status === 'PARTIAL') ||
        (statusFilter === 'OVERDUE' && c.status === 'OVERDUE');
      return matchSearch && matchStatus;
    });
  }, [customerSummaries, searchQuery, statusFilter]);

  // Recent matched MB Bank IN transactions count
  const recentMatchedCount = useMemo(
    () => mbTransactions.filter(t => t.type === 'IN' && t.matchedStatus === 'MATCHED').length,
    [mbTransactions]
  );

  // Export Excel (.xlsx) with 2 sheets
  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();

    const customerRows = filteredCustomerSummaries.map((c, idx) => ({
      STT: idx + 1,
      'Mã KH': c.customerCode,
      'Tên Khách Hàng': c.customerName,
      'Mã Số Thuế': c.taxId,
      'Số Hóa Đơn': c.invoiceCount,
      'Tổng Xuất HĐ (VNĐ)': c.totalInvoiced,
      'Đã Thanh Toán (VNĐ)': c.totalPaid,
      'Chưa Thanh Toán (VNĐ)': c.totalRemaining,
      'Tỷ Lệ TT (%)': c.totalInvoiced > 0 ? Math.round((c.totalPaid / c.totalInvoiced) * 100) : 0,
      'Trạng Thái':
        c.status === 'PAID'
          ? 'Đã thanh toán đủ'
          : c.status === 'OVERDUE'
          ? 'Quá hạn'
          : c.status === 'PARTIAL'
          ? 'Thanh toán 1 phần'
          : 'Chưa thanh toán',
    }));

    const invoiceRows = filteredInvoices.map((inv, idx) => ({
      STT: idx + 1,
      'Số Hóa Đơn': inv.invoiceNo,
      'Ngày Xuất': formatIsoToVN(inv.issueDate),
      'Hạn Thanh Toán': formatIsoToVN(inv.dueDate),
      'Mã KH': inv.customerCode,
      'Khách Hàng': inv.customerName,
      'MST': inv.taxId,
      'Nội Dung': inv.description,
      'Tiền Hàng (VNĐ)': inv.subtotal,
      'VAT (%)': inv.vatRate,
      'Tiền Thuế (VNĐ)': inv.vatAmount,
      'Tổng Cộng (VNĐ)': inv.totalAmount,
      'Đã Thanh Toán (VNĐ)': inv.paidAmount,
      'Còn Nợ (VNĐ)': inv.remainingAmount,
      'Ngày Thanh Toán': inv.paymentDate ? formatIsoToVN(inv.paymentDate) : '',
      'Mã GD Ngân Hàng': inv.matchedTxId || '',
      'Trạng Thái':
        inv.status === 'PAID'
          ? 'Đã thanh toán'
          : inv.status === 'OVERDUE'
          ? 'Quá hạn'
          : inv.status === 'PARTIAL'
          ? 'Thanh toán 1 phần'
          : 'Chưa thanh toán',
    }));

    const wsCustomers = XLSX.utils.json_to_sheet(customerRows);
    const wsInvoices = XLSX.utils.json_to_sheet(invoiceRows);
    XLSX.utils.book_append_sheet(wb, wsCustomers, 'Tong_Hop_Khach_Hang');
    XLSX.utils.book_append_sheet(wb, wsInvoices, 'Chi_Tiet_Hoa_Don');

    const safeLabel = period.label.replace(/[^a-zA-Z0-9_-]/g, '_');
    XLSX.writeFile(wb, `VNPIS_BaoCao_HoaDon_${safeLabel}.xlsx`);
  };

  // Submit new invoice
  const handleSubmitNewInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const customer = customers.find(c => c.id === newInvCustomerId);
    if (!customer || newInvSubtotal <= 0) {
      alert('Vui lòng chọn khách hàng và nhập giá trị hóa đơn > 0!');
      return;
    }

    const vatAmount = Math.round((newInvSubtotal * newInvVatRate) / 100);
    const totalAmount = newInvSubtotal + vatAmount;
    const dueDate = addDaysIso(newInvIssueDate, newInvDueDays);
    const paidAmount = newInvInitialStatus === 'PAID' ? totalAmount : 0;
    const remainingAmount = totalAmount - paidAmount;
    const nextSeq = String(invoices.length + 101).padStart(7, '0');

    const created: InvoiceRecord = {
      id: `INV-${Date.now().toString().slice(-6)}`,
      invoiceNo: newInvNo.trim() || nextSeq,
      issueDate: newInvIssueDate,
      dueDate,
      customerId: customer.id,
      customerCode: customer.code,
      customerName: customer.name,
      taxId: customer.taxId,
      description: newInvDesc.trim() || `Hóa đơn GTGT - ${customer.code}`,
      subtotal: newInvSubtotal,
      vatRate: newInvVatRate,
      vatAmount,
      totalAmount,
      paidAmount,
      remainingAmount,
      status: computeInvoiceStatus(totalAmount, paidAmount, dueDate),
      paymentDate: newInvInitialStatus === 'PAID' ? newInvIssueDate : undefined,
      paymentMethod: 'MB_BANK',
      source: 'MANUAL',
    };

    onCreateInvoice(created);
    setShowCreateModal(false);
    setNewInvNo('');
    setNewInvSubtotal(0);
  };

  // Submit invoice payment
  const handleSubmitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingInvoice || payAmount <= 0) return;
    onPayInvoice(payingInvoice.id, payAmount, payMethod, payNote);
    setPayingInvoice(null);
    setPayAmount(0);
    setPayNote('');
  };

  const renderStatusBadge = (status: InvoiceStatus) => {
    if (status === 'PAID') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          <CheckCircle2 size={12} /> Đã thanh toán
        </span>
      );
    }
    if (status === 'OVERDUE') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
          <AlertTriangle size={12} /> Quá hạn
        </span>
      );
    }
    if (status === 'PARTIAL') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
          <Clock size={12} /> TT 1 phần
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-sky-500/15 text-sky-400 border border-sky-500/30">
        <Clock size={12} /> Chưa thanh toán
      </span>
    );
  };

  // Donut SVG math
  const donutRadius = 54;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const paidRatio = kpis.totalInvoiced > 0 ? kpis.totalPaid / kpis.totalInvoiced : 0;
  const overdueRatio = kpis.totalInvoiced > 0 ? kpis.totalOverdue / kpis.totalInvoiced : 0;
  const paidStroke = paidRatio * donutCircumference;
  const overdueStroke = overdueRatio * donutCircumference;

  return (
    <div className="space-y-6">
      {/* TOP BAR: TITLE + ACTIONS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <BarChart3 size={18} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                Dashboard Tổng Hợp Hóa Đơn &amp; Thanh Toán Khách Hàng
              </h2>
              <p className="text-xs text-slate-400">
                Kỳ đang xem: <span className="text-cyan-400 font-semibold">{period.label}</span> •
                Số dư MB Bank (Casso):{' '}
                <span className="text-emerald-400 font-semibold">{fmtVND(mbBalance)}</span> •{' '}
                <span className="text-slate-300">{recentMatchedCount} GD đã đối soát</span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onSyncMBBank}
            disabled={mbSyncing}
            className="px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-2 transition-all disabled:opacity-50"
          >
            <RefreshCw size={14} className={mbSyncing ? 'animate-spin' : ''} />
            {mbSyncing ? 'Đang đồng bộ Casso...' : 'Đồng bộ & Đối soát MB Bank'}
          </button>

          <button
            onClick={() => setShowCreateModal(true)}
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 shadow-md shadow-blue-500/20 transition-all"
          >
            <Plus size={14} /> Xuất Hóa Đơn Mới
          </button>

          <button
            onClick={handleExportExcel}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-2 transition-all"
          >
            <FileSpreadsheet size={14} className="text-emerald-400" /> Xuất Excel
          </button>

          {onResetDemoData && (
            <button
              onClick={onResetDemoData}
              title="Khôi phục dữ liệu gốc ban đầu"
              className="p-2 rounded-xl bg-slate-800/70 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 transition-all"
            >
              <RotateCcw size={14} />
            </button>
          )}
        </div>
      </div>

      {/* PERIOD FILTER BAR: DAY / WEEK / MONTH / QUARTER / YEAR / ALL */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-semibold text-slate-400 mr-1 flex items-center gap-1.5">
            <Calendar size={14} className="text-blue-400" /> Xem theo:
          </span>
          {GRANULARITY_OPTIONS.map(opt => (
            <button
              key={opt.id}
              onClick={() => setGranularity(opt.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                granularity === opt.id
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Dynamic Date/Period Selector */}
        {granularity !== 'ALL' && (
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => handleShiftPeriod(-1)}
              className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:bg-slate-800 transition-all"
              title="Kỳ trước"
            >
              <ChevronLeft size={16} />
            </button>

            {(granularity === 'DAY' || granularity === 'WEEK') && (
              <>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={e => setSelectedDate(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                />
                <button
                  onClick={() => setSelectedDate(new Date().toISOString().slice(0, 10))}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-cyan-400 font-medium"
                >
                  Hôm nay
                </button>
              </>
            )}

            {granularity === 'MONTH' && (
              <>
                <select
                  value={selectedMonth}
                  onChange={e => setSelectedMonth(Number(e.target.value))}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                    <option key={m} value={m}>
                      Tháng {m}
                    </option>
                  ))}
                </select>
                <select
                  value={selectedYear}
                  onChange={e => setSelectedYear(Number(e.target.value))}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  {[2025, 2026, 2027].map(y => (
                    <option key={y} value={y}>
                      Năm {y}
                    </option>
                  ))}
                </select>
              </>
            )}

            {granularity === 'QUARTER' && (
              <>
                <select
                  value={selectedQuarter}
                  onChange={e => setSelectedQuarter(Number(e.target.value))}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  {[1, 2, 3, 4].map(q => (
                    <option key={q} value={q}>
                      Quý {q}
                    </option>
                  ))}
                </select>
                <select
                  value={selectedYear}
                  onChange={e => setSelectedYear(Number(e.target.value))}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  {[2025, 2026, 2027].map(y => (
                    <option key={y} value={y}>
                      Năm {y}
                    </option>
                  ))}
                </select>
              </>
            )}

            {granularity === 'YEAR' && (
              <select
                value={selectedYear}
                onChange={e => setSelectedYear(Number(e.target.value))}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                {[2025, 2026, 2027].map(y => (
                  <option key={y} value={y}>
                    Năm {y}
                  </option>
                ))}
              </select>
            )}

            <button
              onClick={() => handleShiftPeriod(1)}
              className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:bg-slate-800 transition-all"
              title="Kỳ sau"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* 4 KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Tổng Hóa Đơn Xuất Ra
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
              <FileText size={18} />
            </div>
          </div>
          <div className="text-2xl font-bold text-white">{fmtVND(kpis.totalInvoiced)}</div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
            <span>{kpis.totalCount} hóa đơn trong kỳ</span>
            <span className="text-blue-400 font-medium">{customerSummaries.length} khách hàng</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Khách Đã Thanh Toán
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-400">{fmtVND(kpis.totalPaid)}</div>
          <div className="mt-2 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">{kpis.paidCount} HĐ đã tất toán</span>
              <span className="text-emerald-400 font-semibold">{kpis.collectionRate}% thu hồi</span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all"
                style={{ width: `${Math.min(100, kpis.collectionRate)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Chưa Thanh Toán (Công Nợ)
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
              <Wallet size={18} />
            </div>
          </div>
          <div className="text-2xl font-bold text-amber-400">{fmtVND(kpis.totalUnpaid)}</div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
            <span>{kpis.unpaidAllCount} HĐ chưa thu đủ</span>
            <span className="text-amber-400 font-medium">
              {kpis.totalInvoiced > 0
                ? `${(100 - kpis.collectionRate).toFixed(1)}% chưa thu`
                : '0%'}
            </span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Quá Hạn Thanh Toán
            </span>
            <div className="w-9 h-9 rounded-xl bg-rose-500/15 text-rose-400 flex items-center justify-center">
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="text-2xl font-bold text-rose-400">{fmtVND(kpis.totalOverdue)}</div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
            <span>{kpis.overdueCount} hóa đơn quá hạn</span>
            <button
              onClick={() => {
                setTableView('INVOICES');
                setStatusFilter(statusFilter === 'OVERDUE' ? 'ALL' : 'OVERDUE');
              }}
              className="text-rose-400 hover:underline font-medium"
            >
              {statusFilter === 'OVERDUE' ? 'Bỏ lọc' : 'Xem ngay →'}
            </button>
          </div>
        </div>
      </div>

      {/* CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* GROUPED BAR CHART */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp size={16} className="text-blue-400" />
                Biểu Đồ Doanh Số Hóa Đơn &amp; Thanh Toán ({period.label})
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                So sánh tổng hóa đơn xuất ra, số tiền đã thu và công nợ còn lại
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block" /> Xuất HĐ
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" /> Đã TT
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block" /> Chưa TT
              </span>
            </div>
          </div>

          {chartBuckets.length === 0 ? (
            <div className="flex-1 min-h-[220px] flex flex-col items-center justify-center text-slate-500 text-xs">
              <BarChart3 size={32} className="mb-2 opacity-40" />
              Không có hóa đơn phát sinh trong kỳ {period.label}
            </div>
          ) : (
            <div className="flex-1 flex items-end gap-2 sm:gap-3 min-h-[240px] pt-6 pb-2 overflow-x-auto">
              {chartBuckets.map(bucket => {
                const invH = Math.max(bucket.invoiced > 0 ? 4 : 0, (bucket.invoiced / maxBucketValue) * 180);
                const paidH = Math.max(bucket.paid > 0 ? 4 : 0, (bucket.paid / maxBucketValue) * 180);
                const unpaidH = Math.max(bucket.unpaid > 0 ? 4 : 0, (bucket.unpaid / maxBucketValue) * 180);

                return (
                  <div
                    key={bucket.key}
                    className="flex-1 min-w-[44px] flex flex-col items-center group relative"
                  >
                    {/* Tooltip on hover */}
                    <div className="hidden group-hover:block absolute -top-2 z-20 -translate-y-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-[11px] shadow-xl w-44 pointer-events-none">
                      <div className="font-bold text-white mb-1">
                        {bucket.label} ({bucket.count} HĐ)
                      </div>
                      <div className="flex justify-between text-blue-400">
                        <span>Xuất HĐ:</span>
                        <span className="font-semibold">{fmtShortVND(bucket.invoiced)}</span>
                      </div>
                      <div className="flex justify-between text-emerald-400">
                        <span>Đã TT:</span>
                        <span className="font-semibold">{fmtShortVND(bucket.paid)}</span>
                      </div>
                      <div className="flex justify-between text-amber-400">
                        <span>Chưa TT:</span>
                        <span className="font-semibold">{fmtShortVND(bucket.unpaid)}</span>
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-400 mb-1 h-4">
                      {bucket.invoiced > 0 ? fmtShortVND(bucket.invoiced) : ''}
                    </div>

                    <div className="w-full flex items-end justify-center gap-1 h-[185px] border-b border-slate-800 pb-1">
                      <div
                        className="w-2.5 sm:w-3 rounded-t bg-blue-500/90 group-hover:bg-blue-400 transition-all"
                        style={{ height: `${invH}px` }}
                      />
                      <div
                        className="w-2.5 sm:w-3 rounded-t bg-emerald-500/90 group-hover:bg-emerald-400 transition-all"
                        style={{ height: `${paidH}px` }}
                      />
                      <div
                        className="w-2.5 sm:w-3 rounded-t bg-amber-500/90 group-hover:bg-amber-400 transition-all"
                        style={{ height: `${unpaidH}px` }}
                      />
                    </div>

                    <div className="text-[11px] text-slate-400 font-medium mt-2 truncate max-w-full">
                      {bucket.label}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* DONUT + TOP DEBTORS */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-5">
          <div>
            <h3 className="text-sm font-bold text-white mb-4">Tỷ Lệ Thanh Toán Trong Kỳ</h3>
            <div className="flex items-center gap-5">
              <div className="relative w-32 h-32 shrink-0">
                <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                  <circle
                    cx="70"
                    cy="70"
                    r={donutRadius}
                    fill="none"
                    stroke="#1e293b"
                    strokeWidth="16"
                  />
                  {/* Remaining unpaid background (amber) */}
                  {kpis.totalInvoiced > 0 && (
                    <circle
                      cx="70"
                      cy="70"
                      r={donutRadius}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="16"
                      strokeDasharray={`${donutCircumference} ${donutCircumference}`}
                    />
                  )}
                  {/* Overdue arc (rose) */}
                  {overdueStroke > 0 && (
                    <circle
                      cx="70"
                      cy="70"
                      r={donutRadius}
                      fill="none"
                      stroke="#f43f5e"
                      strokeWidth="16"
                      strokeDasharray={`${overdueStroke} ${donutCircumference}`}
                      strokeDashoffset={-paidStroke}
                    />
                  )}
                  {/* Paid arc (emerald) */}
                  {paidStroke > 0 && (
                    <circle
                      cx="70"
                      cy="70"
                      r={donutRadius}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="16"
                      strokeDasharray={`${paidStroke} ${donutCircumference}`}
                    />
                  )}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg font-bold text-white">{kpis.collectionRate}%</span>
                  <span className="text-[10px] text-slate-400">Đã thu</span>
                </div>
              </div>

              <div className="space-y-2 text-xs flex-1">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Đã thanh toán
                  </span>
                  <span className="font-semibold text-emerald-400">{fmtShortVND(kpis.totalPaid)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Trong hạn
                  </span>
                  <span className="font-semibold text-amber-400">
                    {fmtShortVND(Math.max(0, kpis.totalUnpaid - kpis.totalOverdue))}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Quá hạn
                  </span>
                  <span className="font-semibold text-rose-400">{fmtShortVND(kpis.totalOverdue)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* TOP DEBTORS */}
          <div className="pt-4 border-t border-slate-800">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
              Top Khách Hàng Chưa Thanh Toán
            </h4>
            {topDebtors.length === 0 ? (
              <div className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 text-center">
                Không có khách hàng còn công nợ trong kỳ này!
              </div>
            ) : (
              <div className="space-y-2.5">
                {topDebtors.map(d => {
                  const pct =
                    kpis.totalUnpaid > 0 ? Math.round((d.totalRemaining / kpis.totalUnpaid) * 100) : 0;
                  return (
                    <div key={d.customerId} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-200 truncate max-w-[160px]" title={d.customerName}>
                          {d.customerCode}
                        </span>
                        <span className="font-bold text-amber-400">{fmtVND(d.totalRemaining)}</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            d.status === 'OVERDUE' ? 'bg-rose-500' : 'bg-amber-500'
                          }`}
                          style={{ width: `${Math.max(6, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* DETAIL TABLES SECTION */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        {/* Table Toolbar */}
        <div className="p-4 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTableView('INVOICES')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                tableView === 'INVOICES'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <FileText size={14} /> Danh Sách Hóa Đơn ({filteredInvoices.length})
            </button>
            <button
              onClick={() => setTableView('CUSTOMERS')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                tableView === 'CUSTOMERS'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Users size={14} /> Tổng Hợp Khách Hàng ({filteredCustomerSummaries.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Tìm số HĐ, mã KH, tên công ty, MST..."
                className="bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 w-64 focus:outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as typeof statusFilter)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="PAID">Đã thanh toán đủ</option>
              <option value="UNPAID_GROUP">Chưa thanh toán / Còn nợ</option>
              <option value="PARTIAL">Thanh toán 1 phần</option>
              <option value="OVERDUE">Quá hạn thanh toán</option>
            </select>
          </div>
        </div>

        {/* VIEW 1: INVOICE LIST */}
        {tableView === 'INVOICES' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/70 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-4">Số HĐ / Nguồn</th>
                  <th className="py-3 px-4">Ngày Xuất / Hạn TT</th>
                  <th className="py-3 px-4">Khách Hàng &amp; MST</th>
                  <th className="py-3 px-4 text-right">Tổng Tiền HĐ</th>
                  <th className="py-3 px-4 text-right">Đã Thanh Toán</th>
                  <th className="py-3 px-4 text-right">Còn Nợ</th>
                  <th className="py-3 px-4">Trạng Thái / Casso</th>
                  <th className="py-3 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-xs">
                {filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-slate-500">
                      Không tìm thấy hóa đơn nào phù hợp trong kỳ {period.label}.
                    </td>
                  </tr>
                ) : (
                  filteredInvoices.map(inv => (
                    <tr key={inv.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-mono font-bold text-white">#{inv.invoiceNo}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {inv.source === 'POS'
                            ? 'Từ POS'
                            : inv.source === 'MANUAL'
                            ? 'Xuất trực tiếp'
                            : 'Hóa đơn GTGT'}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="text-slate-200 font-medium">{formatIsoToVN(inv.issueDate)}</div>
                        <div className="text-[11px] text-slate-400">Hạn: {formatIsoToVN(inv.dueDate)}</div>
                      </td>
                      <td className="py-3 px-4 max-w-[260px]">
                        <div className="font-semibold text-white truncate" title={inv.customerName}>
                          {inv.customerName}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                          <span className="text-cyan-400 font-mono">{inv.customerCode}</span>
                          <span>• MST: {inv.taxId}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-white whitespace-nowrap">
                        {fmtVND(inv.totalAmount)}
                        <div className="text-[10px] text-slate-500 font-normal">
                          VAT {inv.vatRate}%
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-emerald-400 whitespace-nowrap">
                        {fmtVND(inv.paidAmount)}
                        {inv.paymentDate && (
                          <div className="text-[10px] text-slate-500 font-normal">
                            {formatIsoToVN(inv.paymentDate)}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-bold whitespace-nowrap">
                        <span className={inv.remainingAmount > 0 ? 'text-amber-400' : 'text-slate-500'}>
                          {fmtVND(inv.remainingAmount)}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {renderStatusBadge(inv.status)}
                        {inv.matchedTxId && (
                          <div className="text-[10px] text-emerald-400/90 font-mono mt-1 flex items-center gap-1">
                            <Landmark size={10} /> {inv.matchedTxId}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {inv.remainingAmount > 0 ? (
                          <button
                            onClick={() => {
                              setPayingInvoice(inv);
                              setPayAmount(inv.remainingAmount);
                              setPayMethod('MB_BANK');
                              setPayNote(`${inv.customerCode} TT HD ${inv.invoiceNo}`);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 text-[11px] font-semibold transition-all"
                          >
                            Ghi nhận TT
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-500">Hoàn tất</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* VIEW 2: CUSTOMER SUMMARY */}
        {tableView === 'CUSTOMERS' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/70 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-4">Khách Hàng</th>
                  <th className="py-3 px-4">MST</th>
                  <th className="py-3 px-4 text-center">Số HĐ</th>
                  <th className="py-3 px-4 text-right">Tổng Xuất HĐ</th>
                  <th className="py-3 px-4 text-right">Đã Thanh Toán</th>
                  <th className="py-3 px-4 text-right">Chưa Thanh Toán</th>
                  <th className="py-3 px-4">Tiến Độ TT</th>
                  <th className="py-3 px-4">Trạng Thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-xs">
                {filteredCustomerSummaries.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-slate-500">
                      Không có dữ liệu khách hàng trong kỳ {period.label}.
                    </td>
                  </tr>
                ) : (
                  filteredCustomerSummaries.map(c => {
                    const pct =
                      c.totalInvoiced > 0 ? Math.round((c.totalPaid / c.totalInvoiced) * 100) : 0;
                    return (
                      <tr key={c.customerId} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-4 max-w-[280px]">
                          <div className="font-semibold text-white truncate" title={c.customerName}>
                            {c.customerName}
                          </div>
                          <div className="text-[11px] text-cyan-400 font-mono">{c.customerCode}</div>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-300">{c.taxId}</td>
                        <td className="py-3 px-4 text-center font-semibold text-slate-200">
                          {c.invoiceCount}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-white whitespace-nowrap">
                          {fmtVND(c.totalInvoiced)}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-emerald-400 whitespace-nowrap">
                          {fmtVND(c.totalPaid)}
                        </td>
                        <td className="py-3 px-4 text-right font-bold whitespace-nowrap">
                          <span className={c.totalRemaining > 0 ? 'text-amber-400' : 'text-slate-500'}>
                            {fmtVND(c.totalRemaining)}
                          </span>
                        </td>
                        <td className="py-3 px-4 min-w-[120px]">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  pct === 100
                                    ? 'bg-emerald-500'
                                    : c.status === 'OVERDUE'
                                    ? 'bg-rose-500'
                                    : 'bg-amber-500'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[11px] text-slate-300 font-semibold w-9 text-right">
                              {pct}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">{renderStatusBadge(c.status)}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL: CREATE NEW INVOICE */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileText size={18} className="text-blue-400" /> Xuất Hóa Đơn GTGT Mới
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitNewInvoice} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Khách hàng *</label>
                <select
                  value={newInvCustomerId}
                  onChange={e => setNewInvCustomerId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-blue-500"
                >
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>
                      [{c.code}] {c.name} (MST: {c.taxId})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">
                    Số hóa đơn (để trống tự cấp)
                  </label>
                  <input
                    type="text"
                    value={newInvNo}
                    onChange={e => setNewInvNo(e.target.value)}
                    placeholder="VD: 0000258"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Ngày xuất HĐ</label>
                  <input
                    type="date"
                    value={newInvIssueDate}
                    onChange={e => setNewInvIssueDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">
                    Tiền trước thuế (VNĐ) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={newInvSubtotal || ''}
                    onChange={e => setNewInvSubtotal(Number(e.target.value))}
                    placeholder="50000000"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Thuế VAT (%)</label>
                  <select
                    value={newInvVatRate}
                    onChange={e => setNewInvVatRate(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value={0}>0%</option>
                    <option value={8}>8%</option>
                    <option value={10}>10%</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1.5">Hạn TT (ngày)</label>
                  <input
                    type="number"
                    min={0}
                    value={newInvDueDays}
                    onChange={e => setNewInvDueDays(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">Tổng thanh toán (gồm VAT {newInvVatRate}%):</span>
                <span className="text-base font-bold text-cyan-400">
                  {fmtVND(newInvSubtotal + Math.round((newInvSubtotal * newInvVatRate) / 100))}
                </span>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Nội dung hóa đơn</label>
                <input
                  type="text"
                  value={newInvDesc}
                  onChange={e => setNewInvDesc(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Trạng thái ban đầu</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewInvInitialStatus('UNPAID')}
                    className={`py-2.5 rounded-xl font-semibold border transition-all ${
                      newInvInitialStatus === 'UNPAID'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Chưa thanh toán (Công nợ)
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewInvInitialStatus('PAID')}
                    className={`py-2.5 rounded-xl font-semibold border transition-all ${
                      newInvInitialStatus === 'PAID'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Đã thanh toán ngay
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold"
                >
                  Lưu Hóa Đơn
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: RECORD INVOICE PAYMENT */}
      {payingInvoice && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <CheckCircle2 size={18} className="text-emerald-400" /> Ghi Nhận Thanh Toán Hóa Đơn
              </h3>
              <button onClick={() => setPayingInvoice(null)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1 mb-4">
              <div className="flex justify-between">
                <span className="text-slate-400">Số hóa đơn:</span>
                <span className="font-mono font-bold text-white">#{payingInvoice.invoiceNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Khách hàng:</span>
                <span className="font-semibold text-cyan-400">{payingInvoice.customerCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Còn phải thu:</span>
                <span className="font-bold text-amber-400">{fmtVND(payingInvoice.remainingAmount)}</span>
              </div>
            </div>

            <form onSubmit={handleSubmitPayment} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Số tiền thu (VNĐ)</label>
                <input
                  type="number"
                  min={1000}
                  max={payingInvoice.remainingAmount}
                  value={payAmount || ''}
                  onChange={e => setPayAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white font-semibold focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Phương thức thanh toán</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPayMethod('MB_BANK')}
                    className={`py-2 rounded-xl font-semibold border ${
                      payMethod === 'MB_BANK'
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Chuyển khoản MB Bank
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayMethod('CASH')}
                    className={`py-2 rounded-xl font-semibold border ${
                      payMethod === 'CASH'
                        ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Tiền mặt
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">Nội dung / Ghi chú</label>
                <input
                  type="text"
                  value={payNote}
                  onChange={e => setPayNote(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayingInvoice(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                >
                  Xác Nhận Đã Thu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
