import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Factory, Award } from 'lucide-react';
import { getAllDocumentsMeta } from '@/lib/mdx';

export const metadata = {
  alternates: {
    canonical: 'https://vnpis.com/case-studies',
  },
  title: 'Dự Án & Case Study Thực Tế | VNPIS - Giải Pháp In Công Nghiệp',
  description:
    'Tổng hợp các dự án và case study triển khai thực tế giải pháp in tampon, in lụa PCB, in QR Code dược phẩm và in phun CIJ cho nhà máy sản xuất tại Việt Nam.',
};

export default function CaseStudiesPage() {
  const caseStudies = getAllDocumentsMeta('case-studies');

  return (
    <main className="min-h-screen bg-slate-50 font-sans pt-24 pb-20">
      <section className="bg-slate-900 text-white py-20 mb-14">
        <div className="container mx-auto px-4 max-w-5xl text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold uppercase tracking-wider border border-blue-500/30 mb-5">
            <Award className="w-4 h-4" /> Hồ Sơ Năng Lực Thực Chiến
          </span>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-5">
            Dự Án &amp; Case Study Thực Tế Tại Nhà Máy
          </h1>
          <p className="text-lg text-slate-300 max-w-3xl mx-auto leading-relaxed">
            Khám phá cách VNPIS giải quyết các bài toán in ấn công nghiệp khó nhất: bám dính trên kính ướt lạnh, in PCB chuẩn xuất khẩu và truy xuất nguồn gốc QR Code tốc độ cao.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 max-w-6xl">
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {caseStudies.map((cs) => (
            <Link
              key={cs.slug}
              href={`/case-studies/${cs.slug}`}
              className="group bg-white rounded-3xl border border-slate-200 p-8 shadow-sm hover:shadow-xl hover:border-blue-300 transition-all flex flex-col"
            >
              <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full w-fit mb-4">
                <Factory className="w-3.5 h-3.5" /> {cs.industry || cs.category || 'Dự án nhà máy'}
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors mb-3 leading-snug">
                {cs.title}
              </h2>
              <p className="text-slate-600 text-sm leading-relaxed mb-6 flex-grow">
                {cs.description}
              </p>
              {cs.result && (
                <div className="flex items-start gap-2 text-xs font-semibold text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100 mb-5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{cs.result}</span>
                </div>
              )}
              <div className="inline-flex items-center text-blue-600 font-bold text-sm mt-auto">
                Xem chi tiết Case Study <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>

        <div className="bg-blue-600 rounded-3xl p-10 text-center text-white">
          <h2 className="text-2xl md:text-3xl font-extrabold mb-3">
            Cần Test Mẫu In Thực Tế Trên Sản Phẩm Của Nhà Máy Bạn?
          </h2>
          <p className="text-blue-100 max-w-2xl mx-auto mb-6">
            Đội ngũ kỹ sư VNPIS hỗ trợ in mẫu thử miễn phí, test bám dính 3M và đề xuất cấu hình máy/mực tối ưu chi phí.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/contact" className="px-7 py-3.5 bg-white text-blue-700 font-bold rounded-xl hover:bg-slate-100 transition-colors">
              Đặt Lịch Test Mẫu Miễn Phí
            </Link>
            <Link href="/du-an" className="px-7 py-3.5 bg-blue-700 text-white font-bold rounded-xl border border-blue-400/40 hover:bg-blue-800 transition-colors">
              Xem Thư Viện Hình Ảnh Dự Án
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
