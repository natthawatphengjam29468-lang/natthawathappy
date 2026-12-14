import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { ICE_CREAM_MENU, type IceCreamFlavor } from '../data/menuData';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export interface OrderItemPayload {
  id: string;
  name: string;
  detail: string;
  unitPrice: number;
  quantity: number;
  cupColor: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerUid: string;
  customerEmail: string;
  customerName: string;
  phone: string;
  location: string;
  paymentMethod: 'cod' | 'promptpay';
  status: OrderStatus;
  items: OrderItemPayload[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  adminNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface FirestoreMenuItem extends IceCreamFlavor {
  inStock: boolean;
  isPublished: boolean;
  stockCount: number;
  updatedAt?: Date;
  updatedBy?: string;
}

export interface StoreSettings {
  isOpen: boolean;
  openHours: string;
  freeDeliveryThreshold: number;
  deliveryFee: number;
  announcement: string;
  updatedAt?: Date;
  updatedBy?: string;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName: string;
  role: 'owner' | 'staff';
  createdAt?: Date;
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  isOpen: true,
  openHours: '10:00 – 19:00 น.',
  freeDeliveryThreshold: 150,
  deliveryFee: 15,
  announcement: 'ส่งฟรีเมื่อสั่งครบ 150 บาทในพื้นที่ใกล้เคียง',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'รอรับออเดอร์',
  preparing: 'กำลังจัดเตรียม',
  ready: 'พร้อมรับ / กำลังส่ง',
  completed: 'เสร็จสิ้น',
  cancelled: 'ยกเลิกแล้ว',
};

function toDateSafe(value: unknown): Date {
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  return new Date();
}

export async function checkIsAdmin(user: User | null): Promise<{
  isAdmin: boolean;
  isOwner: boolean;
}> {
  if (!user || !user.emailVerified) {
    return { isAdmin: false, isOwner: false };
  }
  if (user.email === BOOTSTRAP_ADMIN_EMAIL) {
    return { isAdmin: true, isOwner: true };
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    if (snap.exists()) {
      const data = snap.data();
      return {
        isAdmin: true,
        isOwner: data.role === 'owner',
      };
    }
    return { isAdmin: false, isOwner: false };
  } catch {
    return { isAdmin: false, isOwner: false };
  }
}

export async function fetchStoreSettings(): Promise<StoreSettings> {
  const path = 'store_settings/main';
  try {
    const snap = await getDoc(doc(db, 'store_settings', 'main'));
    if (!snap.exists()) {
      return DEFAULT_STORE_SETTINGS;
    }
    const data = snap.data();
    return {
      isOpen: Boolean(data.isOpen),
      openHours: String(data.openHours || DEFAULT_STORE_SETTINGS.openHours),
      freeDeliveryThreshold: Number(
        data.freeDeliveryThreshold ?? DEFAULT_STORE_SETTINGS.freeDeliveryThreshold
      ),
      deliveryFee: Number(data.deliveryFee ?? DEFAULT_STORE_SETTINGS.deliveryFee),
      announcement: String(data.announcement ?? ''),
      updatedAt: toDateSafe(data.updatedAt),
      updatedBy: data.updatedBy ? String(data.updatedBy) : undefined,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchPublishedMenuItems(): Promise<{
  items: FirestoreMenuItem[];
  fromDatabase: boolean;
}> {
  const path = 'menu_items';
  try {
    const q = query(
      collection(db, path),
      where('isPublished', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return {
        items: ICE_CREAM_MENU.map((item) => ({
          ...item,
          inStock: true,
          isPublished: true,
          stockCount: 25,
        })),
        fromDatabase: false,
      };
    }

    const items: FirestoreMenuItem[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        name: String(data.name),
        englishName: String(data.englishName),
        category: data.category,
        categoryLabel: String(data.categoryLabel),
        price: Number(data.price),
        jumboPrice: Number(data.jumboPrice),
        shortDesc: String(data.shortDesc),
        description: String(data.description),
        ingredients: Array.isArray(data.ingredients) ? data.ingredients.map(String) : [],
        cupColor: String(data.cupColor),
        cupRimColor: String(data.cupRimColor),
        scoopColor: String(data.scoopColor),
        scoopHighlight: String(data.scoopHighlight),
        drizzleColor: String(data.drizzleColor),
        visualType: data.visualType,
        isSignature: Boolean(data.isSignature),
        inStock: Boolean(data.inStock),
        isPublished: Boolean(data.isPublished),
        stockCount: Number(data.stockCount ?? 0),
        updatedAt: toDateSafe(data.updatedAt),
        updatedBy: data.updatedBy ? String(data.updatedBy) : undefined,
      };
    });

    return { items, fromDatabase: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createOrderInFirestore(
  params: {
    customerName: string;
    phone: string;
    location: string;
    paymentMethod: 'cod' | 'promptpay';
    items: OrderItemPayload[];
    subtotal: number;
    deliveryFee: number;
    total: number;
  },
  user: User
): Promise<{ id: string; orderNumber: string }> {
  const sanitizedItems = params.items.slice(0, 20).map((item) => ({
    id: String(item.id).slice(0, 120),
    name: String(item.name).slice(0, 100),
    detail: String(item.detail).slice(0, 220),
    unitPrice: Number(item.unitPrice),
    quantity: Math.max(1, Math.min(99, Math.round(Number(item.quantity)))),
    cupColor: String(item.cupColor).slice(0, 20),
  }));

  const randomFour = Math.floor(1000 + Math.random() * 9000);
  const orderNumber = `HS-${randomFour}`;
  const orderId = `ord-${Date.now()}-${randomFour}`;
  const path = `orders/${orderId}`;

  try {
    await setDoc(doc(db, 'orders', orderId), {
      orderNumber,
      customerUid: user.uid,
      customerEmail: (user.email || 'customer@happyscoop.app').slice(0, 120),
      customerName: params.customerName.trim().slice(0, 100),
      phone: params.phone.trim().slice(0, 25),
      location: params.location.trim().slice(0, 250),
      paymentMethod: params.paymentMethod,
      status: 'pending',
      items: sanitizedItems,
      subtotal: Number(params.subtotal),
      deliveryFee: Number(params.deliveryFee),
      total: Number(params.subtotal) + Number(params.deliveryFee),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: orderId, orderNumber };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeMyOrders(
  uid: string,
  onData: (orders: OrderRecord[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'orders';
  const q = query(
    collection(db, path),
    where('customerUid', '==', uid),
    limit(25)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list: OrderRecord[] = snapshot.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            orderNumber: String(data.orderNumber),
            customerUid: String(data.customerUid),
            customerEmail: String(data.customerEmail),
            customerName: String(data.customerName),
            phone: String(data.phone),
            location: String(data.location),
            paymentMethod: data.paymentMethod,
            status: data.status,
            items: Array.isArray(data.items) ? data.items : [],
            subtotal: Number(data.subtotal),
            deliveryFee: Number(data.deliveryFee),
            total: Number(data.total),
            adminNote: data.adminNote ? String(data.adminNote) : undefined,
            createdAt: toDateSafe(data.createdAt),
            updatedAt: toDateSafe(data.updatedAt),
          };
        })
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function cancelCustomerOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Admin Operations ---

export function subscribeAllOrdersForAdmin(
  onData: (orders: OrderRecord[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'orders';
  const q = query(
    collection(db, path),
    orderBy('createdAt', 'desc'),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list: OrderRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          orderNumber: String(data.orderNumber),
          customerUid: String(data.customerUid),
          customerEmail: String(data.customerEmail),
          customerName: String(data.customerName),
          phone: String(data.phone),
          location: String(data.location),
          paymentMethod: data.paymentMethod,
          status: data.status,
          items: Array.isArray(data.items) ? data.items : [],
          subtotal: Number(data.subtotal),
          deliveryFee: Number(data.deliveryFee),
          total: Number(data.total),
          adminNote: data.adminNote ? String(data.adminNote) : undefined,
          createdAt: toDateSafe(data.createdAt),
          updatedAt: toDateSafe(data.updatedAt),
        };
      });
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function updateOrderByAdmin(
  orderId: string,
  status: OrderStatus,
  adminNote?: string
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    const payload: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (typeof adminNote === 'string') {
      payload.adminNote = adminNote.trim().slice(0, 250);
    }
    await updateDoc(doc(db, 'orders', orderId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrderByAdmin(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllMenuItemsForAdmin(): Promise<FirestoreMenuItem[]> {
  const path = 'menu_items';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        name: String(data.name),
        englishName: String(data.englishName),
        category: data.category,
        categoryLabel: String(data.categoryLabel),
        price: Number(data.price),
        jumboPrice: Number(data.jumboPrice),
        shortDesc: String(data.shortDesc),
        description: String(data.description),
        ingredients: Array.isArray(data.ingredients) ? data.ingredients.map(String) : [],
        cupColor: String(data.cupColor),
        cupRimColor: String(data.cupRimColor),
        scoopColor: String(data.scoopColor),
        scoopHighlight: String(data.scoopHighlight),
        drizzleColor: String(data.drizzleColor),
        visualType: data.visualType,
        isSignature: Boolean(data.isSignature),
        inStock: Boolean(data.inStock),
        isPublished: Boolean(data.isPublished),
        stockCount: Number(data.stockCount ?? 0),
        updatedAt: toDateSafe(data.updatedAt),
        updatedBy: data.updatedBy ? String(data.updatedBy) : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveMenuItemByAdmin(
  item: FirestoreMenuItem,
  adminUid: string
): Promise<void> {
  const sanitizedId = item.id.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const path = `menu_items/${sanitizedId}`;
  const price = Math.max(1, Math.min(10000, Number(item.price)));
  const jumboPrice = Math.max(price, Math.min(10000, Number(item.jumboPrice)));
  const ingredients = item.ingredients
    .map((ing) => ing.trim().slice(0, 80))
    .filter(Boolean)
    .slice(0, 15);
  if (ingredients.length === 0) {
    ingredients.push('นมสดแท้');
  }

  try {
    await setDoc(doc(db, 'menu_items', sanitizedId), {
      id: sanitizedId,
      name: item.name.trim().slice(0, 100),
      englishName: item.englishName.trim().slice(0, 100),
      category: item.category,
      categoryLabel: item.categoryLabel.trim().slice(0, 80),
      price,
      jumboPrice,
      shortDesc: item.shortDesc.trim().slice(0, 300),
      description: item.description.trim().slice(0, 1000),
      ingredients,
      cupColor: item.cupColor,
      cupRimColor: item.cupRimColor,
      scoopColor: item.scoopColor,
      scoopHighlight: item.scoopHighlight,
      drizzleColor: item.drizzleColor,
      visualType: item.visualType,
      isSignature: Boolean(item.isSignature),
      inStock: Boolean(item.inStock),
      isPublished: Boolean(item.isPublished),
      stockCount: Math.max(0, Math.min(10000, Math.round(Number(item.stockCount)))),
      updatedAt: serverTimestamp(),
      updatedBy: adminUid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteMenuItemByAdmin(itemId: string): Promise<void> {
  const path = `menu_items/${itemId}`;
  try {
    await deleteDoc(doc(db, 'menu_items', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedInitialCatalogByAdmin(adminUid: string): Promise<void> {
  const path = 'menu_items';
  try {
    const batch = writeBatch(db);
    for (const item of ICE_CREAM_MENU) {
      batch.set(doc(db, 'menu_items', item.id), {
        id: item.id,
        name: item.name,
        englishName: item.englishName,
        category: item.category,
        categoryLabel: item.categoryLabel,
        price: item.price,
        jumboPrice: item.jumboPrice,
        shortDesc: item.shortDesc,
        description: item.description,
        ingredients: item.ingredients,
        cupColor: item.cupColor,
        cupRimColor: item.cupRimColor,
        scoopColor: item.scoopColor,
        scoopHighlight: item.scoopHighlight,
        drizzleColor: item.drizzleColor,
        visualType: item.visualType,
        isSignature: Boolean(item.isSignature),
        inStock: true,
        isPublished: true,
        stockCount: 30,
        updatedAt: serverTimestamp(),
        updatedBy: adminUid,
      });
    }
    batch.set(doc(db, 'store_settings', 'main'), {
      isOpen: DEFAULT_STORE_SETTINGS.isOpen,
      openHours: DEFAULT_STORE_SETTINGS.openHours,
      freeDeliveryThreshold: DEFAULT_STORE_SETTINGS.freeDeliveryThreshold,
      deliveryFee: DEFAULT_STORE_SETTINGS.deliveryFee,
      announcement: DEFAULT_STORE_SETTINGS.announcement,
      updatedAt: serverTimestamp(),
      updatedBy: adminUid,
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveStoreSettingsByAdmin(
  settings: StoreSettings,
  adminUid: string
): Promise<void> {
  const path = 'store_settings/main';
  try {
    await setDoc(doc(db, 'store_settings', 'main'), {
      isOpen: Boolean(settings.isOpen),
      openHours: settings.openHours.trim().slice(0, 80),
      freeDeliveryThreshold: Math.max(
        0,
        Math.min(5000, Number(settings.freeDeliveryThreshold))
      ),
      deliveryFee: Math.max(0, Math.min(500, Number(settings.deliveryFee))),
      announcement: settings.announcement.trim().slice(0, 200),
      updatedAt: serverTimestamp(),
      updatedBy: adminUid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAdminsList(): Promise<AdminUserRecord[]> {
  const path = 'admins';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid || d.id),
        email: String(data.email),
        displayName: String(data.displayName),
        role: data.role === 'owner' ? 'owner' : 'staff',
        createdAt: toDateSafe(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminStaff(params: {
  uid: string;
  email: string;
  displayName: string;
  role: 'owner' | 'staff';
}): Promise<void> {
  const uid = params.uid.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  const path = `admins/${uid}`;
  try {
    await setDoc(doc(db, 'admins', uid), {
      uid,
      email: params.email.trim().slice(0, 120),
      displayName: params.displayName.trim().slice(0, 100),
      role: params.role,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeAdminStaff(uid: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
