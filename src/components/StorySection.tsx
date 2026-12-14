import React from 'react';
import { Clock, MapPin, Phone } from 'lucide-react';
import type { StoreSettings } from '../services/happyScoopService';

interface StorySectionProps {
  storeSettings: StoreSettings;
}

const CUSTOMER_REVIEWS = [
  {
    name: 'ธนากร วรโชติ',
    role: 'นักเรียนชั้น ม.5 · ลูกค้าประจำ',
    quote:
      'สั่งช็อกโกแลตเข้มข้นกับบราวนี่เป็นประจำ เนื้อไอศกรีมเนียนมาก ไม่หวานเลี่ยน ราคา 49 บาทคือคุ้มสุดๆ',
  },
  {
    name: 'ณัฐนิชา ศรีสวัสดิ์',
    role: 'อาจารย์หมวดคณิตศาสตร์',
    quote:
      'สตรอว์เบอร์รี่หอมหวานสดชื่นมากค่ะ ได้สตรอว์เบอร์รี่สดเต็มลูก ช่วงพักกลางวันสั่งมาทานคลายร้อนกับเพื่อนครูบ่อยเลย',
  },
  {
    name: 'กิตติภพ อินทร์แก้ว',
    role: 'นักกีฬาบาสเกตบอลโรงเรียน',
    quote:
      'ชอบจัดเซ็ตถ้วย L 3 สกู๊ปคู่คุกกี้แอนด์ครีมกับชาไทย เติมเวเฟอร์โรลกรุบกรอบ อร่อยสดชื่นหลังซ้อมเสร็จทันที',
  },
];

export const StorySection: React.FC<StorySectionProps> = ({ storeSettings }) => {
  return (
    <section id="story" className="py-14 sm:py-16 border-t border-[#EAE2E6] bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Story & Founder Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-medium text-[#7A6660]">เรื่องราวของ Happy Scoop</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1B17] [text-wrap:balance]">
              เติมความสุข...ให้ทุกวันของคุณ
            </h2>
            <p className="text-base leading-relaxed text-[#574540]">
              Happy Scoop Ice Cream เริ่มต้นจากความตั้งใจอยากส่งต่อความสดชื่นที่ทุกคนเข้าถึงได้ง่าย
              โดยเลือกใช้วัตถุดิบคุณภาพ ทั้งนมสดแท้ โกโก้เข้มข้น และผลไม้สดใหม่ ปั่นสดทุกวัน
              พร้อมท็อปปิ้งแน่นถ้วยในราคาสบายกระเป๋า เพื่อให้ทุกคำเป็นช่วงเวลาแห่งรอยยิ้ม
            </p>
            <div className="pt-2 border-t border-[#F1EAE8]">
              <p className="text-sm font-semibold text-[#2B1B17]">
                ผู้ริเริ่มและจัดทำ: นายนัธวัฒน์ เพ็งแจ่ม
              </p>
              <p className="text-xs text-[#7A6660] mt-0.5">เลขที่ 2 · ชั้น ม.5/12</p>
            </div>
          </div>

          {/* Store Hours & Contact Card */}
          <div className="lg:col-span-6 rounded-2xl border border-[#EAE2E6] bg-[#FAF8F6] p-6 sm:p-8 space-y-5">
            <h3 className="font-display text-lg font-semibold text-[#2B1B17]">
              เวลาให้บริการและช่องทางสั่งซื้อ
            </h3>

            <div className="space-y-4 text-sm text-[#574540]">
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#BE1250] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#2B1B17]">
                    {storeSettings.isOpen ? 'เปิดให้บริการทุกวัน' : 'ขณะนี้ปิดรับออเดอร์ชั่วคราว'}
                  </p>
                  <p className="tabular-nums">
                    {storeSettings.openHours} (จัดส่งรอบเที่ยงและหลังเลิกเรียน)
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#BE1250] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#2B1B17]">จุดรับหน้าร้านและบริการส่งเย็น</p>
                  <p>
                    บูธ Happy Scoop Ice Cream ·{' '}
                    {storeSettings.announcement ||
                      `ส่งฟรีเมื่อสั่งครบ ${storeSettings.freeDeliveryThreshold} บาทในพื้นที่ใกล้เคียง`}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#BE1250] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#2B1B17]">สั่งล่วงหน้าหรือสอบถามเพิ่มเติม</p>
                  <p>สั่งผ่านตะกร้าบนเว็บไซต์ได้ทันที พร้อมระบุจุดนัดรับหรือเวลาที่ต้องการ</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Attributable Customer Testimonials */}
        <div className="pt-8 border-t border-[#EAE2E6]">
          <p className="text-xs font-medium text-[#7A6660] mb-4">เสียงตอบรับจากลูกค้า</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CUSTOMER_REVIEWS.map((review) => (
              <blockquote
                key={review.name}
                className="rounded-2xl border border-[#EAE2E6] bg-[#FAF8F6] p-6 flex flex-col justify-between space-y-4"
              >
                <p className="text-sm leading-relaxed text-[#2B1B17]">“{review.quote}”</p>
                <footer className="pt-3 border-t border-[#EAE2E6]">
                  <p className="text-sm font-semibold text-[#2B1B17]">{review.name}</p>
                  <p className="text-xs text-[#7A6660]">{review.role}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
