import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Flame, Droplets, Zap, CheckCircle2, ArrowRight, PhoneCall, Award, PlayCircle } from 'lucide-react';

export default function CijTijAdBanner() {
  return (
    <section className="relative py-20 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 text-white overflow-hidden border-y border-slate-800">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10 max-w-6xl">
        {/* Header Tagline */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-red-500/10 text-red-400 text-xs font-black tracking-widest uppercase mb-4 border border-red-500/20">
            <Award className="w-4 h-4 text-red-400" />
            Độc Quyền Phân Phối Mực BLJINK Tại Việt Nam
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight leading-tight mb-6">
            Giải Pháp Mực In Date <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-orange-400 to-amber-300">CIJ &amp; TIJ Bám Dính Siêu Cường</span>
          </h2>
          <p className="text-base md:text-lg text-slate-300 leading-relaxed">
            Tiết kiệm <span className="text-white font-bold text-red-400">35% - 45% chi phí</span> so với mực OEM chính hãng (Videojet, Domino, Hitachi, Linx). Hạt mực nano &lt;0.2 micron chống nghẹt béc, bám dính tuyệt đỉnh trên mọi bề mặt trơ khó bám.
          </p>
        </div>

        {/* 4 Pillars of Empirical Proof from BLJINK Test Lab */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-14">
          {/* Card 1: 3M Tape Test on HDPE */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 hover:border-red-500/50 hover:shadow-xl hover:shadow-red-500/5 transition-all duration-300 flex flex-col">
            <div className="w-12 h-12 bg-red-500/10 text-red-400 rounded-xl flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <span className="text-xs font-extrabold text-red-400 uppercase tracking-wider mb-1">Mực CIJ T64 &amp; K09</span>
            <h3 className="text-lg font-bold text-white mb-2">Test Băng Keo 3M Trên Nhựa HDPE</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4 flex-grow">
              Dán băng dính 3M siêu dính giật mạnh dứt khoát 10 lần: Dòng date trên nắp chai PE, màng BOPP và can nhựa nguyên vẹn 100%, không tróc chữ!
            </p>
            <div className="text-xs text-slate-500 flex items-center gap-1 mt-auto">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Bám chắc trên nhựa trơ
            </div>
          </div>

          {/* Card 2: Retort Boiling 100C 90 mins */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 hover:border-orange-500/50 hover:shadow-xl hover:shadow-orange-500/5 transition-all duration-300 flex flex-col">
            <div className="w-12 h-12 bg-orange-500/10 text-orange-400 rounded-xl flex items-center justify-center mb-4">
              <Flame className="w-6 h-6" />
            </div>
            <span className="text-xs font-extrabold text-orange-400 uppercase tracking-wider mb-1">Mực Retort K12 &amp; T29</span>
            <h3 className="text-lg font-bold text-white mb-2">Luộc Nước Sôi 100°C Trong 90 Phút</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4 flex-grow">
              Chịu nhiệt độ tiệt trùng cực hạn cho đồ hộp, túi hút chân không retort: Không lem màu, không thôi nhiễm sang thực phẩm, chuẩn xuất khẩu.
            </p>
            <div className="text-xs text-slate-500 flex items-center gap-1 mt-auto">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Non-migration an toàn
            </div>
          </div>

          {/* Card 3: Cable Alcohol Resistance */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 flex flex-col">
            <div className="w-12 h-12 bg-blue-500/10 text-blue-400 rounded-xl flex items-center justify-center mb-4">
              <Droplets className="w-6 h-6" />
            </div>
            <span className="text-xs font-extrabold text-blue-400 uppercase tracking-wider mb-1">Cáp Điện TY5B &amp; TW101</span>
            <h3 className="text-lg font-bold text-white mb-2">Lau Cồn 90° &amp; Chà Tay Cực Mạnh</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4 flex-grow">
              Mực vàng &amp; trắng nổi bật trên nền cáp đen. Chà ngón tay cực mạnh và lau cồn 90° liên tục 50 lần không trôi, đáp ứng tiêu chuẩn điện tử.
            </p>
            <div className="text-xs text-slate-500 flex items-center gap-1 mt-auto">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Kháng dung môi tuyệt đối
            </div>
          </div>

          {/* Card 4: Quick-drying TIJ 1s */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 hover:border-emerald-500/50 hover:shadow-xl hover:shadow-emerald-500/5 transition-all duration-300 flex flex-col">
            <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-xl flex items-center justify-center mb-4">
              <Zap className="w-6 h-6" />
            </div>
            <span className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider mb-1">Hộp Mực TIJ HP 45si</span>
            <h3 className="text-lg font-bold text-white mb-2">Mực TIJ Khô Ngay 1S - 600 DPI</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4 flex-grow">
              Cho máy in date cầm tay &amp; băng chuyền. Khô tức thì 1 giây trên nhôm, nhựa bóng; mở nắp 30-45 phút không khô béc, quét QR Code ăn ngay.
            </p>
            <div className="text-xs text-slate-500 flex items-center gap-1 mt-auto">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Đổi mới 1-1 nếu lỗi sọc
            </div>
          </div>
        </div>

        {/* Free Sample Testing CTA Banner */}
        <div className="bg-gradient-to-r from-red-950/70 via-slate-900 to-blue-950/70 border border-red-500/30 rounded-3xl p-8 md:p-10 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="max-w-2xl text-center lg:text-left">
              <div className="inline-flex items-center text-xs font-extrabold text-orange-400 bg-orange-500/10 border border-orange-500/20 px-3 py-1 rounded-full uppercase tracking-wider mb-3">
                <PlayCircle className="w-4 h-4 mr-1 text-orange-400" /> Cam Kết Không Rủi Ro Cho Nhà Máy
              </div>
              <h3 className="text-2xl md:text-3xl font-black text-white mb-3">
                Chương Trình Test Mẫu Phôi Miễn Phí Tận Nơi Trong 24 Giờ!
              </h3>
              <p className="text-sm md:text-base text-slate-300 leading-relaxed">
                Đừng vội mua hàng khi chưa kiểm chứng! Quý khách chỉ cần gửi 3–5 mẫu phôi thực tế (nắp chai, túi bao bì, dây cáp, hộp kim loại...), kỹ sư VNPIS sẽ trực tiếp in test bám dính và quay video chứng thực trả về ngay trong 24 giờ!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto shrink-0 justify-center">
              <a
                href="https://zalo.me/0987453866?text=Tôi%20muốn%20gửi%20mẫu%20phôi%20để%20VNPIS%20test%20mực%20CIJ%20TIJ%20miễn%20phí"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-6 py-4 bg-red-600 hover:bg-red-700 text-white font-extrabold rounded-xl shadow-lg shadow-red-600/30 transition-all text-sm uppercase tracking-wide hover:-translate-y-0.5"
              >
                <PhoneCall className="w-4 h-4 mr-2" /> Đăng Ký Test Phôi Zalo
              </a>
              <Link
                href="/muc-in-cij"
                className="inline-flex items-center justify-center px-6 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl border border-slate-700 transition-all text-sm"
              >
                Xem Bảng Mực CIJ <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
              <Link
                href="/tij"
                className="inline-flex items-center justify-center px-6 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl border border-slate-700 transition-all text-sm"
              >
                Xem Hộp Mực TIJ <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
