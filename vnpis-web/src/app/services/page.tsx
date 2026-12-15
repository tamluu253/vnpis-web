import React from 'react';
import Link from 'next/link';
import { ArrowRight, Wrench, Layers, Printer, Palette, Box, Cpu, ShieldCheck } from 'lucide-react';

export const metadata = {
  alternates: {
    canonical: 'https://vnpis.com/services',
  },
  title: 'Dịch Vụ Gia Công In Ấn & Kỹ Thuật Máy In Công Nghiệp | VNPIS',
  description:
    'Hệ sinh thái dịch vụ B2B tại VNPIS: Gia công in tampon, gia công in lụa, in 3D đồ gá (Jig), cho thuê máy in công nghiệp, sửa chữa bảo trì máy in và quản trị màu sắc.',
};

const servicesList = [
  {
    title: 'Dịch Vụ Gia Công In Tampon & In Ấn Công Nghiệp',
    desc: 'Nhận in gia công logo, thông số kỹ thuật, ký hiệu lên linh kiện nhựa ABS/PP/PE, kim loại, nắp chai, thiết bị y tế đạt chuẩn pass test 3M.',
    href: '/dich-vu-in-gia-cong',
    badge: 'GIA CÔNG XƯỞNG IN',
    icon: Printer,
  },
  {
    title: 'Dịch Vụ Gia Công In Lụa Công Nghiệp',
    desc: 'Gia công in lụa phẳng và in lụa trụ tròn trên chai lọ mỹ phẩm, kính, bao bì nhựa và bảng mạch điện tử PCB với độ sắc nét cao.',
    href: '/services/screen-printing-service',
    badge: 'IN LỤA PHẲNG & TRÒN',
    icon: Layers,
  },
  {
    title: 'Thiết Kế & In 3D Đồ Gá (Jig) Cho Máy In Pad & In Lụa',
    desc: 'Gia công đồ gá định vị sản phẩm bằng công nghệ in 3D chính xác cao, rút ngắn thời gian gá phôi, giảm sai số lệch màu khi in nhiều màu.',
    href: '/services/3d-printing-jig',
    badge: 'DỊCH VỤ MỚI · ĐỘC QUYỀN',
    icon: Box,
  },
  {
    title: 'Cho Thuê Máy In Công Nghiệp (OaaS)',
    desc: 'Cho thuê máy in phun Date CIJ, TIJ, máy in Pad và máy in UV theo tháng/quý/năm không cần đầu tư CapEx, bao trọn bảo trì.',
    href: '/services/machine-rental',
    badge: 'TIẾT KIỆM CAPEX',
    icon: ShieldCheck,
  },
  {
    title: 'Bảo Trì & Sửa Chữa Máy In Công Nghiệp',
    desc: 'Xử lý nhanh sự cố nghẹt béc, lỗi bơm mực, lỗi board mạch máy in CIJ (Videojet, Domino, Linx, Hitachi), máy in Pad và máy in Lụa.',
    href: '/services/machine-repair',
    badge: 'KỸ THUẬT 24/7',
    icon: Wrench,
  },
  {
    title: 'Quản Trị Màu Sắc (Color Management)',
    desc: 'Đo màu quang phổ, tạo ICC Profile chuẩn hóa máy in phun công nghiệp và máy in UV, đảm bảo sai lệch màu Delta E < 2.',
    href: '/services/color-management',
    badge: 'CHUẨN MÀU PANTONE',
    icon: Palette,
  },
  {
    title: 'Giải Pháp In Dữ Liệu Biến Đổi & Mã QR',
    desc: 'Tích hợp hệ thống in mã QR chống giả, mã vạch 2D/DataMatrix và Camera Inspection kiểm phẩm tự động trên dây chuyền.',
    href: '/in-ky-thuat-so',
    badge: 'IN KTS & QR CODE',
    icon: Cpu,
  },
];

export default function ServicesHubPage() {
  return (
    <main className="min-h-screen bg-slate-50 font-sans pt-24 pb-20">
      <section className="bg-slate-900 text-white py-20 mb-14">
        <div className="container mx-auto px-4 max-w-5xl text-center">
          <span className="inline-block px-4 py-1.5 rounded-full bg-orange-500/20 text-orange-300 text-xs font-bold uppercase tracking-wider border border-orange-500/30 mb-5">
            VNPIS B2B Services
          </span>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-5">
            Dịch Vụ Gia Công &amp; Kỹ Thuật In Công Nghiệp
          </h1>
          <p className="text-lg text-slate-300 max-w-3xl mx-auto leading-relaxed">
            Từ gia công in ấn tại xưởng công suất 50.000+ sản phẩm/ngày đến thiết kế in 3D đồ gá, cho thuê máy và bảo trì tận nhà máy trên toàn quốc.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 max-w-6xl">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7 mb-16">
          {servicesList.map((svc) => {
            const Icon = svc.icon;
            return (
              <Link
                key={svc.href}
                href={svc.href}
                className="group bg-white rounded-3xl border border-slate-200 p-7 shadow-sm hover:shadow-xl hover:border-blue-300 transition-all flex flex-col"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-extrabold text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
                    {svc.badge}
                  </span>
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors mb-3">
                  {svc.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-6 flex-grow">
                  {svc.desc}
                </p>
                <span className="inline-flex items-center text-blue-600 font-bold text-sm mt-auto">
                  Xem chi tiết dịch vụ <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            );
          })}
        </div>

        <div className="bg-slate-900 text-white rounded-3xl p-10 text-center">
          <h2 className="text-2xl md:text-3xl font-extrabold mb-3">
            Cần Báo Giá Dịch Vụ Hoặc Khảo Sát Dây Chuyền?
          </h2>
          <p className="text-slate-300 max-w-2xl mx-auto mb-6">
            Liên hệ trực tiếp Hotline/Zalo 0987 453 866 để được kỹ sư VNPIS tư vấn phương án tối ưu nhất cho nhà máy của bạn.
          </p>
          <Link href="/contact" className="inline-flex items-center px-8 py-3.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl transition-colors">
            Nhận Tư Vấn Miễn Phí <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
      </section>
    </main>
  );
}
