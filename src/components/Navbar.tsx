import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenMyOrders: () => void;
  onOpenAdmin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  onOpenCart,
  onOpenMyOrders,
  onOpenAdmin,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F6]/95 backdrop-blur-sm border-b border-[#EAE2E6]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark (Single text element, one line) */}
        <a
          href="#top"
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#BE1250] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#BE1250] rounded"
        >
          Happy Scoop
        </a>

        {/* Zone 2: 5 Concise Single-Line Navigation Links */}
        <nav
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#574540]"
          aria-label="เมนูหลัก"
        >
          <a
            href="#menu"
            className="hover:text-[#BE1250] hover:underline underline-offset-4 decoration-2 transition-colors duration-150 whitespace-nowrap shrink-0 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#BE1250] rounded"
          >
            เมนูไอศกรีม
          </a>
          <a
            href="#builder"
            className="hover:text-[#BE1250] hover:underline underline-offset-4 decoration-2 transition-colors duration-150 whitespace-nowrap shrink-0 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#BE1250] rounded"
          >
            จัดเซ็ตถ้วยโปรด
          </a>
          <a
            href="#story"
            className="hover:text-[#BE1250] hover:underline underline-offset-4 decoration-2 transition-colors duration-150 whitespace-nowrap shrink-0 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#BE1250] rounded"
          >
            เรื่องราวของเรา
          </a>
          <button
            type="button"
            onClick={onOpenMyOrders}
            className="hover:text-[#BE1250] hover:underline underline-offset-4 decoration-2 transition-colors duration-150 whitespace-nowrap shrink-0 py-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#BE1250] rounded"
          >
            คำสั่งซื้อของฉัน
          </button>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="hover:text-[#BE1250] hover:underline underline-offset-4 decoration-2 transition-colors duration-150 whitespace-nowrap shrink-0 py-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#BE1250] rounded"
          >
            ระบบหลังบ้าน
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl bg-[#BE1250] hover:bg-[#9F0E42] text-white text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BE1250]"
            aria-label={`เปิดตะกร้าสินค้า มีทั้งหมด ${cartCount} รายการ`}
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>ตะกร้าสินค้า</span>
            <span className="tabular-nums font-semibold">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#EAE2E6] bg-white text-[#2B1B17] hover:bg-[#F3EEF0] transition-colors cursor-pointer"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'ปิดเมนูนำทาง' : 'เปิดเมนูนำทาง'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Nav */}
      {mobileMenuOpen && (
        <nav
          className="md:hidden border-t border-[#EAE2E6] bg-[#FAF8F6] px-4 py-3 space-y-1"
          aria-label="เมนูนำทางมือถือ"
        >
          <a
            href="#menu"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#2B1B17] hover:bg-[#F3EEF0] hover:text-[#BE1250] transition-colors"
          >
            เมนูไอศกรีม
          </a>
          <a
            href="#builder"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#2B1B17] hover:bg-[#F3EEF0] hover:text-[#BE1250] transition-colors"
          >
            จัดเซ็ตถ้วยโปรด
          </a>
          <a
            href="#story"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#2B1B17] hover:bg-[#F3EEF0] hover:text-[#BE1250] transition-colors"
          >
            เรื่องราวของเรา
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenMyOrders();
            }}
            className="w-full text-left block px-3 py-2.5 rounded-lg text-sm font-medium text-[#2B1B17] hover:bg-[#F3EEF0] hover:text-[#BE1250] transition-colors cursor-pointer"
          >
            คำสั่งซื้อของฉัน
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenAdmin();
            }}
            className="w-full text-left block px-3 py-2.5 rounded-lg text-sm font-medium text-[#BE1250] hover:bg-[#F3EEF0] transition-colors cursor-pointer"
          >
            ระบบหลังบ้าน
          </button>
        </nav>
      )}
    </header>
  );
};
