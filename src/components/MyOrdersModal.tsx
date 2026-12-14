import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { Clock, Loader2, LogIn, PackageCheck, X } from 'lucide-react';
import { signInWithGoogle } from '../lib/firebase';
import {
  cancelCustomerOrder,
  ORDER_STATUS_LABELS,
  subscribeMyOrders,
  type OrderRecord,
  type OrderStatus,
} from '../services/happyScoopService';

interface MyOrdersModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  authReady: boolean;
}

function getStatusTextClass(status: OrderStatus): string {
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

export const MyOrdersModal: React.FC<MyOrdersModalProps> = ({
  isOpen,
  onClose,
  user,
  authReady,
}) => {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const uid = user?.uid;

  useEffect(() => {
    if (!isOpen || !authReady || !uid) {
      setOrders([]);
      return;
    }
    setLoading(true);
    const unsubscribe = subscribeMyOrders(
      uid,
      (list) => {
        setOrders(list);
        setLoading(false);
      },
      () => {
        setLoading(false);
        setErrorMsg('ไม่สามารถโหลดรายการคำสั่งซื้อได้');
      }
    );
    return unsubscribe;
  }, [isOpen, authReady, uid]);

  if (!isOpen) return null;

  const handleSignIn = async () => {
    setErrorMsg(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch {
      setErrorMsg('ไม่สามารถเข้าสู่ระบบด้วย Google ได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setSigningIn(false);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    setCancellingId(orderId);
    setErrorMsg(null);
    try {
      await cancelCustomerOrder(orderId);
    } catch {
      setErrorMsg('ไม่สามารถยกเลิกคำสั่งซื้อนี้ได้');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B1B17]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="my-orders-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl bg-white border border-[#EAE2E6] shadow-xl overflow-hidden max-h-[88vh] flex flex-col">
        <div className="px-6 py-4 border-b border-[#EAE2E6] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <PackageCheck className="w-5 h-5 text-[#BE1250]" aria-hidden="true" />
            <h2 id="my-orders-title" className="font-display text-lg font-bold text-[#2B1B17]">
              คำสั่งซื้อของฉัน
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl border border-[#EAE2E6] flex items-center justify-center text-[#574540] hover:bg-[#F3EEF0] cursor-pointer"
            aria-label="ปิดหน้าต่างคำสั่งซื้อของฉัน"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {!user ? (
            <div className="py-10 text-center space-y-4">
              <p className="font-display text-lg font-semibold text-[#2B1B17]">
                เข้าสู่ระบบเพื่อดูประวัติและติดตามสถานะออเดอร์
              </p>
              <p className="text-sm text-[#574540] max-w-md mx-auto">
                เข้าสู่ระบบด้วยบัญชี Google ที่ใช้สั่งซื้อเพื่อดูความคืบหน้าแบบเรียลไทม์จากทางร้าน
              </p>
              <button
                type="button"
                onClick={handleSignIn}
                disabled={signingIn}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#BE1250] hover:bg-[#9F0E42] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                {signingIn ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                )}
                <span>เข้าสู่ระบบด้วย Google</span>
              </button>
            </div>
          ) : loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-sm text-[#574540]">
              <Loader2 className="w-6 h-6 animate-spin text-[#BE1250]" aria-hidden="true" />
              <span>กำลังโหลดรายการคำสั่งซื้อ...</span>
            </div>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Clock className="w-8 h-8 text-[#7A6660] mx-auto" aria-hidden="true" />
              <p className="font-display text-base font-semibold text-[#2B1B17]">
                ยังไม่มีประวัติคำสั่งซื้อ
              </p>
              <p className="text-sm text-[#574540]">
                เมื่อคุณสั่งไอศกรีมในตะกร้า คำสั่งซื้อจะปรากฏที่นี่ทันที
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="rounded-2xl border border-[#EAE2E6] bg-[#FAF8F6] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EAE2E6]">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-display font-bold text-[#2B1B17] tabular-nums">
                        #{order.orderNumber}
                      </span>
                      <span aria-hidden="true" className="text-[#7A6660]">
                        ·
                      </span>
                      <span className="text-xs text-[#7A6660] tabular-nums">
                        {order.createdAt.toLocaleString('th-TH', {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </span>
                    </div>
                    <span className={`text-xs font-semibold ${getStatusTextClass(order.status)}`}>
                      สถานะ: {ORDER_STATUS_LABELS[order.status]}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-sm">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between gap-4">
                        <span className="text-[#2B1B17]">
                          {item.name} × {item.quantity}
                          <span className="block text-xs text-[#7A6660]">{item.detail}</span>
                        </span>
                        <span className="font-medium tabular-nums text-[#2B1B17] shrink-0">
                          ฿{item.unitPrice * item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>

                  {order.adminNote && (
                    <p className="text-xs text-[#574540] bg-white rounded-xl border border-[#EAE2E6] px-3 py-2">
                      หมายเหตุจากร้าน: {order.adminNote}
                    </p>
                  )}

                  <div className="pt-3 border-t border-[#EAE2E6] flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-[#574540]">
                      จุดรับ: <span className="text-[#2B1B17] font-medium">{order.location}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-display text-base font-bold text-[#BE1250] tabular-nums">
                        รวม ฿{order.total}
                      </span>
                      {order.status === 'pending' && (
                        <button
                          type="button"
                          disabled={cancellingId === order.id}
                          onClick={() => handleCancelOrder(order.id)}
                          className="px-3 py-1.5 rounded-lg border border-[#EAE2E6] bg-white hover:bg-[#F3EEF0] text-xs font-medium text-[#574540] cursor-pointer disabled:opacity-50"
                        >
                          {cancellingId === order.id ? 'กำลังยกเลิก...' : 'ยกเลิกออเดอร์'}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {errorMsg && (
            <p className="text-xs font-medium text-[#BE1250]" role="alert">
              {errorMsg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
