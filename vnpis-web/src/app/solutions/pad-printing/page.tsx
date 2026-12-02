export const dynamicParams = true;
import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Factory,
  ShieldCheck,
  Cog,
  Droplet,
  Users,
  Phone,
  Award,
  Layers,
  Zap,
  FileText,
  HelpCircle,
} from 'lucide-react';
import ConsultationForm from '@/components/ui/ConsultationForm';

export const metadata = {
  alternates: {
    canonical: 'https://vnpis.com/solutions/pad-printing',
  },
  title: {
    absolute: 'Pad Printing Việt Nam | Máy In, Vật Tư & Gia Công In Tampon | VNPIS',
  },
  description:
    'VNPIS dẫn đầu giải pháp Pad Printing (In Tampon) tại Việt Nam: Máy in pad 1-8 màu SJ/HJ/MC, mực Henkey/Dubuit/Afford chuẩn RoHS & ZDHC, silicone pad, khắc cliché laser và gia công 50.000+ sp/ngày. Test mẫu 3M miễn phí!',
  keywords: [
    'pad printing',
    'pad printing vietnam',
    'in tampon',
    'may in pad',
    'gia cong pad printing',
    'vat tu pad printing',
    'silicone pad',
    'cliche thep',
    'vnpis',
  ],
  openGraph: {
    title: 'Pad Printing Việt Nam | Giải Pháp In Tampon Toàn Diện VNPIS',
    description:
      'Hệ sinh thái Pad Printing trọn gói: Thiết bị, mực in công nghiệp chuẩn FDI, đầu silicone, khắc bản thép laser & gia công sản lượng lớn tại TP.HCM.',
    url: 'https://vnpis.com/solutions/pad-printing',
    siteName: 'VNPIS Industrial Solutions',
    images: [
      {
        url: 'https://vnpis.com/images/real_photos/vnpis_workshop_photo_187.webp',
        width: 1200,
        height: 630,
        alt: 'Hệ thống máy in Pad Printing công nghiệp tại xưởng VNPIS',
      },
    ],
    locale: 'vi_VN',
    type: 'website',
  },
};

const padFaqs = [
  {
    q: 'Pad Printing (In Tampon) có thể in được trên những bề mặt và chất liệu nào?',
    a: 'Pad Printing in sắc nét trên mọi bề mặt 3D phức tạp: cong, tròn, hình cầu, lõm sâu, góc khuất hay có gờ nổi. VNPIS cung cấp hệ mực chuyên biệt bám dính đạt chuẩn 3M 5B trên nhựa PP, PE, ABS, PC, PET, POM, PVC, kim loại sơn tĩnh điện, inox, nhôm anod, thủy tinh, gốm sứ, cao su, silicone và vải may mặc (Tagless).',
  },
  {
    q: 'Chi phí đầu tư một hệ thống máy Pad Printing hoàn chỉnh tại VNPIS là bao nhiêu?',
    a: 'Tùy cấu hình số màu và mức độ tự động hóa: máy Pad Printing 1 màu để bàn cốc mực kín có giá tham khảo từ 18 – 35 triệu đồng; dòng 2 màu băng tải/bàn trượt từ 45 – 85 triệu đồng; dây chuyền 4 – 6 màu mâm xoay tự động tích hợp sấy và xử lý bề mặt từ 120 – 380 triệu đồng. VNPIS hỗ trợ giao máy, lắp đặt, chuyển giao SOP tận xưởng.',
  },
  {
    q: 'VNPIS có nhận gia công Pad Printing số lượng ít và hỗ trợ in mẫu thử không?',
    a: 'Có. Xưởng VNPIS tại TP.HCM nhận in mẫu thử (Sample Proofing) miễn phí trên phôi thật của khách hàng, kiểm tra test băng keo 3M và cồn 90 độ đạt chuẩn trước khi chốt đơn. Chúng tôi nhận từ lô hàng mẫu 300 – 500 sản phẩm đến đơn hàng công nghiệp 50.000+ sản phẩm/ngày.',
  },
  {
    q: 'Nên tự đầu tư máy Pad Printing hay thuê VNPIS gia công?',
    a: 'Nếu doanh nghiệp có sản lượng ổn định trên 30.000 – 50.000 sản phẩm/tháng và muốn chủ động tiến độ ngay tại dây chuyền lắp ráp, tự đầu tư máy tại VNPIS sẽ hoàn vốn chỉ sau 3 – 5 tháng. Ngược lại, với đơn hàng thời vụ, đa dạng mã hàng hoặc chưa có nhân sự kỹ thuật pha mực/làm đồ gá, thuê gia công tại VNPIS giúp tiết kiệm 100% chi phí vận hành và phế phẩm.',
  },
  {
    q: 'Mực in Pad Printing tại VNPIS có đạt chứng chỉ xuất khẩu EU/Mỹ không?',
    a: 'Toàn bộ các dòng mực công nghiệp VNPIS phân phối (Dubuit Pháp, Ruco Đức, Afford Tây Ban Nha, Henkey) đều có đầy đủ COA, MSDS và đạt chứng chỉ quốc tế như RoHS, REACH, EN71-3 (an toàn đồ chơi trẻ em), không Halogen, không kim loại nặng và ZDHC Level 3 / Oeko-Tex cho ngành dệt may xuất khẩu.',
  },
  {
    q: 'Thời gian khắc bản thép Cliché và đúc đầu Silicone Pad tại VNPIS mất bao lâu?',
    a: 'Nhờ hệ thống khắc Laser Fiber và kho hơn 500 khuôn đầu silicone có sẵn độ cứng Shore 30A – 70A, VNPIS hoàn thiện bản thép Cliché chỉ trong 30 – 60 phút, giúp khách hàng xử lý đơn hàng gấp trong ngày.',
  },
];

export default function PadPrintingPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      {/* 1. HERO SECTION */}
      <section className="relative pt-28 pb-20 lg:pt-36 lg:pb-28 overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950/90 via-slate-950 to-orange-950/40" />
        <div className="container mx-auto px-4 relative z-10 max-w-6xl">
          <nav className="flex items-center justify-center text-xs md:text-sm text-slate-400 mb-6">
            <Link href="/" className="hover:text-white transition-colors">
              Trang chủ
            </Link>
            <span className="mx-2">/</span>
            <Link href="/solutions" className="hover:text-white transition-colors">
              Giải pháp
            </Link>
            <span className="mx-2">/</span>
            <span className="text-orange-400 font-semibold">Pad Printing</span>
          </nav>

          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 text-center lg:text-left">
              <span className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-orange-500/20 text-orange-300 text-xs md:text-sm font-bold tracking-wider mb-6 border border-orange-500/30 uppercase">
                <Award className="w-4 h-4" /> Hệ Sinh Thái Pad Printing Số 1 Việt Nam
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 tracking-tight leading-tight">
                Giải Pháp <span className="text-orange-400">Pad Printing</span> (In Tampon) Chuẩn Nhà Máy FDI
              </h1>
              <p className="text-lg md:text-xl text-slate-300 mb-8 leading-relaxed">
                <strong>Pad Printing</strong> là thế mạnh cốt lõi tạo nên uy tín của <strong>VNPIS</strong>. Chúng tôi cung cấp trọn gói từ{' '}
                <strong>Máy in Pad 1–8 màu</strong>, <strong>Mực in chuẩn RoHS/ZDHC</strong>,{' '}
                <strong>Đầu Silicone &amp; Khắc Cliché Laser</strong> đến{' '}
                <strong>Dịch vụ Gia công in Pad Printing</strong> đạt độ chính xác ±0.05mm, cam kết pass test băng keo 3M.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <a
                  href="#tu-van-pad-printing"
                  className="inline-flex items-center justify-center px-8 py-4 text-base font-extrabold text-slate-950 bg-orange-400 rounded-xl hover:bg-orange-300 transition-all shadow-xl shadow-orange-500/25"
                >
                  Đăng Ký Test Mẫu Miễn Phí <ArrowRight className="ml-2 w-5 h-5" />
                </a>
                <a
                  href="tel:0987453866"
                  className="inline-flex items-center justify-center px-8 py-4 text-base font-bold text-white bg-white/10 border border-white/20 rounded-xl hover:bg-white/20 transition-all"
                >
                  <Phone className="mr-2 w-5 h-5 text-orange-400" /> Hotline: 0987 453 866
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden border border-slate-700 shadow-2xl bg-slate-900">
                <video
                  src="/media/machines/hp-160byn.mp4"
                  poster="/images/real_photos/vnpis_workshop_photo_187.webp"
                  autoPlay
                  loop
                  muted
                  playsInline
                  controls
                  className="w-full aspect-video object-cover"
                />
                <div className="p-4 bg-slate-900/95 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
                  <span className="font-semibold text-white">Video thực tế máy Pad Printing cốc mực kín VNPIS</span>
                  <span className="text-orange-400 font-bold">1.600 nhịp/giờ</span>
                </div>
              </div>
            </div>
          </div>

          {/* Key Proof Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-14">
            <div className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-5 text-center">
              <div className="text-2xl md:text-3xl font-black text-orange-400">±0.05 mm</div>
              <div className="text-xs md:text-sm text-slate-300 mt-1">Độ chính xác định vị nét in</div>
            </div>
            <div className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-5 text-center">
              <div className="text-2xl md:text-3xl font-black text-blue-400">50.000+</div>
              <div className="text-xs md:text-sm text-slate-300 mt-1">Sản phẩm gia công / ngày</div>
            </div>
            <div className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-5 text-center">
              <div className="text-2xl md:text-3xl font-black text-emerald-400">100% 3M 5B</div>
              <div className="text-xs md:text-sm text-slate-300 mt-1">Pass test băng dính &amp; cồn 90°</div>
            </div>
            <div className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-5 text-center">
              <div className="text-2xl md:text-3xl font-black text-purple-400">30 Phút</div>
              <div className="text-xs md:text-sm text-slate-300 mt-1">Khắc bản Cliché Laser tại xưởng</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PAD PRINTING LÀ GÌ & NGUYÊN LÝ 4 BƯỚC */}
      <section className="py-20 bg-white border-b border-slate-200">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <span className="text-orange-600 font-bold uppercase tracking-wider text-xs">
                Công Nghệ In Gián Tiếp 3D
              </span>
              <h2 className="text-3xl md:text-4xl font-black text-slate-900 mt-2 mb-5">
                Pad Printing Là Gì? Tại Sao Là Lựa Chọn Duy Nhất Cho Bề Mặt 3D?
              </h2>
              <p className="text-slate-600 leading-relaxed mb-4">
                <strong>Pad Printing</strong> (còn gọi là <em>in Tampon</em> hay <em>Tampography</em>) là công nghệ in công nghiệp gián tiếp sử dụng đầu đệm cao su <strong>Silicone Pad</strong> có độ đàn hồi cao để hút lớp mực mỏng từ bản khắc chìm (<strong>Cliché</strong>) và truyền chính xác lên bề mặt sản phẩm.
              </p>
              <p className="text-slate-600 leading-relaxed mb-6">
                Khác với in lụa phẳng hay in phun kỹ thuật số vốn gặp giới hạn về khoảng cách đầu phun, <strong>Pad Printing</strong> có thể ôm sát hoàn hảo các bề mặt <strong>cong, hình cầu, lõm sâu, gồ ghề, đường kính nhỏ</strong> (như bóng golf, nút phím điện tử, xi-lanh y tế, nắp chai mỹ phẩm, linh kiện ô tô) mà vẫn đảm bảo chữ siêu nhỏ 0.5mm sắc nét tuyệt đối.
              </p>

              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { step: '01', title: 'Cấp mực kín', desc: 'Cốc mực vòng gốm Zirconia phủ mực vào rãnh khắc sâu 22–28µm trên bản thép.' },
                  { step: '02', title: 'Gạt sạch mực thừa', desc: 'Vòng Ceramic 92 HRA gạt sạch bề mặt phẳng, hạn chế bay hơi dung môi 45%.' },
                  { step: '03', title: 'Đầu Silicone lấy mực', desc: 'Pad silicone độ cứng Shore 30A–70A ép xuống hút trọn màng mực sắc nét.' },
                  { step: '04', title: 'Ép chuyển lên phôi 3D', desc: 'Pad di chuyển và lăn nhẹ lên sản phẩm, truyền 99% mực không bọt khí.' },
                ].map((item) => (
                  <div key={item.step} className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="text-xs font-black text-orange-600 mb-1">BƯỚC {item.step}</div>
                    <div className="font-bold text-slate-900 mb-1">{item.title}</div>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="rounded-3xl overflow-hidden shadow-lg border border-slate-200">
                <img
                  src="/images/real_photos/vnpis_workshop_photo_187.webp"
                  alt="Dàn máy in Pad Printing công nghiệp chuyên dụng tại nhà xưởng VNPIS"
                  className="w-full h-72 object-cover"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl overflow-hidden shadow border border-slate-200">
                  <img
                    src="/images/real_photos/vnpis_workshop_photo_07.jpg"
                    alt="Đầu in silicone pad printing đa hình dạng tại kho vật tư VNPIS"
                    className="w-full h-44 object-cover"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden shadow border border-slate-200">
                  <img
                    src="/images/real_photos/vnpis_workshop_photo_184.jpg"
                    alt="Đầu silicone và bản thép khắc cliché pad printing tại xưởng VNPIS"
                    className="w-full h-44 object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HỆ SINH THÁI TRỌN GÓI 4 TRỤ CỘT */}
      <section className="py-20 bg-slate-50">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-14 max-w-3xl mx-auto">
            <span className="text-blue-600 font-bold uppercase tracking-wider text-xs">
              One-Stop Pad Printing Ecosystem
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 mt-2 mb-4">
              Giải Pháp Pad Printing &ldquo;Chìa Khóa Trao Tay&rdquo; Tại VNPIS
            </h2>
            <p className="text-slate-600 text-lg">
              Thay vì ghép nối rời rạc nhiều nhà cung cấp dễ phát sinh lỗi không đồng bộ mực – bản – pad, VNPIS chịu trách nhiệm trọn vẹn 100% chất lượng thành phẩm từ A–Z.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Link
              href="/products/pad-printers"
              className="p-7 rounded-3xl bg-white border border-slate-200 hover:shadow-xl hover:border-orange-300 transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center mb-5">
                  <Cog className="w-6 h-6 text-orange-600" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 mb-3 group-hover:text-orange-600">
                  1. Máy In Pad Printing
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  Phân phối chính hãng các dòng máy <strong>SJ, HJ, MC (Meichao)</strong> từ 1 màu để bàn đến 2–8 màu băng tải, mâm xoay tự động tích hợp sấy &amp; cấp phôi robot.
                </p>
              </div>
              <span className="inline-flex items-center text-sm font-bold text-orange-600">
                Xem 78+ Model Máy <ArrowRight className="w-4 h-4 ml-1" />
              </span>
            </Link>

            <Link
              href="/products/consumables/muc-in"
              className="p-7 rounded-3xl bg-white border border-slate-200 hover:shadow-xl hover:border-blue-300 transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center mb-5">
                  <Droplet className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 mb-3 group-hover:text-blue-600">
                  2. Mực In &amp; Hóa Chất
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  Mực <strong>Dubuit, Ruco, Afford KT1, Henkey</strong> đạt chuẩn RoHS, REACH, EN71-3, ZDHC Level 3. Đầy đủ Hardener, Thinner, Retarder và dịch vụ pha màu Pantone từ 100g.
                </p>
              </div>
              <span className="inline-flex items-center text-sm font-bold text-blue-600">
                Danh mục Mực Pad <ArrowRight className="w-4 h-4 ml-1" />
              </span>
            </Link>

            <Link
              href="/products/consumables"
              className="p-7 rounded-3xl bg-white border border-slate-200 hover:shadow-xl hover:border-emerald-300 transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center mb-5">
                  <ShieldCheck className="w-6 h-6 text-emerald-600" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 mb-3 group-hover:text-emerald-600">
                  3. Silicone Pad &amp; Cliché
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  Hơn 500 biên dạng đầu Silicone Pad kháng dung môi, bản thép SKD11 khắc Laser Fiber độ sâu chuẩn 22–28µm, cốc mực từ tính và vòng gốm Zirconia Ceramic.
                </p>
              </div>
              <span className="inline-flex items-center text-sm font-bold text-emerald-600">
                Xem Vật Tư Pad <ArrowRight className="w-4 h-4 ml-1" />
              </span>
            </Link>

            <Link
              href="/in-tampon"
              className="p-7 rounded-3xl bg-white border border-slate-200 hover:shadow-xl hover:border-purple-300 transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center mb-5">
                  <Factory className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 mb-3 group-hover:text-purple-600">
                  4. Gia Công Pad Printing
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  Xưởng gia công trực tiếp tại TP.HCM công suất <strong>50.000+ sản phẩm/ngày</strong>. Nhận chế tạo đồ gá CNC chính xác, QC kiểm tra 100% trước khi đóng gói.
                </p>
              </div>
              <span className="inline-flex items-center text-sm font-bold text-purple-600">
                Xem Dịch Vụ Gia Công <ArrowRight className="w-4 h-4 ml-1" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. 6 NGÀNH ỨNG DỤNG CHỦ LỰC & BẢNG SO SÁNH CÔNG NGHỆ */}
      <section className="py-20 bg-white border-y border-slate-200">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-12 max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-4">
              Ứng Dụng Pad Printing Trong 6 Ngành Sản Xuất Trọng Điểm
            </h2>
            <p className="text-slate-600">
              Được tin dùng bởi các nhà máy FDI Nhật Bản, Hàn Quốc, Đài Loan và doanh nghiệp xuất khẩu tại Việt Nam.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
            {[
              {
                title: 'Linh Kiện Điện Tử & Ô Tô',
                items: 'Nút bấm điều khiển, vỏ sạc, rơ-le, công tắc, chip bán dẫn, ký hiệu cụm cần gạt ô tô yêu cầu độ nét 0.1mm và mực kháng nhiệt/cồn.',
              },
              {
                title: 'Thiết Bị Y Tế & Dược Phẩm',
                items: 'Ống xi-lanh chia vạch, ống thông y tế, vỏ máy đo huyết áp, nắp lọ dược phẩm sử dụng dòng máy phòng sạch và mực đạt chuẩn không độc hại.',
              },
              {
                title: 'Đồ Chơi Trẻ Em & Thể Thao',
                items: 'Mắt búp bê, chi tiết lắp ráp nhựa ABS/PVC, bóng golf, vợt thể thao in nhiều màu sắc nét bằng mực Ruco/Dubuit đạt chuẩn EN71-3 & RoHS.',
              },
              {
                title: 'May Mặc Không Nhãn (Tagless)',
                items: 'In trực tiếp size cổ áo thể thao, đồ lót, đồ trẻ em bằng mực Afford KT1 / Dubuit TL4 đạt chuẩn ZDHC Level 3, co giãn không nứt sau 50 lần giặt.',
              },
              {
                title: 'Mỹ Phẩm & Bao Bì Cao Cấp',
                items: 'Nắp hũ kem, thỏi son, chai lọ thủy tinh cong, vỏ bình giữ nhiệt với mực 2 thành phần siêu bám dính, chống trầy xước hóa mỹ phẩm.',
              },
              {
                title: 'Quà Tặng Doanh Nghiệp & Gia Dụng',
                items: 'Bút bi, móc khóa, ly nhựa, tô chén dĩa melamine, vỏ thiết bị gia dụng số lượng lớn với giá thành gia công tối ưu nhất thị trường.',
              },
            ].map((ind) => (
              <div key={ind.title} className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
                <h3 className="text-lg font-extrabold text-slate-900 mb-2 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-orange-500 shrink-0" />
                  {ind.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{ind.items}</p>
              </div>
            ))}
          </div>

          {/* Comparison Table */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-10 shadow-xl">
            <h3 className="text-2xl md:text-3xl font-black mb-6 text-center">
              So Sánh Pad Printing Với In Lụa, In UV &amp; Khắc Laser
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-700 text-orange-400">
                    <th className="py-3 px-4 font-bold">Tiêu chí đánh giá</th>
                    <th className="py-3 px-4 font-bold bg-orange-500/10 rounded-t-lg">Pad Printing (VNPIS)</th>
                    <th className="py-3 px-4 font-bold">In Lụa (Screen)</th>
                    <th className="py-3 px-4 font-bold">In UV Phẳng</th>
                    <th className="py-3 px-4 font-bold">Khắc Laser</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  <tr>
                    <td className="py-3 px-4 font-semibold text-white">Bề mặt cong, lồi lõm 3D</td>
                    <td className="py-3 px-4 font-bold text-emerald-400 bg-orange-500/5">Xuất sắc (ôm sát mọi biên dạng)</td>
                    <td className="py-3 px-4">Kém (chỉ phẳng / trụ tròn)</td>
                    <td className="py-3 px-4">Hạn chế (độ sâu &lt; 3mm)</td>
                    <td className="py-3 px-4">Trung bình (dễ mất nét vùng cong)</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-white">Độ sắc nét chi tiết nhỏ (&lt;1mm)</td>
                    <td className="py-3 px-4 font-bold text-emerald-400 bg-orange-500/5">Siêu sắc nét (±0.05mm)</td>
                    <td className="py-3 px-4">Trung bình (phụ thuộc mắt lưới)</td>
                    <td className="py-3 px-4">Tốt trên mặt phẳng</td>
                    <td className="py-3 px-4">Rất tốt (không có màu sắc)</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-white">Đa dạng màu chuẩn Pantone</td>
                    <td className="py-3 px-4 font-bold text-emerald-400 bg-orange-500/5">Chuẩn 100% Pantone (1–8 màu)</td>
                    <td className="py-3 px-4">Chuẩn Pantone</td>
                    <td className="py-3 px-4">Hệ màu CMYK (lệch nhẹ màu pha)</td>
                    <td className="py-3 px-4">Đơn sắc (không lên màu logo)</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-white">Chi phí / sản phẩm (số lượng lớn)</td>
                    <td className="py-3 px-4 font-bold text-emerald-400 bg-orange-500/5">Siêu rẻ (từ 150đ – 600đ/lượt)</td>
                    <td className="py-3 px-4">Rẻ</td>
                    <td className="py-3 px-4">Cao (mực UV &amp; khấu hao đầu phun)</td>
                    <td className="py-3 px-4">Trung bình</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-white">Độ bám trên PP/PE/Silicone/Kim loại</td>
                    <td className="py-3 px-4 font-bold text-emerald-400 bg-orange-500/5">Pass 3M 5B &amp; cồn 90°</td>
                    <td className="py-3 px-4">Tốt</td>
                    <td className="py-3 px-4">Dễ bong nếu thiếu Primer</td>
                    <td className="py-3 px-4">Vĩnh viễn (ăn mòn bề mặt)</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="text-center mt-6">
              <Link
                href="/blog/pad-printing-vs-screen-printing-uv-laser-chon-cong-nghe-nao"
                className="inline-flex items-center text-orange-400 hover:text-orange-300 font-bold text-sm"
              >
                Đọc bài phân tích chi tiết: So sánh Pad Printing với In Lụa, In UV &amp; Laser <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. BÁO GIÁ THAM KHẢO & HÌNH ẢNH XƯỞNG THỰC TẾ */}
      <section className="py-20 bg-slate-50">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-12 max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-4">
              Hình Ảnh Thực Tế Tại Xưởng Pad Printing VNPIS
            </h2>
            <p className="text-slate-600">
              100% ảnh chụp trực tiếp tại xưởng kỹ thuật &amp; kho vật tư VNPIS TP.HCM — nơi khách hàng có thể đến xem máy chạy và test bám dính trực tiếp trên phôi sản phẩm.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-16">
            {[
              {
                src: '/images/real_photos/vnpis_workshop_photo_146.jpg',
                alt: 'Máy in Pad Printing 2 đầu với đầu silicone và bàn gá chi tiết tại xưởng VNPIS',
                caption: 'Máy Pad Printing 2 màu tích hợp bàn gá phôi chính xác tại xưởng VNPIS',
              },
              {
                src: '/images/real_photos/vnpis_workshop_photo_96.jpg',
                alt: 'Đo kiểm độ chính xác bản thép Cliché Pad Printing bằng thước kẹp điện tử',
                caption: 'Kiểm soát dung sai bản khắc thép Cliché bằng thước kẹp điện tử',
              },
              {
                src: '/images/real_photos/vnpis_workshop_photo_43.jpg',
                alt: 'Thành phẩm linh kiện nhựa in Pad Printing sắc nét tại VNPIS',
                caption: 'Linh kiện nhựa in ký tự siêu sắc nét, pass test kéo băng keo 3M',
              },
            ].map((photo) => (
              <figure key={photo.src} className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
                <img src={photo.src} alt={photo.alt} className="w-full h-56 object-cover" />
                <figcaption className="p-4 text-xs font-medium text-slate-600">{photo.caption}</figcaption>
              </figure>
            ))}
          </div>

          {/* Cluster Articles Hub */}
          <div className="bg-white rounded-3xl p-8 md:p-10 border border-slate-200 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div>
                <span className="text-orange-600 font-bold uppercase tracking-wider text-xs">
                  Thư Viện Chuyên Sâu Pad Printing
                </span>
                <h3 className="text-2xl md:text-3xl font-black text-slate-900 mt-1">
                  Tài Liệu Kỹ Thuật &amp; Bảng Giá Pad Printing Mới Nhất
                </h3>
              </div>
              <Link href="/blog" className="text-sm font-bold text-blue-600 hover:text-blue-800 inline-flex items-center">
                Xem tất cả bài viết <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                {
                  href: '/blog/pad-printing-viet-nam-giai-phap-may-in-vat-tu-va-gia-cong-vnpis',
                  tag: 'Nổi Bật',
                  title: 'Pad Printing Việt Nam: Giải Pháp Máy In, Vật Tư & Gia Công Chuẩn FDI Tại VNPIS',
                },
                {
                  href: '/blog/dich-vu-pad-printing-gia-cong-va-bao-gia-may-in-pad-2026',
                  tag: 'Bảng Giá 2026',
                  title: 'Dịch Vụ Pad Printing & Bảng Giá Máy In Pad Công Nghiệp Mới Nhất 2026',
                },
                {
                  href: '/blog/pad-printing-vs-screen-printing-uv-laser-chon-cong-nghe-nao',
                  tag: 'So Sánh',
                  title: 'So Sánh Pad Printing Với In Lụa, In UV & Khắc Laser: Chọn Công Nghệ Nào?',
                },
                {
                  href: '/blog/cau-tao-va-nguyen-ly-hoat-dong-cua-may-in-tampon',
                  tag: 'Kỹ Thuật A-Z',
                  title: 'Pad Printing Là Gì? Cấu Tạo & Quy Trình In Tampon Công Nghiệp 4 Bước',
                },
                {
                  href: '/blog/huong-dan-chon-do-cung-dau-tampon-silicon',
                  tag: 'Vật Tư',
                  title: 'Hướng Dẫn Chọn Độ Cứng Đầu Silicone Pad Printing (Shore 30A – 70A)',
                },
                {
                  href: '/blog/loi-thuong-gap-khi-in-tampon-va-cach-khac-phuc',
                  tag: 'Xử Lý Lỗi',
                  title: 'Các Lỗi Thường Gặp Khi In Pad Printing (Kéo Tơ, Bọt Khí, Bong Mực) & Cách Khắc Phục',
                },
              ].map((art) => (
                <Link
                  key={art.href}
                  href={art.href}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-orange-300 hover:bg-orange-50/40 transition-all group"
                >
                  <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-orange-100 text-orange-700 mb-3">
                    {art.tag}
                  </span>
                  <h4 className="font-bold text-slate-900 group-hover:text-orange-600 leading-snug mb-2 flex items-start gap-2">
                    <FileText className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                    <span>{art.title}</span>
                  </h4>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. FAQ SECTION */}
      <section className="py-20 bg-white border-t border-slate-200">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-1.5 text-blue-600 font-bold uppercase tracking-wider text-xs">
              <HelpCircle className="w-4 h-4" /> Giải Đáp Từ Kỹ Sư VNPIS
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 mt-2">
              Câu Hỏi Thường Gặp Về Pad Printing
            </h2>
          </div>

          <div className="space-y-4">
            {padFaqs.map((faq, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
                <h3 className="text-lg font-extrabold text-slate-900 mb-2">
                  {idx + 1}. {faq.q}
                </h3>
                <p className="text-slate-600 text-sm md:text-base leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CONSULTATION & CTA */}
      <section id="tu-van-pad-printing" className="py-20 bg-slate-950 text-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-2 text-orange-400 font-bold text-xs uppercase tracking-wider mb-3">
                <Zap className="w-4 h-4" /> Hỗ Trợ Kỹ Thuật 24/7
              </span>
              <h2 className="text-3xl md:text-4xl font-black mb-5 leading-tight">
                Gửi Phôi Mẫu — VNPIS Test In Pad Printing Miễn Phí!
              </h2>
              <p className="text-slate-300 mb-6 leading-relaxed">
                Đội ngũ kỹ sư trên 10 năm kinh nghiệm sẽ trực tiếp kiểm tra vật liệu, chọn hệ mực, khắc Cliché test mẫu và gửi báo cáo test bám dính 3M kèm báo giá tối ưu nhất cho nhà máy của bạn.
              </p>
              <div className="space-y-3 text-sm text-slate-200">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-orange-400 shrink-0" />
                  <span><strong>Hotline/Zalo:</strong> 0987 453 866 (Mr. Tâm)</span>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-orange-400 shrink-0" />
                  <span><strong>Trụ sở:</strong> Tầng 1, 202 Lê Lai, P. Bến Thành, TP.HCM</span>
                </div>
                <div className="flex items-center gap-3">
                  <Factory className="w-5 h-5 text-orange-400 shrink-0" />
                  <span><strong>Xưởng Test Mẫu:</strong> 62 Trần Thị Nơi, P. Chánh Hưng, TP.HCM</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white text-slate-900 rounded-3xl p-2 shadow-2xl">
              <ConsultationForm
                title="Nhận Báo Giá Pad Printing & Đăng Ký Test Mẫu Miễn Phí"
                subtitle="Điền thông tin sản phẩm/chất liệu — Kỹ sư VNPIS sẽ phản hồi trong vòng 15 phút."
                pageTitle="Solutions Pillar: Pad Printing Việt Nam"
              />
            </div>
          </div>
        </div>
      </section>

      {/* STRUCTURED DATA: Service + FAQPage + BreadcrumbList */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Service',
                name: 'Giải Pháp Pad Printing (In Tampon) Công Nghiệp Toàn Diện VNPIS',
                serviceType: 'Pad Printing Solutions, Machinery, Consumables & Contract Printing',
                url: 'https://vnpis.com/solutions/pad-printing',
                image: 'https://vnpis.com/images/real_photos/vnpis_workshop_photo_187.webp',
                description:
                  'Cung cấp trọn gói hệ sinh thái Pad Printing tại Việt Nam: Máy in pad 1-8 màu, mực in chuẩn RoHS/REACH/ZDHC, silicone pad, khắc bản thép Cliché laser và dịch vụ gia công in tampon 50.000+ sản phẩm/ngày.',
                provider: {
                  '@type': 'Organization',
                  name: 'Công ty TNHH VNPIS',
                  url: 'https://vnpis.com',
                  telephone: '+84987453866',
                  address: {
                    '@type': 'PostalAddress',
                    streetAddress: 'Tầng 1, 202 Lê Lai, Phường Bến Thành',
                    addressLocality: 'TP. Hồ Chí Minh',
                    addressCountry: 'VN',
                  },
                },
                areaServed: {
                  '@type': 'Country',
                  name: 'Vietnam',
                },
              },
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  {
                    '@type': 'ListItem',
                    position: 1,
                    name: 'Trang chủ',
                    item: 'https://vnpis.com',
                  },
                  {
                    '@type': 'ListItem',
                    position: 2,
                    name: 'Giải pháp',
                    item: 'https://vnpis.com/solutions',
                  },
                  {
                    '@type': 'ListItem',
                    position: 3,
                    name: 'Pad Printing',
                    item: 'https://vnpis.com/solutions/pad-printing',
                  },
                ],
              },
              {
                '@type': 'FAQPage',
                mainEntity: padFaqs.map((faq) => ({
                  '@type': 'Question',
                  name: faq.q,
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: faq.a,
                  },
                })),
              },
            ],
          }),
        }}
      />
    </div>
  );
}
