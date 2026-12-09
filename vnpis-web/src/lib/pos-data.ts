import { buildInitialInvoices, InvoiceRecord } from '@/app/pos/invoice-types';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  unit: string;
  costPrice: number;
  price: number;
  stock: number;
}

export interface Customer {
  id: string;
  code: string;
  name: string;
  taxId: string;
  phone: string;
  email: string;
  address: string;
  totalInvoiced: number;
  totalPaid: number;
  debt: number;
  status: 'PAID' | 'DEBT';
  lastPaymentDate?: string;
}

export interface MBTransaction {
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

export interface PosServerData {
  products: Product[];
  customers: Customer[];
  mbTransactions: MBTransaction[];
  invoices: InvoiceRecord[];
  mbBalance: number;
}

export const INITIAL_PRODUCTS: Product[] = [
  { id: "1", sku: "VNPIS-INK-01", name: "Mực in Pad EC 100 màu Đen", category: "Mực in công nghiệp", unit: "Kg", costPrice: 285000, price: 415000, stock: 45 },
  { id: "2", sku: "VNPIS-INK-02", name: "Mực in Pad EC 50 màu Đỏ", category: "Mực in công nghiệp", unit: "Kg", costPrice: 285000, price: 415000, stock: 32 },
  { id: "3", sku: "VNPIS-INK-03", name: "Mực in Pad EC 91 màu Vàng", category: "Mực in công nghiệp", unit: "Kg", costPrice: 285000, price: 415000, stock: 28 },
  { id: "4", sku: "VNPIS-INK-04", name: "Mực in Pad PX 40 màu Trắng", category: "Mực in công nghiệp", unit: "Kg", costPrice: 350000, price: 515000, stock: 8 },
  { id: "5", sku: "VNPIS-INK-05", name: "Mực in Pad NPP-100", category: "Mực in công nghiệp", unit: "Kg", costPrice: 290000, price: 421950, stock: 50 },
  { id: "6", sku: "VNPIS-INK-06", name: "Mực in Pad NPP-40", category: "Mực in công nghiệp", unit: "Kg", costPrice: 310000, price: 466570, stock: 15 },
  { id: "7", sku: "VNPIS-INK-07", name: "Mực in Pad NPP-91", category: "Mực in công nghiệp", unit: "Kg", costPrice: 280000, price: 412250, stock: 22 },
  { id: "8", sku: "VNPIS-INK-08", name: "Mực in UV Tri-Viet Magenta (NF3134B)", category: "Mực in UV", unit: "Lít", costPrice: 1250000, price: 1815000, stock: 64 },
  { id: "9", sku: "VNPIS-INK-09", name: "Mực in UV Tri-Viet Yellow (NF3134B)", category: "Mực in UV", unit: "Lít", costPrice: 1250000, price: 1815000, stock: 55 },
  { id: "10", sku: "VNPIS-INK-10", name: "Mực in UV Tri-Viet Light Cyan (NF3134LZ)", category: "Mực in UV", unit: "Lít", costPrice: 1250000, price: 1815000, stock: 40 },
  { id: "11", sku: "VNPIS-INK-11", name: "Mực in UV Tri-Viet White (NF3134W)", category: "Mực in UV", unit: "Lít", costPrice: 1250000, price: 1815000, stock: 35 },
  { id: "12", sku: "VNPIS-INK-12", name: "Mực in UV Tri-Viet Black (NF3134B)", category: "Mực in UV", unit: "Lít", costPrice: 1250000, price: 1815000, stock: 48 },
  { id: "13", sku: "VNPIS-SOL-01", name: "Dung môi Isophorone - 783", category: "Dung môi & Phụ gia", unit: "Lít", costPrice: 70000, price: 115000, stock: 120 },
  { id: "14", sku: "VNPIS-SOL-02", name: "Dung môi ABS chuyên dụng", category: "Dung môi & Phụ gia", unit: "Lít", costPrice: 110000, price: 165000, stock: 85 },
  { id: "15", sku: "VNPIS-SOL-03", name: "Dung môi NPP-9000", category: "Dung môi & Phụ gia", unit: "Lít", costPrice: 165000, price: 243470, stock: 95 },
  { id: "16", sku: "VNPIS-SOL-04", name: "Nước xử lý bề mặt PP Veritek", category: "Dung môi & Phụ gia", unit: "Lít", costPrice: 35000, price: 52000, stock: 240 },
  { id: "17", sku: "VNPIS-SOL-05", name: "Nước phủ tiền xử lý PRTDTGTCUDC3", category: "Dung môi & Phụ gia", unit: "Lít", costPrice: 562250, price: 865000, stock: 65 },
  { id: "18", sku: "VNPIS-PART-01", name: "Đầu in Pad Silicon 086-03 VNPIS", category: "Vật tư & Linh kiện", unit: "Cái", costPrice: 320000, price: 460000, stock: 4 },
  { id: "19", sku: "VNPIS-PART-02", name: "Khuôn in Thick plate bằng thép (100x100x10mm)", category: "Vật tư & Linh kiện", unit: "Tấm", costPrice: 160000, price: 240000, stock: 55 },
  { id: "20", sku: "VNPIS-PART-03", name: "Khuôn in Thép (100x250x0.3mm)", category: "Vật tư & Linh kiện", unit: "Tấm", costPrice: 580000, price: 830000, stock: 26 },
  { id: "21", sku: "VNPIS-PART-04", name: "Vòng gạt mực sứ (100x90x12mm)", category: "Vật tư & Linh kiện", unit: "Cái", costPrice: 650000, price: 945000, stock: 12 },
  { id: "22", sku: "VNPIS-PART-05", name: "Vải lau phòng sạch 1009SLE", category: "Vật tư & Linh kiện", unit: "Gói", costPrice: 105000, price: 155000, stock: 110 },
  { id: "23", sku: "VNPIS-PART-06", name: "Đầu in Ricoh Gen 5 (MH5420)", category: "Vật tư & Linh kiện", unit: "Cái", costPrice: 42000000, price: 58000000, stock: 2 },
  { id: "24", sku: "VNPIS-SER-01", name: "Dịch vụ Bảo trì & Sửa chữa máy in công nghiệp", category: "Dịch vụ & Sửa chữa", unit: "Gói", costPrice: 1500000, price: 3500000, stock: 999 }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    "id": "1",
    "code": "ILJIN AUTRA",
    "name": "CÔNG TY TNHH ILJIN AUTRA VIỆT NAM",
    "taxId": "3603263974",
    "phone": "0902840344",
    "email": "info@iljinautra.vn",
    "address": "Đường số 10, KCN Long Thành, Xã An Phước, TP Đồng Nai",
    "totalInvoiced": 125400000,
    "totalPaid": 70000000,
    "debt": 55400000,
    "status": "DEBT",
    "lastPaymentDate": "25/07/2026"
  },
  {
    "id": "2",
    "code": "VIETMAP",
    "name": "CÔNG TY CỔ PHẦN ỨNG DỤNG BẢN ĐỒ VIỆT",
    "taxId": "0304729926",
    "phone": "0903123456",
    "email": "purchasing@vietmap.vn",
    "address": "03 Trần Nhân Tôn, Phường An Đông, TP Hồ Chí Minh",
    "totalInvoiced": 475801000,
    "totalPaid": 475801000,
    "debt": 0,
    "status": "PAID",
    "lastPaymentDate": "05/05/2026"
  },
  {
    "id": "3",
    "code": "POWERBEST",
    "name": "CÔNG TY TNHH POWER BEST (VIỆT NAM)",
    "taxId": "3702324723",
    "phone": "0908888999",
    "email": "contact@powerbest.com.vn",
    "address": "Số 25 VSIP II-A đường 26, KCN VSIP II-A, TP Hồ Chí Minh",
    "totalInvoiced": 88500000,
    "totalPaid": 88500000,
    "debt": 0,
    "status": "PAID",
    "lastPaymentDate": "18/04/2026"
  },
  {
    "id": "4",
    "code": "PAPERPACK",
    "name": "CHI NHÁNH TỔNG CÔNG TY LIKSIN - XÍ NGHIỆP IN BAO BÌ GIẤY LIKSIN",
    "taxId": "0301441600-009",
    "phone": "02838445566",
    "email": "liksin@liksin.com.vn",
    "address": "Lô 16-18, Đường số 1, KCN Tân Đức, Xã Đức Hòa, Tây Ninh",
    "totalInvoiced": 154200000,
    "totalPaid": 50000000,
    "debt": 104200000,
    "status": "DEBT",
    "lastPaymentDate": "20/07/2026"
  },
  {
    "id": "5",
    "code": "SHINSUNG",
    "name": "CÔNG TY TNHH SẢN XUẤT THƯƠNG MẠI SHINSUNG",
    "taxId": "0315256291",
    "phone": "0918234567",
    "email": "pece7177@gmail.com",
    "address": "336/4 - 336/6 đường Hồ Văn Tắng, Ấp 6, Xã Phú Hòa Đông, TP HCM",
    "totalInvoiced": 181025000,
    "totalPaid": 181025000,
    "debt": 0,
    "status": "PAID",
    "lastPaymentDate": "12/05/2026"
  },
  {
    "id": "6",
    "code": "TINHDIEU",
    "name": "CÔNG TY TNHH CÔNG NGHIỆP NHỰA TINH DIỆU VIỆT NAM",
    "taxId": "3703331642",
    "phone": "0934567890",
    "email": "tinhdieuvn01@gmail.com",
    "address": "Tầng 17, Toà nhà Becamex, 230 Đại Lộ Bình Dương, TP HCM",
    "totalInvoiced": 62610000,
    "totalPaid": 42610000,
    "debt": 20000000,
    "status": "DEBT",
    "lastPaymentDate": "04/04/2026"
  },
  {
    "id": "7",
    "code": "CHUANHDUNG",
    "name": "HỘ KINH DOANH CHU ANH DŨNG",
    "taxId": "001091041656",
    "phone": "0987654321",
    "email": "a.dung1991@gmail.com",
    "address": "Số 50 ngõ 497 Âu Cơ, Phường Tây Hồ, TP Hà Nội",
    "totalInvoiced": 25000000,
    "totalPaid": 25000000,
    "debt": 0,
    "status": "PAID",
    "lastPaymentDate": "20/03/2026"
  },
  {
    "id": "8",
    "code": "JITONG",
    "name": "CÔNG TY TNHH JITONG PRECISION HARDWARE VIỆT NAM",
    "taxId": "3703134355",
    "phone": "0909112233",
    "email": "phuongtruc5793@gmail.com",
    "address": "62/17 Đường ĐX13, Tổ 36, Khu 07, Phường Bình Dương, TP HCM",
    "totalInvoiced": 180021000,
    "totalPaid": 180021000,
    "debt": 0,
    "status": "PAID",
    "lastPaymentDate": "08/04/2026"
  },
  {
    "id": "9",
    "code": "SILICONECAOGIA",
    "name": "CÔNG TY TNHH SILICONE CAO GIA",
    "taxId": "0318099336",
    "phone": "0977123456",
    "email": "contact@siliconecaogia.com",
    "address": "Số 120/5 Đường 59, Phường An Hội Tây, TP Hồ Chí Minh",
    "totalInvoiced": 282868000,
    "totalPaid": 268456000,
    "debt": 14412000,
    "status": "DEBT",
    "lastPaymentDate": "07/08/2026"
  },
  {
    "id": "10",
    "code": "SOLOMON",
    "name": "CÔNG TY CỔ PHẦN SOLOMON PARAGON VIỆT NAM",
    "taxId": "3603397720",
    "phone": "0912999888",
    "email": "mhsourcing001@dg-mingzhen.com",
    "address": "Đường số 5, KCN Long Khánh, Phường Bình Lộc, Đồng Nai",
    "totalInvoiced": 92400000,
    "totalPaid": 92400000,
    "debt": 0,
    "status": "PAID",
    "lastPaymentDate": "11/04/2026"
  },
  {
    "id": "11",
    "code": "WO JIN",
    "name": "CÔNG TY TNHH CÔNG NGHỆ CÔNG NGHIỆP WO JIN VIỆT NAM",
    "taxId": "3703247380",
    "phone": "0903777666",
    "email": "wojinvn@gmail.com",
    "address": "Số 18, Đường DT 747, Khu phố Khánh Lộc, Phường Tân Hiệp, TP HCM",
    "totalInvoiced": 145000000,
    "totalPaid": 100000000,
    "debt": 45000000,
    "status": "DEBT",
    "lastPaymentDate": "14/05/2026"
  },
  {
    "id": "12",
    "code": "TRI-VIET",
    "name": "CHI NHÁNH CÔNG TY TRÁCH NHIỆM HỮU HẠN QUỐC TẾ TRI - VIET",
    "taxId": "1800631013-001",
    "phone": "0902840344",
    "email": "purchasing_tv@tri-viet.com.vn",
    "address": "Thửa đất số 321, tờ bản đồ số 9, tổ 3, ấp Tân Phước, Xã Tân Quới, Vĩnh Long",
    "totalInvoiced": 264900000,
    "totalPaid": 212943000,
    "debt": 51957000,
    "status": "DEBT",
    "lastPaymentDate": "29/06/2026"
  },
  {
    "id": "13",
    "code": "KIMTHIET",
    "name": "CÔNG TY TNHH SẢN XUẤT KIM THIẾT",
    "taxId": "0315415777",
    "phone": "0938111222",
    "email": "kimthiet@gmail.com",
    "address": "373 Đường Lê Đình Chi, Ấp 3, Xã Bình Lợi, TP Hồ Chí Minh",
    "totalInvoiced": 38500000,
    "totalPaid": 38500000,
    "debt": 0,
    "status": "PAID",
    "lastPaymentDate": "19/02/2026"
  },
  {
    "id": "14",
    "code": "OKIA",
    "name": "CÔNG TY TNHH OKIA OPTICAL VIỆT NAM",
    "taxId": "1101946123",
    "phone": "0908123789",
    "email": "pur_ovn@okia.com",
    "address": "Lô D10 và D11, đường số 15, KCN Thuận Đạo mở rộng, Xã Long Cang, Tây Ninh",
    "totalInvoiced": 185068000,
    "totalPaid": 185068000,
    "debt": 0,
    "status": "PAID",
    "lastPaymentDate": "27/02/2026"
  },
  {
    "id": "15",
    "code": "MMV",
    "name": "CÔNG TY TNHH BAO BÌ MM VIDON",
    "taxId": "3702185082",
    "phone": "02743800900",
    "email": "Nguyen.NguyenKim@mm.group",
    "address": "Số 15 đường N3, KCN Sóng Thần 3, Khu 1, Phường Bình Dương, TP HCM",
    "totalInvoiced": 312000000,
    "totalPaid": 242000000,
    "debt": 70000000,
    "status": "DEBT",
    "lastPaymentDate": "10/07/2026"
  },
  {
    "id": "16",
    "code": "BNG",
    "name": "CÔNG TY TNHH THƯƠNG MẠI DỊCH VỤ KỸ THUẬT BNG",
    "taxId": "0319067778",
    "phone": "0903998877",
    "email": "ledinhbangoc@gmail.com",
    "address": "80/12 đường TX43, Khu Phố 25, Phường Thới An, TP Hồ Chí Minh",
    "totalInvoiced": 42000000,
    "totalPaid": 42000000,
    "debt": 0,
    "status": "PAID",
    "lastPaymentDate": "17/03/2026"
  },
  {
    "id": "17",
    "code": "NATCO",
    "name": "CÔNG TY TNHH NATCO (VIỆT NAM)",
    "taxId": "3702506346",
    "phone": "0909444555",
    "email": "merry.tran@natcoglobal.com",
    "address": "Số 30 Đại Lộ Độc Lập, KCN Việt Nam-Singapore, Phường Bình Hòa, TP HCM",
    "totalInvoiced": 93493000,
    "totalPaid": 93493000,
    "debt": 0,
    "status": "PAID",
    "lastPaymentDate": "12/01/2026"
  },
  {
    "id": "18",
    "code": "SBC",
    "name": "CHI NHÁNH CÔNG TY CỔ PHẦN KỸ THUẬT SỐ SBC",
    "taxId": "0107161377-001",
    "phone": "02839600000",
    "email": "ketoanthuehcm01@sbcvietnam.com",
    "address": "919/24 Hương Lộ 2, Khu phố 8, Phường Bình Trị Đông, TP Hồ Chí Minh",
    "totalInvoiced": 86678800,
    "totalPaid": 86678800,
    "debt": 0,
    "status": "PAID",
    "lastPaymentDate": "03/08/2026"
  },
  {
    "id": "19",
    "code": "MISAN VINA",
    "name": "CÔNG TY TRÁCH NHIỆM HỮU HẠN MISAN VINA",
    "taxId": "0315269847",
    "phone": "0906222333",
    "email": "purchasing@peri-technology.com",
    "address": "Nhà xưởng A1-5.F1, Lô A, Đường D3, KCN Nhơn Trạch II, Tỉnh Đồng Nai",
    "totalInvoiced": 78000000,
    "totalPaid": 78000000,
    "debt": 0,
    "status": "PAID",
    "lastPaymentDate": "05/07/2026"
  },
  {
    "id": "20",
    "code": "GMK",
    "name": "CÔNG TY TNHH THƯƠNG MẠI GMK",
    "taxId": "0313377646",
    "phone": "0908555666",
    "email": "gmkhoadon@gmail.com",
    "address": "548 Đường 3/2, Phường Diên Hồng, TP Hồ Chí Minh",
    "totalInvoiced": 40068000,
    "totalPaid": 40068000,
    "debt": 0,
    "status": "PAID",
    "lastPaymentDate": "13/01/2026"
  },
  {
    "id": "21",
    "code": "BINHUYEN",
    "name": "CÔNG TY TNHH THƯƠNG MẠI DỊCH VỤ BÌNH UYÊN",
    "taxId": "0318128876",
    "phone": "0989123456",
    "email": "binhuyencompany@gmail.com",
    "address": "Số 6 Đường 28A, KP6, Phường Phước Long B, TP Thủ Đức, TP HCM",
    "totalInvoiced": 55000000,
    "totalPaid": 30000000,
    "debt": 25000000,
    "status": "DEBT",
    "lastPaymentDate": "19/06/2026"
  }
];

export const INITIAL_MB_TRANSACTIONS: MBTransaction[] = [
  {
    "id": "FT26218049102847",
    "transDate": "07/08/2026 16:20:15",
    "type": "IN",
    "amount": 3456000,
    "balance": 501993547,
    "counterName": "CÔNG TY TNHH SILICONE CAO GIA",
    "remark": "SILICONE CAO GIA TT VAT TU THANG 8 2026",
    "matchedCustomerCode": "SILICONECAOGIA",
    "matchedCustomerName": "CÔNG TY TNHH SILICONE CAO GIA",
    "matchedStatus": "MATCHED"
  },
  {
    "id": "FT26214902817492",
    "transDate": "03/08/2026 10:15:30",
    "type": "IN",
    "amount": 25000000,
    "balance": 498537547,
    "counterName": "CHI NHANH CTY CP KY THUAT SO SBC",
    "remark": "SBC THANH TOAN DAT HANG CHAT XU LY THANG 8",
    "matchedCustomerCode": "SBC",
    "matchedCustomerName": "CHI NHÁNH CÔNG TY CỔ PHẦN KỸ THUẬT SỐ SBC",
    "matchedStatus": "MATCHED"
  },
  {
    "id": "FT26205819284710",
    "transDate": "28/07/2026 14:05:22",
    "type": "OUT",
    "amount": 15400000,
    "balance": 473537547,
    "counterName": "CTY TNHH DUBUIT INKS VIET NAM",
    "remark": "VNPIS thanh toan hoa don mua dung moi Evoclean",
    "matchedStatus": "EXPENSE"
  },
  {
    "id": "FT26201948271049",
    "transDate": "25/07/2026 11:30:10",
    "type": "IN",
    "amount": 45000000,
    "balance": 488937547,
    "counterName": "CONG TY TNHH ILJIN AUTRA VIET NAM",
    "remark": "ILJIN AUTRA TT DOT 2 CONG NO THANG 7 2026",
    "matchedCustomerCode": "ILJIN AUTRA",
    "matchedCustomerName": "CÔNG TY TNHH ILJIN AUTRA VIỆT NAM",
    "matchedStatus": "MATCHED"
  },
  {
    "id": "FT26198102948172",
    "transDate": "20/07/2026 09:45:00",
    "type": "IN",
    "amount": 50000000,
    "balance": 443937547,
    "counterName": "CHI NHANH TONG CTY LIKSIN - XN IN BAO BI GIAY LIKSIN",
    "remark": "PAPERPACK LIKSIN THANH TOAN HOADON Q3 2026",
    "matchedCustomerCode": "PAPERPACK",
    "matchedCustomerName": "XÍ NGHIỆP IN BAO BÌ GIẤY LIKSIN",
    "matchedStatus": "MATCHED"
  },
  {
    "id": "FT26192847192038",
    "transDate": "15/07/2026 15:10:45",
    "type": "OUT",
    "amount": 42000000,
    "balance": 393937547,
    "counterName": "BHXH QUAN 1 - TP HCMC",
    "remark": "VNPIS dong bao hiem xa hoi thang 7 nam 2026",
    "matchedStatus": "EXPENSE"
  },
  {
    "id": "FT26189102847192",
    "transDate": "10/07/2026 08:30:00",
    "type": "IN",
    "amount": 62000000,
    "balance": 435937547,
    "counterName": "CONG TY TNHH BAO BI MM VIDON",
    "remark": "MM VIDON THANH TOAN PHIEU XUAT KHO MUC IN UV",
    "matchedCustomerCode": "MMV",
    "matchedCustomerName": "CÔNG TY TNHH BAO BÌ MM VIDON",
    "matchedStatus": "MATCHED"
  },
  {
    "id": "FT26185019284719",
    "transDate": "05/07/2026 13:25:10",
    "type": "IN",
    "amount": 28000000,
    "balance": 373937547,
    "counterName": "CONG TY TNHH MISAN VINA",
    "remark": "MISAN VINA THANH TOAN DIEU CHINH THANG 7",
    "matchedCustomerCode": "MISAN VINA",
    "matchedCustomerName": "CÔNG TY TRÁCH NHIỆM HỮU HẠN MISAN VINA",
    "matchedStatus": "MATCHED"
  },
  {
    "id": "FT26181241069271",
    "transDate": "30/06/2026 20:28:37",
    "type": "OUT",
    "amount": 23075956,
    "balance": 345937547,
    "counterName": "BUI TRIEU VI",
    "remark": "VNPIS thanh toan luong Vi - thang 6 2026",
    "matchedStatus": "EXPENSE"
  }
];

export const INITIAL_MB_BALANCE = 501993547;

export function getPosServerData(): PosServerData {
  return {
    products: INITIAL_PRODUCTS,
    customers: INITIAL_CUSTOMERS,
    mbTransactions: INITIAL_MB_TRANSACTIONS,
    invoices: buildInitialInvoices(INITIAL_CUSTOMERS, INITIAL_MB_TRANSACTIONS),
    mbBalance: INITIAL_MB_BALANCE,
  };
}
