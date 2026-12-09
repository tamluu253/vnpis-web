export type TimeGranularity = 'DAY' | 'WEEK' | 'MONTH' | 'QUARTER' | 'YEAR' | 'ALL';

export type InvoiceStatus = 'PAID' | 'PARTIAL' | 'UNPAID' | 'OVERDUE';

export interface InvoiceRecord {
  id: string;
  invoiceNo: string;
  issueDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  customerId: string;
  customerCode: string;
  customerName: string;
  taxId: string;
  description: string;
  subtotal: number;
  vatRate: number; // e.g., 8 or 10
  vatAmount: number;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  status: InvoiceStatus;
  paymentDate?: string; // YYYY-MM-DD
  paymentMethod?: 'MB_BANK' | 'CASH';
  matchedTxId?: string;
  source: 'INITIAL' | 'POS' | 'MANUAL';
}

export interface CustomerLike {
  id: string;
  code: string;
  name: string;
  taxId: string;
  totalInvoiced: number;
  totalPaid: number;
  debt: number;
  status: 'PAID' | 'DEBT';
  lastPaymentDate?: string;
}

export interface MBTransactionLike {
  id: string;
  transDate: string;
  type: 'IN' | 'OUT';
  amount: number;
  balance: number;
  counterName: string;
  remark: string;
  matchedCustomerCode?: string;
  matchedCustomerName?: string;
  matchedStatus: 'MATCHED' | 'PENDING' | 'EXPENSE';
}

/**
 * Parse DD/MM/YYYY (or DD/MM/YYYY HH:mm:ss) or YYYY-MM-DD into YYYY-MM-DD
 */
export function normalizeToIsoDate(raw?: string): string {
  if (!raw) return new Date().toISOString().slice(0, 10);
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    return trimmed.slice(0, 10);
  }
  const m = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) {
    const dd = m[1].padStart(2, '0');
    const mm = m[2].padStart(2, '0');
    const yyyy = m[3];
    return `${yyyy}-${mm}-${dd}`;
  }
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

export function formatIsoToVN(iso?: string): string {
  if (!iso) return '—';
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return iso;
  return `${m[3]}/${m[2]}/${m[1]}`;
}

export function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export function computeInvoiceStatus(
  totalAmount: number,
  paidAmount: number,
  dueDate: string,
  referenceDateIso?: string
): InvoiceStatus {
  const remaining = Math.max(0, totalAmount - paidAmount);
  if (remaining === 0) return 'PAID';
  const ref = referenceDateIso || new Date().toISOString().slice(0, 10);
  if (dueDate < ref) return 'OVERDUE';
  if (paidAmount > 0) return 'PARTIAL';
  return 'UNPAID';
}

/**
 * Generate initial invoices synchronized 100% with INITIAL_CUSTOMERS totals
 * so every customer's totalInvoiced, totalPaid, and debt match exactly.
 */
export function buildInitialInvoices(
  customers: CustomerLike[],
  mbTransactions: MBTransactionLike[]
): InvoiceRecord[] {
  const invoices: InvoiceRecord[] = [];
  let seq = 101;

  // Map latest matched IN transaction per customerCode for linking
  const txByCustomer = new Map<string, MBTransactionLike>();
  for (const tx of mbTransactions) {
    if (tx.type === 'IN' && tx.matchedCustomerCode && !txByCustomer.has(tx.matchedCustomerCode)) {
      txByCustomer.set(tx.matchedCustomerCode, tx);
    }
  }

  for (const c of customers) {
    const baseIso = normalizeToIsoDate(c.lastPaymentDate || '15/07/2026');
    const matchedTx = txByCustomer.get(c.code);

    if (c.debt > 0 && c.totalPaid > 0) {
      // Split into 2 realistic invoices: 1 paid earlier, 1 unpaid/partial more recently
      const paidInvTotal = c.totalPaid;
      const paidVatRate = 8;
      const paidSubtotal = Math.round(paidInvTotal / (1 + paidVatRate / 100));
      const paidVat = paidInvTotal - paidSubtotal;
      const paidIssueDate = addDaysIso(baseIso, -18);
      const paidDueDate = addDaysIso(paidIssueDate, 30);

      invoices.push({
        id: `INV-2026-${String(seq).padStart(4, '0')}`,
        invoiceNo: String(seq).padStart(7, '0'),
        issueDate: paidIssueDate,
        dueDate: paidDueDate,
        customerId: c.id,
        customerCode: c.code,
        customerName: c.name,
        taxId: c.taxId,
        description: `Cung cấp mực in công nghiệp & vật tư in ấn (Đợt 1 - ${c.code})`,
        subtotal: paidSubtotal,
        vatRate: paidVatRate,
        vatAmount: paidVat,
        totalAmount: paidInvTotal,
        paidAmount: paidInvTotal,
        remainingAmount: 0,
        status: 'PAID',
        paymentDate: baseIso,
        paymentMethod: 'MB_BANK',
        matchedTxId: matchedTx?.id,
        source: 'INITIAL',
      });
      seq++;

      const debtInvTotal = c.debt;
      const debtVatRate = 8;
      const debtSubtotal = Math.round(debtInvTotal / (1 + debtVatRate / 100));
      const debtVat = debtInvTotal - debtSubtotal;
      const debtIssueDate = baseIso;
      const debtDueDate = addDaysIso(debtIssueDate, 30);

      invoices.push({
        id: `INV-2026-${String(seq).padStart(4, '0')}`,
        invoiceNo: String(seq).padStart(7, '0'),
        issueDate: debtIssueDate,
        dueDate: debtDueDate,
        customerId: c.id,
        customerCode: c.code,
        customerName: c.name,
        taxId: c.taxId,
        description: `Xuất hóa đơn vật tư, dung môi & linh kiện máy in (Đợt 2 - ${c.code})`,
        subtotal: debtSubtotal,
        vatRate: debtVatRate,
        vatAmount: debtVat,
        totalAmount: debtInvTotal,
        paidAmount: 0,
        remainingAmount: debtInvTotal,
        status: computeInvoiceStatus(debtInvTotal, 0, debtDueDate),
        paymentMethod: 'MB_BANK',
        source: 'INITIAL',
      });
      seq++;
    } else {
      // Single invoice representing the customer's full amount
      const total = c.totalInvoiced;
      const vatRate = 8;
      const subtotal = Math.round(total / (1 + vatRate / 100));
      const vatAmount = total - subtotal;
      const issueDate = c.debt === 0 ? addDaysIso(baseIso, -7) : baseIso;
      const dueDate = addDaysIso(issueDate, 30);

      invoices.push({
        id: `INV-2026-${String(seq).padStart(4, '0')}`,
        invoiceNo: String(seq).padStart(7, '0'),
        issueDate,
        dueDate,
        customerId: c.id,
        customerCode: c.code,
        customerName: c.name,
        taxId: c.taxId,
        description: `Hóa đơn GTGT mực in, dung môi & phụ kiện kỹ thuật (${c.code})`,
        subtotal,
        vatRate,
        vatAmount,
        totalAmount: total,
        paidAmount: c.totalPaid,
        remainingAmount: c.debt,
        status: computeInvoiceStatus(total, c.totalPaid, dueDate),
        paymentDate: c.debt === 0 ? baseIso : undefined,
        paymentMethod: 'MB_BANK',
        matchedTxId: c.debt === 0 ? matchedTx?.id : undefined,
        source: 'INITIAL',
      });
      seq++;
    }
  }

  return invoices.sort((a, b) => b.issueDate.localeCompare(a.issueDate));
}

/**
 * Get Monday-Sunday range for a given YYYY-MM-DD date
 */
export function getWeekRange(anchorIso: string): { start: string; end: string; label: string } {
  const [y, m, d] = anchorIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const dayOfWeek = dt.getUTCDay(); // 0=Sun, 1=Mon, ...
  const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const mon = new Date(dt);
  mon.setUTCDate(dt.getUTCDate() + diffToMon);
  const sun = new Date(mon);
  sun.setUTCDate(mon.getUTCDate() + 6);
  const start = mon.toISOString().slice(0, 10);
  const end = sun.toISOString().slice(0, 10);
  return {
    start,
    end,
    label: `Tuần (${formatIsoToVN(start)} - ${formatIsoToVN(end)})`,
  };
}

export function getPeriodBounds(
  granularity: TimeGranularity,
  selectedDate: string,
  selectedMonth: number, // 1..12
  selectedQuarter: number, // 1..4
  selectedYear: number
): { start: string; end: string; label: string } {
  if (granularity === 'DAY') {
    return {
      start: selectedDate,
      end: selectedDate,
      label: `Ngày ${formatIsoToVN(selectedDate)}`,
    };
  }
  if (granularity === 'WEEK') {
    return getWeekRange(selectedDate);
  }
  if (granularity === 'MONTH') {
    const mm = String(selectedMonth).padStart(2, '0');
    const lastDay = new Date(Date.UTC(selectedYear, selectedMonth, 0)).getUTCDate();
    return {
      start: `${selectedYear}-${mm}-01`,
      end: `${selectedYear}-${mm}-${String(lastDay).padStart(2, '0')}`,
      label: `Tháng ${mm}/${selectedYear}`,
    };
  }
  if (granularity === 'QUARTER') {
    const startMonth = (selectedQuarter - 1) * 3 + 1;
    const endMonth = startMonth + 2;
    const lastDay = new Date(Date.UTC(selectedYear, endMonth, 0)).getUTCDate();
    return {
      start: `${selectedYear}-${String(startMonth).padStart(2, '0')}-01`,
      end: `${selectedYear}-${String(endMonth).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`,
      label: `Quý ${selectedQuarter}/${selectedYear}`,
    };
  }
  if (granularity === 'YEAR') {
    return {
      start: `${selectedYear}-01-01`,
      end: `${selectedYear}-12-31`,
      label: `Năm ${selectedYear}`,
    };
  }
  return {
    start: '2000-01-01',
    end: '2099-12-31',
    label: 'Toàn bộ thời gian',
  };
}

/**
 * Strip Vietnamese accents & non-alphanumeric for fuzzy matching Casso bank remarks
 */
export function normalizeForMatch(text: string): string {
  return (text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

export function matchCustomerFromRemark(
  remark: string,
  counterName: string,
  customers: CustomerLike[]
): CustomerLike | undefined {
  const haystack = normalizeForMatch(`${remark} ${counterName}`);
  if (!haystack) return undefined;

  for (const c of customers) {
    const codeNorm = normalizeForMatch(c.code);
    const taxNorm = normalizeForMatch(c.taxId);
    if (taxNorm && taxNorm.length >= 8 && haystack.includes(taxNorm)) {
      return c;
    }
    if (codeNorm && codeNorm.length >= 3 && haystack.includes(codeNorm)) {
      return c;
    }
  }
  return undefined;
}
