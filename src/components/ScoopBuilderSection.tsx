import React, { useMemo, useState } from 'react';
import { Check, RotateCcw, ShoppingBag } from 'lucide-react';
import {
  CUSTOM_CUP_SIZES,
  CUSTOM_SCOOP_FLAVORS,
  CUSTOM_TOPPINGS,
} from '../data/menuData';
import { CustomCupSvg } from './IceCreamIllustration';
import type { AddToCartPayload } from './MenuSection';

interface ScoopBuilderSectionProps {
  onAddToCart: (item: AddToCartPayload) => void;
}

export const ScoopBuilderSection: React.FC<ScoopBuilderSectionProps> = ({ onAddToCart }) => {
  const [sizeId, setSizeId] = useState<'s' | 'm' | 'l'>('m');
  const [scoopIds, setScoopIds] = useState<string[]>(['chocolate', 'strawberry', 'cookies']);
  const [selectedToppings, setSelectedToppings] = useState<string[]>(['wafer', 'fudge']);
  const [justAdded, setJustAdded] = useState(false);

  const selectedSize = useMemo(
    () => CUSTOM_CUP_SIZES.find((s) => s.id === sizeId) ?? CUSTOM_CUP_SIZES[1],
    [sizeId]
  );

  const activeScoops = useMemo(() => {
    return Array.from({ length: selectedSize.scoops }, (_, idx) => {
      const id = scoopIds[idx] ?? 'chocolate';
      return CUSTOM_SCOOP_FLAVORS.find((f) => f.id === id) ?? CUSTOM_SCOOP_FLAVORS[0];
    });
  }, [selectedSize.scoops, scoopIds]);

  const totalPrice = useMemo(() => {
    const toppingsTotal = selectedToppings.reduce((sum, id) => {
      const found = CUSTOM_TOPPINGS.find((t) => t.id === id);
      return sum + (found ? found.price : 0);
    }, 0);
    return selectedSize.basePrice + toppingsTotal;
  }, [selectedSize.basePrice, selectedToppings]);

  const handleSelectScoopFlavor = (scoopIndex: number, flavorId: string) => {
    setScoopIds((prev) => {
      const next = [...prev];
      next[scoopIndex] = flavorId;
      return next;
    });
  };

  const toggleTopping = (toppingId: string) => {
    setSelectedToppings((prev) =>
      prev.includes(toppingId) ? prev.filter((id) => id !== toppingId) : [...prev, toppingId]
    );
  };

  const handleReset = () => {
    setSizeId('m');
    setScoopIds(['chocolate', 'strawberry', 'cookies']);
    setSelectedToppings(['wafer', 'fudge']);
  };

  const handleAddCustomCup = () => {
    const scoopNames = activeScoops.map((s) => s.name).join(' + ');
    const toppingNames = selectedToppings
      .map((id) => CUSTOM_TOPPINGS.find((t) => t.id === id)?.name)
      .filter(Boolean);

    const detailParts = [`${selectedSize.label}: ${scoopNames}`];
    if (toppingNames.length > 0) {
      detailParts.push(`ท็อปปิ้ง: ${toppingNames.join(', ')}`);
    }

    onAddToCart({
      id: `custom-${sizeId}-${activeScoops.map((s) => s.id).join('-')}-${[...selectedToppings].sort().join(',')}`,
      name: `ถ้วยจัดเซ็ตเอง (${selectedSize.scoops} สกู๊ป)`,
      detail: detailParts.join(' · '),
      unitPrice: totalPrice,
      cupColor: selectedSize.cupColor,
    });

    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <section id="builder" className="py-14 sm:py-16 border-t border-[#EAE2E6] bg-[#FAF8F6]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="mb-10">
          <p className="text-xs font-medium text-[#7A6660] mb-1.5">ผสมรสชาติตามใจชอบ</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1B17]">
            จัดเซ็ตถ้วยโปรดของคุณ
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Live Cup Preview */}
          <div className="lg:col-span-5 rounded-2xl border border-[#EAE2E6] bg-white p-6 flex flex-col justify-between">
            <div className="rounded-xl bg-[#F4EFF1] py-6 px-4 flex items-center justify-center min-h-[280px]">
              <CustomCupSvg
                scoops={activeScoops}
                cupColor={selectedSize.cupColor}
                toppings={selectedToppings}
              />
            </div>

            <div className="mt-6 pt-5 border-t border-[#F1EAE8] space-y-2">
              <div className="flex items-baseline justify-between gap-4">
                <p className="font-display text-lg font-semibold text-[#2B1B17]">
                  {selectedSize.label}
                </p>
                <p className="font-display text-2xl font-bold text-[#BE1250] tabular-nums">
                  ฿{totalPrice}
                </p>
              </div>
              <p className="text-xs text-[#574540] leading-relaxed">
                <span className="font-semibold text-[#2B1B17]">รสชาติที่เลือก: </span>
                {activeScoops.map((s) => s.name).join(' · ')}
              </p>
              <p className="text-xs text-[#574540] leading-relaxed">
                <span className="font-semibold text-[#2B1B17]">ท็อปปิ้ง: </span>
                {selectedToppings.length > 0
                  ? selectedToppings
                      .map((id) => CUSTOM_TOPPINGS.find((t) => t.id === id)?.name)
                      .filter(Boolean)
                      .join(' · ')
                  : 'ไม่เพิ่มท็อปปิ้ง'}
              </p>
            </div>
          </div>

          {/* Right: Step-by-Step Controls */}
          <div className="lg:col-span-7 rounded-2xl border border-[#EAE2E6] bg-white p-6 sm:p-8 flex flex-col justify-between space-y-7">
            <div className="space-y-7">
              {/* Step 1: Cup Size */}
              <div>
                <h3 className="font-display text-base font-semibold text-[#2B1B17] mb-3">
                  1. เลือกขนาดถ้วยและจำนวนสกู๊ป
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {CUSTOM_CUP_SIZES.map((size) => {
                    const active = size.id === sizeId;
                    return (
                      <button
                        key={size.id}
                        type="button"
                        onClick={() => setSizeId(size.id)}
                        className={`p-3.5 rounded-xl border text-left transition-colors duration-150 cursor-pointer ${
                          active
                            ? 'border-[#BE1250] bg-[#BE1250]/5'
                            : 'border-[#EAE2E6] bg-white hover:bg-[#FAF8F6]'
                        }`}
                      >
                        <p className="text-sm font-semibold text-[#2B1B17] whitespace-nowrap">
                          {size.label}
                        </p>
                        <p className="text-xs text-[#574540] tabular-nums mt-0.5">
                          เริ่มต้น ฿{size.basePrice}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Flavor per Scoop */}
              <div>
                <h3 className="font-display text-base font-semibold text-[#2B1B17] mb-3">
                  2. เลือกรสชาติแต่ละสกู๊ป
                </h3>
                <div className="space-y-4">
                  {activeScoops.map((selectedFlavor, scoopIndex) => (
                    <div key={scoopIndex} className="space-y-2">
                      <p className="text-xs font-medium text-[#7A6660]">
                        สกู๊ปที่ {scoopIndex + 1} ·{' '}
                        <span className="text-[#2B1B17] font-semibold">{selectedFlavor.name}</span>
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {CUSTOM_SCOOP_FLAVORS.map((flavor) => {
                          const isSelected = selectedFlavor.id === flavor.id;
                          return (
                            <button
                              key={flavor.id}
                              type="button"
                              onClick={() => handleSelectScoopFlavor(scoopIndex, flavor.id)}
                              className={`flex items-center gap-2.5 px-3 py-2.5 min-h-[40px] rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                                isSelected
                                  ? 'border-[#BE1250] bg-[#BE1250]/5 text-[#2B1B17]'
                                  : 'border-[#EAE2E6] bg-white text-[#574540] hover:bg-[#FAF8F6]'
                              }`}
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
                                style={{ backgroundColor: flavor.color }}
                                aria-hidden="true"
                              />
                              <span className="truncate">{flavor.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Step 3: Toppings */}
              <div>
                <h3 className="font-display text-base font-semibold text-[#2B1B17] mb-3">
                  3. เพิ่มท็อปปิ้งสุดฟิน
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  {CUSTOM_TOPPINGS.map((topping) => {
                    const active = selectedToppings.includes(topping.id);
                    return (
                      <button
                        key={topping.id}
                        type="button"
                        onClick={() => toggleTopping(topping.id)}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'border-[#BE1250] bg-[#BE1250]/5 text-[#2B1B17]'
                            : 'border-[#EAE2E6] bg-white text-[#574540] hover:bg-[#FAF8F6]'
                        }`}
                      >
                        <span>{topping.name}</span>
                        <span className="tabular-nums font-semibold text-[#BE1250]">
                          +฿{topping.price}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-5 border-t border-[#EAE2E6] flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#F3EEF0] text-sm font-medium text-[#574540] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>รีเซ็ตตัวเลือก</span>
              </button>

              <button
                type="button"
                onClick={handleAddCustomCup}
                className={`inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  justAdded
                    ? 'bg-[#15803D] text-white'
                    : 'bg-[#BE1250] hover:bg-[#9F0E42] text-white'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>เพิ่มลงตะกร้าแล้ว</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>เพิ่มถ้วยนี้ลงตะกร้า · ฿{totalPrice}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
