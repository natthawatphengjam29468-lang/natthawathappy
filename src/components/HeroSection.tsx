import React, { useState } from 'react';
import { ArrowRight, Download, IceCreamCone } from 'lucide-react';
import { BRAND_HIGHLIGHTS } from '../data/menuData';

interface HeroSectionProps {
  onOpenDownloads: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenDownloads }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="top" className="pt-8 pb-12 sm:pt-12 sm:pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* 2-Column Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Editorial Intro & Primary CTA */}
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs sm:text-sm font-medium text-[#7A6660] tracking-normal">
              Happy Scoop Ice Cream · อร่อย สดชื่น ทุกคำ
            </p>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-bold leading-[1.18] text-[#2B1B17] [text-wrap:balance]">
              ความสุข...ที่ละลายในทุกคำ
            </h1>

            <p className="text-base leading-relaxed text-[#574540] max-w-xl">
              ไอศกรีมโฮมเมดเนื้อเนียนนุ่มจากนมสดแท้และผลไม้คัดเกรด เสิร์ฟพร้อมท็อปปิ้งแน่นถ้วย
              ทั้งช็อกโกแลตเข้มข้น สตรอว์เบอร์รี่หอมหวาน และคุกกี้แอนด์ครีมสุดฟิน ในราคาสบายกระเป๋าเริ่มต้นเพียง{' '}
              <span className="font-semibold text-[#2B1B17] tabular-nums">39 บาท</span>
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#menu"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-xl bg-[#BE1250] hover:bg-[#9F0E42] text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BE1250]"
              >
                <span>เลือกสั่งไอศกรีม</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>

              <a
                href="#builder"
                className="inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-xl border border-[#D8CDD1] bg-white hover:bg-[#F3EEF0] text-[#2B1B17] text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BE1250]"
              >
                จัดเซ็ตถ้วยโปรด
              </a>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={onOpenDownloads}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#574540] hover:text-[#BE1250] hover:underline underline-offset-4 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>ดาวน์โหลดไฟล์โปรเจกต์ทั้งหมด (.zip / .html / Word)</span>
              </button>
            </div>
          </div>

          {/* Right Column: Campaign Poster Visual */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl overflow-hidden border border-[#EAE2E6] bg-white shadow-sm">
              {!imgError ? (
                <img
                  src="/assets/aistudio/image_c460f0d0.png"
                  alt="โปสเตอร์ร้าน Happy Scoop Ice Cream แสดงไอศกรีม 3 รสชาติซิกเนเจอร์ ช็อกโกแลตเข้มข้น สตรอว์เบอร์รี่หอมหวาน คุกกี้แอนด์ครีมสุดฟิน พร้อมผู้จัดทำ นายนัธวัฒน์ เพ็งแจ่ม"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full aspect-[3/2] object-cover block"
                />
              ) : (
                <div className="w-full aspect-[3/2] bg-[#F3EEF0] flex flex-col items-center justify-center p-8 text-center">
                  <IceCreamCone className="w-12 h-12 text-[#BE1250] mb-3" aria-hidden="true" />
                  <p className="font-display text-xl font-bold text-[#2B1B17]">Happy Scoop Ice Cream</p>
                  <p className="text-sm text-[#574540] mt-1">ความสุข...ที่ละลายในทุกคำ</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width 3-Column Brand Highlights Strip */}
        <div
          id="highlights"
          className="mt-10 sm:mt-14 pt-8 border-t border-[#EAE2E6] grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8"
        >
          {BRAND_HIGHLIGHTS.map((item) => (
            <div
              key={item.index}
              className="rounded-2xl bg-white border border-[#EAE2E6] p-6 transition-shadow duration-150 hover:shadow-sm"
            >
              <p className="text-sm font-semibold text-[#BE1250] tabular-nums mb-1.5">{item.index}</p>
              <h2 className="font-display text-lg font-semibold text-[#2B1B17] mb-2">{item.title}</h2>
              <p className="text-sm leading-relaxed text-[#574540]">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
