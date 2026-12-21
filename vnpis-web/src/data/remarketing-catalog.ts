export interface RemarketingProduct {
  id: string;
  path: string;
  matchPrefixes?: string[];
  slugKeywords?: string[];
  title: string;
  subtitle: string;
  description: string;
  category: string;
  formattedPrice: string;
  numericPrice: number;
  image: string;
  keywords: string;
}

export const SITE_URL = 'https://vnpis.com';

/**
 * Danh mục sản phẩm & giải pháp cốt lõi của VNPIS dùng đồng bộ cho:
 * 1. Google Ads Dynamic Remarketing (Custom Business Data Feed + gtag view_item)
 * 2. Meta (Facebook/Instagram) Dynamic Catalog Ads (XML Feed + fbq ViewContent)
 * 3. GA4 E-commerce & Remarketing Audiences
 *
 * QUAN TRỌNG: `id` phải giữ ổn định để khớp 100% giữa Website Event và Ad Feed.
 */
export const REMARKETING_CATALOG: RemarketingProduct[] = [
  // === 1. MÁY IN CÔNG NGHIỆP ===
  {
    id: 'vnpis-uv-single-pass',
    path: '/products/uv-printers',
    matchPrefixes: ['/products/uv-printers', '/solutions/uv-single-pass-printing', '/in-ky-thuat-so'],
    slugKeywords: ['uv-single-pass', 'may-in-uv', 'camera-inspection', 'in-ky-thuat-so'],
    title: 'Máy In UV Single Pass Công Nghiệp Tốc Độ 150m/phút',
    subtitle: 'Cấp tờ rời tự động & Máy cuộn Camera CCD',
    description: 'Máy in UV Single Pass VNPIS đầu in Ricoh Gen6/Kyocera, in QR/Barcode dữ liệu biến đổi siêu tốc 150m/phút. Test mẫu miễn phí tại xưởng TP.HCM.',
    category: 'Máy In Công Nghiệp',
    formattedPrice: 'Liên hệ báo giá',
    numericPrice: 450000000,
    image: '/images/products/uv-roll-inspection.webp',
    keywords: 'máy in uv single pass; máy in qr code tốc độ cao; máy in uv công nghiệp',
  },
  {
    id: 'vnpis-pad-printers',
    path: '/products/pad-printers',
    matchPrefixes: ['/products/pad-printers', '/products/pad-printing/machines', '/products/pad-screen-machines'],
    slugKeywords: ['may-in-tampon', 'may-in-pad', 'pad-printer'],
    title: 'Máy In Tampon (Pad Printer) 1-6 Màu Cốc Kín Chuẩn Xưởng',
    subtitle: 'Dòng HJ, SJ, MC chính hãng - Bảo hành 12 tháng',
    description: 'Cung cấp máy in tampon công nghiệp 1 đến 6 màu, cốc mực kín tiết kiệm dung môi, in sắc nét trên nhựa, kim loại, thủy tinh, đồ chơi, linh kiện.',
    category: 'Máy In Tampon',
    formattedPrice: 'Liên hệ báo giá',
    numericPrice: 35000000,
    image: '/images/machinery/pad-printer-se-125b-closed-cup-vnpis.jpg',
    keywords: 'máy in tampon; máy in pad; máy in cốc mực kín; máy in trên nhựa',
  },
  {
    id: 'vnpis-pad-printers-hj',
    path: '/products/pad-printers/hj',
    matchPrefixes: ['/products/pad-printers/hj'],
    title: 'Máy In Tampon HJ Series Chính Hãng - Độ Chính Xác Cao',
    subtitle: '21 model từ mini để bàn đến bàn xoay tự động',
    description: 'Dòng máy in tampon HJ chuẩn công nghiệp, khung đúc nguyên khối chống rung, phù hợp sản xuất linh kiện điện tử, nắp chai, đồ gia dụng.',
    category: 'Máy In Tampon',
    formattedPrice: 'Liên hệ báo giá',
    numericPrice: 32000000,
    image: '/images/pad-printers/hj/hj_catalog_img_1.jpg',
    keywords: 'máy in tampon hj; máy in pad hj; máy in tampon tự động',
  },
  {
    id: 'vnpis-pad-printers-sj',
    path: '/products/pad-printers/sj',
    matchPrefixes: ['/products/pad-printers/sj'],
    title: 'Máy In Tampon SJ Series Công Suất Lớn - 58 Model',
    subtitle: 'Băng tải tự động, đa màu, chuyên chạy ca 24/7',
    description: 'Hệ sinh thái 58 dòng máy in tampon SJ chuyên dụng cho nhà máy sản xuất quy mô lớn. Tích hợp băng tải, tự động rửa cục pad, sấy khô.',
    category: 'Máy In Tampon',
    formattedPrice: 'Liên hệ báo giá',
    numericPrice: 48000000,
    image: '/images/pad-printers/sj/h168.webp',
    keywords: 'máy in tampon sj; máy in tampon nhiều màu; máy in pad công nghiệp',
  },
  {
    id: 'vnpis-pad-printers-mc',
    path: '/products/pad-printers/mc',
    matchPrefixes: ['/products/pad-printers/mc'],
    title: 'Máy In Tampon MC Series Đa Năng - Tối Ưu Chi Phí',
    subtitle: 'Thiết kế gọn nhẹ - Dễ vận hành & bảo trì',
    description: 'Dòng máy in tampon MC tối ưu ngân sách đầu tư cho xưởng mới mở và dây chuyền gia công quà tặng, phụ kiện nhựa, mỹ phẩm.',
    category: 'Máy In Tampon',
    formattedPrice: 'Liên hệ báo giá',
    numericPrice: 28000000,
    image: '/images/machinery/pad-printer-se-125b-closed-cup-vnpis.jpg',
    keywords: 'máy in tampon mc; máy in pad giá xưởng; máy in logo quà tặng',
  },
  {
    id: 'vnpis-screen-printers',
    path: '/products/screen-printers',
    matchPrefixes: ['/products/screen-printers'],
    slugKeywords: ['may-in-lua', 'screen-printer'],
    title: 'Máy In Lụa Công Nghiệp Phẳng & Tròn Tự Động VNPIS',
    subtitle: 'Bàn hút chân không - In chai lọ, bao bì, bảng mạch',
    description: 'Máy in lụa phẳng bàn hút chân không và máy in lụa tròn chuyên in ly nhựa, chai mỹ phẩm, linh kiện công nghiệp. Lắp đặt chuyển giao tận xưởng.',
    category: 'Máy In Lụa',
    formattedPrice: 'Liên hệ báo giá',
    numericPrice: 42000000,
    image: '/images/machinery/flatbed-vacuum-screen-printer-vnpis.jpg',
    keywords: 'máy in lụa phẳng; máy in lụa tròn; máy in lụa công nghiệp',
  },
  {
    id: 'vnpis-hot-stamping',
    path: '/products/hot-stamping',
    matchPrefixes: ['/products/hot-stamping'],
    slugKeywords: ['ep-nhu', 'ep-kim', 'hot-stamping'],
    title: 'Máy Ép Nhũ Nóng / Ép Kim Công Nghiệp SJ Series',
    subtitle: 'Gia nhiệt chuẩn PID - Ép kim nắp mỹ phẩm, bao bì',
    description: 'Máy ép nhũ nóng khí nén & thủy lực kiểm soát nhiệt độ chính xác, chuyên ép kim vàng/bạc trên nắp chai mỹ phẩm, nhựa, da, hộp cao cấp.',
    category: 'Máy Ép Nhũ',
    formattedPrice: 'Liên hệ báo giá',
    numericPrice: 38000000,
    image: '/images/machinery/vnpis-industrial-printing-solutions-showcase.jpg',
    keywords: 'máy ép nhũ nóng; máy ép kim công nghiệp; máy ép nhũ nắp mỹ phẩm',
  },

  // === 2. MỰC IN CÔNG NGHIỆP (CIJ / TIJ / PAD / SPECIAL) ===
  {
    id: 'vnpis-cij-ink',
    path: '/products/cij-ink',
    matchPrefixes: ['/products/cij-ink', '/products/cij-inks', '/muc-in-cij'],
    slugKeywords: ['cij', 'videojet', 'domino', 'hitachi', 'linx', 'markem', 'in-date', 'phun-date'],
    title: 'Mực In Phun Date CIJ & Dung Môi Tương Thích 100%',
    subtitle: 'Dùng cho Videojet, Domino, Hitachi, Linx, Willett',
    description: 'Mực in phun date CIJ, dung môi Make-up & nước rửa chính hãng giá xưởng. Tiết kiệm 30-50% chi phí vận hành, bám dính siêu bền, không nghẹt đầu phun.',
    category: 'Mực In CIJ',
    formattedPrice: 'Giá sỉ B2B',
    numericPrice: 850000,
    image: '/images/bolijie/tests/bolijie_date_coding_samples_01.webp',
    keywords: 'mực in cij; mực máy in date; mực videojet; mực domino; mực hitachi',
  },
  {
    id: 'vnpis-tij-ink',
    path: '/products/tij-ink',
    matchPrefixes: ['/products/tij-ink', '/products/tij-inks', '/tij'],
    slugKeywords: ['tij', 'hp-2590', 'hp45', 'hop-muc-in-date', 'cam-tay'],
    title: 'Hộp Mực In Phun Nhiệt TIJ 2.5 Chính Hãng - Khô Nhanh 3s',
    subtitle: 'In bám mọi bề mặt: Nhựa, Thủy tinh, Kim loại, Màng nhôm',
    description: 'Hộp mực TIJ 2.5 công nghiệp dung môi khô siêu nhanh, kháng cồn & cào xước. Tương thích máy in date cầm tay và máy in dây chuyền tự động.',
    category: 'Mực In TIJ',
    formattedPrice: 'Giá sỉ B2B',
    numericPrice: 950000,
    image: '/images/consumables/henkey-industrial-inks-tij-cartridges.jpg',
    keywords: 'hộp mực tij; mực tij 2.5; mực in date cầm tay; mực khô nhanh',
  },
  {
    id: 'vnpis-industrial-ink',
    path: '/products/industrial-ink',
    matchPrefixes: ['/products/industrial-ink', '/products/consumables/muc-in', '/products/pad-printing/inks'],
    slugKeywords: ['muc-in-tampon', 'muc-in-lua', 'ruco', 'afford', 'sericom', 'marabu', 'zdhc', 'en71'],
    title: 'Mực In Tampon & In Lụa Công Nghiệp Châu Âu (Ruco, Afford)',
    subtitle: 'Đạt chuẩn EN71-3 đồ chơi, ZDHC, RoHS, REACH',
    description: 'Phân phối mực in tampon, mực in lụa cao cấp từ Đức, Tây Ban Nha, Ý. Bám dính cực tốt trên PP, PE, ABS, Silicone, Kim loại, Vải không bong tróc.',
    category: 'Mực In Công Nghiệp',
    formattedPrice: 'Liên hệ báo giá',
    numericPrice: 1200000,
    image: '/images/consumables/henkey-industrial-inks-tij-cartridges.jpg',
    keywords: 'mực in tampon; mực in lụa; mực ruco đức; mực in nhựa pp pe; mực en71',
  },
  {
    id: 'vnpis-special-inks',
    path: '/products/special-inks',
    matchPrefixes: ['/products/special-inks'],
    slugKeywords: ['muc-dac-chung', 'muc-vo-hinh', 'muc-uv', 'muc-chong-gia', 'khang-con', 'bolijie'],
    title: '108+ Dòng Mực In Đặc Chủng: Chống Giả UV, Kháng Cồn, Chịu Nhiệt',
    subtitle: 'Giải pháp mực cho vật liệu khó bám dính nhất',
    description: 'Kho 108 mã mực đặc chủng: mực vô hình phát quang UV chống giả, mực chịu nhiệt luộc thanh trùng, mực kháng cồn/hóa chất, mực trắng đục trên kính.',
    category: 'Mực In Đặc Chủng',
    formattedPrice: 'Test mẫu miễn phí',
    numericPrice: 1500000,
    image: '/images/bolijie/tests/bolijie_invisible_green_uv_security_03.webp',
    keywords: 'mực in đặc chủng; mực chống giả uv; mực kháng cồn; mực chịu nhiệt',
  },

  // === 3. ĐẦU IN CÔNG NGHIỆP ===
  {
    id: 'vnpis-printheads',
    path: '/products/printheads',
    matchPrefixes: ['/products/printheads', '/products/epson-printheads', '/products/ricoh-printheads'],
    slugKeywords: ['dau-in', 'dau-phun', 'printhead', 'kyocera', 'kodak'],
    title: 'Đầu In Phun Công Nghiệp Chính Hãng: Ricoh, Epson, Brother, Kyocera',
    subtitle: 'Bảo hành tia phun - Hỗ trợ lắp đặt kỹ thuật tận nơi',
    description: 'Cung cấp đầu in công nghiệp Ricoh Gen5/Gen6, Epson i3200, Brother GTX, Kyocera chính hãng & Refurbished chuẩn ≥99% tia. Giao nhanh toàn quốc.',
    category: 'Đầu In Công Nghiệp',
    formattedPrice: 'Liên hệ báo giá',
    numericPrice: 18500000,
    image: '/images/machinery/industrial-uv-single-pass-corrugated-vnpis.jpg',
    keywords: 'đầu in công nghiệp; đầu phun ricoh gen6; đầu phun epson i3200; đầu in brother gtx',
  },
  {
    id: 'vnpis-printhead-brother-gtx',
    path: '/products/printheads/brother-gtx',
    matchPrefixes: ['/products/printheads/brother-gtx', '/products/sk-dtg-solution'],
    slugKeywords: ['brother-gtx', 'dtg', 'gtxpro'],
    title: 'Đầu In Brother GTX / GTXpro Chính Hãng - Đổi Cũ Lấy Mới 1-1',
    subtitle: 'Tùy chọn OEM New & Refurbished ≥99% tia - Bảo hành 1 năm',
    description: 'Đầu in Brother DTG GTX/GTXpro/Bulk sẵn kho. Quy trình thu cũ đổi mới siêu tốc không chờ đợi, giúp xưởng in áo thun không bị gián đoạn sản xuất.',
    category: 'Đầu In Công Nghiệp',
    formattedPrice: 'Đổi cũ lấy mới',
    numericPrice: 25000000,
    image: '/images/machinery/vnpis-industrial-printing-solutions-showcase.jpg',
    keywords: 'đầu in brother gtx; đầu in gtxpro; sửa đầu in brother dtg',
  },
  {
    id: 'vnpis-printhead-ricoh-gen6',
    path: '/products/printheads/ricoh-gen6',
    matchPrefixes: ['/products/printheads/ricoh-gen6', '/products/printheads/ricoh-gen5'],
    slugKeywords: ['ricoh-gen6', 'ricoh-gen5', 'mh5320', 'mh5420'],
    title: 'Đầu Phun Ricoh Gen6 (MH5320) & Gen5 Chính Hãng Nhật Bản',
    subtitle: 'Giọt mực 5pL - Tần số 50kHz - Chuyên máy in UV',
    description: 'Đầu phun công nghiệp Ricoh Gen6 & Gen5 siêu bền, tương thích mực UV/Solvent, đáp ứng tốc độ cao cho máy in phẳng và UV Single Pass.',
    category: 'Đầu In Công Nghiệp',
    formattedPrice: 'Liên hệ báo giá',
    numericPrice: 42000000,
    image: '/images/machinery/industrial-uv-single-pass-corrugated-vnpis.jpg',
    keywords: 'đầu phun ricoh gen6; đầu in ricoh gen5; mh5320; mh5420',
  },
  {
    id: 'vnpis-printhead-epson-i3200',
    path: '/products/printheads/epson-i3200',
    matchPrefixes: ['/products/printheads/epson-i3200'],
    slugKeywords: ['epson-i3200', 'i3200'],
    title: 'Đầu Phun Epson i3200 (U1 / E1 / A1) Chính Hãng Giá Xưởng',
    subtitle: '3200 vòi phun PrecisionCore - Sắc nét tuyệt đối',
    description: 'Đầu phun Epson i3200 chính hãng nguyên seal cho máy in UV (U1), Eco-solvent (E1), DTF/Nước (A1). Hỗ trợ kỹ thuật cân chỉnh & phục hồi.',
    category: 'Đầu In Công Nghiệp',
    formattedPrice: 'Liên hệ báo giá',
    numericPrice: 16500000,
    image: '/images/machinery/vnpis-industrial-printing-solutions-showcase.jpg',
    keywords: 'đầu phun epson i3200; epson i3200 u1; epson i3200 a1; đầu in dtf',
  },

  // === 4. VẬT TƯ & PHỤ KIỆN IN TAMPON / IN LỤA ===
  {
    id: 'vnpis-consumables',
    path: '/products/consumables',
    matchPrefixes: ['/products/consumables', '/products/pad-screen-supplies', '/products/pad-printing'],
    slugKeywords: ['vat-tu-in-tampon', 'cuc-pad', 'silicone', 'ban-kem', 'khuon-in', 'vong-gat', 'coc-muc'],
    title: 'Vật Tư In Tampon & In Lụa: Cục Pad Silicone, Bản Kẽm, Vòng Gạt',
    subtitle: 'Sẵn kho TP.HCM - Gia công khuôn thép & cục pad theo mẫu',
    description: 'Cung cấp trọn bộ vật tư in tampon: đầu in silicone đàn hồi cao, vòng gạt mực gốm/thép Đức, cốc mực kín, bản kẽm/thép ăn mòn, dung môi & phụ gia.',
    category: 'Vật Tư In Ấn',
    formattedPrice: 'Giá xưởng B2B',
    numericPrice: 450000,
    image: '/images/pad-printing-cups.webp',
    keywords: 'cục pad silicone; vòng gạt mực gốm; bản kẽm in tampon; cốc mực máy in pad',
  },

  // === 5. GIẢI PHÁP & DỊCH VỤ GIA CÔNG B2B ===
  {
    id: 'vnpis-solution-pad-printing',
    path: '/solutions/pad-printing',
    matchPrefixes: ['/solutions/pad-printing', '/in-tampon', '/so-tay-in-pad'],
    slugKeywords: ['gia-cong-in-tampon', 'in-tampon', 'in-pad'],
    title: 'Dịch Vụ Gia Công In Tampon & Chuyển Giao Dây Chuyền Trọn Gói',
    subtitle: 'In logo bề mặt cong, lõm, chi tiết siêu nhỏ - Test mẫu miễn phí',
    description: 'Xưởng gia công in tampon chuẩn công nghiệp tại TP.HCM. Nhận in số lượng lớn trên nhựa, kim loại, đồ chơi, mỹ phẩm, linh kiện điện tử.',
    category: 'Dịch Vụ Gia Công',
    formattedPrice: 'Test mẫu miễn phí',
    numericPrice: 5000000,
    image: '/images/pad-printing-cups.webp',
    keywords: 'gia công in tampon; xưởng in tampon tphcm; in logo trên nhựa cong',
  },
  {
    id: 'vnpis-solution-screen-printing',
    path: '/solutions/screen-printing',
    matchPrefixes: ['/solutions/screen-printing', '/services/screen-printing-service', '/in-lua'],
    slugKeywords: ['gia-cong-in-lua', 'in-lua'],
    title: 'Gia Công In Lụa Công Nghiệp Trên Bao Bì, Chai Lọ, Vải & Nhựa',
    subtitle: 'Mực bám siêu chắc - Độ che phủ cao - Tiến độ chuẩn xác',
    description: 'Dịch vụ gia công in lụa phẳng và tròn bằng hệ thống máy bán tự động & tự động. Đáp ứng đơn hàng xuất khẩu cần chứng chỉ an toàn mực in.',
    category: 'Dịch Vụ Gia Công',
    formattedPrice: 'Báo giá nhanh 5 phút',
    numericPrice: 5000000,
    image: '/images/screen-printing-bags.webp',
    keywords: 'gia công in lụa; xưởng in lụa công nghiệp; in lụa chai lọ mỹ phẩm',
  },
  {
    id: 'vnpis-solution-variable-data',
    path: '/solutions/variable-data-printing',
    matchPrefixes: ['/solutions/variable-data-printing', '/solutions/industrial-coding'],
    slugKeywords: ['qr-code', 'barcode', 'du-lieu-bien-doi', 'truy-xuat-nguon-goc'],
    title: 'Giải Pháp In Dữ Liệu Biến Đổi QR Code / Barcode Chống Giả',
    subtitle: 'Kiểm phẩm Camera 100% không trùng lặp - Không lỗi mã',
    description: 'Hệ thống & dịch vụ in dữ liệu biến đổi (VDP), mã QR định danh, số seri, barcode truy xuất nguồn gốc tốc độ cao trên bao bì, tem nhãn, nắp chai.',
    category: 'Giải Pháp In Ấn',
    formattedPrice: 'Tư vấn miễn phí',
    numericPrice: 15000000,
    image: '/images/qr-code-printing.webp',
    keywords: 'in dữ liệu biến đổi; in qr code nhảy số; in barcode chống giả',
  },
  {
    id: 'vnpis-service-3d-jig',
    path: '/services/3d-printing-jig',
    matchPrefixes: ['/services/3d-printing-jig'],
    slugKeywords: ['do-ga', 'jig', 'in-3d'],
    title: 'Thiết Kế & In 3D Đồ Gá (Jig) Cho Máy In Tampon & In Lụa',
    subtitle: 'Khớp phôi chính xác 0.1mm - Giao nhanh trong 24-48h',
    description: 'Dịch vụ thiết kế & gia công đồ gá (Jig) giữ phôi bằng công nghệ in 3D công nghiệp chịu lực, giúp định vị sản phẩm cong/lệch tâm cực chuẩn khi in.',
    category: 'Dịch Vụ Kỹ Thuật',
    formattedPrice: 'Từ 300.000đ/bộ',
    numericPrice: 500000,
    image: '/images/services/3d-printing-pad-jig.jpg',
    keywords: 'in 3d đồ gá jig; làm jig in tampon; đồ gá in lụa',
  },
  {
    id: 'vnpis-service-repair-rental',
    path: '/services/machine-repair',
    matchPrefixes: ['/services/machine-repair', '/services/machine-rental', '/services/color-management'],
    slugKeywords: ['sua-may-in', 'cho-thue-may-in', 'bao-tri', 'cuu-ho'],
    title: 'Dịch Vụ Sửa Chữa, Bảo Trì & Cho Thuê Máy In Công Nghiệp',
    subtitle: 'Kỹ sư VNPIS hỗ trợ tận xưởng - Xử lý sự cố nhanh 24/7',
    description: 'Sửa chữa máy in tampon, máy in lụa, máy in date CIJ/TIJ, cứu hộ đầu in nghẹt tia & cho thuê máy in công nghiệp dài hạn tối ưu vốn cho nhà máy.',
    category: 'Dịch Vụ Kỹ Thuật',
    formattedPrice: 'Khảo sát tận nơi',
    numericPrice: 2000000,
    image: '/images/machinery/vnpis-industrial-printing-solutions-showcase.jpg',
    keywords: 'sửa máy in công nghiệp; cho thuê máy in date; bảo trì máy in tampon',
  },
];

/**
 * Tìm sản phẩm Remarketing khớp với URL hiện tại khách đang xem.
 * Ưu tiên:
 * 1. Khớp chính xác path
 * 2. Khớp prefix dài nhất (route con)
 * 3. Khớp từ khóa trong slug bài viết (/blog/...) để "ám" đúng sản phẩm liên quan
 */
export function findCatalogItemByPath(pathname: string): RemarketingProduct | null {
  if (!pathname || pathname === '/') return null;
  const cleanPath = pathname.toLowerCase().replace(/\/+$/, '');

  // 1. Exact path match
  const exact = REMARKETING_CATALOG.find((item) => item.path.toLowerCase() === cleanPath);
  if (exact) return exact;

  // 2. Longest prefix match
  let bestPrefixMatch: RemarketingProduct | null = null;
  let bestPrefixLen = 0;

  for (const item of REMARKETING_CATALOG) {
    const prefixes = item.matchPrefixes ?? [item.path];
    for (const prefix of prefixes) {
      const p = prefix.toLowerCase();
      if ((cleanPath === p || cleanPath.startsWith(`${p}/`)) && p.length > bestPrefixLen) {
        bestPrefixMatch = item;
        bestPrefixLen = p.length;
      }
    }
  }
  if (bestPrefixMatch) return bestPrefixMatch;

  // 3. Keyword match for blog / pillar / case-study URLs
  for (const item of REMARKETING_CATALOG) {
    if (!item.slugKeywords) continue;
    for (const kw of item.slugKeywords) {
      if (cleanPath.includes(kw.toLowerCase())) {
        return item;
      }
    }
  }

  return null;
}
