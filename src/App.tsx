/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { onAuthStateChanged, type User } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { CartDrawer, type CartItem } from './components/CartDrawer';
import { DownloadFilesModal } from './components/DownloadFilesModal';
import { HeroSection } from './components/HeroSection';
import { MenuSection, type AddToCartPayload } from './components/MenuSection';
import { MyOrdersModal } from './components/MyOrdersModal';
import { Navbar } from './components/Navbar';
import { ScoopBuilderSection } from './components/ScoopBuilderSection';
import { StorySection } from './components/StorySection';
import { ICE_CREAM_MENU } from './data/menuData';
import { auth } from './lib/firebase';
import {
  checkIsAdmin,
  DEFAULT_STORE_SETTINGS,
  fetchPublishedMenuItems,
  fetchStoreSettings,
  type FirestoreMenuItem,
  type StoreSettings,
} from './services/happyScoopService';

const CART_STORAGE_KEY = 'happy_scoop_cart_v1';

export default function App() {
  const [viewMode, setViewMode] = useState<'storefront' | 'admin'>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('view') === 'admin' ? 'admin' : 'storefront';
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [adminChecking, setAdminChecking] = useState(false);

  const [menuItems, setMenuItems] = useState<FirestoreMenuItem[]>(() =>
    ICE_CREAM_MENU.map((item) => ({
      ...item,
      inStock: true,
      isPublished: true,
      stockCount: 25,
    }))
  );
  const [menuLoading, setMenuLoading] = useState(true);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMyOrdersOpen, setIsMyOrdersOpen] = useState(false);
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);

  // Subscribe Firebase Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        setAdminChecking(true);
        try {
          const roleInfo = await checkIsAdmin(currentUser);
          setIsAdmin(roleInfo.isAdmin);
          setIsOwner(roleInfo.isOwner);
        } finally {
          setAdminChecking(false);
        }
      } else {
        setIsAdmin(false);
        setIsOwner(false);
        setAdminChecking(false);
      }
    });
    return unsubscribe;
  }, []);

  // Load Storefront Menu & Settings from Firestore
  const loadStorefrontData = useCallback(async () => {
    setMenuLoading(true);
    try {
      const [menuResult, settingsResult] = await Promise.all([
        fetchPublishedMenuItems(),
        fetchStoreSettings(),
      ]);
      setMenuItems(menuResult.items);
      setStoreSettings(settingsResult);
    } finally {
      setMenuLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStorefrontData();
  }, [loadStorefrontData]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const switchView = (next: 'storefront' | 'admin') => {
    setViewMode(next);
    const url = new URL(window.location.href);
    if (next === 'admin') {
      url.searchParams.set('view', 'admin');
    } else {
      url.searchParams.delete('view');
    }
    window.history.replaceState({}, '', url.toString());
    window.scrollTo({ top: 0 });
  };

  const cartCount = useMemo(
    () => cartItems.reduce((total, item) => total + item.quantity, 0),
    [cartItems]
  );

  const handleAddToCart = (payload: AddToCartPayload) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === payload.id);
      if (existing) {
        return prev.map((item) =>
          item.id === payload.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...payload, quantity: 1 }];
    });
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  if (viewMode === 'admin') {
    return (
      <AdminDashboard
        user={user}
        authReady={authReady}
        isAdmin={isAdmin}
        isOwner={isOwner}
        adminChecking={adminChecking}
        storeSettings={storeSettings}
        storefrontMenuItems={menuItems}
        onStorefrontRefresh={loadStorefrontData}
        onExitAdmin={() => switchView('storefront')}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F6] text-[#2B1B17]">
      {!storeSettings.isOpen && (
        <div className="bg-[#2B1B17] text-white text-xs text-center py-2 px-4">
          ขณะนี้ร้าน Happy Scoop ปิดรับออเดอร์ชั่วคราว ({storeSettings.openHours})
        </div>
      )}

      <Navbar
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenMyOrders={() => setIsMyOrdersOpen(true)}
        onOpenAdmin={() => switchView('admin')}
      />

      <main className="flex-1">
        <HeroSection onOpenDownloads={() => setIsDownloadOpen(true)} />
        <MenuSection
          menuItems={menuItems}
          loading={menuLoading}
          storeOpen={storeSettings.isOpen}
          onAddToCart={handleAddToCart}
        />
        <ScoopBuilderSection onAddToCart={handleAddToCart} />
        <StorySection storeSettings={storeSettings} />
      </main>

      <footer className="border-t border-[#EAE2E6] bg-[#FAF8F6] py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-display text-lg font-bold text-[#BE1250]">
              Happy Scoop Ice Cream
            </p>
            <p className="text-xs text-[#574540] mt-1">
              ความสุข...ที่ละลายในทุกคำ · จัดทำโดย นายนัธวัฒน์ เพ็งแจ่ม เลขที่ 2 ชั้น ม.5/12
            </p>
          </div>

          <nav
            className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#574540]"
            aria-label="ลิงก์ท้ายเว็บไซต์"
          >
            <a href="#menu" className="hover:text-[#BE1250] transition-colors">
              เมนูไอศกรีม
            </a>
            <a href="#builder" className="hover:text-[#BE1250] transition-colors">
              จัดเซ็ตถ้วยโปรด
            </a>
            <button
              type="button"
              onClick={() => setIsMyOrdersOpen(true)}
              className="hover:text-[#BE1250] transition-colors cursor-pointer"
            >
              คำสั่งซื้อของฉัน
            </button>
            <button
              type="button"
              onClick={() => setIsDownloadOpen(true)}
              className="hover:text-[#BE1250] transition-colors cursor-pointer"
            >
              ดาวน์โหลดไฟล์
            </button>
            <button
              type="button"
              onClick={() => switchView('admin')}
              className="hover:text-[#BE1250] transition-colors cursor-pointer"
            >
              ระบบหลังบ้าน
            </button>
          </nav>
        </div>
      </footer>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        user={user}
        storeSettings={storeSettings}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onOpenMyOrders={() => setIsMyOrdersOpen(true)}
      />

      <MyOrdersModal
        isOpen={isMyOrdersOpen}
        onClose={() => setIsMyOrdersOpen(false)}
        user={user}
        authReady={authReady}
      />

      <DownloadFilesModal
        isOpen={isDownloadOpen}
        onClose={() => setIsDownloadOpen(false)}
        menuItems={menuItems}
        storeSettings={storeSettings}
      />
    </div>
  );
}
