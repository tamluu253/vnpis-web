import React from 'react';
import Link from 'next/link';
import { ArrowRight, Printer, Layers, Zap, QrCode, Cpu, Droplet, BookOpen } from 'lucide-react';

export const metadata = {
  alternates: {
    canonical: 'https://vnpis.com/solutions',
  },
  title: 'Giải Pháp In Ấn Công Nghiệp Toàn Diện | VNPIS',
  description:
    'Tổng hợp các giải pháp in công nghiệp hàng đầu từ VNPIS: In Tampon (Pad Printing), In Lụa (Screen Printing), UV Single Pass, In Dữ Liệu Biến Đổi QR Code, In Date CIJ/TIJ và Giải pháp DTG S.K.',
};

const solutionsList = [
  {
    title: 'Giải Pháp In Tampon (Pad Printing)',
    desc: 'Công nghệ in truyền mực bằng đầu silicone cho bề mặt cong, lồi lõm: linh kiện điện tử, nắp chai, thiết bị y tế, đồ chơi, mác cổ áo Tagless.',
    href: '/solutions/pad-printing',
    extraHref: '/in-tampon',
    extraLabel: 'Xem trang In Tampon',
    icon: Printer,
  },
  {
    title: 'Giải Pháp In Lụa Công Nghiệp (Screen Printing)',
    desc: 'Hệ thống máy in lụa phẳng chân không và máy in lụa tròn bán tự động/tự động cho chai lọ mỹ phẩm, thủy tinh, bao bì và bảng mạch PCB.',
    href: '/solutions/screen-printing',
    extraHref: '/in-lua',
    extraLabel: 'Xem trang In Lụa',
    icon: Layers,
  },
  {
    title: 'Giải Pháp In UV Single Pass Tốc Độ Cao',
    desc: 'Máy in phun UV công nghiệp 1 lượt (Single Pass) dạng cấp tờ rời và dạng cuộn tốc độ đến 150m/phút cho thùng carton, túi màng và thẻ nhựa.',
    href: '/solutions/uv-single-pass-printing',
    extraHref: '/products/uv-printers',
    extraLabel: 'Xem máy in UV',
    icon: Zap,
  },
  {
    title: 'In Dữ Liệu Biến Đổi & Mã QR Chống Giả',
    desc: 'In mã QR định danh duy nhất, số serial, barcode và tích hợp Camera Inspection kiểm phẩm 100% online loại bỏ mã lỗi tự động.',
    href: '/solutions/variable-data-printing',
    extraHref: '/in-ky-thuat-so',
    extraLabel: 'Xem In Kỹ Thuật Số',
    icon: QrCode,
  },
  {
    title: 'Giải Pháp In Date & Mã Hóa Công Nghiệp (CIJ / TIJ)',
    desc: 'Hệ thống in phun date code, số lô, hạn sử dụng bằng công nghệ CIJ và TIJ HP45 trên mọi chất liệu nhựa, kim loại, thủy tinh, vỏ trứng.',
    href: '/solutions/industrial-coding',
    extraHref: '/muc-in-cij',
    extraLabel: 'Xem Mực CIJ',
    icon: Cpu,
  },
  {
    title: 'Hệ Giải Pháp In Dệt May DTG & Hóa Chất S.K',
    desc: 'Trọn bộ nước phủ Dark/Light S.K, dung dịch vệ sinh CSX, đầu in Brother GTX bảo hành 1 đổi 1 và phần mềm quản lý xưởng SK PrintFlow.',
    href: '/products/sk-dtg-solution',
    extraHref: '/products/printheads/brother-gtx',
    extraLabel: 'Đầu in Brother GTX',
    icon: Droplet,
  },
];

export default function SolutionsHubPage() {
  return (
    <main className="min-h-screen bg-slate-50 font-sans pt-24 pb-20">
      <section className="bg-slate-900 text-white py-20 mb-14">
        <div className="container mx-auto px-4 max-w-5xl text-center">
          <span className="inline-block px-4 py-1.5 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold uppercase tracking-wider border border-blue-500/30 mb-5">
            VNPIS Industrial Printing Solutions
          </span>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-5">
            Giải Pháp In Ấn Công Nghiệp Toàn Diện
          </h1>
          <p className="text-lg text-slate-300 max-w-3xl mx-auto leading-relaxed">
            Thiết kế giải pháp in trọn gói (Máy móc + Mực in + Vật tư + Đồ gá 3D + Tự động hóa) tối ưu năng suất và chuẩn hóa chất lượng xuất khẩu cho nhà máy.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 max-w-6xl">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7 mb-16">
          {solutionsList.map((sol) => {
            const Icon = sol.icon;
            return (
              <div
                key={sol.href}
                className="bg-white rounded-3xl border border-slate-200 p-7 shadow-sm hover:shadow-xl hover:border-blue-300 transition-all flex flex-col"
              >
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-5">
                  <Icon className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                  <Link href={sol.href} className="hover:text-blue-600 transition-colors">
                    {sol.title}
                  </Link>
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-6 flex-grow">
                  {sol.desc}
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-auto">
                  <Link href={sol.href} className="inline-flex items-center text-blue-600 font-bold text-sm hover:text-blue-700">
                    Chi tiết giải pháp <ArrowRight className="w-4 h-4 ml-1" />
                  </Link>
                  <Link href={sol.extraHref} className="text-xs font-semibold text-slate-500 hover:text-blue-600">
                    {sol.extraLabel}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-3xl p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-extrabold text-blue-700 uppercase tracking-wider mb-2">
              <BookOpen className="w-4 h-4" /> Tài Liệu Kỹ Thuật Độc Quyền
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-2">
              Sổ Tay Khắc Phục 50 Sự Cố In Pad (In Tampon) Thực Chiến
            </h2>
            <p className="text-slate-600 text-sm max-w-2xl">
              Cẩm nang dành cho kỹ sư vận hành xưởng in: nhận diện nguyên nhân bong tróc, nhòe nét, bọt khí và cách hiệu chỉnh thông số chuẩn xác.
            </p>
          </div>
          <Link
            href="/so-tay-in-pad"
            className="shrink-0 inline-flex items-center px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors"
          >
            Xem Sổ Tay In Pad <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
      </section>
    </main>
  );
}
