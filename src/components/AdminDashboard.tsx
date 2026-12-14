import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  Database,
  Download,
  IceCreamCone,
  LayoutDashboard,
  Loader2,
  LogIn,
  LogOut,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { signInWithGoogle, signOutUser } from '../lib/firebase';
import {
  downloadMenuCsv,
  downloadOrdersCsv,
  downloadOrdersReportHtml,
} from '../utils/exportFiles';
import {
  downloadStandaloneWebsiteHtml,
  downloadWordReportDoc,
} from '../utils/standaloneExports';
import { downloadAllAsZip } from '../utils/zipExporter';
import {
  addAdminStaff,
  deleteMenuItemByAdmin,
  deleteOrderByAdmin,
  fetchAdminsList,
  fetchAllMenuItemsForAdmin,
  ORDER_STATUS_LABELS,
  removeAdminStaff,
  saveMenuItemByAdmin,
  saveStoreSettingsByAdmin,
  seedInitialCatalogByAdmin,
  subscribeAllOrdersForAdmin,
  updateOrderByAdmin,
  type AdminUserRecord,
  type FirestoreMenuItem,
  type OrderRecord,
  type OrderStatus,
  type StoreSettings,
} from '../services/happyScoopService';

type AdminTab = 'orders' | 'menu' | 'settings' | 'exports' | 'admins';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  isOwner: boolean;
  adminChecking: boolean;
  storeSettings: StoreSettings;
  storefrontMenuItems: FirestoreMenuItem[];
  onStorefrontRefresh: () => void;
  onExitAdmin: () => void;
}

const EMPTY_MENU_FORM: FirestoreMenuItem = {
  id: '',
  name: '',
  englishName: '',
  category: 'signature',
  categoryLabel: 'ซิกเนเจอร์ · พร้อมเสิร์ฟ',
  price: 49,
  jumboPrice: 69,
  shortDesc: '',
  description: '',
  ingredients: ['นมสดแท้'],
  cupColor: '#BE1250',
  cupRimColor: '#F472B6',
  scoopColor: '#FBCFE8',
  scoopHighlight: '#FDF2F8',
  drizzleColor: '#9F0E42',
  visualType: 'strawberry',
  isSignature: false,
  inStock: true,
  isPublished: true,
  stockCount: 25,
};

function getOrderStatusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case 'pending':
      return 'text-[#B45309]';
    case 'preparing':
      return 'text-[#0284C7]';
    case 'ready':
      return 'text-[#15803D]';
    case 'completed':
      return 'text-[#15803D]';
    case 'cancelled':
      return 'text-[#7A6660]';
  }
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  authReady,
  isAdmin,
  isOwner,
  adminChecking,
  storeSettings,
  storefrontMenuItems,
  onStorefrontRefresh,
  onExitAdmin,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Orders state
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);

  // Menu state
  const [menuList, setMenuList] = useState<FirestoreMenuItem[]>([]);
  const [menuLoading, setMenuLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [editingItem, setEditingItem] = useState<FirestoreMenuItem | null>(null);
  const [ingredientsText, setIngredientsText] = useState('');
  const [savingMenu, setSavingMenu] = useState(false);

  // Store Settings state
  const [settingsForm, setSettingsForm] = useState<StoreSettings>(storeSettings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState(false);

  // Admins state
  const [adminsList, setAdminsList] = useState<AdminUserRecord[]>([]);
  const [adminsLoading, setAdminsLoading] = useState(false);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'staff' | 'owner'>('staff');
  const [savingAdmin, setSavingAdmin] = useState(false);

  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  useEffect(() => {
    setSettingsForm(storeSettings);
  }, [storeSettings]);

  // Subscribe live orders only when authenticated & verified as admin
  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setOrders([]);
      return;
    }
    setOrdersLoading(true);
    const unsubscribe = subscribeAllOrdersForAdmin(
      (list) => {
        setOrders(list);
        setOrdersLoading(false);
      },
      () => {
        setOrdersLoading(false);
      }
    );
    return unsubscribe;
  }, [authReady, user, isAdmin]);

  const loadAdminMenu = async () => {
    setMenuLoading(true);
    try {
      const items = await fetchAllMenuItemsForAdmin();
      setMenuList(items);
    } finally {
      setMenuLoading(false);
    }
  };

  const loadAdmins = async () => {
    setAdminsLoading(true);
    try {
      const list = await fetchAdminsList();
      setAdminsList(list);
    } finally {
      setAdminsLoading(false);
    }
  };

  useEffect(() => {
    if (!authReady || !user || !isAdmin) return;
    if (activeTab === 'menu') {
      loadAdminMenu();
    } else if (activeTab === 'admins' && isOwner) {
      loadAdmins();
    }
  }, [activeTab, authReady, user, isAdmin, isOwner]);

  const handleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch {
      setAuthError('ไม่สามารถเข้าสู่ระบบด้วย Google ได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setSigningIn(false);
    }
  };

  // KPI metrics
  const metrics = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'cancelled');
    const revenue = activeOrders.reduce((sum, o) => sum + o.total, 0);
    const pendingCount = orders.filter((o) => o.status === 'pending' || o.status === 'preparing').length;
    const completedCount = orders.filter((o) => o.status === 'completed').length;
    return {
      revenue,
      totalCount: orders.length,
      pendingCount,
      completedCount,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      const matchStatus = orderStatusFilter === 'all' || order.status === orderStatusFilter;
      const matchSearch =
        !q ||
        order.orderNumber.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.phone.toLowerCase().includes(q) ||
        order.location.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [orders, orderStatusFilter, orderSearch]);

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setBusyOrderId(orderId);
    try {
      const draftNote = noteDrafts[orderId];
      await updateOrderByAdmin(orderId, nextStatus, draftNote);
      setFeedbackBanner(`อัปเดตสถานะออเดอร์เป็น "${ORDER_STATUS_LABELS[nextStatus]}" เรียบร้อยแล้ว`);
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleSaveNote = async (order: OrderRecord) => {
    setBusyOrderId(order.id);
    try {
      await updateOrderByAdmin(order.id, order.status, noteDrafts[order.id] ?? order.adminNote ?? '');
      setFeedbackBanner(`บันทึกหมายเหตุสำหรับ #${order.orderNumber} แล้ว`);
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleDeleteOrder = async (order: OrderRecord) => {
    setBusyOrderId(order.id);
    try {
      await deleteOrderByAdmin(order.id);
      setFeedbackBanner(`ลบออเดอร์ #${order.orderNumber} ออกจากระบบแล้ว`);
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleSeedCatalog = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      await seedInitialCatalogByAdmin(user.uid);
      await loadAdminMenu();
      onStorefrontRefresh();
      setFeedbackBanner('นำเข้าเมนูเริ่มต้น 6 รสชาติและการตั้งค่าร้านลงฐานข้อมูลเรียบร้อยแล้ว');
    } finally {
      setSeeding(false);
    }
  };

  const openMenuEditor = (item?: FirestoreMenuItem) => {
    if (item) {
      setEditingItem(item);
      setIngredientsText(item.ingredients.join(', '));
    } else {
      setEditingItem({
        ...EMPTY_MENU_FORM,
        id: `flavor-${Date.now()}`,
      });
      setIngredientsText('นมสดแท้, ท็อปปิ้งโฮมเมด');
    }
  };

  const handleSaveMenuForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !editingItem) return;
    if (!editingItem.name.trim() || !editingItem.englishName.trim() || !editingItem.shortDesc.trim()) {
      setFeedbackBanner('กรุณากรอกชื่อเมนู ชื่อภาษาอังกฤษ และคำอธิบายสั้นให้ครบถ้วน');
      return;
    }

    setSavingMenu(true);
    try {
      const parsedIngredients = ingredientsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await saveMenuItemByAdmin(
        {
          ...editingItem,
          description: editingItem.description.trim() || editingItem.shortDesc.trim(),
          ingredients: parsedIngredients.length > 0 ? parsedIngredients : ['นมสดแท้'],
        },
        user.uid
      );
      setEditingItem(null);
      await loadAdminMenu();
      onStorefrontRefresh();
      setFeedbackBanner(`บันทึกเมนู "${editingItem.name}" เรียบร้อยแล้ว`);
    } finally {
      setSavingMenu(false);
    }
  };

  const handleQuickToggleStock = async (item: FirestoreMenuItem) => {
    if (!user) return;
    await saveMenuItemByAdmin({ ...item, inStock: !item.inStock }, user.uid);
    await loadAdminMenu();
    onStorefrontRefresh();
  };

  const handleQuickTogglePublish = async (item: FirestoreMenuItem) => {
    if (!user) return;
    await saveMenuItemByAdmin({ ...item, isPublished: !item.isPublished }, user.uid);
    await loadAdminMenu();
    onStorefrontRefresh();
  };

  const handleDeleteMenu = async (item: FirestoreMenuItem) => {
    await deleteMenuItemByAdmin(item.id);
    await loadAdminMenu();
    onStorefrontRefresh();
    setFeedbackBanner(`ลบเมนู "${item.name}" แล้ว`);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingSettings(true);
    setSettingsSavedMsg(false);
    try {
      await saveStoreSettingsByAdmin(settingsForm, user.uid);
      onStorefrontRefresh();
      setSettingsSavedMsg(true);
      setFeedbackBanner('บันทึกการตั้งค่าร้านค้าเรียบร้อยแล้ว');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUid.trim() || !newAdminEmail.trim() || !newAdminName.trim()) {
      setFeedbackBanner('กรุณากรอก UID, อีเมล และชื่อผู้ดูแลให้ครบถ้วน');
      return;
    }
    setSavingAdmin(true);
    try {
      await addAdminStaff({
        uid: newAdminUid,
        email: newAdminEmail,
        displayName: newAdminName,
        role: newAdminRole,
      });
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      await loadAdmins();
      setFeedbackBanner('เพิ่มสิทธิ์ผู้ดูแลระบบเรียบร้อยแล้ว');
    } finally {
      setSavingAdmin(false);
    }
  };

  const handleRemoveStaff = async (uid: string) => {
    await removeAdminStaff(uid);
    await loadAdmins();
    setFeedbackBanner('ถอดสิทธิ์ผู้ดูแลระบบแล้ว');
  };

  // Auth loading / gate
  if (!authReady || adminChecking) {
    return (
      <div className="min-h-screen bg-[#FAF8F6] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm text-[#574540]">
          <Loader2 className="w-5 h-5 animate-spin text-[#BE1250]" aria-hidden="true" />
          <span>กำลังตรวจสอบสิทธิ์ผู้ดูแลระบบ...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF8F6] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-[#EAE2E6] bg-white p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#7A6660]">Happy Scoop Ice Cream</p>
            <h1 className="font-display text-2xl font-bold text-[#2B1B17]">
              เข้าสู่ระบบหลังบ้านร้าน
            </h1>
            <p className="text-sm text-[#574540] leading-relaxed">
              กรุณาเข้าสู่ระบบด้วยบัญชี Google ของผู้ดูแลร้าน เพื่อจัดการคำสั่งซื้อ เมนูไอศกรีม และสถานะการเปิดร้าน
            </p>
          </div>

          {authError && (
            <p className="text-xs font-medium text-[#BE1250]" role="alert">
              {authError}
            </p>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleSignIn}
              disabled={signingIn}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 min-h-[44px] rounded-xl bg-[#BE1250] hover:bg-[#9F0E42] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {signingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogIn className="w-4 h-4" aria-hidden="true" />
              )}
              <span>เข้าสู่ระบบด้วย Google</span>
            </button>

            <button
              type="button"
              onClick={onExitAdmin}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 min-h-[40px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#F3EEF0] text-sm font-medium text-[#574540] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>กลับไปหน้าหน้าร้าน</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#FAF8F6] flex items-center justify-center p-6">
        <div className="max-w-lg w-full rounded-2xl border border-[#EAE2E6] bg-white p-8 space-y-5">
          <div className="w-11 h-11 rounded-xl bg-[#BE1250]/10 text-[#BE1250] flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-xl font-bold text-[#2B1B17]">
              บัญชีนี้ยังไม่มีสิทธิ์ผู้ดูแลระบบ
            </h1>
            <p className="text-sm text-[#574540] leading-relaxed">
              คุณเข้าสู่ระบบด้วย <span className="font-semibold text-[#2B1B17]">{user.email}</span>{' '}
              ซึ่งยังไม่ได้ถูกกำหนดเป็นแอดมินของร้าน หากต้องการเพิ่มสิทธิ์ผู้ช่วยร้าน สามารถนำรหัส UID ด้านล่างไปให้เจ้าของร้านเพิ่มในเมนูผู้ดูแลระบบได้
            </p>
            <div className="rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] px-4 py-2.5 text-xs font-mono text-[#2B1B17] break-all">
              UID: {user.uid}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl bg-[#BE1250] hover:bg-[#9F0E42] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>กลับหน้าร้าน</span>
            </button>
            <button
              type="button"
              onClick={() => signOutUser()}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#F3EEF0] text-sm font-medium text-[#574540] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>สลับบัญชี</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F6] text-[#2B1B17] flex flex-col lg:flex-row">
      {/* Sidebar Navigation (260px) */}
      <aside className="lg:w-64 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-[#EAE2E6] flex flex-col justify-between">
        <div>
          <div className="h-16 px-6 border-b border-[#EAE2E6] flex items-center justify-between">
            <span className="font-display text-lg font-bold text-[#BE1250]">
              Happy Scoop Admin
            </span>
          </div>

          <nav className="p-4 flex lg:flex-col gap-1.5 overflow-x-auto" aria-label="เมนูระบบหลังบ้าน">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'orders'
                  ? 'bg-[#BE1250]/8 text-[#BE1250]'
                  : 'text-[#574540] hover:bg-[#FAF8F6] hover:text-[#2B1B17]'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>คำสั่งซื้อและภาพรวม</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('menu')}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'menu'
                  ? 'bg-[#BE1250]/8 text-[#BE1250]'
                  : 'text-[#574540] hover:bg-[#FAF8F6] hover:text-[#2B1B17]'
              }`}
            >
              <IceCreamCone className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>จัดการเมนูและสต็อก</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-[#BE1250]/8 text-[#BE1250]'
                  : 'text-[#574540] hover:bg-[#FAF8F6] hover:text-[#2B1B17]'
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>ตั้งค่าร้านค้า</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('exports')}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'exports'
                  ? 'bg-[#BE1250]/8 text-[#BE1250]'
                  : 'text-[#574540] hover:bg-[#FAF8F6] hover:text-[#2B1B17]'
              }`}
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>ดาวน์โหลดไฟล์</span>
            </button>

            {isOwner && (
              <button
                type="button"
                onClick={() => setActiveTab('admins')}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'admins'
                    ? 'bg-[#BE1250]/8 text-[#BE1250]'
                    : 'text-[#574540] hover:bg-[#FAF8F6] hover:text-[#2B1B17]'
                }`}
              >
                <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>สิทธิ์ผู้ดูแลระบบ</span>
              </button>
            )}
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-[#EAE2E6] space-y-3">
          <div className="text-xs">
            <p className="font-semibold text-[#2B1B17] truncate">{user.displayName || 'ผู้ดูแลร้าน'}</p>
            <p className="text-[#7A6660] truncate">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => signOutUser()}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] hover:bg-[#F3EEF0] text-xs font-medium text-[#574540] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar with Breadcrumb & Storefront Switch */}
        <header className="h-16 bg-white border-b border-[#EAE2E6] px-4 sm:px-8 flex items-center justify-between gap-4">
          <p className="text-sm text-[#574540] truncate">
            <span>Happy Scoop</span>
            <span className="mx-2 text-[#B8A8AE]">/</span>
            <span className="font-semibold text-[#2B1B17]">
              {activeTab === 'orders' && 'คำสั่งซื้อและภาพรวม'}
              {activeTab === 'menu' && 'จัดการเมนูและสต็อก'}
              {activeTab === 'settings' && 'ตั้งค่าร้านค้า'}
              {activeTab === 'exports' && 'ดาวน์โหลดไฟล์'}
              {activeTab === 'admins' && 'สิทธิ์ผู้ดูแลระบบ'}
            </span>
          </p>

          <button
            type="button"
            onClick={onExitAdmin}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#FAF8F6] text-xs font-semibold text-[#2B1B17] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>กลับหน้าร้าน</span>
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          {feedbackBanner && (
            <div className="rounded-xl border border-[#15803D]/25 bg-[#15803D]/5 px-4 py-3 flex items-center justify-between gap-4 text-sm text-[#15803D]">
              <span>{feedbackBanner}</span>
              <button
                type="button"
                onClick={() => setFeedbackBanner(null)}
                className="p-1 hover:bg-[#15803D]/10 rounded cursor-pointer"
                aria-label="ปิดการแจ้งเตือน"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* TAB 1: ORDERS & OVERVIEW */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              {/* 4-Column KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-[#EAE2E6] bg-white p-5">
                  <p className="text-xs text-[#7A6660]">ยอดขายรวม (ไม่รวมยกเลิก)</p>
                  <p className="font-display text-2xl font-bold text-[#2B1B17] tabular-nums mt-1">
                    ฿{metrics.revenue.toLocaleString('th-TH')}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#EAE2E6] bg-white p-5">
                  <p className="text-xs text-[#7A6660]">คำสั่งซื้อทั้งหมด</p>
                  <p className="font-display text-2xl font-bold text-[#2B1B17] tabular-nums mt-1">
                    {metrics.totalCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#EAE2E6] bg-white p-5">
                  <p className="text-xs text-[#7A6660]">รอดำเนินการ / กำลังทำ</p>
                  <p className="font-display text-2xl font-bold text-[#B45309] tabular-nums mt-1">
                    {metrics.pendingCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#EAE2E6] bg-white p-5">
                  <p className="text-xs text-[#7A6660]">ส่งมอบสำเร็จ</p>
                  <p className="font-display text-2xl font-bold text-[#15803D] tabular-nums mt-1">
                    {metrics.completedCount}
                  </p>
                </div>
              </div>

              {/* Filter & Search Toolbar */}
              <div className="rounded-2xl border border-[#EAE2E6] bg-white p-5 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="relative flex-1 max-w-sm">
                    <Search
                      className="w-4 h-4 text-[#7A6660] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="ค้นหาเลขออเดอร์ ชื่อลูกค้า เบอร์โทร..."
                      className="w-full pl-10 pr-4 py-2 min-h-[40px] rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] text-sm focus:outline-none focus:border-[#BE1250] focus:bg-white"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 p-1 bg-[#F3EEF0] rounded-xl overflow-x-auto">
                      {(
                        [
                          { id: 'all', label: 'ทั้งหมด' },
                          { id: 'pending', label: 'รอรับออเดอร์' },
                          { id: 'preparing', label: 'กำลังจัดเตรียม' },
                          { id: 'ready', label: 'พร้อมรับ/ส่ง' },
                          { id: 'completed', label: 'เสร็จสิ้น' },
                          { id: 'cancelled', label: 'ยกเลิก' },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setOrderStatusFilter(tab.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                            orderStatusFilter === tab.id
                              ? 'bg-white text-[#2B1B17] shadow-sm'
                              : 'text-[#6B5852] hover:text-[#2B1B17]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      disabled={filteredOrders.length === 0}
                      onClick={() => downloadOrdersCsv(filteredOrders)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#FAF8F6] text-xs font-medium text-[#2B1B17] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Download className="w-3.5 h-3.5 text-[#BE1250]" aria-hidden="true" />
                      <span>ส่งออก CSV</span>
                    </button>

                    <button
                      type="button"
                      disabled={filteredOrders.length === 0}
                      onClick={() => downloadOrdersReportHtml(filteredOrders)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#FAF8F6] text-xs font-medium text-[#2B1B17] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Download className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                      <span>รายงานสรุป (.html)</span>
                    </button>
                  </div>
                </div>

                {/* Orders List */}
                {ordersLoading ? (
                  <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#574540]">
                    <Loader2 className="w-5 h-5 animate-spin text-[#BE1250]" aria-hidden="true" />
                    <span>กำลังโหลดรายการคำสั่งซื้อแบบเรียลไทม์...</span>
                  </div>
                ) : filteredOrders.length === 0 ? (
                  <div className="py-12 text-center space-y-2 border-t border-[#EAE2E6]">
                    <p className="font-display text-base font-semibold text-[#2B1B17]">
                      ยังไม่มีคำสั่งซื้อในสถานะนี้
                    </p>
                    <p className="text-sm text-[#574540]">
                      เมื่อลูกค้าสั่งซื้อไอศกรีมจากหน้าร้าน รายการจะแสดงที่นี่ทันทีแบบเรียลไทม์
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#EAE2E6] border-t border-[#EAE2E6]">
                    {filteredOrders.map((order) => {
                      const isBusy = busyOrderId === order.id;
                      const noteValue =
                        noteDrafts[order.id] !== undefined
                          ? noteDrafts[order.id]
                          : order.adminNote || '';

                      return (
                        <div key={order.id} className="py-5 space-y-4">
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2 text-sm">
                                <span className="font-display font-bold text-[#2B1B17] tabular-nums">
                                  #{order.orderNumber}
                                </span>
                                <span className="text-[#7A6660]" aria-hidden="true">
                                  ·
                                </span>
                                <span className="font-semibold text-[#2B1B17]">
                                  {order.customerName}
                                </span>
                                <span className="text-[#7A6660]" aria-hidden="true">
                                  ·
                                </span>
                                <span className="text-[#574540] tabular-nums">{order.phone}</span>
                                <span className="text-[#7A6660]" aria-hidden="true">
                                  ·
                                </span>
                                <span className={`font-semibold ${getOrderStatusBadgeClass(order.status)}`}>
                                  {ORDER_STATUS_LABELS[order.status]}
                                </span>
                              </div>
                              <p className="text-xs text-[#7A6660]">
                                จุดรับ/จัดส่ง: <span className="text-[#2B1B17]">{order.location}</span> ·{' '}
                                {order.paymentMethod === 'cod' ? 'เงินสดปลายทาง' : 'พร้อมเพย์'} ·{' '}
                                <span className="tabular-nums">
                                  {order.createdAt.toLocaleString('th-TH', {
                                    dateStyle: 'short',
                                    timeStyle: 'short',
                                  })}
                                </span>
                              </p>
                            </div>

                            <div className="text-right">
                              <p className="font-display text-lg font-bold text-[#BE1250] tabular-nums">
                                ฿{order.total}
                              </p>
                              <p className="text-xs text-[#7A6660] tabular-nums">
                                ค่าสินค้า ฿{order.subtotal} · ส่ง{' '}
                                {order.deliveryFee === 0 ? 'ฟรี' : `฿${order.deliveryFee}`}
                              </p>
                            </div>
                          </div>

                          {/* Order Items */}
                          <div className="rounded-xl bg-[#FAF8F6] border border-[#EAE2E6] px-4 py-3 space-y-1.5 text-xs">
                            {order.items.map((item, idx) => (
                              <div key={idx} className="flex justify-between gap-4">
                                <span className="text-[#2B1B17]">
                                  <span className="font-semibold">
                                    {item.name} × {item.quantity}
                                  </span>{' '}
                                  <span className="text-[#7A6660]">({item.detail})</span>
                                </span>
                                <span className="font-semibold tabular-nums text-[#2B1B17] shrink-0">
                                  ฿{item.unitPrice * item.quantity}
                                </span>
                              </div>
                            ))}
                          </div>

                          {/* Status Actions + Admin Note */}
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                              {order.status === 'pending' && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleStatusChange(order.id, 'preparing')}
                                  className="px-3.5 py-2 min-h-[36px] rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                                >
                                  รับออเดอร์ (เริ่มเตรียม)
                                </button>
                              )}
                              {order.status === 'preparing' && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleStatusChange(order.id, 'ready')}
                                  className="px-3.5 py-2 min-h-[36px] rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                                >
                                  เตรียมเสร็จแล้ว (พร้อมส่ง)
                                </button>
                              )}
                              {order.status === 'ready' && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleStatusChange(order.id, 'completed')}
                                  className="px-3.5 py-2 min-h-[36px] rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                                >
                                  ส่งมอบสำเร็จ
                                </button>
                              )}
                              {(order.status === 'pending' || order.status === 'preparing') && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleStatusChange(order.id, 'cancelled')}
                                  className="px-3.5 py-2 min-h-[36px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#F3EEF0] text-xs font-medium text-[#574540] cursor-pointer disabled:opacity-50"
                                >
                                  ยกเลิกออเดอร์
                                </button>
                              )}
                              {(order.status === 'completed' || order.status === 'cancelled') && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleDeleteOrder(order)}
                                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[36px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#F3EEF0] text-xs font-medium text-[#7A6660] hover:text-[#BE1250] cursor-pointer disabled:opacity-50"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>ลบประวัติ</span>
                                </button>
                              )}
                            </div>

                            <div className="flex items-center gap-2 flex-1 max-w-md">
                              <input
                                type="text"
                                maxLength={250}
                                value={noteValue}
                                onChange={(e) =>
                                  setNoteDrafts((prev) => ({
                                    ...prev,
                                    [order.id]: e.target.value,
                                  }))
                                }
                                placeholder="หมายเหตุถึงลูกค้า (เช่น กำลังเดินไปส่ง)"
                                className="flex-1 px-3 py-1.5 min-h-[36px] rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] text-xs focus:outline-none focus:border-[#BE1250] focus:bg-white"
                              />
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleSaveNote(order)}
                                className="px-3 py-1.5 min-h-[36px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#F3EEF0] text-xs font-medium text-[#2B1B17] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                              >
                                บันทึกโน้ต
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: MENU & INVENTORY */}
          {activeTab === 'menu' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-xl font-bold text-[#2B1B17]">
                    จัดการเมนูไอศกรีมและสต็อกสินค้า
                  </h1>
                  <p className="text-sm text-[#574540]">
                    เพิ่ม แก้ไขราคา ปรับสถานะสินค้าหมด หรือซ่อนเมนูจากหน้าร้านได้ทันที
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {menuList.length === 0 && (
                    <button
                      type="button"
                      onClick={handleSeedCatalog}
                      disabled={seeding}
                      className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#F3EEF0] text-xs font-semibold text-[#2B1B17] cursor-pointer disabled:opacity-50"
                    >
                      {seeding ? (
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Database className="w-4 h-4 text-[#BE1250]" aria-hidden="true" />
                      )}
                      <span>นำเข้าเมนูเริ่มต้น 6 รสชาติ</span>
                    </button>
                  )}

                  {menuList.length > 0 && (
                    <button
                      type="button"
                      onClick={() => downloadMenuCsv(menuList)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#F3EEF0] text-xs font-semibold text-[#2B1B17] cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-[#BE1250]" aria-hidden="true" />
                      <span>ส่งออกเมนู CSV</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openMenuEditor()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl bg-[#BE1250] hover:bg-[#9F0E42] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>เพิ่มเมนูใหม่</span>
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-[#EAE2E6] bg-white overflow-hidden">
                {menuLoading ? (
                  <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#574540]">
                    <Loader2 className="w-5 h-5 animate-spin text-[#BE1250]" aria-hidden="true" />
                    <span>กำลังโหลดรายการเมนูจากฐานข้อมูล...</span>
                  </div>
                ) : menuList.length === 0 ? (
                  <div className="py-12 px-6 text-center space-y-3">
                    <p className="font-display text-base font-semibold text-[#2B1B17]">
                      ยังไม่มีรายการเมนูในฐานข้อมูล Cloud Firestore
                    </p>
                    <p className="text-sm text-[#574540] max-w-md mx-auto">
                      ขณะนี้หน้าร้านกำลังแสดงเมนูพื้นฐานอยู่ กดปุ่ม “นำเข้าเมนูเริ่มต้น 6 รสชาติ” เพื่อบันทึกลงฐานข้อมูลและเริ่มแก้ไขราคาหรือสต็อกได้ทันที
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#EAE2E6] bg-[#FAF8F6] text-xs text-[#7A6660]">
                          <th className="py-3 px-4 font-semibold">รสชาติ</th>
                          <th className="py-3 px-4 font-semibold">หมวดหมู่</th>
                          <th className="py-3 px-4 font-semibold text-right">ราคาปกติ</th>
                          <th className="py-3 px-4 font-semibold text-right">จัมโบ้</th>
                          <th className="py-3 px-4 font-semibold text-right">คงเหลือ</th>
                          <th className="py-3 px-4 font-semibold">สถานะขาย</th>
                          <th className="py-3 px-4 font-semibold text-right">จัดการ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EAE2E6]">
                        {menuList.map((item) => (
                          <tr key={item.id} className="hover:bg-[#FAF8F6]">
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2.5">
                                <span
                                  className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
                                  style={{ backgroundColor: item.cupColor }}
                                  aria-hidden="true"
                                />
                                <div>
                                  <p className="font-semibold text-[#2B1B17]">{item.name}</p>
                                  <p className="text-xs text-[#7A6660]">{item.englishName}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#574540]">
                              {item.category === 'signature' && 'ซิกเนเจอร์'}
                              {item.category === 'fruit' && 'ผลไม้สด'}
                              {item.category === 'topping' && 'ท็อปปิ้งจัดเต็ม'}
                            </td>
                            <td className="py-3.5 px-4 text-right font-semibold tabular-nums">
                              ฿{item.price}
                            </td>
                            <td className="py-3.5 px-4 text-right tabular-nums text-[#574540]">
                              ฿{item.jumboPrice}
                            </td>
                            <td className="py-3.5 px-4 text-right tabular-nums text-[#574540]">
                              {item.stockCount} ถ้วย
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleQuickToggleStock(item)}
                                  className={`px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer ${
                                    item.inStock
                                      ? 'border-[#15803D]/30 bg-[#15803D]/5 text-[#15803D]'
                                      : 'border-[#EAE2E6] bg-[#FAF8F6] text-[#7A6660]'
                                  }`}
                                >
                                  {item.inStock ? 'พร้อมขาย' : 'หมดชั่วคราว'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleQuickTogglePublish(item)}
                                  className={`px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer ${
                                    item.isPublished
                                      ? 'border-[#0284C7]/30 bg-[#0284C7]/5 text-[#0284C7]'
                                      : 'border-[#EAE2E6] bg-[#FAF8F6] text-[#7A6660]'
                                  }`}
                                >
                                  {item.isPublished ? 'แสดงหน้าร้าน' : 'ซ่อนอยู่'}
                                </button>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openMenuEditor(item)}
                                  className="px-3 py-1.5 rounded-lg border border-[#EAE2E6] bg-white hover:bg-[#F3EEF0] text-xs font-medium text-[#2B1B17] cursor-pointer"
                                >
                                  แก้ไข
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMenu(item)}
                                  className="p-1.5 rounded-lg border border-[#EAE2E6] bg-white hover:bg-[#F3EEF0] text-[#7A6660] hover:text-[#BE1250] cursor-pointer"
                                  aria-label={`ลบเมนู ${item.name}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: STORE SETTINGS */}
          {activeTab === 'settings' && (
            <form
              onSubmit={handleSaveSettings}
              className="max-w-2xl rounded-2xl border border-[#EAE2E6] bg-white p-6 sm:p-8 space-y-6"
            >
              <div>
                <h1 className="font-display text-xl font-bold text-[#2B1B17]">ตั้งค่าการเปิดร้านและค่าจัดส่ง</h1>
                <p className="text-sm text-[#574540] mt-1">
                  ข้อมูลนี้จะซิงค์ไปยังหน้าหน้าร้านและระบบคำนวณค่าจัดส่งในตะกร้าสินค้าทันที
                </p>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6]">
                <div>
                  <p className="text-sm font-semibold text-[#2B1B17]">สถานะการรับคำสั่งซื้อหน้าร้าน</p>
                  <p className="text-xs text-[#574540]">
                    {settingsForm.isOpen
                      ? 'เปิดให้บริการ — ลูกค้าสามารถกดสั่งซื้อลงตะกร้าได้ตามปกติ'
                      : 'ปิดร้านชั่วคราว — ปุ่มสั่งซื้อหน้าร้านจะถูกระงับชั่วคราว'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSettingsForm((prev) => ({ ...prev, isOpen: !prev.isOpen }))
                  }
                  className={`px-4 py-2 min-h-[40px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    settingsForm.isOpen
                      ? 'bg-[#15803D] text-white'
                      : 'bg-[#2B1B17] text-white'
                  }`}
                >
                  {settingsForm.isOpen ? 'กำลังเปิดร้าน' : 'ปิดร้านชั่วคราว'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="open-hours" className="block text-xs font-medium text-[#574540] mb-1">
                    เวลาเปิด-ปิดทำการ
                  </label>
                  <input
                    id="open-hours"
                    type="text"
                    maxLength={80}
                    value={settingsForm.openHours}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({ ...prev, openHours: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] text-sm focus:outline-none focus:border-[#BE1250] focus:bg-white"
                  />
                </div>

                <div>
                  <label htmlFor="delivery-fee" className="block text-xs font-medium text-[#574540] mb-1">
                    ค่าจัดส่งมาตรฐาน (บาท)
                  </label>
                  <input
                    id="delivery-fee"
                    type="number"
                    min={0}
                    max={500}
                    value={settingsForm.deliveryFee}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        deliveryFee: Number(e.target.value),
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] text-sm tabular-nums focus:outline-none focus:border-[#BE1250] focus:bg-white"
                  />
                </div>

                <div>
                  <label htmlFor="free-threshold" className="block text-xs font-medium text-[#574540] mb-1">
                    ยอดสั่งซื้อขั้นต่ำเพื่อส่งฟรี (บาท)
                  </label>
                  <input
                    id="free-threshold"
                    type="number"
                    min={0}
                    max={5000}
                    value={settingsForm.freeDeliveryThreshold}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        freeDeliveryThreshold: Number(e.target.value),
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] text-sm tabular-nums focus:outline-none focus:border-[#BE1250] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="store-announcement" className="block text-xs font-medium text-[#574540] mb-1">
                  ข้อความประกาศประจำร้าน
                </label>
                <input
                  id="store-announcement"
                  type="text"
                  maxLength={200}
                  value={settingsForm.announcement}
                  onChange={(e) =>
                    setSettingsForm((prev) => ({ ...prev, announcement: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] text-sm focus:outline-none focus:border-[#BE1250] focus:bg-white"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="inline-flex items-center gap-2 px-6 py-2.5 min-h-[44px] rounded-xl bg-[#BE1250] hover:bg-[#9F0E42] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {savingSettings ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Check className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>บันทึกการตั้งค่าร้าน</span>
                </button>
                {settingsSavedMsg && (
                  <span className="text-xs font-medium text-[#15803D]">บันทึกเรียบร้อย</span>
                )}
              </div>
            </form>
          )}

          {/* TAB 4: ADMIN ACCESS */}
          {activeTab === 'admins' && isOwner && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 rounded-2xl border border-[#EAE2E6] bg-white p-6 space-y-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#2B1B17]">รายชื่อผู้ดูแลระบบ</h2>
                  <p className="text-xs text-[#574540] mt-0.5">
                    เจ้าของร้านหลัก (Owner): natthawatphengjam29468@gmail.com
                  </p>
                </div>

                {adminsLoading ? (
                  <p className="text-sm text-[#574540] py-6">กำลังโหลดรายชื่อ...</p>
                ) : adminsList.length === 0 ? (
                  <p className="text-sm text-[#574540] py-6 border-t border-[#EAE2E6]">
                    ยังไม่มีผู้ดูแลเพิ่มเติม (ปัจจุบันมีเพียงเจ้าของร้านหลัก)
                  </p>
                ) : (
                  <div className="divide-y divide-[#EAE2E6] border-t border-[#EAE2E6]">
                    {adminsList.map((adm) => (
                      <div key={adm.uid} className="py-3.5 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#2B1B17] truncate">
                            {adm.displayName} ({adm.role === 'owner' ? 'เจ้าของร้าน' : 'พนักงาน'})
                          </p>
                          <p className="text-xs text-[#7A6660] truncate">{adm.email}</p>
                          <p className="text-[11px] font-mono text-[#7A6660] truncate">UID: {adm.uid}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveStaff(adm.uid)}
                          className="p-2 rounded-lg border border-[#EAE2E6] text-[#7A6660] hover:text-[#BE1250] cursor-pointer shrink-0"
                          aria-label={`ถอดสิทธิ์ ${adm.displayName}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form
                onSubmit={handleAddStaff}
                className="lg:col-span-5 rounded-2xl border border-[#EAE2E6] bg-white p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#2B1B17]">เพิ่มสิทธิ์ผู้ช่วยร้าน</h2>
                <div>
                  <label htmlFor="staff-uid" className="block text-xs font-medium text-[#574540] mb-1">
                    Firebase UID ของผู้ใช้
                  </label>
                  <input
                    id="staff-uid"
                    type="text"
                    value={newAdminUid}
                    onChange={(e) => setNewAdminUid(e.target.value)}
                    placeholder="นำ UID จากหน้าตรวจสอบสิทธิ์มาวาง"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] text-xs font-mono focus:outline-none focus:border-[#BE1250] focus:bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="staff-email" className="block text-xs font-medium text-[#574540] mb-1">
                    อีเมล Google
                  </label>
                  <input
                    id="staff-email"
                    type="email"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="staff@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] text-sm focus:outline-none focus:border-[#BE1250] focus:bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="staff-name" className="block text-xs font-medium text-[#574540] mb-1">
                    ชื่อเรียก
                  </label>
                  <input
                    id="staff-name"
                    type="text"
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    placeholder="เช่น ผู้ช่วยหน้าร้าน"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] text-sm focus:outline-none focus:border-[#BE1250] focus:bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="staff-role" className="block text-xs font-medium text-[#574540] mb-1">
                    บทบาท
                  </label>
                  <select
                    id="staff-role"
                    value={newAdminRole}
                    onChange={(e) => setNewAdminRole(e.target.value === 'owner' ? 'owner' : 'staff')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] text-sm focus:outline-none focus:border-[#BE1250] focus:bg-white"
                  >
                    <option value="staff">พนักงานหลังบ้าน (Staff)</option>
                    <option value="owner">เจ้าของร่วม (Owner)</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={savingAdmin}
                  className="w-full py-2.5 min-h-[44px] rounded-xl bg-[#BE1250] hover:bg-[#9F0E42] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {savingAdmin ? 'กำลังบันทึก...' : 'เพิ่มสิทธิ์ผู้ดูแล'}
                </button>
              </form>
            </div>
          )}

          {/* TAB 5: DOWNLOADABLE FILES */}
          {activeTab === 'exports' && (
            <div className="max-w-3xl space-y-5">
              <div>
                <h1 className="font-display text-xl font-bold text-[#2B1B17]">
                  ดาวน์โหลดไฟล์เว็บไซต์และรายงาน
                </h1>
                <p className="text-sm text-[#574540] mt-1">
                  ส่งออกไฟล์ไปใช้งานออฟไลน์ เปิดใน Microsoft Word / Excel หรือส่งงานได้ทันที
                </p>
              </div>

              <div className="space-y-3">
                <div className="rounded-2xl border border-[#BE1250]/35 bg-[#BE1250]/5 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="font-display text-base font-bold text-[#2B1B17]">
                      ดาวน์โหลดไฟล์ทั้งหมดรวมเป็นชุดเดียว (.zip)
                    </p>
                    <p className="text-xs text-[#574540] mt-1">
                      รวมซอร์สโค้ดโปรเจกต์ทั้งหมด รูปโปสเตอร์ ไฟล์เว็บพกพา (.html) เอกสาร Word (.doc) รายงานยอดขาย และไฟล์เมนู (.csv) ครบในไฟล์เดียว
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      downloadAllAsZip(
                        menuList.length > 0 ? menuList : storefrontMenuItems,
                        storeSettings,
                        orders
                      )
                    }
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl bg-[#BE1250] hover:bg-[#9F0E42] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>ดาวน์โหลด .zip</span>
                  </button>
                </div>

                <div className="rounded-2xl border border-[#EAE2E6] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="font-display text-base font-semibold text-[#2B1B17]">
                      1. ไฟล์เว็บไซต์ฉบับพกพา (.html)
                    </p>
                    <p className="text-xs text-[#574540] mt-1">
                      รวมหน้าร้าน เมนู รูปโปสเตอร์ ตัวจัดเซ็ตถ้วยโปรด และตะกร้าสั่งซื้อในไฟล์เดียว เปิดใช้งานได้โดยไม่ต้องต่ออินเทอร์เน็ต
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      downloadStandaloneWebsiteHtml(
                        menuList.length > 0 ? menuList : storefrontMenuItems,
                        storeSettings
                      )
                    }
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl bg-[#BE1250] hover:bg-[#9F0E42] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>ดาวน์โหลด .html</span>
                  </button>
                </div>

                <div className="rounded-2xl border border-[#EAE2E6] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="font-display text-base font-semibold text-[#2B1B17]">
                      2. ไฟล์เอกสารรายงานโครงงาน Microsoft Word (.doc)
                    </p>
                    <p className="text-xs text-[#574540] mt-1">
                      สรุปข้อมูลธุรกิจ จุดเด่นร้าน รายการเมนู-ราคา ยอดคำสั่งซื้อล่าสุด และชื่อผู้จัดทำ (นายนัธวัฒน์ เพ็งแจ่ม)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      downloadWordReportDoc(
                        menuList.length > 0 ? menuList : storefrontMenuItems,
                        storeSettings,
                        orders
                      )
                    }
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#FAF8F6] text-[#2B1B17] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                    <span>ดาวน์โหลด .doc</span>
                  </button>
                </div>

                <div className="rounded-2xl border border-[#EAE2E6] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="font-display text-base font-semibold text-[#2B1B17]">
                      3. ไฟล์สรุปรายงานยอดขาย (.html) และตารางคำสั่งซื้อ Excel (.csv)
                    </p>
                    <p className="text-xs text-[#574540] mt-1">
                      ส่งออกข้อมูลคำสั่งซื้อทั้งหมด ({orders.length} รายการ) เพื่อสรุปยอดหรือเปิดดูใน Excel
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={orders.length === 0}
                      onClick={() => downloadOrdersCsv(orders)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[40px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#FAF8F6] text-xs font-semibold text-[#2B1B17] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
                    >
                      <Download className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                      <span>คำสั่งซื้อ .csv</span>
                    </button>
                    <button
                      type="button"
                      disabled={orders.length === 0}
                      onClick={() => downloadOrdersReportHtml(orders)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[40px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#FAF8F6] text-xs font-semibold text-[#2B1B17] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
                    >
                      <Download className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                      <span>รายงานยอดขาย .html</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#EAE2E6] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="font-display text-base font-semibold text-[#2B1B17]">
                      4. ไฟล์รายการเมนูและราคา Excel (.csv)
                    </p>
                    <p className="text-xs text-[#574540] mt-1">
                      ตารางรายการรสชาติไอศกรีม ราคาปกติ ราคาจัมโบ้ และจำนวนคงเหลือ
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      downloadMenuCsv(menuList.length > 0 ? menuList : storefrontMenuItems)
                    }
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#FAF8F6] text-[#2B1B17] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                    <span>ดาวน์โหลดเมนู .csv</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Menu Editor Modal */}
      {editingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B1B17]/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="แก้ไขข้อมูลเมนูไอศกรีม"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingItem(null);
          }}
        >
          <form
            onSubmit={handleSaveMenuForm}
            className="w-full max-w-xl rounded-2xl bg-white border border-[#EAE2E6] shadow-xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="px-6 py-4 border-b border-[#EAE2E6] flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#2B1B17]">
                ข้อมูลเมนูไอศกรีม
              </h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="w-9 h-9 rounded-xl border border-[#EAE2E6] flex items-center justify-center text-[#574540] hover:bg-[#F3EEF0] cursor-pointer"
                aria-label="ปิดหน้าต่าง"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#574540] mb-1">ชื่อเมนู (ภาษาไทย)</label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={editingItem.name}
                    onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] focus:outline-none focus:border-[#BE1250] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#574540] mb-1">ชื่อภาษาอังกฤษ</label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={editingItem.englishName}
                    onChange={(e) => setEditingItem({ ...editingItem, englishName: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] focus:outline-none focus:border-[#BE1250] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#574540] mb-1">หมวดหมู่</label>
                  <select
                    value={editingItem.category}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        category: e.target.value as FirestoreMenuItem['category'],
                        categoryLabel:
                          e.target.value === 'signature'
                            ? 'ซิกเนเจอร์ · พร้อมเสิร์ฟ'
                            : e.target.value === 'fruit'
                            ? 'ผลไม้สด · พร้อมเสิร์ฟ'
                            : 'ท็อปปิ้งจัดเต็ม · พร้อมเสิร์ฟ',
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] focus:outline-none focus:border-[#BE1250] focus:bg-white"
                  >
                    <option value="signature">ซิกเนเจอร์แนะนำ</option>
                    <option value="fruit">รสผลไม้สดชื่น</option>
                    <option value="topping">ท็อปปิ้งจัดเต็ม</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#574540] mb-1">รูปแบบภาพไอศกรีม</label>
                  <select
                    value={editingItem.visualType}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        visualType: e.target.value as FirestoreMenuItem['visualType'],
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] focus:outline-none focus:border-[#BE1250] focus:bg-white"
                  >
                    <option value="chocolate">ช็อกโกแลต + บราวนี่</option>
                    <option value="strawberry">สตรอว์เบอร์รี่สด</option>
                    <option value="cookies">คุกกี้แอนด์ครีม</option>
                    <option value="thaitea">ชาไทยนมสด</option>
                    <option value="matcha">มัทฉะถั่วแดง</option>
                    <option value="vanilla">ผลไม้สีทอง / วานิลลา</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#574540] mb-1">ราคาปกติ (฿)</label>
                  <input
                    type="number"
                    min={1}
                    max={10000}
                    required
                    value={editingItem.price}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, price: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#574540] mb-1">ราคาจัมโบ้ (฿)</label>
                  <input
                    type="number"
                    min={1}
                    max={10000}
                    required
                    value={editingItem.jumboPrice}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, jumboPrice: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#574540] mb-1">จำนวนสต็อก</label>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    required
                    value={editingItem.stockCount}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, stockCount: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#574540] mb-1">คำอธิบายสั้น (แสดงบนการ์ด)</label>
                <input
                  type="text"
                  required
                  maxLength={300}
                  value={editingItem.shortDesc}
                  onChange={(e) => setEditingItem({ ...editingItem, shortDesc: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#574540] mb-1">ส่วนประกอบ (คั่นด้วยเครื่องหมายจุลภาค ,)</label>
                <input
                  type="text"
                  value={ingredientsText}
                  onChange={(e) => setIngredientsText(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#574540] mb-1">สีถ้วยไอศกรีม</label>
                  <input
                    type="color"
                    value={editingItem.cupColor}
                    onChange={(e) => setEditingItem({ ...editingItem, cupColor: e.target.value })}
                    className="w-full h-10 rounded-xl border border-[#EAE2E6] cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#574540] mb-1">สีเนื้อไอศกรีม</label>
                  <input
                    type="color"
                    value={editingItem.scoopColor}
                    onChange={(e) => setEditingItem({ ...editingItem, scoopColor: e.target.value })}
                    className="w-full h-10 rounded-xl border border-[#EAE2E6] cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#EAE2E6] bg-[#FAF8F6] flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 min-h-[40px] rounded-xl border border-[#EAE2E6] bg-white text-xs font-medium text-[#574540] cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={savingMenu}
                className="px-5 py-2 min-h-[40px] rounded-xl bg-[#BE1250] hover:bg-[#9F0E42] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {savingMenu ? 'กำลังบันทึก...' : 'บันทึกเมนู'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
