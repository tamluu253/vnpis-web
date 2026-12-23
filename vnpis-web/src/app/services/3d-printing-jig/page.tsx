import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';
import {
  ArrowRight,
  Box,
  CheckCircle2,
  Clock,
  Cpu,
  Layers,
  ShieldCheck,
  Sparkles,
  Wrench,
  Zap,
  FileCode2,
  Ruler,
  HelpCircle,
  PhoneCall,
} from 'lucide-react';
import ConsultationForm from '@/components/ui/ConsultationForm';

export const dynamicParams = true;

export const metadata: Metadata = {
  alternates: {
    canonical: 'https://vnpis.com/services/3d-printing-jig',
  },
  title: 'Giải Pháp In 3D Đồ Gá (Jig) Cho Máy In Pad & In Lụa Công Nghiệp | VNPIS',
  description:
    'Giải pháp in 3D đồ gá (Jig), khuôn gá định vị chuyên dụng cho máy in Pad (Tampon) và máy in Lụa công nghiệp. Dung sai ±0.1mm, nhựa kỹ thuật PA-CF, PETG, TPU, SLA, SLS kháng dung môi, giao nhanh 24–48h tại TP.HCM & toàn quốc.',
  keywords: [
    'giải pháp in 3D đồ gá',
    'in 3D đồ gá',
    'in 3D jig',
    'đồ gá in pad',
    'jig in tampon',
    'khuôn gá in lụa',
    'đồ gá in lụa công nghiệp',
    'dịch vụ in 3D đồ gá TPHCM',
    'thiết kế đồ gá in 3D theo yêu cầu',
    'pad printing jig 3d printed',
    'screen printing fixture 3d',
  ],
  openGraph: {
    title: 'Giải Pháp In 3D Đồ Gá (Jig) Chuyên Dụng Cho In Pad & In Lụa | VNPIS',
    description:
      'Gia công đồ gá Jig in 3D ôm khít biên dạng sản phẩm, chống lệch hình, chịu lực ép đầu pad & kháng dung môi mực in. Giao nhanh 24–48 giờ.',
    url: 'https://vnpis.com/services/3d-printing-jig',
    siteName: 'VNPIS Industrial Solutions',
    images: [
      {
        url: 'https://vnpis.com/images/services/3d-printing-pad-jig.jpg',
        width: 1200,
        height: 675,
        alt: 'Đồ gá Jig in 3D chuyên dụng cho máy in Pad và máy in Lụa tại VNPIS',
      },
    ],
    locale: 'vi_VN',
    type: 'website',
  },
};

const faqs = [
  {
    q: 'Chưa có file thiết kế 3D (STEP/STL), chỉ có sản phẩm mẫu thực tế thì VNPIS có làm đồ gá được không?',
    a: 'Hoàn toàn được. Bạn chỉ cần gửi sản phẩm mẫu thực tế (và thông số bàn máy in Pad hoặc máy in Lụa đang sử dụng) về xưởng VNPIS. Đội ngũ kỹ sư của chúng tôi sẽ đo kiểm chính xác hoặc quét 3D ngược (3D Scanning) để dựng lại biên dạng sản phẩm, thiết kế lòng khuôn (nest) ôm khít và tối ưu góc in trước khi tiến hành in 3D.',
  },
  {
    q: 'Nhựa in 3D có bị chảy hoặc giòn khi tiếp xúc với dung môi lau mực in Pad / in Lụa không?',
    a: 'Nếu dùng nhựa PLA thông thường thì dễ bị biến dạng và xuống cấp khi gặp dung môi mạnh (như Cyclohexanone, Thinner, cồn công nghiệp). Tại VNPIS, chúng tôi sử dụng các dòng nhựa kỹ thuật chuyên dụng cho xưởng in như PETG, PA-CF (Nylon sợi Carbon) hoặc SLS PA12 có khả năng kháng hóa chất và dung môi mực in rất tốt, đồng thời có thể phủ lớp bảo vệ bề mặt tùy theo loại dung môi xưởng đang dùng.',
  },
  {
    q: 'Thời gian thiết kế và in 3D một bộ đồ gá Jig mất bao lâu?',
    a: 'Với khách hàng đã có sẵn file 3D sản phẩm (STEP/IGES), thời gian thiết kế Jig và in hoàn thiện chỉ từ 24 – 48 giờ. Với đơn hàng cần gửi mẫu thật để đo kiểm/Scan 3D, thời gian hoàn thành trung bình từ 2 – 3 ngày làm việc — nhanh hơn gấp 3–5 lần so với gia công phay CNC truyền thống.',
  },
  {
    q: 'Khi nào nên chọn đồ gá In 3D, khi nào nên chọn CNC Nhôm hoặc nhựa POM?',
    a: 'In 3D là lựa chọn tối ưu nhất cho: (1) sản phẩm có bề mặt cong, lồi lõm, biên dạng hữu cơ khó phay CNC; (2) đơn hàng chạy mẫu, số lượng vừa và nhỏ, hoặc xưởng thay đổi mã hàng (SKU) liên tục; (3) cần làm nhanh trong 24–48h với chi phí thấp. Đối với dây chuyền chạy hàng triệu lượt ép nặng liên tục, VNPIS cung cấp thêm giải pháp Hybrid (khung in 3D kết hợp chốt/bạc định vị CNC Nhôm hoặc POM) để tối ưu cả tuổi thọ lẫn chi phí.',
  },
  {
    q: 'Đồ gá in 3D có làm trầy xước vỏ mỹ phẩm bóng, nhựa xi mạ hoặc linh kiện sơn tĩnh điện không?',
    a: 'Không. VNPIS thiết kế giải pháp đa vật liệu: phần khung chịu lực in bằng PA-CF hoặc PETG/ABS cứng vững, còn toàn bộ bề mặt tiếp xúc trực tiếp với sản phẩm sẽ được lót đệm nhựa dẻo TPU công nghiệp hoặc gia công bề mặt mịn SLA, giúp giữ chặt phôi mà tuyệt đối không gây trầy xước.',
  },
  {
    q: 'VNPIS có xuất hóa đơn VAT, ký bảo mật NDA và giao hàng đi các KCN tỉnh ngoài không?',
    a: 'Có. Công ty TNHH VNPIS hỗ trợ đầy đủ hợp đồng B2B, xuất hóa đơn VAT, ký thỏa thuận bảo mật bản vẽ (NDA) cho các doanh nghiệp FDI và phòng R&D. Chúng tôi giao hàng nhanh trong ngày tại TP.HCM, Bình Dương, Đồng Nai, Long An và chuyển phát hỏa tốc toàn quốc (Hà Nội, Bắc Ninh, Hải Phòng, Đà Nẵng...).',
  },
];

const jsonLdService = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Dịch Vụ In 3D Đồ Gá (Jig) Cho In Pad & In Lụa Công Nghiệp',
  serviceType: '3D Printing Jig & Fixture Manufacturing for Pad Printing and Screen Printing',
  provider: {
    '@type': 'Organization',
    name: 'CÔNG TY TNHH VNPIS',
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
  description:
    'Thiết kế và gia công in 3D đồ gá (Jig/Fixture) chuyên dụng cho máy in Pad (Tampon) và máy in Lụa công nghiệp với vật liệu kỹ thuật PA-CF, PETG, TPU, SLA, SLS.',
};

const jsonLdFaq = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.a,
    },
  })),
};

const jsonLdBreadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: 'https://vnpis.com' },
    { '@type': 'ListItem', position: 2, name: 'Dịch vụ', item: 'https://vnpis.com/services' },
    {
      '@type': 'ListItem',
      position: 3,
      name: 'In 3D Đồ Gá (Jig) In Pad & In Lụa',
      item: 'https://vnpis.com/services/3d-printing-jig',
    },
  ],
};

export default function ThreeDPrintingJigServicePage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Structured Data for SEO & AI Overviews (GEO) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdService) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumb) }}
      />

      {/* 1. HERO SECTION */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950/70 via-slate-950 to-orange-950/40" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-orange-500/15 text-orange-300 text-xs sm:text-sm font-bold tracking-wider mb-6 border border-orange-500/30 uppercase">
                <Box className="w-4 h-4" />
                <span>Dịch Vụ Kỹ Thuật Chuyên Sâu VNPIS</span>
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight leading-[1.15]">
                In 3D Đồ Gá (Jig) Chuyên Dụng Cho{' '}
                <span className="text-orange-400">In Pad</span> &{' '}
                <span className="text-blue-400">In Lụa</span>
              </h1>

              <p className="text-lg md:text-xl text-slate-300 mb-8 leading-relaxed max-w-2xl">
                Thiết kế ngược từ mẫu thật & in 3D khuôn gá định vị chuẩn kỹ thuật máy in công nghiệp. Ôm khít mọi bề mặt cong, chống lệch hình, chịu lực ép đầu silicone & kháng dung môi mực in — hoàn thiện thần tốc chỉ trong <strong className="text-white">24–48 giờ</strong>.
              </p>

              <div className="grid grid-cols-3 gap-4 mb-10 max-w-xl">
                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
                  <div className="text-2xl font-extrabold text-orange-400">24–48h</div>
                  <div className="text-xs text-slate-400 mt-1">Tốc độ hoàn thiện & giao hàng</div>
                </div>
                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
                  <div className="text-2xl font-extrabold text-blue-400">±0.1 mm</div>
                  <div className="text-xs text-slate-400 mt-1">Dung sai định vị sắc nét</div>
                </div>
                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
                  <div className="text-2xl font-extrabold text-emerald-400">-60%</div>
                  <div className="text-xs text-slate-400 mt-1">Chi phí so với phay CNC nhôm</div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="#bao-gia-jig-3d"
                  className="inline-flex items-center justify-center px-8 py-4 text-base font-bold text-white bg-orange-600 rounded-xl hover:bg-orange-700 transition-all shadow-xl shadow-orange-600/25"
                >
                  Gửi Mẫu / File 3D Nhận Báo Giá <ArrowRight className="ml-2 w-5 h-5" />
                </a>
                <a
                  href="tel:0987453866"
                  className="inline-flex items-center justify-center px-7 py-4 text-base font-bold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-all"
                >
                  <PhoneCall className="mr-2 w-5 h-5 text-blue-400" />
                  Kỹ Sư Tư Vấn: 0987 453 866
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-900">
                <img
                  src="/images/services/3d-printing-pad-jig.jpg"
                  alt="Đồ gá Jig in 3D vật liệu PA-CF và đệm TPU gắn trên máy in Pad công nghiệp"
                  className="w-full h-auto object-cover"
                />
                <div className="p-5 bg-slate-900/95 border-t border-slate-800">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span className="font-semibold text-orange-400 uppercase tracking-wider">
                      Ứng dụng thực tế
                    </span>
                    <span>Vật liệu: PA-CF + Đệm TPU</span>
                  </div>
                  <p className="text-sm text-slate-200 font-medium">
                    Khuôn gá in Pad đa hốc (Multi-cavity) ôm khít nắp mỹ phẩm cong, không trầy xước bề mặt bóng.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHY VNPIS VS GENERIC 3D PRINT SHOPS */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <span className="text-blue-600 font-bold text-sm uppercase tracking-wider">
              Lợi Thế Độc Quyền Của Chuyên Gia In Ấn
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-2 mb-5">
              Tại Sao Đặt In 3D Đồ Gá Tại VNPIS Thay Vì Xưởng In 3D Thông Thường?
            </h2>
            <p className="text-lg text-slate-600">
              Một chiếc đồ gá in tốt không chỉ cần &ldquo;in ra đúng kích thước&rdquo;, mà phải hiểu rõ cơ chế ép mực, góc nghiêng đầu Pad, lực gạt lụa và đặc tính hóa chất trong xưởng in.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-slate-50 p-7 rounded-2xl border border-slate-200/80 hover:border-blue-400 hover:shadow-lg transition-all">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-5">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">Am Hiểu Kết Cấu Máy In</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Thiết kế sẵn rãnh T-slot, lỗ bắt bulong, cấy ren đồng (heat-set inserts) chuẩn khớp bàn máy in Pad 1–6 màu, mâm xoay (rotary) và máy in Lụa phẳng/tròn.
              </p>
            </div>

            <div className="bg-slate-50 p-7 rounded-2xl border border-slate-200/80 hover:border-orange-400 hover:shadow-lg transition-all">
              <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center mb-5">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">Chịu Lực Ép & Kháng Dung Môi</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Tính toán hướng lớp in và mật độ đan lưới (gyroid infill) chống lún khi đầu silicone dập hàng vạn lần; chọn nhựa kháng dung môi pha mực in.
              </p>
            </div>

            <div className="bg-slate-50 p-7 rounded-2xl border border-slate-200/80 hover:border-emerald-400 hover:shadow-lg transition-all">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center mb-5">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">Tối Ưu Thao Tác Công Nhân</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Tích hợp vát mép gắp thả nhanh (finger relief), nam châm giữ phôi hoặc rãnh hút chân không giúp tăng 20–35% sản lượng in mỗi ca.
              </p>
            </div>

            <div className="bg-slate-50 p-7 rounded-2xl border border-slate-200/80 hover:border-purple-400 hover:shadow-lg transition-all">
              <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mb-5">
                <Wrench className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">Test Thực Tế Trên Máy In</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                VNPIS sở hữu sẵn hệ thống máy in Pad & in Lụa tại xưởng để lắp gá thử phôi, kiểm tra độ rơ lắc và độ sắc nét trước khi bàn giao.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. TWO CORE JIG APPLICATIONS (PAD PRINTING & SCREEN PRINTING) */}
      <section className="py-20 bg-slate-100">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-14 max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              2 Dòng Đồ Gá (Jig) In 3D Chuyên Biệt Tại VNPIS
            </h2>
            <p className="text-lg text-slate-600">
              Giải quyết triệt để lỗi lệch vị trí, nhòe chữ, trầy xước phôi và chậm đổi mã hàng (Quick Changeover).
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 mb-12">
            {/* Pad Printing Jig */}
            <div className="bg-white rounded-3xl p-8 md:p-10 border border-slate-200 shadow-sm flex flex-col">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-600 bg-orange-50 px-3 py-1.5 rounded-full w-fit mb-5">
                <span>01. Pad Printing Fixture</span>
              </div>
              <h3 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4">
                Đồ Gá Jig Cho Máy In Pad (In Tampon)
              </h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                In Pad thường in trên các bề mặt cong, lõm, vát nghiêng hoặc sản phẩm kích thước nhỏ. Đồ gá in 3D tạo lòng khuôn (conformal nest) ôm khít 100% biên dạng sản phẩm mà dao phay CNC khó cắt tới.
              </p>
              <ul className="space-y-3.5 text-slate-700 mb-8 flex-grow">
                {[
                  'Jig định vị sản phẩm cong/phức tạp: nắp mỹ phẩm, vỏ son, chuột máy tính, nút bấm, linh kiện y tế, phụ tùng ô tô – xe máy.',
                  'Bộ gá mâm xoay (Rotary Table Jig) 8–24 trạm cho máy in Pad nhiều màu tự động, đồng bộ tâm chính xác.',
                  'Jig đa hốc (Multi-cavity) in cùng lúc 2–4 sản phẩm mỗi nhịp dập giúp nhân đôi năng suất.',
                  'Tích hợp đệm TPU mềm tại điểm tiếp xúc chống trầy xước cho nhựa bóng, vỏ sơn UV, bề mặt xi mạ.',
                  'Chống võng, chống xê dịch dưới áp lực khí nén từ đầu silicone dập xuống liên tục.',
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start">
                    <CheckCircle2 className="w-5 h-5 text-orange-500 mr-3 shrink-0 mt-0.5" />
                    <span className="text-sm md:text-base">{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/solutions/pad-printing"
                className="inline-flex items-center text-orange-600 font-bold hover:text-orange-700 transition-colors"
              >
                Xem hệ sinh thái Giải pháp In Pad VNPIS <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </div>

            {/* Screen Printing Jig */}
            <div className="bg-white rounded-3xl p-8 md:p-10 border border-slate-200 shadow-sm flex flex-col">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full w-fit mb-5">
                <span>02. Screen Printing Fixture</span>
              </div>
              <h3 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4">
                Đồ Gá Jig Cho Máy In Lụa (In Lưới)
              </h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Lực kéo ngang của dao gạt mực (squeegee) dễ làm dịch chuyển phôi hoặc lệch nét khi chồng nhiều màu. Đồ gá in 3D giữ chắc phôi phẳng lẫn phôi tròn mà không làm móp vỏ mỏng.
              </p>
              <ul className="space-y-3.5 text-slate-700 mb-8 flex-grow">
                {[
                  'Jig in lụa phẳng (Flatbed): định vị vỏ hộp nhựa, mặt bảng điều khiển, kính cường lực, linh kiện điện tử.',
                  'Jig in lụa tròn / hình nón (Cylindrical & Conical): cụm đỡ chai lọ mỹ phẩm, bình giữ nhiệt, tuýp kem, ly cốc.',
                  'Khuôn gá tích hợp rãnh hút chân không (Vacuum Jig) in 3D nguyên khối cho màng mỏng, tem nhãn, phôi nhẹ.',
                  'Cữ chặn & chốt định vị siêu chính xác hỗ trợ in chồng 2–4 màu (Multi-color Registration) không lệch tâm.',
                  'Trọng lượng siêu nhẹ, thay khuôn nhanh (Quick Change) khi chuyển đổi đơn hàng nhiều SKU.',
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start">
                    <CheckCircle2 className="w-5 h-5 text-blue-600 mr-3 shrink-0 mt-0.5" />
                    <span className="text-sm md:text-base">{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/solutions/screen-printing"
                className="inline-flex items-center text-blue-600 font-bold hover:text-blue-700 transition-colors"
              >
                Xem hệ sinh thái Giải pháp In Lụa VNPIS <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Showcase Image 2 */}
          <div className="bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-xl grid md:grid-cols-12 items-center">
            <div className="md:col-span-7">
              <img
                src="/images/services/3d-printing-screen-jig.jpg"
                alt="Bộ sưu tập đồ gá Jig in 3D cho máy in lụa phẳng và in lụa chai tròn tại xưởng kỹ thuật VNPIS"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-5 p-8 md:p-10 text-white">
              <span className="text-blue-400 text-xs font-bold uppercase tracking-widest">
                Độ Chính Xác Kiểm Chứng
              </span>
              <h3 className="text-2xl font-bold mt-2 mb-4">
                Hỗ Trợ Thiết Kế Đồ Gá Kết Hợp (Hybrid Jig)
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed mb-6">
                Với các dây chuyền sản xuất công nghiệp chạy cường độ cao, VNPIS kết hợp thân Jig in 3D siêu nhẹ cùng các chi tiết cơ khí chính xác như chốt định vị thép, bạc dẫn hướng, ren đồng cấy nhiệt và đệm chống trượt POM/TPU — mang lại độ bền tiệm cận CNC với chi phí tiết kiệm đến 60%.
              </p>
              <a
                href="#bao-gia-jig-3d"
                className="inline-flex items-center text-sm font-bold text-orange-400 hover:text-orange-300"
              >
                Nhận tư vấn cấu hình Jig phù hợp <ArrowRight className="ml-2 w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 4. MATERIALS & 3D PRINTING TECHNOLOGIES */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-14 max-w-3xl mx-auto">
            <span className="text-orange-600 font-bold text-sm uppercase tracking-wider">
              Vật Liệu Kỹ Thuật Công Nghiệp
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-2 mb-4">
              Lựa Chọn Đúng Vật Liệu Cho Môi Trường Xưởng In
            </h2>
            <p className="text-lg text-slate-600">
              Không dùng nhựa in đồ chơi. Mọi đồ gá tại VNPIS đều được tư vấn vật liệu theo đúng áp lực máy, nhiệt độ sấy và loại dung môi mực in của xưởng.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                tag: 'Phổ Biến & Tiết Kiệm',
                name: 'PETG / ABS / ASA Công Nghiệp',
                tech: 'Công nghệ FDM Chính Xác',
                desc: 'Độ bền va đập tốt, kháng ẩm và kháng hóa chất nhẹ. Rất phù hợp làm đồ gá in lụa phẳng, khung đế gá lớn, jig chạy mẫu và sản xuất lô vừa.',
                specs: ['Dung sai: ±0.15 mm', 'Kháng dung môi: Khá tốt', 'Chi phí: Tối ưu nhất'],
                accent: 'blue',
              },
              {
                tag: 'Chịu Lực & Mài Mòn Cao',
                name: 'PA-CF / PETG-CF (Sợi Carbon)',
                tech: 'Công nghệ FDM Kỹ Thuật Cao',
                desc: 'Nhựa Nylon hoặc PETG gia cường sợi Carbon cho độ cứng vững cực cao, chống biến dạng dưới lực ép đầu silicone máy in Pad, thay thế nhôm nhẹ hiệu quả.',
                specs: ['Dung sai: ±0.1 mm', 'Kháng dung môi: Rất tốt', 'Chịu lực ép: Cao'],
                accent: 'orange',
              },
              {
                tag: 'Chống Trầy Bề Mặt Bóng',
                name: 'TPU Công Nghiệp (85A – 95A)',
                tech: 'Đệm Mềm Bảo Vệ Phôi',
                desc: 'Dùng làm lớp lót tiếp xúc, chấu kẹp đàn hồi ôm sát vỏ mỹ phẩm sơn bóng, linh kiện mạ chrome, kính hoặc nhựa trong suốt mà không để lại vết xước.',
                specs: ['Độ đàn hồi: Tùy chọn Shore A', 'Chống trượt phôi: Xuất sắc', 'Kháng dầu mỡ: Rất tốt'],
                accent: 'emerald',
              },
              {
                tag: 'Chi Tiết Siêu Nhỏ & Mịn',
                name: 'Tough / Rigid Engineering Resin',
                tech: 'Công nghệ SLA Công Nghiệp',
                desc: 'Bề mặt láng mịn gần như khuôn đúc, độ sắc nét từng chi tiết nhỏ. Lý tưởng cho đồ gá linh kiện điện tử micro, đầu nối, thiết bị y tế, nắp chai nhỏ.',
                specs: ['Dung sai: ±0.05 – 0.1 mm', 'Độ mịn bề mặt: Xuất sắc', 'Chống lệch tâm: Tuyệt đối'],
                accent: 'purple',
              },
              {
                tag: 'Chạy Hàng Loạt & Kênh Hút',
                name: 'Nylon PA12 (Thiêu Kết Laser)',
                tech: 'Công nghệ SLS Công Nghiệp',
                desc: 'Cơ tính đồng nhất mọi phương (không tách lớp), kháng gần như toàn bộ dung môi mực in, in được rãnh hút chân không phức tạp bên trong không cần support.',
                specs: ['Tuổi thọ: Hàng trăm nghìn chu kỳ', 'Kháng dung môi: Tuyệt đối', 'Cấu trúc phức tạp: Không giới hạn'],
                accent: 'slate',
              },
              {
                tag: 'Tối Ưu Dây Chuyền FDI',
                name: 'Hybrid Jig (In 3D + CNC POM/Nhôm)',
                tech: 'Giải Pháp Lai Độc Quyền',
                desc: 'Thân Jig in 3D ôm khít biên dạng phức tạp, ghép thêm chốt định vị thép, ren đồng cấy nhiệt và bề mặt trượt bằng nhựa POM hoặc nhôm CNC.',
                specs: ['Bền bỉ như CNC', 'Nhẹ hơn nhôm 50–70%', 'Dễ thay thế cụm mài mòn'],
                accent: 'indigo',
              },
            ].map((mat, idx) => (
              <div
                key={idx}
                className="bg-slate-50 rounded-2xl p-7 border border-slate-200 hover:shadow-lg transition-all flex flex-col"
              >
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  {mat.tag}
                </span>
                <h3 className="text-xl font-bold text-slate-900 mb-1">{mat.name}</h3>
                <div className="text-xs font-semibold text-blue-600 mb-4">{mat.tech}</div>
                <p className="text-sm text-slate-600 leading-relaxed mb-5 flex-grow">{mat.desc}</p>
                <div className="pt-4 border-t border-slate-200 space-y-1.5">
                  {mat.specs.map((s, i) => (
                    <div key={i} className="text-xs font-medium text-slate-700 flex items-center">
                      <Layers className="w-3.5 h-3.5 text-orange-500 mr-2 shrink-0" />
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. COMPARISON TABLE (SEO & GEO MAGNET) */}
      <section className="py-20 bg-slate-900 text-white">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-12 max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              So Sánh Đồ Gá In 3D vs Gia Công CNC Nhôm / Nhựa POM / Đổ Khuôn Epoxy
            </h2>
            <p className="text-slate-300">
              Bảng đối chiếu thực tế giúp quản lý sản xuất và kỹ sư xưởng in chọn đúng phương án tối ưu ngân sách & tiến độ.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-700 bg-slate-950/60">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-slate-700 bg-slate-800/80 text-xs uppercase tracking-wider text-slate-300">
                  <th className="p-4 font-bold">Tiêu Chí Đánh Giá</th>
                  <th className="p-4 font-bold text-orange-400">Đồ Gá In 3D (VNPIS)</th>
                  <th className="p-4 font-bold">Phay CNC Nhôm / POM</th>
                  <th className="p-4 font-bold">Đổ Khuôn Nhựa Epoxy Thủ Công</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-sm">
                <tr>
                  <td className="p-4 font-semibold text-slate-200">Thời gian hoàn thiện</td>
                  <td className="p-4 text-emerald-400 font-bold">24 – 48 giờ</td>
                  <td className="p-4 text-slate-300">5 – 14 ngày</td>
                  <td className="p-4 text-slate-300">2 – 4 ngày (chờ đóng rắn)</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-200">Chi phí chế tạo</td>
                  <td className="p-4 text-emerald-400 font-bold">Thấp (Tiết kiệm 40–60%)</td>
                  <td className="p-4 text-slate-300">Cao (Tốn phí lập trình CAM & phôi)</td>
                  <td className="p-4 text-slate-300">Trung bình (tốn công thợ làm tay)</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-200">Biên dạng cong 3D phức tạp</td>
                  <td className="p-4 text-emerald-400 font-bold">Tự do tuyệt đối, ôm khít 100%</td>
                  <td className="p-4 text-slate-300">Bị giới hạn bởi góc dao phay</td>
                  <td className="p-4 text-slate-300">Ôm mẫu nhưng khó chuẩn tâm tọa độ</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-200">Đồng bộ nhiều bộ Jig (Mâm xoay)</td>
                  <td className="p-4 text-emerald-400 font-bold">Đồng nhất 100% từ 1 file CAD</td>
                  <td className="p-4 text-slate-300">Đồng nhất cao, chi phí nhân lên</td>
                  <td className="p-4 text-slate-300">Khó đồng đều giữa các trạm in</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-200">Trọng lượng thao tác</td>
                  <td className="p-4 text-emerald-400 font-bold">Siêu nhẹ, công nhân đỡ mỏi</td>
                  <td className="p-4 text-slate-300">Nặng (nhôm) / Trung bình (POM)</td>
                  <td className="p-4 text-slate-300">Khá nặng & dễ mẻ góc khi rơi</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-200">Chỉnh sửa khi đổi mẫu sản phẩm</td>
                  <td className="p-4 text-emerald-400 font-bold">Sửa file CAD & in lại trong ngày</td>
                  <td className="p-4 text-slate-300">Phải bỏ phôi cũ làm lại từ đầu</td>
                  <td className="p-4 text-slate-300">Phải đục phá & đổ lại thủ công</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 6. 4-STEP PROCESS */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-14 max-w-3xl mx-auto">
            <span className="text-blue-600 font-bold text-sm uppercase tracking-wider">
              Quy Trình Chuẩn Hóa B2B
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-2 mb-4">
              4 Bước Đặt In 3D Đồ Gá Nhanh Chóng Tại VNPIS
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                icon: FileCode2,
                title: 'Tiếp Nhận File / Mẫu Thật',
                desc: 'Nhận file 3D (STEP, IGES, STL) hoặc nhận sản phẩm mẫu thực tế để kỹ sư VNPIS đo kiểm & Scan 3D ngược.',
              },
              {
                step: '02',
                icon: Ruler,
                title: 'Thiết Kế CAD & Báo Giá',
                desc: 'Dựng mô hình Jig tối ưu góc in, lực ép, lỗ bắt bàn máy; gửi bản vẽ 3D duyệt phương án và báo giá minh bạch.',
              },
              {
                step: '03',
                icon: Sparkles,
                title: 'In 3D & Hậu Kỳ Kỹ Thuật',
                desc: 'In bằng nhựa kỹ thuật đúng yêu cầu, cấy ren đồng chịu lực, gắn đệm TPU chống trầy hoặc chốt định vị kim loại.',
              },
              {
                step: '04',
                icon: Clock,
                title: 'QC Test Mẫu & Giao Hàng',
                desc: 'Kiểm tra dung sai bằng thước đo chuyên dụng, gá thử sản phẩm thực tế và giao tận xưởng trong 24–48 giờ.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative bg-slate-50 p-7 rounded-2xl border border-slate-200 hover:border-blue-400 transition-all"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-3xl font-black text-slate-200">{item.step}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. FAQ SECTION */}
      <section className="py-20 bg-slate-100">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-1.5 text-blue-600 font-bold text-sm uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" /> Giải Đáp Kỹ Thuật
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-2">
              Câu Hỏi Thường Gặp Về Đồ Gá Jig In 3D
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <details
                key={index}
                className="group bg-white rounded-2xl border border-slate-200 p-6 open:shadow-md transition-all"
                open={index === 0}
              >
                <summary className="font-bold text-slate-900 text-base md:text-lg cursor-pointer list-none flex items-center justify-between gap-4">
                  <span>{faq.q}</span>
                  <span className="text-blue-600 text-2xl font-light shrink-0 group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="text-slate-600 text-sm md:text-base leading-relaxed mt-4 pt-4 border-t border-slate-100">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CONSULTATION & QUOTE FORM */}
      <section id="bao-gia-jig-3d" className="py-20 bg-slate-950">
        <div className="container mx-auto px-4">
          <ConsultationForm
            title="Nhận Tư Vấn & Báo Giá In 3D Đồ Gá (Jig)"
            subtitle="Mô tả sản phẩm cần in, loại máy in Pad / in Lụa đang dùng hoặc số lượng Jig cần làm. Kỹ sư VNPIS sẽ liên hệ tư vấn vật liệu và báo giá trong 15 phút."
            pageTitle="Dịch vụ In 3D Đồ Gá (Jig) cho In Pad & In Lụa"
          />
        </div>
      </section>

      {/* 9. RELATED SERVICES & SOLUTIONS (INTERNAL LINKING) */}
      <section className="py-16 bg-white border-t border-slate-200">
        <div className="container mx-auto px-4 max-w-6xl">
          <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">
            Hệ Sinh Thái In Pad & In Lụa Trọn Gói Tại VNPIS
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                title: 'Giải Pháp In Pad (Tampon)',
                desc: 'Máy in, đầu silicone, bản khắc thép & mực in chuyên dụng.',
                href: '/solutions/pad-printing',
              },
              {
                title: 'Giải Pháp In Lụa Công Nghiệp',
                desc: 'Máy in lụa phẳng/tròn tự động và vật tư lưới in cao cấp.',
                href: '/solutions/screen-printing',
              },
              {
                title: 'Dịch Vụ Gia Công In Pad',
                desc: 'Nhận in gia công trực tiếp tại xưởng VNPIS với độ bám dính cao.',
                href: '/dich-vu-in-gia-cong',
              },
              {
                title: 'Dịch Vụ Gia Công In Lụa',
                desc: 'In lụa tự động số lượng lớn trên nhựa, thủy tinh, kim loại.',
                href: '/services/screen-printing-service',
              },
            ].map((link, idx) => (
              <Link
                key={idx}
                href={link.href}
                className="group p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-500 hover:shadow-md transition-all"
              >
                <h3 className="font-bold text-slate-900 group-hover:text-blue-600 mb-2 flex items-center justify-between">
                  <span>{link.title}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">{link.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
