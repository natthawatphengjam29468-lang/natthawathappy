import React, { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  Download,
  Loader2,
  LogIn,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { signInWithGoogle } from '../lib/firebase';
import {
  createOrderInFirestore,
  type StoreSettings,
} from '../services/happyScoopService';
import { downloadOrderReceiptHtml } from '../utils/exportFiles';

export interface CartItem {
  id: string;
  name: string;
  detail: string;
  unitPrice: number;
  quantity: number;
  cupColor: string;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  user: User | null;
  storeSettings: StoreSettings;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onOpenMyOrders: () => void;
}

interface ConfirmedOrder {
  orderNumber: string;
  customerName: string;
  phone: string;
  location: string;
  paymentMethod: 'cod' | 'promptpay';
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  user,
  storeSettings,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOpenMyOrders,
}) => {
  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'promptpay'>('cod');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items]
  );
  const deliveryFee =
    subtotal === 0 || subtotal >= storeSettings.freeDeliveryThreshold
      ? 0
      : storeSettings.deliveryFee;
  const grandTotal = subtotal + deliveryFee;
  const remainingForFreeDelivery = Math.max(
    0,
    storeSettings.freeDeliveryThreshold - subtotal
  );

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setSigningIn(true);
    try {
      const signedInUser = await signInWithGoogle();
      if (!customerName && signedInUser.displayName) {
        setCustomerName(signedInUser.displayName);
      }
    } catch {
      setFormError('ไม่สามารถเข้าสู่ระบบด้วย Google ได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setSigningIn(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeSettings.isOpen) {
      setFormError('ขณะนี้ร้านปิดรับคำสั่งซื้อชั่วคราว กรุณาลองใหม่ในเวลาทำการ');
      return;
    }
    if (!user) {
      setFormError('กรุณาเข้าสู่ระบบด้วย Google ก่อนยืนยันคำสั่งซื้อเพื่อบันทึกประวัติออเดอร์');
      return;
    }

    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    const cleanLocation = location.trim();

    if (!cleanName || cleanPhone.length < 8 || cleanLocation.length < 2) {
      setFormError('กรุณากรอกชื่อ เบอร์โทรศัพท์ (อย่างน้อย 8 หลัก) และจุดรับสินค้าให้ครบถ้วน');
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      const result = await createOrderInFirestore(
        {
          customerName: cleanName,
          phone: cleanPhone,
          location: cleanLocation,
          paymentMethod,
          items,
          subtotal,
          deliveryFee,
          total: grandTotal,
        },
        user
      );

      setConfirmedOrder({
        orderNumber: result.orderNumber,
        customerName: cleanName,
        phone: cleanPhone,
        location: cleanLocation,
        paymentMethod,
        items: [...items],
        subtotal,
        deliveryFee,
        total: grandTotal,
      });
      onClearCart();
    } catch {
      setFormError('ไม่สามารถบันทึกคำสั่งซื้อได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartNewOrder = () => {
    setConfirmedOrder(null);
    setPhone('');
    setLocation('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2B1B17]/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="ตะกร้าสินค้าและการสั่งซื้อ"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white h-full flex flex-col border-l border-[#EAE2E6] shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#EAE2E6] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#BE1250]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#2B1B17]">
              {confirmedOrder ? 'ยืนยันคำสั่งซื้อเรียบร้อย' : 'ตะกร้าสินค้า'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl border border-[#EAE2E6] flex items-center justify-center text-[#574540] hover:bg-[#F3EEF0] cursor-pointer"
            aria-label="ปิดตะกร้าสินค้า"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {confirmedOrder ? (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#15803D]/25 bg-[#15803D]/5 p-5 space-y-2">
                <div className="flex items-center gap-2 text-[#15803D]">
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <p className="font-display text-base font-bold">
                    คำสั่งซื้อ #{confirmedOrder.orderNumber} ยืนยันแล้ว
                  </p>
                </div>
                <p className="text-sm text-[#2B1B17]">
                  คำสั่งซื้อถูกส่งเข้าระบบหลังบ้านเรียบร้อยแล้ว คุณสามารถติดตามสถานะได้แบบเรียลไทม์
                </p>
              </div>

              <div className="rounded-2xl border border-[#EAE2E6] bg-[#FAF8F6] p-5 space-y-3 text-sm">
                <p className="font-semibold text-[#2B1B17]">รายละเอียดผู้รับ</p>
                <div className="space-y-1 text-[#574540]">
                  <p>ชื่อผู้รับ: {confirmedOrder.customerName}</p>
                  <p className="tabular-nums">เบอร์ติดต่อ: {confirmedOrder.phone}</p>
                  <p>จุดรับ/จัดส่ง: {confirmedOrder.location}</p>
                  <p>
                    วิธีชำระเงิน:{' '}
                    {confirmedOrder.paymentMethod === 'cod'
                      ? 'ชำระเงินปลายทาง (เงินสด)'
                      : 'โอนผ่านพร้อมเพย์'}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#2B1B17]">รายการที่สั่ง</p>
                <div className="divide-y divide-[#EAE2E6] border-y border-[#EAE2E6]">
                  {confirmedOrder.items.map((item) => (
                    <div key={item.id} className="py-3 flex items-start justify-between gap-4 text-sm">
                      <div>
                        <p className="font-medium text-[#2B1B17]">
                          {item.name} × {item.quantity}
                        </p>
                        <p className="text-xs text-[#7A6660]">{item.detail}</p>
                      </div>
                      <p className="font-semibold tabular-nums text-[#2B1B17] shrink-0">
                        ฿{item.unitPrice * item.quantity}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2 text-base font-bold text-[#2B1B17]">
                  <span>ยอดรวมสุทธิ</span>
                  <span className="tabular-nums text-[#BE1250]">฿{confirmedOrder.total}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={() => downloadOrderReceiptHtml(confirmedOrder)}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 min-h-[44px] rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] hover:bg-[#F3EEF0] text-[#2B1B17] text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#BE1250]" aria-hidden="true" />
                  <span>ดาวน์โหลดใบเสร็จ (.html)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrder(null);
                    onClose();
                    onOpenMyOrders();
                  }}
                  className="w-full py-3 min-h-[44px] rounded-xl bg-[#BE1250] hover:bg-[#9F0E42] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  ติดตามสถานะคำสั่งซื้อ
                </button>
                <button
                  type="button"
                  onClick={handleStartNewOrder}
                  className="w-full py-3 min-h-[44px] rounded-xl border border-[#EAE2E6] bg-white hover:bg-[#F3EEF0] text-[#2B1B17] text-sm font-medium transition-colors cursor-pointer"
                >
                  กลับไปเลือกเมนูเพิ่มเติม
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#F3EEF0] text-[#BE1250] mx-auto flex items-center justify-center">
                <ShoppingBag className="w-6 h-6" aria-hidden="true" />
              </div>
              <p className="font-display text-lg font-semibold text-[#2B1B17]">ตะกร้าของคุณยังว่างอยู่</p>
              <p className="text-sm text-[#574540] max-w-xs mx-auto">
                เลือกไอศกรีมรสโปรดจากเมนู หรือลองจัดเซ็ตถ้วยโปรดด้วยตัวเองได้เลย
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-5 py-2.5 min-h-[40px] rounded-xl bg-[#BE1250] hover:bg-[#9F0E42] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                เลือกดูเมนูไอศกรีม
              </button>
            </div>
          ) : (
            <>
              {/* Free Delivery Notice */}
              <div className="rounded-xl bg-[#FAF8F6] border border-[#EAE2E6] p-3.5 text-xs text-[#574540]">
                {remainingForFreeDelivery > 0 ? (
                  <p>
                    สั่งเพิ่มอีก{' '}
                    <span className="font-semibold text-[#BE1250] tabular-nums">
                      ฿{remainingForFreeDelivery}
                    </span>{' '}
                    เพื่อรับสิทธิ์ส่งฟรี (ยอดครบ ฿{storeSettings.freeDeliveryThreshold})
                  </p>
                ) : (
                  <p className="font-medium text-[#15803D]">
                    ยอดสั่งซื้อครบ ฿{storeSettings.freeDeliveryThreshold} ได้รับสิทธิ์จัดส่งฟรีแล้ว
                  </p>
                )}
              </div>

              {/* Cart Items */}
              <div className="divide-y divide-[#EAE2E6]">
                {items.map((item) => (
                  <div key={item.id} className="py-4 flex items-start gap-3.5">
                    <span
                      className="w-3.5 h-3.5 rounded-full mt-1.5 shrink-0 border border-black/15"
                      style={{ backgroundColor: item.cupColor }}
                      aria-hidden="true"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-sm text-[#2B1B17]">{item.name}</p>
                        <p className="font-semibold text-sm tabular-nums text-[#2B1B17] shrink-0">
                          ฿{item.unitPrice * item.quantity}
                        </p>
                      </div>
                      <p className="text-xs text-[#7A6660] mt-0.5 leading-relaxed">{item.detail}</p>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-[#EAE2E6] bg-[#FAF8F6]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            className="w-8 h-8 flex items-center justify-center text-[#574540] hover:text-[#2B1B17] cursor-pointer"
                            aria-label={`ลดจำนวน ${item.name}`}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold tabular-nums text-[#2B1B17]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            className="w-8 h-8 flex items-center justify-center text-[#574540] hover:text-[#2B1B17] cursor-pointer"
                            aria-label={`เพิ่มจำนวน ${item.name}`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          className="p-1.5 text-[#7A6660] hover:text-[#BE1250] transition-colors cursor-pointer"
                          aria-label={`ลบ ${item.name} ออกจากตะกร้า`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Auth Gate for Real Firestore Order Creation */}
              {!user ? (
                <div className="rounded-2xl border border-[#EAE2E6] bg-[#FAF8F6] p-5 space-y-3">
                  <p className="font-display text-sm font-semibold text-[#2B1B17]">
                    เข้าสู่ระบบก่อนส่งคำสั่งซื้อ
                  </p>
                  <p className="text-xs text-[#574540] leading-relaxed">
                    เข้าสู่ระบบด้วยบัญชี Google เพื่อบันทึกออเดอร์เข้าสู่ระบบร้านและติดตามสถานะการจัดเตรียมแบบเรียลไทม์
                  </p>
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={signingIn}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 min-h-[40px] rounded-xl bg-[#2B1B17] hover:bg-[#432B25] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {signingIn ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <LogIn className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>เข้าสู่ระบบด้วย Google</span>
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] px-4 py-3 text-xs text-[#574540] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#2B1B17] truncate">
                      {user.displayName || user.email}
                    </p>
                    <p className="text-[#7A6660] truncate">{user.email}</p>
                  </div>
                  <span className="text-[#15803D] font-medium shrink-0">ยืนยันบัญชีแล้ว</span>
                </div>
              )}

              {/* Checkout Form */}
              <form
                id="checkout-form"
                onSubmit={handlePlaceOrder}
                className="space-y-4 pt-4 border-t border-[#EAE2E6]"
              >
                <h3 className="font-display text-base font-semibold text-[#2B1B17]">
                  ข้อมูลสำหรับรับสินค้า / จัดส่ง
                </h3>

                <div>
                  <label htmlFor="customer-name" className="block text-xs font-medium text-[#574540] mb-1">
                    ชื่อผู้สั่ง
                  </label>
                  <input
                    id="customer-name"
                    type="text"
                    maxLength={100}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="เช่น นัธวัฒน์ เพ็งแจ่ม"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] text-sm text-[#2B1B17] focus:outline-none focus:border-[#BE1250] focus:bg-white"
                  />
                </div>

                <div>
                  <label htmlFor="customer-phone" className="block text-xs font-medium text-[#574540] mb-1">
                    เบอร์โทรศัพท์ติดต่อ
                  </label>
                  <input
                    id="customer-phone"
                    type="tel"
                    maxLength={25}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08X-XXX-XXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] text-sm text-[#2B1B17] tabular-nums focus:outline-none focus:border-[#BE1250] focus:bg-white"
                  />
                </div>

                <div>
                  <label htmlFor="customer-location" className="block text-xs font-medium text-[#574540] mb-1">
                    จุดรับสินค้า / ห้องเรียน / ที่อยู่จัดส่ง
                  </label>
                  <textarea
                    id="customer-location"
                    rows={2}
                    maxLength={250}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="เช่น รับหน้าร้าน หรือส่งหน้าห้อง ม.5/12"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE2E6] bg-[#FAF8F6] text-sm text-[#2B1B17] focus:outline-none focus:border-[#BE1250] focus:bg-white resize-none"
                  />
                </div>

                <div>
                  <p className="text-xs font-medium text-[#574540] mb-1.5">วิธีชำระเงิน</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cod')}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                        paymentMethod === 'cod'
                          ? 'border-[#BE1250] bg-[#BE1250]/5 text-[#2B1B17]'
                          : 'border-[#EAE2E6] text-[#574540]'
                      }`}
                    >
                      ชำระเงินปลายทาง
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('promptpay')}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                        paymentMethod === 'promptpay'
                          ? 'border-[#BE1250] bg-[#BE1250]/5 text-[#2B1B17]'
                          : 'border-[#EAE2E6] text-[#574540]'
                      }`}
                    >
                      สแกนพร้อมเพย์
                    </button>
                  </div>
                </div>

                {formError && (
                  <p className="text-xs font-medium text-[#BE1250]" role="alert">
                    {formError}
                  </p>
                )}
              </form>
            </>
          )}
        </div>

        {/* Drawer Footer */}
        {!confirmedOrder && items.length > 0 && (
          <div className="px-6 py-4 border-t border-[#EAE2E6] bg-[#FAF8F6] space-y-3">
            <div className="space-y-1 text-xs text-[#574540]">
              <div className="flex justify-between">
                <span>ค่าสินค้า</span>
                <span className="tabular-nums font-medium text-[#2B1B17]">฿{subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span>ค่าจัดส่ง</span>
                <span className="tabular-nums font-medium text-[#2B1B17]">
                  {deliveryFee === 0 ? 'ฟรี' : `฿${deliveryFee}`}
                </span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-[#EAE2E6] text-base font-bold text-[#2B1B17]">
                <span>ยอดรวมสุทธิ</span>
                <span className="tabular-nums text-[#BE1250]">฿{grandTotal}</span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={submitting || !user || !storeSettings.isOpen}
              className="w-full inline-flex items-center justify-center gap-2 py-3 min-h-[44px] rounded-xl bg-[#BE1250] hover:bg-[#9F0E42] text-white text-sm font-semibold transition-colors cursor-pointer disabled:bg-[#EAE2E6] disabled:text-[#7A6660] disabled:cursor-not-allowed"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>
                {!storeSettings.isOpen
                  ? 'ร้านปิดรับออเดอร์ชั่วคราว'
                  : !user
                  ? 'กรุณาเข้าสู่ระบบด้านบนก่อนสั่งซื้อ'
                  : submitting
                  ? 'กำลังบันทึกคำสั่งซื้อ...'
                  : `ยืนยันคำสั่งซื้อ · ฿${grandTotal}`}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
