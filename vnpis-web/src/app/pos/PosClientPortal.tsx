'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Store,
  Package,
  Receipt,
  Users,
  Search,
  Plus,
  Trash2,
  UserPlus,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  Boxes,
  AlertTriangle,
  X,
  Lock,
  LogOut,
  ShieldCheck,
  Landmark,
  RefreshCw,
  CheckCircle2,
  Clock,
  Filter,
  CreditCard,
  FileSpreadsheet,
  BarChart3,
  ScanFace,
  KeyRound,
  Mail,
  Eye,
  EyeOff
} from 'lucide-react';
import InvoiceDashboardTab from './InvoiceDashboardTab';
import {
  InvoiceRecord,
  addDaysIso,
  computeInvoiceStatus,
  matchCustomerFromRemark,
  normalizeToIsoDate,
} from './invoice-types';
import type {
  Product,
  Customer,
  MBTransaction,
  PosServerData,
} from '@/lib/pos-data';

export interface CartItem {
  productId: string;
  sku: string;
  name: string;
  price: number;
  costPrice: number;
  qty: number;
  subtotal: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customerId: string;
  customerName: string;
  customerCode?: string;
  taxId?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  grandTotal: number;
  paymentMethod: 'CASH' | 'MB_BANK';
  paymentStatus: 'PAID' | 'DEBT';
  notes?: string;
}

export interface PosAdminProfile {
  email: string;
  name: string;
  role: 'CEO';
  authMethod: 'PIN' | 'FACE_ID';
}

export interface PosClientPortalProps {
  initialAdmin: PosAdminProfile | null;
  initialData: PosServerData | null;
  initialHasPasskey: boolean;
}

function base64UrlToUint8Array(base64url: string): Uint8Array {
  const padding = '='.repeat((4 - (base64url.length % 4)) % 4);
  const base64 = (base64url + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

function arrayBufferToBase64Url(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export default function PosClientPortal({
  initialAdmin,
  initialData,
  initialHasPasskey,
}: PosClientPortalProps) {
  const [currentUser, setCurrentUser] = useState<PosAdminProfile | null>(initialAdmin);
  const [serverBaseline, setServerBaseline] = useState<PosServerData | null>(initialData);
  const [loginEmail, setLoginEmail] = useState('tamluu253@gmail.com');
  const [loginPin, setLoginPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [hasPasskey, setHasPasskey] = useState<boolean>(initialHasPasskey);
  const [faceIdSupported, setFaceIdSupported] = useState<boolean>(false);
  const [passkeyBusy, setPasskeyBusy] = useState<boolean>(false);

  // Main navigation tabs
  const [activeTab, setActiveTab] = useState<'DASHBOARD' | 'POS' | 'INVENTORY' | 'DEBT' | 'MB_BANK' | 'ORDERS'>('DASHBOARD');

  // Master Data State (only populated after server-side auth!)
  const [products, setProducts] = useState<Product[]>(initialData?.products || []);
  const [customers, setCustomers] = useState<Customer[]>(initialData?.customers || []);
  const [mbTransactions, setMbTransactions] = useState<MBTransaction[]>(initialData?.mbTransactions || []);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(initialData?.invoices || []);
  const [orders, setOrders] = useState<Order[]>([]);
  const [dataHydrated, setDataHydrated] = useState(false);

  // POS State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'MB_BANK'>('MB_BANK');
  const [paymentStatus, setPaymentStatus] = useState<'PAID' | 'DEBT'>('PAID');
  const [posSearch, setPosSearch] = useState('');

  // Inventory filter state
  const [invSearch, setInvSearch] = useState('');
  const [invCategoryFilter, setInvCategoryFilter] = useState('ALL');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);

  // Customer Debt filter state
  const [debtSearch, setDebtSearch] = useState('');
  const [debtStatusFilter, setDebtStatusFilter] = useState<'ALL' | 'DEBT' | 'PAID'>('ALL');

  // MB Bank sync & filter state
  const [mbBalance, setMbBalance] = useState<number>(initialData?.mbBalance || 0);
  const [mbSyncing, setMbSyncing] = useState(false);
  const [mbSearch, setMbSearch] = useState('');
  const [mbTypeFilter, setMbTypeFilter] = useState<'ALL' | 'IN' | 'OUT'>('ALL');

  // Modals
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    sku: '',
    name: '',
    category: 'Mực in công nghiệp',
    unit: 'Kg',
    costPrice: 0,
    price: 0,
    stock: 10
  });

  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [newCustomer, setNewCustomer] = useState<Partial<Customer>>({
    code: '',
    name: '',
    taxId: '',
    phone: '',
    email: '',
    address: ''
  });

  const [selectedDebtCustomer, setSelectedDebtCustomer] = useState<Customer | null>(null);
  const [payAmountInput, setPayAmountInput] = useState<number>(0);

  // Detect WebAuthn platform biometric support (Face ID / Windows Hello / Touch ID)
  useEffect(() => {
    if (typeof window !== 'undefined' && window.PublicKeyCredential) {
      PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
        .then(avail => setFaceIdSupported(avail))
        .catch(() => setFaceIdSupported(false));
    }
  }, []);

  // Hydrate local edits ONLY after user is authenticated
  useEffect(() => {
    if (!currentUser || !serverBaseline) return;
    try {
      const savedCustomers = localStorage.getItem('vnpis_pos_customers_v1');
      if (savedCustomers) setCustomers(JSON.parse(savedCustomers));
      const savedInvoices = localStorage.getItem('vnpis_pos_invoices_v1');
      if (savedInvoices) setInvoices(JSON.parse(savedInvoices));
      const savedTx = localStorage.getItem('vnpis_pos_mb_tx_v1');
      if (savedTx) setMbTransactions(JSON.parse(savedTx));
    } catch {}
    setDataHydrated(true);
  }, [currentUser, serverBaseline]);

  // Persist POS/Invoice data to localStorage only while authenticated
  useEffect(() => {
    if (!currentUser || !dataHydrated) return;
    try {
      localStorage.setItem('vnpis_pos_customers_v1', JSON.stringify(customers));
      localStorage.setItem('vnpis_pos_invoices_v1', JSON.stringify(invoices));
      localStorage.setItem('vnpis_pos_mb_tx_v1', JSON.stringify(mbTransactions));
    } catch {}
  }, [currentUser, customers, invoices, mbTransactions, dataHydrated]);

  const applyAuthenticatedData = (admin: PosAdminProfile, data: PosServerData, passkeyReady: boolean) => {
    setServerBaseline(data);
    setProducts(data.products);
    setCustomers(data.customers);
    setMbTransactions(data.mbTransactions);
    setInvoices(data.invoices);
    setMbBalance(data.mbBalance);
    setHasPasskey(passkeyReady);
    setCurrentUser(admin);
    setLoginError('');
    setLoginPin('');
  };

  // Login with Email + 6-digit PIN (server-verified HttpOnly cookie)
  const handleLoginPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setLoginError('');
    try {
      const res = await fetch('/api/pos/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail.trim(), pin: loginPin.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.authenticated) {
        setLoginError(json.error || 'Email hoặc mã PIN không chính xác!');
        return;
      }
      applyAuthenticatedData(json.admin, json.data, Boolean(json.hasPasskey));
    } catch {
      setLoginError('Không thể kết nối máy chủ xác thực. Vui lòng thử lại.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Login with Face ID / Windows Hello / Biometric Passkey (WebAuthn)
  const handleLoginFaceId = async () => {
    if (!window.PublicKeyCredential) {
      setLoginError('Trình duyệt hiện tại không hỗ trợ xác thực khuôn mặt / sinh trắc học.');
      return;
    }
    setAuthLoading(true);
    setLoginError('');
    try {
      const optRes = await fetch(
        `/api/pos/webauthn/login?email=${encodeURIComponent(loginEmail.trim())}`
      );
      const optJson = await optRes.json();
      if (!optRes.ok) {
        setLoginError(optJson.error || 'Không thể khởi tạo xác thực khuôn mặt.');
        return;
      }

      const assertion = (await navigator.credentials.get({
        publicKey: {
          challenge: base64UrlToUint8Array(optJson.challenge) as BufferSource,
          rpId: optJson.rpId,
          allowCredentials: [
            {
              id: base64UrlToUint8Array(optJson.credentialId) as BufferSource,
              type: 'public-key',
              transports: ['internal'],
            },
          ],
          userVerification: 'required',
          timeout: 60000,
        },
      })) as PublicKeyCredential | null;

      if (!assertion) {
        setLoginError('Đã hủy xác thực khuôn mặt.');
        return;
      }

      const resp = assertion.response as AuthenticatorAssertionResponse;
      const verifyRes = await fetch('/api/pos/webauthn/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          credentialId: arrayBufferToBase64Url(assertion.rawId),
          authenticatorData: arrayBufferToBase64Url(resp.authenticatorData),
          clientDataJSON: arrayBufferToBase64Url(resp.clientDataJSON),
          signature: arrayBufferToBase64Url(resp.signature),
        }),
      });
      const verifyJson = await verifyRes.json();
      if (!verifyRes.ok || !verifyJson.authenticated) {
        setLoginError(verifyJson.error || 'Xác thực khuôn mặt không thành công.');
        return;
      }
      applyAuthenticatedData(verifyJson.admin, verifyJson.data, true);
    } catch (err) {
      setLoginError(
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Bạn đã hủy hoặc thiết bị từ chối xác thực khuôn mặt.'
          : 'Không thể xác thực bằng khuôn mặt trên thiết bị này.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // Register Face ID / Windows Hello on this device (after logging in with PIN)
  const handleRegisterFaceId = async () => {
    if (!window.PublicKeyCredential) {
      alert('Trình duyệt không hỗ trợ WebAuthn / Nhận diện khuôn mặt.');
      return;
    }
    setPasskeyBusy(true);
    try {
      const optRes = await fetch('/api/pos/webauthn/register');
      const optJson = await optRes.json();
      if (!optRes.ok) {
        alert(optJson.error || 'Không thể khởi tạo đăng ký Face ID.');
        return;
      }

      const credential = (await navigator.credentials.create({
        publicKey: {
          challenge: base64UrlToUint8Array(optJson.challenge) as BufferSource,
          rp: optJson.rp,
          user: {
            id: base64UrlToUint8Array(optJson.user.id) as BufferSource,
            name: optJson.user.name,
            displayName: optJson.user.displayName,
          },
          pubKeyCredParams: [
            { type: 'public-key', alg: -7 },
            { type: 'public-key', alg: -257 },
          ],
          authenticatorSelection: {
            authenticatorAttachment: 'platform',
            userVerification: 'required',
            residentKey: 'preferred',
          },
          timeout: 60000,
          attestation: 'none',
        },
      })) as PublicKeyCredential | null;

      if (!credential) return;

      const attResp = credential.response as AuthenticatorAttestationResponse;
      const publicKeyBuf = typeof attResp.getPublicKey === 'function' ? attResp.getPublicKey() : null;
      if (!publicKeyBuf) {
        alert('Trình duyệt không trả về khóa công khai SPKI. Vui lòng dùng Chrome, Edge hoặc Safari phiên bản mới.');
        return;
      }

      const saveRes = await fetch('/api/pos/webauthn/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          credentialId: arrayBufferToBase64Url(credential.rawId),
          publicKeySpki: arrayBufferToBase64Url(publicKeyBuf),
          clientDataJSON: arrayBufferToBase64Url(attResp.clientDataJSON),
        }),
      });
      const saveJson = await saveRes.json();
      if (!saveRes.ok) {
        alert(saveJson.error || 'Không thể kích hoạt Khuôn mặt / Face ID.');
        return;
      }
      setHasPasskey(true);
      alert(saveJson.message || 'Đã kích hoạt đăng nhập bằng Khuôn mặt / Face ID!');
    } catch (err) {
      if (err instanceof Error && err.name !== 'NotAllowedError') {
        alert('Không thể kích hoạt Khuôn mặt / Face ID trên thiết bị này.');
      }
    } finally {
      setPasskeyBusy(false);
    }
  };

  // Disable Face ID on this device
  const handleDisableFaceId = async () => {
    if (!confirm('Tắt đăng nhập bằng Khuôn mặt / Face ID trên thiết bị này?')) return;
    setPasskeyBusy(true);
    try {
      const res = await fetch('/api/pos/webauthn/register', { method: 'DELETE' });
      if (res.ok) {
        setHasPasskey(false);
      }
    } finally {
      setPasskeyBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/pos/auth', { method: 'DELETE' });
    } catch {}
    setCurrentUser(null);
    setServerBaseline(null);
    setProducts([]);
    setCustomers([]);
    setMbTransactions([]);
    setInvoices([]);
    setOrders([]);
    setDataHydrated(false);
  };

  // Categories list
  const categories = useMemo(() => {
    const set = new Set(products.map(p => p.category));
    return ['ALL', ...Array.from(set)];
  }, [products]);

  // POS filtered products
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchCat = invCategoryFilter === 'ALL' || p.category === invCategoryFilter;
      const matchSearch = p.name.toLowerCase().includes(posSearch.toLowerCase()) ||
                          p.sku.toLowerCase().includes(posSearch.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [products, posSearch, invCategoryFilter]);

  // Cart operations
  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        return prev.map(item =>
          item.productId === product.id
            ? { ...item, qty: item.qty + 1, subtotal: (item.qty + 1) * item.price }
            : item
        );
      } else {
        return [...prev, {
          productId: product.id,
          sku: product.sku,
          name: product.name,
          price: product.price,
          costPrice: product.costPrice,
          qty: 1,
          subtotal: product.price
        }];
      }
    });
  };

  const updateCartQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev => prev.map(item =>
      item.productId === productId
        ? { ...item, qty, subtotal: qty * item.price }
        : item
    ));
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.productId !== productId));
  };

  const subtotalCart = useMemo(() => cart.reduce((acc, item) => acc + item.subtotal, 0), [cart]);
  const discountAmount = useMemo(() => (subtotalCart * discountPercent) / 100, [subtotalCart, discountPercent]);
  const grandTotalCart = useMemo(() => subtotalCart - discountAmount, [subtotalCart, discountAmount]);

  // Checkout handle
  const handleCheckout = () => {
    if (cart.length === 0) return alert('Giỏ hàng trống!');
    const customer = customers.find(c => c.id === selectedCustomerId);

    const newOrder: Order = {
      id: "HD-" + Date.now().toString().slice(-6),
      createdAt: new Date().toLocaleDateString('vi-VN') + ' ' + new Date().toLocaleTimeString('vi-VN'),
      customerId: customer ? customer.id : 'RETAIL',
      customerName: customer ? customer.name : 'Khách lẻ',
      customerCode: customer ? customer.code : undefined,
      taxId: customer ? customer.taxId : undefined,
      items: [...cart],
      subtotal: subtotalCart,
      discount: discountAmount,
      grandTotal: grandTotalCart,
      paymentMethod,
      paymentStatus
    };

    // Update product stock
    setProducts(prev => prev.map(p => {
      const cItem = cart.find(ci => ci.productId === p.id);
      if (cItem) {
        return { ...p, stock: Math.max(0, p.stock - cItem.qty) };
      }
      return p;
    }));

    // Update customer debt if status is DEBT
    if (customer && paymentStatus === 'DEBT') {
      setCustomers(prev => prev.map(c => {
        if (c.id === customer.id) {
          const newTotalInvoiced = c.totalInvoiced + grandTotalCart;
          const newDebt = c.debt + grandTotalCart;
          return {
            ...c,
            totalInvoiced: newTotalInvoiced,
            debt: newDebt,
            status: 'DEBT'
          };
        }
        return c;
      }));
    } else if (customer && paymentStatus === 'PAID') {
      setCustomers(prev => prev.map(c => {
        if (c.id === customer.id) {
          return {
            ...c,
            totalInvoiced: c.totalInvoiced + grandTotalCart,
            totalPaid: c.totalPaid + grandTotalCart
          };
        }
        return c;
      }));
    }

    setOrders(prev => [newOrder, ...prev]);

    // Sync POS order into Invoice Dashboard
    const todayIso = new Date().toISOString().slice(0, 10);
    const dueIso = addDaysIso(todayIso, 30);
    const vatRate = 8;
    const subtotalBeforeVat = Math.round(grandTotalCart / (1 + vatRate / 100));
    const vatAmount = grandTotalCart - subtotalBeforeVat;
    const paidAmt = paymentStatus === 'PAID' ? grandTotalCart : 0;
    const posInvoice: InvoiceRecord = {
      id: newOrder.id,
      invoiceNo: String(invoices.length + 101).padStart(7, '0'),
      issueDate: todayIso,
      dueDate: dueIso,
      customerId: customer ? customer.id : 'RETAIL',
      customerCode: customer ? customer.code : 'KHACHLE',
      customerName: customer ? customer.name : 'Khách lẻ',
      taxId: customer ? customer.taxId : '—',
      description: cart.map(i => `${i.name} (x${i.qty})`).join(', '),
      subtotal: subtotalBeforeVat,
      vatRate,
      vatAmount,
      totalAmount: grandTotalCart,
      paidAmount: paidAmt,
      remainingAmount: grandTotalCart - paidAmt,
      status: computeInvoiceStatus(grandTotalCart, paidAmt, dueIso),
      paymentDate: paymentStatus === 'PAID' ? todayIso : undefined,
      paymentMethod,
      source: 'POS',
    };
    setInvoices(prev => [posInvoice, ...prev]);

    setCart([]);
    alert("Thanh toán đơn hàng " + newOrder.id + " thành công! Đã đồng bộ lên Dashboard Hóa Đơn.");
  };

  // Inventory analytics
  const totalStockItems = useMemo(() => products.reduce((acc, p) => acc + p.stock, 0), [products]);
  const totalStockCostValue = useMemo(() => products.reduce((acc, p) => acc + (p.stock * p.costPrice), 0), [products]);
  const totalStockSellValue = useMemo(() => products.reduce((acc, p) => acc + (p.stock * p.price), 0), [products]);
  const lowStockProducts = useMemo(() => products.filter(p => p.stock <= 10), [products]);

  // Inventory filtered list
  const filteredInventoryProducts = useMemo(() => {
    return products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(invSearch.toLowerCase()) ||
                          p.sku.toLowerCase().includes(invSearch.toLowerCase());
      const matchCat = invCategoryFilter === 'ALL' || p.category === invCategoryFilter;
      const matchLowStock = !showLowStockOnly || p.stock <= 10;
      return matchSearch && matchCat && matchLowStock;
    });
  }, [products, invSearch, invCategoryFilter, showLowStockOnly]);

  // Debt Analytics & Filter
  const totalReceivables = useMemo(() => customers.reduce((acc, c) => acc + c.debt, 0), [customers]);
  const totalInvoicedSum = useMemo(() => customers.reduce((acc, c) => acc + c.totalInvoiced, 0), [customers]);
  const totalPaidSum = useMemo(() => customers.reduce((acc, c) => acc + c.totalPaid, 0), [customers]);
  const debtCustomersCount = useMemo(() => customers.filter(c => c.debt > 0).length, [customers]);

  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      const matchSearch = c.name.toLowerCase().includes(debtSearch.toLowerCase()) ||
                          c.code.toLowerCase().includes(debtSearch.toLowerCase()) ||
                          c.taxId.includes(debtSearch);
      const matchStatus = debtStatusFilter === 'ALL' ||
                          (debtStatusFilter === 'DEBT' && c.debt > 0) ||
                          (debtStatusFilter === 'PAID' && c.debt === 0);
      return matchSearch && matchStatus;
    });
  }, [customers, debtSearch, debtStatusFilter]);

  // Record customer payment
  const handleRecordPayment = () => {
    if (!selectedDebtCustomer || payAmountInput <= 0) return;
    const amount = Math.min(payAmountInput, selectedDebtCustomer.debt);

    setCustomers(prev => prev.map(c => {
      if (c.id === selectedDebtCustomer.id) {
        const newPaid = c.totalPaid + amount;
        const newDebt = Math.max(0, c.debt - amount);
        return {
          ...c,
          totalPaid: newPaid,
          debt: newDebt,
          status: newDebt === 0 ? 'PAID' : 'DEBT',
          lastPaymentDate: new Date().toLocaleDateString('vi-VN')
        };
      }
      return c;
    }));

    // Add MB Bank Transaction simulation
    const newTrans: MBTransaction = {
      id: "MB-PAY-" + Date.now().toString().slice(-6),
      transDate: new Date().toLocaleDateString('vi-VN') + ' ' + new Date().toLocaleTimeString('vi-VN'),
      type: 'IN',
      amount: amount,
      balance: mbBalance + amount,
      counterName: selectedDebtCustomer.name,
      remark: selectedDebtCustomer.code + " THANH TOAN CONG NO Q2 2026",
      matchedCustomerCode: selectedDebtCustomer.code,
      matchedCustomerName: selectedDebtCustomer.name,
      matchedStatus: 'MATCHED'
    };

    setMbTransactions(prev => [newTrans, ...prev]);

    // Allocate payment FIFO onto unpaid invoices of this customer
    const todayIso = new Date().toISOString().slice(0, 10);
    setInvoices(prev => {
      let remainingPay = amount;
      const targetIds = prev
        .filter(inv => inv.customerId === selectedDebtCustomer.id && inv.remainingAmount > 0)
        .sort((a, b) => a.issueDate.localeCompare(b.issueDate))
        .map(inv => inv.id);

      const allocMap = new Map<string, number>();
      for (const id of targetIds) {
        if (remainingPay <= 0) break;
        const found = prev.find(i => i.id === id);
        if (!found) continue;
        const take = Math.min(remainingPay, found.remainingAmount);
        allocMap.set(id, take);
        remainingPay -= take;
      }

      return prev.map(inv => {
        const applied = allocMap.get(inv.id);
        if (!applied) return inv;
        const newPaid = inv.paidAmount + applied;
        const newRem = Math.max(0, inv.totalAmount - newPaid);
        return {
          ...inv,
          paidAmount: newPaid,
          remainingAmount: newRem,
          status: computeInvoiceStatus(inv.totalAmount, newPaid, inv.dueDate),
          paymentDate: todayIso,
          matchedTxId: newTrans.id,
        };
      });
    });

    setSelectedDebtCustomer(null);
    setPayAmountInput(0);
    alert("Đã ghi nhận thanh toán " + amount.toLocaleString('vi-VN') + " VND cho khách hàng " + selectedDebtCustomer.name + "!");
  };

  // Create new invoice directly from Invoice Dashboard
  const handleCreateInvoice = (invoice: InvoiceRecord) => {
    setInvoices(prev => [invoice, ...prev]);
    setCustomers(prev =>
      prev.map(c => {
        if (c.id !== invoice.customerId) return c;
        const newTotalInvoiced = c.totalInvoiced + invoice.totalAmount;
        const newTotalPaid = c.totalPaid + invoice.paidAmount;
        const newDebt = Math.max(0, c.debt + invoice.remainingAmount);
        return {
          ...c,
          totalInvoiced: newTotalInvoiced,
          totalPaid: newTotalPaid,
          debt: newDebt,
          status: newDebt === 0 ? 'PAID' : 'DEBT',
          lastPaymentDate: invoice.paidAmount > 0 ? new Date().toLocaleDateString('vi-VN') : c.lastPaymentDate,
        };
      })
    );
  };

  // Record payment on a specific invoice from Invoice Dashboard
  const handlePayInvoice = (
    invoiceId: string,
    amount: number,
    method: 'MB_BANK' | 'CASH',
    note: string
  ) => {
    const target = invoices.find(i => i.id === invoiceId);
    if (!target || amount <= 0) return;

    const applied = Math.min(amount, target.remainingAmount);
    const todayIso = new Date().toISOString().slice(0, 10);
    const txId = `${method === 'MB_BANK' ? 'MB' : 'CASH'}-${Date.now().toString().slice(-6)}`;

    setInvoices(prev =>
      prev.map(inv => {
        if (inv.id !== invoiceId) return inv;
        const newPaid = inv.paidAmount + applied;
        const newRem = Math.max(0, inv.totalAmount - newPaid);
        return {
          ...inv,
          paidAmount: newPaid,
          remainingAmount: newRem,
          status: computeInvoiceStatus(inv.totalAmount, newPaid, inv.dueDate),
          paymentDate: todayIso,
          paymentMethod: method,
          matchedTxId: txId,
        };
      })
    );

    setCustomers(prev =>
      prev.map(c => {
        if (c.id !== target.customerId) return c;
        const newPaid = c.totalPaid + applied;
        const newDebt = Math.max(0, c.debt - applied);
        return {
          ...c,
          totalPaid: newPaid,
          debt: newDebt,
          status: newDebt === 0 ? 'PAID' : 'DEBT',
          lastPaymentDate: new Date().toLocaleDateString('vi-VN'),
        };
      })
    );

    const newTrans: MBTransaction = {
      id: txId,
      transDate: new Date().toLocaleDateString('vi-VN') + ' ' + new Date().toLocaleTimeString('vi-VN'),
      type: 'IN',
      amount: applied,
      balance: mbBalance + applied,
      counterName: target.customerName,
      remark: note || `${target.customerCode} THANH TOAN HD ${target.invoiceNo}`,
      matchedCustomerCode: target.customerCode,
      matchedCustomerName: target.customerName,
      matchedStatus: 'MATCHED',
    };
    setMbTransactions(prev => [newTrans, ...prev]);
    if (method === 'MB_BANK') {
      setMbBalance(prev => prev + applied);
    }
  };

  // Reset saved localStorage data back to server baseline
  const handleResetDemoData = () => {
    if (!serverBaseline) return;
    if (!confirm('Khôi phục dữ liệu Hóa đơn, Khách hàng & MB Bank về mốc gốc ban đầu?')) return;
    localStorage.removeItem('vnpis_pos_customers_v1');
    localStorage.removeItem('vnpis_pos_invoices_v1');
    localStorage.removeItem('vnpis_pos_mb_tx_v1');
    setCustomers(serverBaseline.customers);
    setMbTransactions(serverBaseline.mbTransactions);
    setInvoices(serverBaseline.invoices);
    setMbBalance(serverBaseline.mbBalance);
  };

  // MB Bank Casso real-time sync & automatic invoice/customer reconciliation
  const handleSyncMBBank = async () => {
    setMbSyncing(true);
    let syncedBalance = mbBalance;
    let newTxCount = 0;
    let matchedCount = 0;

    try {
      const res = await fetch('/api/mbbank/sync');
      const payload = await res.json();
      const rawRecords = Array.isArray(payload?.data?.records)
        ? payload.data.records
        : Array.isArray(payload?.data)
        ? payload.data
        : [];

      if (rawRecords.length > 0) {
        const latest = rawRecords[0];
        const parsedBalance = parseFloat(latest.cusum_balance || latest.balance);
        if (!Number.isNaN(parsedBalance) && parsedBalance > 0) {
          syncedBalance = parsedBalance;
          setMbBalance(parsedBalance);
        }

        const existingIds = new Set(mbTransactions.map(t => t.id));
        const incomingTxs: MBTransaction[] = [];

        for (const r of rawRecords) {
          const txId = String(r.tid || r.id || `CASSO-${r.when || Date.now()}`);
          if (existingIds.has(txId)) continue;

          const rawAmount = Number(r.amount) || 0;
          const isIn = rawAmount >= 0;
          const absAmount = Math.abs(rawAmount);
          const remark = String(r.description || r.remark || '');
          const counterName = String(r.corresponsiveName || r.counterName || 'Giao dịch MB Bank');
          const matchedCust = isIn ? matchCustomerFromRemark(remark, counterName, customers) : undefined;

          const txObj: MBTransaction = {
            id: txId,
            transDate: String(r.when || new Date().toLocaleString('vi-VN')),
            type: isIn ? 'IN' : 'OUT',
            amount: absAmount,
            balance: parseFloat(r.cusum_balance || r.balance) || syncedBalance,
            counterName,
            remark,
            matchedCustomerCode: matchedCust?.code,
            matchedCustomerName: matchedCust?.name,
            matchedStatus: !isIn ? 'EXPENSE' : matchedCust ? 'MATCHED' : 'PENDING',
          };

          incomingTxs.push(txObj);
          newTxCount++;
          if (matchedCust && isIn) {
            matchedCount++;
            const payDateIso = normalizeToIsoDate(txObj.transDate);
            setInvoices(prev => {
              let left = absAmount;
              return prev.map(inv => {
                if (inv.customerId !== matchedCust.id || inv.remainingAmount <= 0 || left <= 0) {
                  return inv;
                }
                const apply = Math.min(left, inv.remainingAmount);
                left -= apply;
                const newPaid = inv.paidAmount + apply;
                const newRem = Math.max(0, inv.totalAmount - newPaid);
                return {
                  ...inv,
                  paidAmount: newPaid,
                  remainingAmount: newRem,
                  status: computeInvoiceStatus(inv.totalAmount, newPaid, inv.dueDate),
                  paymentDate: payDateIso,
                  paymentMethod: 'MB_BANK',
                  matchedTxId: txId,
                };
              });
            });

            setCustomers(prev =>
              prev.map(c => {
                if (c.id !== matchedCust.id) return c;
                const applyDebt = Math.min(absAmount, c.debt);
                const newPaid = c.totalPaid + applyDebt;
                const newDebt = Math.max(0, c.debt - applyDebt);
                return {
                  ...c,
                  totalPaid: newPaid,
                  debt: newDebt,
                  status: newDebt === 0 ? 'PAID' : 'DEBT',
                  lastPaymentDate: new Date().toLocaleDateString('vi-VN'),
                };
              })
            );
          }
        }

        if (incomingTxs.length > 0) {
          setMbTransactions(prev => [...incomingTxs, ...prev]);
        }
      }
    } catch (e) {
      // Keep current balance on network error
    } finally {
      setMbSyncing(false);
      alert(
        `Đồng bộ MB Bank (Casso) hoàn tất!\n• Số dư hiện tại: ${syncedBalance.toLocaleString('vi-VN')} VNĐ\n• Giao dịch mới: ${newTxCount}\n• Tự động đối soát công nợ KH: ${matchedCount}`
      );
    }
  };

  const filteredMbTransactions = useMemo(() => {
    return mbTransactions.filter(t => {
      const matchSearch = t.remark.toLowerCase().includes(mbSearch.toLowerCase()) ||
                          t.counterName.toLowerCase().includes(mbSearch.toLowerCase()) ||
                          t.id.toLowerCase().includes(mbSearch.toLowerCase());
      const matchType = mbTypeFilter === 'ALL' || t.type === mbTypeFilter;
      return matchSearch && matchType;
    });
  }, [mbTransactions, mbSearch, mbTypeFilter]);

  // LOGIN SCREEN (Server-side Email + PIN + Face ID / Windows Hello WebAuthn)
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 relative overflow-hidden font-sans">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="w-full max-w-md bg-slate-900/85 border border-slate-800 backdrop-blur-xl rounded-2xl p-8 shadow-2xl z-10">
          <div className="text-center mb-7">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 text-white shadow-lg shadow-blue-500/30 mb-4">
              <ShieldCheck size={32} />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              VNPIS Internal Portal
            </h1>
            <p className="text-xs text-slate-400 mt-1.5">
              Khu vực bảo mật nội bộ • Xác thực Email + Mã PIN / Khuôn mặt
            </p>
          </div>

          <form onSubmit={handleLoginPin} className="space-y-4">
            {loginError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
                <AlertTriangle size={16} className="shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Email quản trị
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
                <input
                  type="email"
                  required
                  autoComplete="username"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  placeholder="Nhập email quản trị"
                  value={loginEmail}
                  onChange={e => setLoginEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Mã PIN bảo mật
              </label>
              <div className="relative">
                <KeyRound size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
                <input
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={8}
                  required
                  autoComplete="current-password"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-11 py-3 text-sm tracking-[0.35em] text-white placeholder-slate-500 placeholder:tracking-normal focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  placeholder="Nhập mã PIN"
                  value={loginPin}
                  onChange={e => setLoginPin(e.target.value.replace(/\D/g, ''))}
                />
                <button
                  type="button"
                  onClick={() => setShowPin(prev => !prev)}
                  className="absolute right-3 top-3 text-slate-500 hover:text-slate-300"
                  title={showPin ? 'Ẩn mã PIN' : 'Hiện mã PIN'}
                >
                  {showPin ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 disabled:opacity-60 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 transition-all transform active:scale-95 flex items-center justify-center gap-2"
            >
              <Lock size={17} />
              <span>{authLoading ? 'Đang xác thực...' : 'Đăng nhập bằng Mã PIN'}</span>
            </button>
          </form>

          {/* FACE ID / WINDOWS HELLO LOGIN */}
          <div className="mt-5 pt-5 border-t border-slate-800 space-y-3">
            {hasPasskey ? (
              <button
                type="button"
                onClick={handleLoginFaceId}
                disabled={authLoading}
                className="w-full py-3.5 px-4 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-semibold rounded-xl transition-all flex items-center justify-center gap-2.5 disabled:opacity-60"
              >
                <ScanFace size={20} />
                <span>Đăng nhập bằng Khuôn mặt / Face ID</span>
              </button>
            ) : (
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2.5">
                <ScanFace size={18} className="text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  {faceIdSupported
                    ? 'Thiết bị hỗ trợ Khuôn mặt / Face ID / Windows Hello. Hãy đăng nhập bằng Mã PIN lần đầu rồi bấm nút "Bật Face ID" ở góc trên để kích hoạt.'
                    : 'Đăng nhập bằng Email & Mã PIN. Dữ liệu chỉ được tải từ máy chủ sau khi xác thực thành công.'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col">
      {/* HEADER NAVBAR */}
      <header className="bg-slate-900/90 border-b border-slate-800 sticky top-0 z-40 backdrop-blur-md px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-white font-bold shadow-md shadow-blue-500/20">
              VNPIS
            </div>
            <div>
              <h1 className="font-bold text-base text-white tracking-wide">VNPIS POS System</h1>
              <p className="text-xs text-blue-400 flex items-center gap-1 font-medium">
                <CheckCircle2 size={12} /> Cập nhật dữ liệu: Tháng 07/2026
              </p>
            </div>
          </div>

          {/* MAIN TABS */}
          <nav className="hidden md:flex items-center gap-1 ml-6 bg-slate-950/60 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('DASHBOARD')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                activeTab === 'DASHBOARD'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <BarChart3 size={15} /> Dashboard HĐ
            </button>
            <button
              onClick={() => setActiveTab('POS')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                activeTab === 'POS'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <ShoppingCart size={15} /> Bán Hàng (POS)
            </button>
            <button
              onClick={() => setActiveTab('INVENTORY')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                activeTab === 'INVENTORY'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Package size={15} /> Quản Lý Tồn Kho
              {lowStockProducts.length > 0 && (
                <span className="bg-amber-500 text-slate-950 px-1.5 py-0.5 rounded-full text-[10px] font-bold">
                  {lowStockProducts.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('DEBT')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                activeTab === 'DEBT'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Users size={15} /> Công Nợ Khách Hàng
              {debtCustomersCount > 0 && (
                <span className="bg-red-500 text-white px-1.5 py-0.5 rounded-full text-[10px] font-bold">
                  {debtCustomersCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('MB_BANK')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                activeTab === 'MB_BANK'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Landmark size={15} /> Kết Nối MB Bank
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            </button>
          </nav>
        </div>

        {/* USER PROFILE, FACE ID & LOGOUT */}
        <div className="flex items-center gap-3">
          {faceIdSupported && (
            hasPasskey ? (
              <button
                onClick={handleDisableFaceId}
                disabled={passkeyBusy}
                className="px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all"
                title="Face ID / Khuôn mặt đang bật trên thiết bị này (bấm để tắt)"
              >
                <ScanFace size={15} />
                <span className="hidden lg:inline">Face ID: Bật</span>
              </button>
            ) : (
              <button
                onClick={handleRegisterFaceId}
                disabled={passkeyBusy}
                className="px-3 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all"
                title="Kích hoạt đăng nhập bằng Khuôn mặt / Face ID / Windows Hello cho thiết bị này"
              >
                <ScanFace size={15} />
                <span className="hidden lg:inline">{passkeyBusy ? 'Đang kích hoạt...' : 'Bật Face ID'}</span>
              </button>
            )
          )}
          <div className="text-right hidden sm:block">
            <div className="text-xs font-bold text-white flex items-center gap-1.5 justify-end">
              <ShieldCheck size={14} className="text-blue-400" />
              {currentUser.email}
            </div>
            <div className="text-[11px] text-slate-400">
              Bảo mật: <span className="text-cyan-400 font-semibold">{currentUser.authMethod === 'FACE_ID' ? 'Khuôn mặt / Face ID' : 'Mã PIN'}</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 border border-slate-700 transition-all"
            title="Đăng xuất"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* MOBILE NAV */}
      <div className="md:hidden flex items-center justify-around bg-slate-900 border-b border-slate-800 p-2 text-xs overflow-x-auto gap-1">
        <button
          onClick={() => setActiveTab('DASHBOARD')}
          className={`p-2 rounded-lg font-semibold flex items-center gap-1 shrink-0 ${
            activeTab === 'DASHBOARD' ? 'bg-blue-600 text-white' : 'text-slate-400'
          }`}
        >
          <BarChart3 size={14} /> Dashboard
        </button>
        <button
          onClick={() => setActiveTab('POS')}
          className={`p-2 rounded-lg font-semibold flex items-center gap-1 shrink-0 ${
            activeTab === 'POS' ? 'bg-blue-600 text-white' : 'text-slate-400'
          }`}
        >
          <ShoppingCart size={14} /> POS
        </button>
        <button
          onClick={() => setActiveTab('INVENTORY')}
          className={`p-2 rounded-lg font-semibold flex items-center gap-1 ${
            activeTab === 'INVENTORY' ? 'bg-blue-600 text-white' : 'text-slate-400'
          }`}
        >
          <Package size={14} /> Tồn kho
        </button>
        <button
          onClick={() => setActiveTab('DEBT')}
          className={`p-2 rounded-lg font-semibold flex items-center gap-1 ${
            activeTab === 'DEBT' ? 'bg-blue-600 text-white' : 'text-slate-400'
          }`}
        >
          <Users size={14} /> Công nợ
        </button>
        <button
          onClick={() => setActiveTab('MB_BANK')}
          className={`p-2 rounded-lg font-semibold flex items-center gap-1 ${
            activeTab === 'MB_BANK' ? 'bg-blue-600 text-white' : 'text-slate-400'
          }`}
        >
          <Landmark size={14} /> MB Bank
        </button>
      </div>

      {/* MAIN CONTAINER */}
      <main className="flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto space-y-6">

        {/* 0. INVOICE & PAYMENT DASHBOARD TAB */}
        {activeTab === 'DASHBOARD' && (
          <InvoiceDashboardTab
            invoices={invoices}
            customers={customers}
            mbTransactions={mbTransactions}
            mbBalance={mbBalance}
            mbSyncing={mbSyncing}
            onSyncMBBank={handleSyncMBBank}
            onCreateInvoice={handleCreateInvoice}
            onPayInvoice={handlePayInvoice}
            onResetDemoData={handleResetDemoData}
          />
        )}

        {/* 1. POS TAB */}
        {activeTab === 'POS' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* PRODUCTS SELECTION AREA */}
            <div className="lg:col-span-2 space-y-4">
              {/* SEARCH & FILTERS */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-3 text-slate-500" size={18} />
                  <input
                    type="text"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    placeholder="Tìm theo tên sản phẩm hoặc mã SKU (Mực in, Dung môi, Đầu in...)"
                    value={posSearch}
                    onChange={e => setPosSearch(e.target.value)}
                  />
                </div>
                <select
                  className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  value={invCategoryFilter}
                  onChange={e => setInvCategoryFilter(e.target.value)}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat === 'ALL' ? 'Tất cả danh mục' : cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* PRODUCTS GRID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredProducts.map(prod => (
                  <div
                    key={prod.id}
                    className="bg-slate-900/80 border border-slate-800 hover:border-blue-500/50 rounded-2xl p-4 transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/10 flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-800 text-slate-400">
                          {prod.sku}
                        </span>
                        <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                          prod.stock <= 10 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400'
                        }`}>
                          Tồn: {prod.stock} {prod.unit}
                        </span>
                      </div>
                      <h3 className="font-semibold text-sm text-slate-100 group-hover:text-blue-400 transition-colors line-clamp-2 mb-1">
                        {prod.name}
                      </h3>
                      <p className="text-xs text-slate-400 mb-3">{prod.category}</p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
                      <div>
                        <div className="text-xs text-slate-500">Đơn giá</div>
                        <div className="text-base font-bold text-cyan-400">
                          {prod.price.toLocaleString('vi-VN')} đ
                        </div>
                      </div>
                      <button
                        onClick={() => addToCart(prod)}
                        className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium shadow-md shadow-blue-600/30 transition-all transform active:scale-95 flex items-center justify-center"
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CART & CHECKOUT PANEL */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between h-full space-y-4">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <ShoppingCart className="text-blue-400" size={20} />
                    <h2 className="font-bold text-base text-white">Giỏ Hàng Đơn Hàng</h2>
                  </div>
                  <span className="bg-blue-600/20 text-blue-400 text-xs px-2.5 py-1 rounded-full font-bold">
                    {cart.reduce((a, b) => a + b.qty, 0)} món
                  </span>
                </div>

                {/* CUSTOMER SELECTOR */}
                <div className="my-4 space-y-2">
                  <label className="block text-xs font-semibold text-slate-400">Khách Hàng Đơn Hàng</label>
                  <select
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    value={selectedCustomerId}
                    onChange={e => setSelectedCustomerId(e.target.value)}
                  >
                    <option value="">-- Khách Lẻ (Thanh toán ngay) --</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.code} - {c.name} {c.debt > 0 ? `(Nợ: ${c.debt.toLocaleString('vi-VN')}đ)` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {/* CART ITEMS LIST */}
                <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                  {cart.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 text-sm">
                      <ShoppingCart size={40} className="mx-auto mb-2 opacity-30" />
                      Chưa có sản phẩm nào trong giỏ
                    </div>
                  ) : (
                    cart.map(item => (
                      <div key={item.productId} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                        <div className="flex-1 min-w-0 mr-2">
                          <h4 className="text-xs font-semibold text-slate-200 truncate">{item.name}</h4>
                          <div className="text-[11px] text-cyan-400 font-medium">
                            {item.price.toLocaleString('vi-VN')} đ
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg">
                            <button
                              onClick={() => updateCartQty(item.productId, item.qty - 1)}
                              className="px-2 py-1 text-slate-400 hover:text-white"
                            >
                              -
                            </button>
                            <span className="px-2 text-xs font-bold text-white">{item.qty}</span>
                            <button
                              onClick={() => updateCartQty(item.productId, item.qty + 1)}
                              className="px-2 py-1 text-slate-400 hover:text-white"
                            >
                              +
                            </button>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.productId)}
                            className="text-slate-500 hover:text-red-400 p-1"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* PAYMENT SUMMARY */}
              <div className="pt-4 border-t border-slate-800 space-y-3">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Tạm tính:</span>
                  <span className="font-semibold text-white">{subtotalCart.toLocaleString('vi-VN')} đ</span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Chiết khấu (%):</span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="w-16 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-right text-xs text-white"
                    value={discountPercent}
                    onChange={e => setDiscountPercent(Math.max(0, Math.min(100, Number(e.target.value))))}
                  />
                </div>
                <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-slate-800">
                  <span>Tổng thanh toán:</span>
                  <span className="text-cyan-400">{grandTotalCart.toLocaleString('vi-VN')} đ</span>
                </div>

                {/* PAYMENT OPTIONS */}
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    onClick={() => setPaymentMethod('MB_BANK')}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                      paymentMethod === 'MB_BANK'
                        ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                        : 'border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <Landmark size={14} /> Chuyển khoản MB
                  </button>
                  <button
                    onClick={() => setPaymentMethod('CASH')}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                      paymentMethod === 'CASH'
                        ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                        : 'border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <BanknoteIcon size={14} /> Tiền mặt
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setPaymentStatus('PAID')}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                      paymentStatus === 'PAID'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                        : 'border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <CheckCircle2 size={14} /> Đã thanh toán
                  </button>
                  <button
                    onClick={() => setPaymentStatus('DEBT')}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                      paymentStatus === 'DEBT'
                        ? 'bg-red-500/20 border-red-500 text-red-400'
                        : 'border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <Clock size={14} /> Ghi nợ công nợ
                  </button>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={cart.length === 0}
                  className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2"
                >
                  <Receipt size={18} /> HOÀN TẤT ĐƠN HÀNG
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. INVENTORY TAB */}
        {activeTab === 'INVENTORY' && (
          <div className="space-y-6">
            {/* STATS CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase">Tổng Mẫu Mã Tồn Kho</span>
                  <Boxes className="text-blue-400" size={20} />
                </div>
                <div className="text-2xl font-bold text-white">{products.length} sản phẩm</div>
                <div className="text-xs text-slate-500 mt-1">Gồm Mực in, Dung môi, Đầu in</div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase">Tổng Số Lượng Tồn</span>
                  <Package className="text-cyan-400" size={20} />
                </div>
                <div className="text-2xl font-bold text-cyan-400">{totalStockItems.toLocaleString('vi-VN')} món</div>
                <div className="text-xs text-slate-500 mt-1">Cập nhật đến Tháng 07/2026</div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase">Giá Trị Tồn (Giá Vốn)</span>
                  <DollarSign className="text-emerald-400" size={20} />
                </div>
                <div className="text-2xl font-bold text-emerald-400">{totalStockCostValue.toLocaleString('vi-VN')} đ</div>
                <div className="text-xs text-slate-500 mt-1">Giá bán: {totalStockSellValue.toLocaleString('vi-VN')} đ</div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase">Cảnh Báo Hàng Sắp Hết</span>
                  <AlertTriangle className="text-amber-400" size={20} />
                </div>
                <div className="text-2xl font-bold text-amber-400">{lowStockProducts.length} sản phẩm</div>
                <div className="text-xs text-amber-500/80 mt-1">Tồn kho dưới 10 đơn vị</div>
              </div>
            </div>

            {/* INVENTORY TABLE TOOLBAR */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="flex flex-1 gap-3 w-full">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-3 text-slate-500" size={18} />
                  <input
                    type="text"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    placeholder="Tìm theo SKU hoặc tên vật tư tồn kho..."
                    value={invSearch}
                    onChange={e => setInvSearch(e.target.value)}
                  />
                </div>
                <select
                  className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  value={invCategoryFilter}
                  onChange={e => setInvCategoryFilter(e.target.value)}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat === 'ALL' ? 'Tất cả danh mục' : cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                <button
                  onClick={() => setShowLowStockOnly(!showLowStockOnly)}
                  className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
                    showLowStockOnly
                      ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                      : 'border-slate-800 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <Filter size={15} /> Chỉ xem hàng sắp hết ({lowStockProducts.length})
                </button>
                <button
                  onClick={() => setShowAddProductModal(true)}
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-xs flex items-center gap-2 shadow-md shadow-blue-500/20"
                >
                  <Plus size={16} /> Nhập Vật Tư Mới
                </button>
              </div>
            </div>

            {/* INVENTORY TABLE */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-950/80 border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      <th className="p-4">Mã SKU</th>
                      <th className="p-4">Tên Vật Tư / Sản Phẩm</th>
                      <th className="p-4">Danh Mục</th>
                      <th className="p-4">Đơn Vị</th>
                      <th className="p-4 text-right">Giá Vốn (VNĐ)</th>
                      <th className="p-4 text-right">Giá Bán (VNĐ)</th>
                      <th className="p-4 text-center">Tồn Kho (07/2026)</th>
                      <th className="p-4 text-right">Tổng Giá Trị</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-sm">
                    {filteredInventoryProducts.map(p => (
                      <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-4 font-mono text-xs text-blue-400 font-semibold">{p.sku}</td>
                        <td className="p-4 font-semibold text-slate-100">{p.name}</td>
                        <td className="p-4 text-xs text-slate-400">{p.category}</td>
                        <td className="p-4 text-xs text-slate-300">{p.unit}</td>
                        <td className="p-4 text-right text-slate-400">{p.costPrice.toLocaleString('vi-VN')} đ</td>
                        <td className="p-4 text-right text-cyan-400 font-medium">{p.price.toLocaleString('vi-VN')} đ</td>
                        <td className="p-4 text-center">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                            p.stock <= 10
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-emerald-500/10 text-emerald-400'
                          }`}>
                            {p.stock <= 10 && <AlertTriangle size={13} />}
                            {p.stock} {p.unit}
                          </span>
                        </td>
                        <td className="p-4 text-right font-bold text-emerald-400">
                          {(p.stock * p.price).toLocaleString('vi-VN')} đ
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 3. DEBT MANAGEMENT TAB */}
        {activeTab === 'DEBT' && (
          <div className="space-y-6">
            {/* STATS OVERVIEW */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase">Tổng Công Nợ Cần Thu</span>
                  <TrendingUp className="text-red-400" size={20} />
                </div>
                <div className="text-3xl font-bold text-red-400">{totalReceivables.toLocaleString('vi-VN')} đ</div>
                <div className="text-xs text-slate-500 mt-1">Cần theo dõi thu hồi từ khách hàng</div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase">Tổng Doanh Số Đã Phát Sinh</span>
                  <DollarSign className="text-cyan-400" size={20} />
                </div>
                <div className="text-3xl font-bold text-cyan-400">{totalInvoicedSum.toLocaleString('vi-VN')} đ</div>
                <div className="text-xs text-slate-500 mt-1">Tất cả hợp đồng / hóa đơn</div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold uppercase">Đã Thu Qua MB Bank</span>
                  <CheckCircle2 className="text-emerald-400" size={20} />
                </div>
                <div className="text-3xl font-bold text-emerald-400">{totalPaidSum.toLocaleString('vi-VN')} đ</div>
                <div className="text-xs text-slate-500 mt-1">Số dư MB Bank hiện tại: {mbBalance.toLocaleString('vi-VN')} đ</div>
              </div>
            </div>

            {/* DEBT SEARCH & FILTER */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="flex flex-1 gap-3 w-full">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-3 text-slate-500" size={18} />
                  <input
                    type="text"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    placeholder="Tìm theo Mã KH, Tên Công ty, Mã Số Thuế..."
                    value={debtSearch}
                    onChange={e => setDebtSearch(e.target.value)}
                  />
                </div>
                <select
                  className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  value={debtStatusFilter}
                  onChange={e => setDebtStatusFilter(e.target.value as any)}
                >
                  <option value="ALL">Tất cả khách hàng</option>
                  <option value="DEBT">Chưa trả / Còn nợ</option>
                  <option value="PAID">Đã thanh toán hết</option>
                </select>
              </div>

              <button
                onClick={() => setShowAddCustomerModal(true)}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-xs flex items-center gap-2 shadow-md shadow-blue-500/20"
              >
                <UserPlus size={16} /> Thêm Khách Hàng Mới
              </button>
            </div>

            {/* DEBT CUSTOMER TABLE */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-950/80 border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      <th className="p-4">Mã KH</th>
                      <th className="p-4">Tên Công Ty / Khách Hàng</th>
                      <th className="p-4">Mã Số Thuế</th>
                      <th className="p-4 text-right">Tổng Phát Sinh</th>
                      <th className="p-4 text-right">Đã Thanh Toán</th>
                      <th className="p-4 text-right">Công Nợ Còn Lại</th>
                      <th className="p-4 text-center">Trạng Thái</th>
                      <th className="p-4 text-center">Thao Tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-sm">
                    {filteredCustomers.map(c => (
                      <tr key={c.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-4 font-mono text-xs text-blue-400 font-bold">{c.code}</td>
                        <td className="p-4 font-semibold text-slate-100">
                          <div>{c.name}</div>
                          <div className="text-xs text-slate-500 font-normal">{c.address}</div>
                        </td>
                        <td className="p-4 font-mono text-xs text-slate-400">{c.taxId || 'N/A'}</td>
                        <td className="p-4 text-right font-medium text-slate-300">
                          {c.totalInvoiced.toLocaleString('vi-VN')} đ
                        </td>
                        <td className="p-4 text-right font-medium text-emerald-400">
                          {c.totalPaid.toLocaleString('vi-VN')} đ
                        </td>
                        <td className="p-4 text-right font-bold text-red-400">
                          {c.debt > 0 ? `${c.debt.toLocaleString('vi-VN')} đ` : '0 đ'}
                        </td>
                        <td className="p-4 text-center">
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                            c.debt > 0
                              ? 'bg-red-500/10 text-red-400 border border-red-500/30'
                              : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          }`}>
                            {c.debt > 0 ? (
                              <>
                                <Clock size={13} /> CÒN NỢ
                              </>
                            ) : (
                              <>
                                <CheckCircle2 size={13} /> ĐÃ TRẢ HẾT
                              </>
                            )}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          {c.debt > 0 ? (
                            <button
                              onClick={() => {
                                setSelectedDebtCustomer(c);
                                setPayAmountInput(c.debt);
                              }}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-md transition-all flex items-center gap-1 mx-auto"
                            >
                              <CreditCard size={14} /> Thu Nợ / Gạch
                            </button>
                          ) : (
                            <span className="text-xs text-slate-500 italic">Hoàn tất</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 4. MB BANK INTEGRATION TAB */}
        {activeTab === 'MB_BANK' && (
          <div className="space-y-6">
            {/* MB BANK ACCOUNT BANNER */}
            <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 border border-blue-800/40 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
              <div className="absolute right-0 top-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400 shadow-xl">
                    <Landmark size={36} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold text-white">Tài Khoản MB BANK (Công ty TNHH VNPIS)</h2>
                      <span className="bg-emerald-500/20 text-emerald-400 text-xs px-2.5 py-0.5 rounded-full font-semibold border border-emerald-500/30 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span> Live Connected
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 font-mono mt-1">
                      Số TK: <span className="text-cyan-400 font-bold">660902840344</span> | Ngân hàng TMCP Quân Đội
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full md:w-auto">
                  <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl text-right flex-1 sm:flex-none min-w-[200px]">
                    <div className="text-xs text-slate-400 font-medium flex items-center justify-end gap-1">
                      <span>Số dư khả dụng thực tế</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" title="Real-time Live"></span>
                    </div>
                    <div className="text-2xl font-bold text-emerald-400">{mbBalance.toLocaleString('vi-VN')} đ</div>
                  </div>
                  <div className="flex flex-col gap-2 w-full sm:w-auto">
                    <button
                      onClick={handleSyncMBBank}
                      disabled={mbSyncing}
                      className="py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 text-xs w-full"
                    >
                      <RefreshCw size={16} className={mbSyncing ? 'animate-spin' : ''} />
                      <span>{mbSyncing ? 'Đang đồng bộ...' : 'Đồng Bộ MB Bank API'}</span>
                    </button>
                    <button
                      onClick={() => alert('Webhook Real-time Endpoint: https://vnpis.com/api/mbbank/webhook\\n\\nTài khoản MB Bank 660902840344 đã sẵn sàng nhận biến động số dư tức thì (<3s)!')}
                      className="py-2 px-4 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-400 font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 text-xs w-full"
                    >
                      <CheckCircle2 size={14} /> Cấu hình Webhook Real-time
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* SEARCH & TRANSACTION FILTERS */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="flex flex-1 gap-3 w-full">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-3 text-slate-500" size={18} />
                  <input
                    type="text"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    placeholder="Tìm theo nội dung chuyển khoản, tên khách hàng, mã giao dịch MB..."
                    value={mbSearch}
                    onChange={e => setMbSearch(e.target.value)}
                  />
                </div>
                <select
                  className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  value={mbTypeFilter}
                  onChange={e => setMbTypeFilter(e.target.value as any)}
                >
                  <option value="ALL">Tất cả giao dịch</option>
                  <option value="IN">Tiền vào (Khách thanh toán)</option>
                  <option value="OUT">Tiền ra (Chi phí / Vật tư)</option>
                </select>
              </div>
            </div>

            {/* MB BANK TRANSACTIONS TABLE */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex justify-between items-center">
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <FileSpreadsheet className="text-blue-400" size={18} />
                  Nhật Ký Giao Dịch Ngân Hàng MB Bank (07/2026)
                </h3>
                <span className="text-xs text-slate-400">Hiển thị {filteredMbTransactions.length} giao dịch</span>
              </div>
              <div className="overflow-x-auto max-h-[500px]">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-slate-950 border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase">
                    <tr>
                      <th className="p-4">Thời Gian</th>
                      <th className="p-4">Mã GD MB</th>
                      <th className="p-4">Đối Tác Chuyển / Nhận</th>
                      <th className="p-4">Nội Dung Chuyển Khoản</th>
                      <th className="p-4 text-right">Số Tiền (VNĐ)</th>
                      <th className="p-4 text-center">Khớp Công Nợ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-sm">
                    {filteredMbTransactions.map(t => (
                      <tr key={t.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-4 text-xs font-mono text-slate-400">{t.transDate}</td>
                        <td className="p-4 font-mono text-xs text-blue-400 font-semibold">{t.id}</td>
                        <td className="p-4 font-semibold text-slate-200">
                          <div>{t.counterName || 'Khách hàng MB'}</div>
                          {t.matchedCustomerName && (
                            <div className="text-xs text-emerald-400 font-normal flex items-center gap-1 mt-0.5">
                              <CheckCircle2 size={12} /> {t.matchedCustomerName}
                            </div>
                          )}
                        </td>
                        <td className="p-4 text-xs text-slate-300 max-w-xs truncate">{t.remark}</td>
                        <td className="p-4 text-right font-bold">
                          <span className={t.type === 'IN' ? 'text-emerald-400' : 'text-red-400'}>
                            {t.type === 'IN' ? '+' : '-'}{t.amount.toLocaleString('vi-VN')} đ
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          {t.type === 'IN' ? (
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              t.matchedStatus === 'MATCHED'
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            }`}>
                              {t.matchedStatus === 'MATCHED' ? 'Đã Gạch Nợ' : 'Chờ Khớp'}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-500">Chi phí</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODAL: THU NỢ KHÁCH HÀNG */}
      {selectedDebtCustomer && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <CreditCard className="text-emerald-400" size={20} />
                Ghi Nhận Thanh Toán Công Nợ
              </h3>
              <button
                onClick={() => setSelectedDebtCustomer(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <div className="text-slate-400">Khách hàng:</div>
                <div className="font-bold text-sm text-white">{selectedDebtCustomer.name}</div>
                <div className="text-slate-400">Mã KH: <span className="text-cyan-400 font-mono">{selectedDebtCustomer.code}</span> | MST: {selectedDebtCustomer.taxId}</div>
              </div>

              <div className="flex justify-between text-sm py-1">
                <span className="text-slate-400">Công nợ hiện tại:</span>
                <span className="font-bold text-red-400">{selectedDebtCustomer.debt.toLocaleString('vi-VN')} đ</span>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Số tiền thu (Khách trả qua MB Bank / Tiền mặt)
                </label>
                <input
                  type="number"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-base font-bold text-emerald-400 focus:outline-none focus:border-emerald-500"
                  value={payAmountInput}
                  onChange={e => setPayAmountInput(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setSelectedDebtCustomer(null)}
                className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-xs"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleRecordPayment}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs shadow-lg shadow-emerald-600/30"
              >
                Xác Nhận Thu Nợ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: THÊM VẬT TƯ MỚI */}
      {showAddProductModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white">Nhập Thêm Vật Tư Tồn Kho Mới</h3>
              <button onClick={() => setShowAddProductModal(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Mã SKU</label>
                <input
                  type="text"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  placeholder="VNPIS-INK-99"
                  value={newProduct.sku}
                  onChange={e => setNewProduct({ ...newProduct, sku: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Tên Vật Tư / Sản Phẩm</label>
                <input
                  type="text"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  placeholder="Mực in Pad..."
                  value={newProduct.name}
                  onChange={e => setNewProduct({ ...newProduct, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Danh Mục</label>
                <select
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  value={newProduct.category}
                  onChange={e => setNewProduct({ ...newProduct, category: e.target.value })}
                >
                  <option value="Mực in công nghiệp">Mực in công nghiệp</option>
                  <option value="Mực in UV">Mực in UV</option>
                  <option value="Dung môi & Phụ gia">Dung môi & Phụ gia</option>
                  <option value="Vật tư & Linh kiện">Vật tư & Linh kiện</option>
                  <option value="Dịch vụ & Sửa chữa">Dịch vụ & Sửa chữa</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Đơn Vị Tính</label>
                <input
                  type="text"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  placeholder="Kg, Lít, Cái..."
                  value={newProduct.unit}
                  onChange={e => setNewProduct({ ...newProduct, unit: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Giá Vốn (đ)</label>
                <input
                  type="number"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  value={newProduct.costPrice}
                  onChange={e => setNewProduct({ ...newProduct, costPrice: Number(e.target.value) })}
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Giá Bán (đ)</label>
                <input
                  type="number"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  value={newProduct.price}
                  onChange={e => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
                />
              </div>

              <div className="col-span-2">
                <label className="block text-slate-400 mb-1">Số Lượng Tồn Kho Ban Đầu</label>
                <input
                  type="number"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-bold"
                  value={newProduct.stock}
                  onChange={e => setNewProduct({ ...newProduct, stock: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowAddProductModal(false)}
                className="flex-1 py-2.5 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
              >
                Hủy
              </button>
              <button
                onClick={() => {
                  if (!newProduct.name || !newProduct.sku) return alert('Vui lòng nhập tên và mã SKU!');
                  const prodObj: Product = {
                    id: Date.now().toString(),
                    sku: newProduct.sku || '',
                    name: newProduct.name || '',
                    category: newProduct.category || 'Mực in công nghiệp',
                    unit: newProduct.unit || 'Kg',
                    costPrice: newProduct.costPrice || 0,
                    price: newProduct.price || 0,
                    stock: newProduct.stock || 0
                  };
                  setProducts(prev => [prodObj, ...prev]);
                  setShowAddProductModal(false);
                  alert('Thêm vật tư thành công!');
                }}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/30"
              >
                Thêm Vào Kho
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: THÊM KHÁCH HÀNG MỚI */}
      {showAddCustomerModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white">Thêm Khách Hàng Doanh Nghiệp Mới</h3>
              <button onClick={() => setShowAddCustomerModal(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Mã Khách Hàng</label>
                <input
                  type="text"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  placeholder="Mã KH (e.g. CTY_ABC)"
                  value={newCustomer.code}
                  onChange={e => setNewCustomer({ ...newCustomer, code: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Mã Số Thuế</label>
                <input
                  type="text"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  placeholder="031..."
                  value={newCustomer.taxId}
                  onChange={e => setNewCustomer({ ...newCustomer, taxId: e.target.value })}
                />
              </div>

              <div className="col-span-2">
                <label className="block text-slate-400 mb-1">Tên Công Ty / Khách Hàng</label>
                <input
                  type="text"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  placeholder="CÔNG TY TNHH..."
                  value={newCustomer.name}
                  onChange={e => setNewCustomer({ ...newCustomer, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Số Điện Thoại</label>
                <input
                  type="text"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  placeholder="090..."
                  value={newCustomer.phone}
                  onChange={e => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Email Liên Hệ</label>
                <input
                  type="email"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  placeholder="contact@..."
                  value={newCustomer.email}
                  onChange={e => setNewCustomer({ ...newCustomer, email: e.target.value })}
                />
              </div>

              <div className="col-span-2">
                <label className="block text-slate-400 mb-1">Địa Chỉ Đăng Ký Kinh Doanh</label>
                <input
                  type="text"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  placeholder="Địa chỉ..."
                  value={newCustomer.address}
                  onChange={e => setNewCustomer({ ...newCustomer, address: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowAddCustomerModal(false)}
                className="flex-1 py-2.5 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
              >
                Hủy
              </button>
              <button
                onClick={() => {
                  if (!newCustomer.name || !newCustomer.code) return alert('Vui lòng nhập tên và mã khách hàng!');
                  const custObj: Customer = {
                    id: Date.now().toString(),
                    code: newCustomer.code || '',
                    name: newCustomer.name || '',
                    taxId: newCustomer.taxId || '',
                    phone: newCustomer.phone || '',
                    email: newCustomer.email || '',
                    address: newCustomer.address || '',
                    totalInvoiced: 0,
                    totalPaid: 0,
                    debt: 0,
                    status: 'PAID'
                  };
                  setCustomers(prev => [custObj, ...prev]);
                  setShowAddCustomerModal(false);
                  alert('Thêm khách hàng thành công!');
                }}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/30"
              >
                Thêm Khách Hàng
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="bg-slate-900 border-t border-slate-800 px-6 py-4 text-center text-xs text-slate-500">
        Công Ty TNHH VNPIS - 18 Đường số 4, KDC Đại Phúc Green Villas, Xã Bình Hưng, TP. Hồ Chí Minh
      </footer>
    </div>
  );
}

// Helper icon component
function BanknoteIcon(props: any) {
  return <CreditCard {...props} />;
}
