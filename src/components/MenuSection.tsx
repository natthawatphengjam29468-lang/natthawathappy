import React, { useMemo, useState } from 'react';
import { Check, Plus, Search, X } from 'lucide-react';
import {
  CUSTOM_TOPPINGS,
  MENU_CATEGORIES,
  type MenuCategory,
} from '../data/menuData';
import type { FirestoreMenuItem } from '../services/happyScoopService';
import { FlavorCupSvg } from './IceCreamIllustration';

export interface AddToCartPayload {
  id: string;
  name: string;
  detail: string;
  unitPrice: number;
  cupColor: string;
}

interface MenuSectionProps {
  menuItems: FirestoreMenuItem[];
  loading: boolean;
  storeOpen: boolean;
  onAddToCart: (item: AddToCartPayload) => void;
}

export const MenuSection: React.FC<MenuSectionProps> = ({
  menuItems,
  loading,
  storeOpen,
  onAddToCart,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [activeFlavor, setActiveFlavor] = useState<FirestoreMenuItem | null>(null);
  const [modalSize, setModalSize] = useState<'regular' | 'jumbo'>('regular');
  const [modalToppings, setModalToppings] = useState<string[]>([]);

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.englishName.toLowerCase().includes(q) ||
        item.shortDesc.toLowerCase().includes(q) ||
        item.ingredients.some((ing) => ing.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  const handleQuickAdd = (flavor: FirestoreMenuItem) => {
    if (!flavor.inStock || !storeOpen) return;
    onAddToCart({
      id: `${flavor.id}-regular`,
      name: flavor.name,
      detail: 'ถ้วยปกติ (1 สกู๊ปเต็มคำ + ท็อปปิ้งประจำรส)',
      unitPrice: flavor.price,
      cupColor: flavor.cupColor,
    });
    setRecentlyAddedId(flavor.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === flavor.id ? null : prev));
    }, 1200);
  };

  const openDetailModal = (flavor: FirestoreMenuItem) => {
    setActiveFlavor(flavor);
    setModalSize('regular');
    setModalToppings([]);
  };

  const toggleModalTopping = (toppingId: string) => {
    setModalToppings((prev) =>
      prev.includes(toppingId) ? prev.filter((id) => id !== toppingId) : [...prev, toppingId]
    );
  };

  const modalTotalPrice = useMemo(() => {
    if (!activeFlavor) return 0;
    const base = modalSize === 'jumbo' ? activeFlavor.jumboPrice : activeFlavor.price;
    const extra = modalToppings.reduce((sum, id) => {
      const found = CUSTOM_TOPPINGS.find((t) => t.id === id);
      return sum + (found ? found.price : 0);
    }, 0);
    return base + extra;
  }, [activeFlavor, modalSize, modalToppings]);

  const handleModalAdd = () => {
    if (!activeFlavor || !activeFlavor.inStock || !storeOpen) return;
    const sizeLabel = modalSize === 'jumbo' ? 'ถ้วยจัมโบ้ (2 สกู๊ป)' : 'ถ้วยปกติ (1 สกู๊ป)';
    const toppingNames = modalToppings
      .map((id) => CUSTOM_TOPPINGS.find((t) => t.id === id)?.name)
      .filter(Boolean);
    const detailText =
      toppingNames.length > 0 ? `${sizeLabel} · เพิ่ม ${toppingNames.join(', ')}` : sizeLabel;

    onAddToCart({
      id: `${activeFlavor.id}-${modalSize}-${modalToppings.sort().join(',')}`,
      name: activeFlavor.name,
      detail: detailText,
      unitPrice: modalTotalPrice,
      cupColor: activeFlavor.cupColor,
    });
    setActiveFlavor(null);
  };

  return (
    <section id="menu" className="py-14 sm:py-16 border-t border-[#EAE2E6] bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Heading & Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium text-[#7A6660] mb-1.5">
              เมนูประจำร้าน · Happy Scoop {!storeOpen && '· ปิดรับออเดอร์ชั่วคราว'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1B17]">
              เลือกรสชาติที่คุณหลงรัก
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#7A6660] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหารสชาติหรือท็อปปิ้ง..."
                aria-label="ค้นหารสชาติหรือท็อปปิ้ง"
                className="w-full sm:w-56 pl-10 pr-4 py-2.5 min-h-[40px] rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] text-sm text-[#2B1B17] placeholder:text-[#8E7A74] focus:outline-none focus:border-[#BE1250] focus:bg-white transition-colors"
              />
            </div>

            {/* Interactive Segmented Category Filter */}
            <div
              className="flex items-center gap-1 p-1 bg-[#F3EEF0] rounded-xl overflow-x-auto"
              role="group"
              aria-label="ตัวกรองหมวดหมู่ไอศกรีม"
            >
              {MENU_CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#2B1B17] shadow-sm'
                        : 'text-[#6B5852] hover:text-[#2B1B17]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="rounded-2xl border border-[#EAE2E6] bg-[#FAF8F6] overflow-hidden animate-pulse"
              >
                <div className="w-full aspect-[4/3] bg-[#F1EAE8]" />
                <div className="p-6 space-y-3 bg-white">
                  <div className="h-3 w-24 bg-[#F1EAE8] rounded" />
                  <div className="h-5 w-40 bg-[#F1EAE8] rounded" />
                  <div className="h-4 w-full bg-[#F1EAE8] rounded" />
                  <div className="h-9 w-full bg-[#F1EAE8] rounded-xl mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredMenu.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredMenu.map((flavor) => {
              const isAdded = recentlyAddedId === flavor.id;
              const disabled = !flavor.inStock || !storeOpen;
              return (
                <article
                  key={flavor.id}
                  className="group flex flex-col rounded-2xl border border-[#EAE2E6] bg-[#FAF8F6] overflow-hidden transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-sm"
                >
                  {/* Visual Stage */}
                  <button
                    type="button"
                    onClick={() => openDetailModal(flavor)}
                    className="w-full aspect-[4/3] bg-[#F4EFF1] p-4 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#BE1250]"
                    aria-label={`ดูรายละเอียดเพิ่มเติมของรส${flavor.name}`}
                  >
                    <FlavorCupSvg
                      flavor={flavor}
                      className={`w-full h-full max-h-[210px] transition-transform duration-200 group-hover:scale-[1.03] ${
                        !flavor.inStock ? 'opacity-55 grayscale-[30%]' : ''
                      }`}
                    />
                  </button>

                  {/* Card Body */}
                  <div className="p-6 flex flex-col flex-1 bg-white">
                    <p className="text-xs text-[#7A6660] mb-1">
                      {flavor.categoryLabel}
                      {!flavor.inStock ? ' · สินค้าหมดชั่วคราว' : ''}
                    </p>

                    <h3 className="font-display text-lg font-semibold text-[#2B1B17] mb-1.5">
                      {flavor.name}
                    </h3>

                    <p className="text-sm text-[#574540] leading-relaxed line-clamp-2 mb-5 flex-1">
                      {flavor.shortDesc}
                    </p>

                    {/* Price & Actions */}
                    <div className="pt-4 border-t border-[#F1EAE8] flex items-center justify-between gap-3">
                      <div>
                        <span className="font-display text-xl font-bold text-[#2B1B17] tabular-nums">
                          ฿{flavor.price}
                        </span>
                        <span className="text-xs text-[#7A6660] ml-1.5">/ ถ้วย</span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => openDetailModal(flavor)}
                          className="px-3 py-2 min-h-[40px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#F3EEF0] text-xs font-medium text-[#574540] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          เลือกไซส์
                        </button>

                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => handleQuickAdd(flavor)}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 ${
                            disabled
                              ? 'bg-[#EAE2E6] text-[#7A6660] cursor-not-allowed'
                              : isAdded
                              ? 'bg-[#15803D] text-white cursor-pointer'
                              : 'bg-[#BE1250] hover:bg-[#9F0E42] text-white cursor-pointer'
                          }`}
                        >
                          {!flavor.inStock ? (
                            <span>สินค้าหมด</span>
                          ) : !storeOpen ? (
                            <span>ร้านปิด</span>
                          ) : isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>เพิ่มแล้ว</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>เพิ่มลงตะกร้า</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#EAE2E6] bg-[#FAF8F6] py-14 px-6 text-center">
            <p className="font-display text-lg font-semibold text-[#2B1B17]">
              ไม่พบรสชาติที่ตรงกับคำค้นหา “{searchQuery}”
            </p>
            <p className="text-sm text-[#574540] mt-1 mb-5">
              ลองค้นหาด้วยคำอื่น หรือดูรสชาติทั้งหมดของ Happy Scoop
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="px-5 py-2.5 min-h-[40px] rounded-xl bg-[#BE1250] hover:bg-[#9F0E42] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              แสดงเมนูทั้งหมด
            </button>
          </div>
        )}
      </div>

      {/* Quick-View Product Detail Modal */}
      {activeFlavor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B1B17]/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-flavor-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveFlavor(null);
          }}
        >
          <div className="w-full max-w-2xl rounded-2xl bg-white border border-[#EAE2E6] shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE2E6]">
              <div>
                <p className="text-xs text-[#7A6660]">{activeFlavor.categoryLabel}</p>
                <h3 id="modal-flavor-title" className="font-display text-xl font-bold text-[#2B1B17]">
                  {activeFlavor.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveFlavor(null)}
                className="w-10 h-10 rounded-xl border border-[#EAE2E6] flex items-center justify-center text-[#574540] hover:bg-[#F3EEF0] cursor-pointer"
                aria-label="ปิดหน้าต่างรายละเอียด"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-5 rounded-xl bg-[#F4EFF1] p-4 aspect-[4/3] flex items-center justify-center">
                  <FlavorCupSvg flavor={activeFlavor} className="w-full h-full" />
                </div>
                <div className="sm:col-span-7 space-y-3">
                  <p className="text-sm leading-relaxed text-[#574540]">{activeFlavor.description}</p>
                  <div className="text-xs text-[#7A6660]">
                    <span className="font-semibold text-[#2B1B17]">ส่วนประกอบหลัก: </span>
                    {activeFlavor.ingredients.join(' · ')}
                  </div>
                </div>
              </div>

              {/* Size Picker */}
              <div>
                <p className="text-sm font-semibold text-[#2B1B17] mb-2.5">เลือกขนาดถ้วย</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setModalSize('regular')}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      modalSize === 'regular'
                        ? 'border-[#BE1250] bg-[#BE1250]/5'
                        : 'border-[#EAE2E6] hover:bg-[#FAF8F6]'
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#2B1B17]">ถ้วยปกติ (1 สกู๊ป)</p>
                    <p className="text-xs text-[#574540] tabular-nums mt-0.5">฿{activeFlavor.price}</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalSize('jumbo')}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      modalSize === 'jumbo'
                        ? 'border-[#BE1250] bg-[#BE1250]/5'
                        : 'border-[#EAE2E6] hover:bg-[#FAF8F6]'
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#2B1B17]">ถ้วยจัมโบ้ (2 สกู๊ป)</p>
                    <p className="text-xs text-[#574540] tabular-nums mt-0.5">฿{activeFlavor.jumboPrice}</p>
                  </button>
                </div>
              </div>

              {/* Extra Toppings */}
              <div>
                <p className="text-sm font-semibold text-[#2B1B17] mb-2.5">
                  เพิ่มท็อปปิ้งพิเศษ (เลือกได้มากกว่า 1 อย่าง)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CUSTOM_TOPPINGS.map((topping) => {
                    const checked = modalToppings.includes(topping.id);
                    return (
                      <button
                        key={topping.id}
                        type="button"
                        onClick={() => toggleModalTopping(topping.id)}
                        className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-sm transition-colors cursor-pointer ${
                          checked
                            ? 'border-[#BE1250] bg-[#BE1250]/5 text-[#2B1B17]'
                            : 'border-[#EAE2E6] bg-white text-[#574540] hover:bg-[#FAF8F6]'
                        }`}
                      >
                        <span className="font-medium">{topping.name}</span>
                        <span className="text-xs font-semibold tabular-nums text-[#BE1250]">
                          +฿{topping.price}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#EAE2E6] bg-[#FAF8F6] flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#7A6660]">ราคารวมสำหรับถ้วยนี้</p>
                <p className="font-display text-2xl font-bold text-[#2B1B17] tabular-nums">
                  ฿{modalTotalPrice}
                </p>
              </div>
              <button
                type="button"
                disabled={!activeFlavor.inStock || !storeOpen}
                onClick={handleModalAdd}
                className={`px-6 py-3 min-h-[44px] rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  !activeFlavor.inStock || !storeOpen
                    ? 'bg-[#EAE2E6] text-[#7A6660] cursor-not-allowed'
                    : 'bg-[#BE1250] hover:bg-[#9F0E42] text-white cursor-pointer'
                }`}
              >
                {!activeFlavor.inStock ? 'สินค้าหมดชั่วคราว' : !storeOpen ? 'ร้านปิดรับออเดอร์' : 'เพิ่มลงตะกร้า'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
