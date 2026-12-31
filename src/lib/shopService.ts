import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { DEFAULT_SETTINGS, LIMITS, OWNER_EMAIL } from '../config/constants';
import { SAMPLE_COLLECTIONS, SAMPLE_PRODUCTS } from '../data/sampleCatalog';
import {
  CollectionAccentKey,
  CollectionItem,
  CustomerOrder,
  OrderStatus,
  PaymentStatus,
  ProductItem,
  StoreSettings,
} from '../types/shop';
import { isAuthorizedOwnerEmail, sanitizeExternalUrl, sanitizeWhatsAppNumber, slugifyName } from '../utils/shopLogic';
import { db, handleFirestoreError, OperationType, storage } from './firebase';

function docTimestampToMs(value: unknown): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  return Date.now();
}

export async function fetchStoreSettings(): Promise<StoreSettings> {
  const path = 'settings/store';
  try {
    const snap = await getDoc(doc(db, 'settings', 'store'));
    if (!snap.exists()) {
      return DEFAULT_SETTINGS;
    }
    const data = snap.data();
    return {
      whatsappNumber: typeof data.whatsappNumber === 'string' ? data.whatsappNumber : DEFAULT_SETTINGS.whatsappNumber,
      instagramUrl: typeof data.instagramUrl === 'string' ? sanitizeExternalUrl(data.instagramUrl) : DEFAULT_SETTINGS.instagramUrl,
      instagramHandle: typeof data.instagramHandle === 'string' ? data.instagramHandle : DEFAULT_SETTINGS.instagramHandle,
      shippingWestMY: typeof data.shippingWestMY === 'number' ? data.shippingWestMY : DEFAULT_SETTINGS.shippingWestMY,
      shippingEastMY: typeof data.shippingEastMY === 'number' ? data.shippingEastMY : DEFAULT_SETTINGS.shippingEastMY,
      shopTagline: typeof data.shopTagline === 'string' ? data.shopTagline : DEFAULT_SETTINGS.shopTagline,
    };
  } catch (error) {
    // Public fallback so shoppers can still browse if offline or rules not yet initialized
    console.warn('Could not load store settings from Firestore, using defaults:', error);
    return DEFAULT_SETTINGS;
  }
}

export async function fetchCollections(): Promise<{ items: CollectionItem[]; fromDatabase: boolean }> {
  const path = 'collections';
  try {
    const q = query(collection(db, path), orderBy('sortOrder', 'asc'), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: [], fromDatabase: false };
    }
    const items: CollectionItem[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        slug: String(data.slug || d.id),
        description: String(data.description || ''),
        accentKey: (['cny', 'anime', 'glass', 'bouquet', 'ribbon', 'gift'].includes(data.accentKey)
          ? data.accentKey
          : 'ribbon') as CollectionAccentKey,
        sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 10,
      };
    });
    return { items, fromDatabase: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchProducts(includeHidden = false): Promise<{ items: ProductItem[]; fromDatabase: boolean }> {
  const path = 'products';
  try {
    const q = includeHidden
      ? query(collection(db, path), limit(100))
      : query(collection(db, path), where('active', '==', true), limit(100));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { items: [], fromDatabase: false };
    }
    const items: ProductItem[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        description: String(data.description || ''),
        price: typeof data.price === 'number' ? data.price : 0,
        collectionId: String(data.collectionId || ''),
        images: Array.isArray(data.images) ? data.images.filter((u): u is string => typeof u === 'string') : [],
        colors: Array.isArray(data.colors)
          ? data.colors.filter(
              (c): c is { name: string; hex: string } =>
                c && typeof c.name === 'string' && typeof c.hex === 'string',
            )
          : [],
        maxColorChoices: typeof data.maxColorChoices === 'number' ? Math.max(1, Math.min(4, data.maxColorChoices)) : 2,
        addons: Array.isArray(data.addons)
          ? data.addons.filter(
              (a): a is { name: string; price: number } =>
                a && typeof a.name === 'string' && typeof a.price === 'number',
            )
          : [],
        stock: typeof data.stock === 'number' ? data.stock : 0,
        isNew: Boolean(data.isNew),
        active: Boolean(data.active),
        artKey: typeof data.artKey === 'string' ? data.artKey : undefined,
        variations: Array.isArray(data.variations)
          ? data.variations
              .filter((g) => g && typeof g.name === 'string' && Array.isArray(g.options))
              .map((g) => ({
                name: g.name,
                options: g.options.filter(
                  (o) => o && typeof o.name === 'string' && typeof o.price === 'number',
                ),
              }))
          : [],
      };
    });
    return { items, fromDatabase: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function ensureOwnerAdminDoc(uid: string, email: string): Promise<void> {
  if (!isAuthorizedOwnerEmail(email, OWNER_EMAIL)) return;
  const path = `admins/${uid}`;
  try {
    const existing = await getDoc(doc(db, 'admins', uid));
    if (!existing.exists()) {
      await setDoc(doc(db, 'admins', uid), {
        email: email.trim().toLowerCase(),
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitCustomerOrder(order: Omit<CustomerOrder, 'id' | 'createdAtMs'>): Promise<string> {
  const orderId = `ord-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `orders/${orderId}`;
  try {
    const payload: Record<string, unknown> = {
      orderNumber: order.orderNumber,
      customerName: order.customerName.trim().slice(0, LIMITS.ORDER_NAME_MAX),
      customerPhone: order.customerPhone.trim().slice(0, LIMITS.ORDER_PHONE_MAX),
      customerAddress: order.customerAddress.trim().slice(0, LIMITS.ORDER_ADDRESS_MAX),
      shippingRegion: order.shippingRegion,
      shippingCost: Math.max(0, Math.min(LIMITS.SHIPPING_RATE_MAX, order.shippingCost)),
      subtotal: Math.max(0, Math.min(LIMITS.PRODUCT_PRICE_MAX, order.subtotal)),
      total: Math.max(0, Math.min(LIMITS.PRODUCT_PRICE_MAX + LIMITS.SHIPPING_RATE_MAX, order.total)),
      items: order.items.slice(0, LIMITS.ORDER_ITEMS_MAX),
      paymentMethod: order.paymentMethod,
      paymentChannel: order.paymentChannel.slice(0, 40),
      paymentStatus: order.paymentStatus,
      status: 'New',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (order.notes?.trim()) {
      payload.notes = order.notes.trim().slice(0, LIMITS.ORDER_NOTES_MAX);
    }
    await setDoc(doc(db, 'orders', orderId), payload);
    return orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchOrders(): Promise<CustomerOrder[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        orderNumber: String(data.orderNumber || ''),
        customerName: String(data.customerName || ''),
        customerPhone: String(data.customerPhone || ''),
        customerAddress: String(data.customerAddress || ''),
        shippingRegion: data.shippingRegion === 'east' ? 'east' : data.shippingRegion === 'pickup' ? 'pickup' : 'west',
        shippingCost: typeof data.shippingCost === 'number' ? data.shippingCost : 0,
        subtotal: typeof data.subtotal === 'number' ? data.subtotal : 0,
        total: typeof data.total === 'number' ? data.total : 0,
        items: Array.isArray(data.items) ? data.items : [],
        paymentMethod: data.paymentMethod === 'whatsapp' ? 'whatsapp' : 'website',
        paymentChannel: String(data.paymentChannel || ''),
        paymentStatus: (data.paymentStatus || 'Pending') as PaymentStatus,
        status: (data.status || 'New') as OrderStatus,
        notes: typeof data.notes === 'string' ? data.notes : undefined,
        adminNotes: typeof data.adminNotes === 'string' ? data.adminNotes : undefined,
        createdAtMs: docTimestampToMs(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  paymentStatus?: PaymentStatus,
  adminNotes?: string,
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    const updates: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (paymentStatus) {
      updates.paymentStatus = paymentStatus;
    } else if (status === 'Paid' || status === 'Making' || status === 'Shipped') {
      updates.paymentStatus = 'Paid';
    }
    if (typeof adminNotes === 'string') {
      updates.adminNotes = adminNotes.slice(0, LIMITS.ORDER_NOTES_MAX);
    }
    await updateDoc(doc(db, 'orders', orderId), updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCollection(item: CollectionItem, isNew: boolean): Promise<string> {
  const id = isNew ? slugifyName(item.name) + '-' + Math.random().toString(36).slice(2, 5) : item.id;
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64);
  const path = `collections/${safeId}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'collections', safeId), {
        name: item.name.trim().slice(0, LIMITS.COLLECTION_NAME_MAX),
        slug: slugifyName(item.name),
        description: item.description.trim().slice(0, LIMITS.COLLECTION_DESC_MAX),
        accentKey: item.accentKey,
        sortOrder: Math.max(0, Math.min(1000, Math.round(item.sortOrder))),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'collections', safeId), {
        name: item.name.trim().slice(0, LIMITS.COLLECTION_NAME_MAX),
        slug: slugifyName(item.name),
        description: item.description.trim().slice(0, LIMITS.COLLECTION_DESC_MAX),
        accentKey: item.accentKey,
        sortOrder: Math.max(0, Math.min(1000, Math.round(item.sortOrder))),
        updatedAt: serverTimestamp(),
      });
    }
    return safeId;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCollection(collectionId: string): Promise<void> {
  const path = `collections/${collectionId}`;
  try {
    await deleteDoc(doc(db, 'collections', collectionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveProduct(item: ProductItem, isNew: boolean): Promise<string> {
  const rawId = isNew
    ? slugifyName(item.name) + '-' + Math.random().toString(36).slice(2, 6)
    : item.id;
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 80);
  const path = `products/${safeId}`;
  try {
    const cleanData: Record<string, unknown> = {
      name: item.name.trim().slice(0, LIMITS.PRODUCT_NAME_MAX),
      description: item.description.trim().slice(0, LIMITS.PRODUCT_DESC_MAX),
      price: Math.max(0, Math.min(LIMITS.PRODUCT_PRICE_MAX, Number(item.price) || 0)),
      collectionId: item.collectionId,
      images: item.images.slice(0, LIMITS.PRODUCT_IMAGES_MAX).filter((u) => u.trim().length > 0 && u.length <= 800),
      colors: item.colors.slice(0, LIMITS.PRODUCT_COLORS_MAX).map((c) => ({
        name: c.name.trim().slice(0, 40),
        hex: c.hex.trim().slice(0, 20),
      })),
      maxColorChoices: Math.max(1, Math.min(4, Math.round(item.maxColorChoices || 1))),
      addons: item.addons.slice(0, LIMITS.PRODUCT_ADDONS_MAX).map((a) => ({
        name: a.name.trim().slice(0, 50),
        price: Math.max(0, Math.min(1000, Number(a.price) || 0)),
      })),
      stock: Math.max(0, Math.min(LIMITS.PRODUCT_STOCK_MAX, Math.round(item.stock || 0))),
      isNew: Boolean(item.isNew),
      active: Boolean(item.active),
      variations: (item.variations ?? [])
        .slice(0, 6)
        .map((g) => ({
          name: g.name.trim().slice(0, 30),
          options: g.options
            .slice(0, 12)
            .map((o) => ({
              name: o.name.trim().slice(0, 40),
              price: Math.max(0, Math.min(1000, Number(o.price) || 0)),
            }))
            .filter((o) => o.name.length > 0),
        }))
        .filter((g) => g.name.length > 0 && g.options.length > 0),
      updatedAt: serverTimestamp(),
    };
    if (item.artKey) {
      cleanData.artKey = item.artKey.slice(0, 40);
    }

    if (isNew) {
      cleanData.createdAt = serverTimestamp();
      await setDoc(doc(db, 'products', safeId), cleanData);
    } else {
      await updateDoc(doc(db, 'products', safeId), cleanData);
    }
    return safeId;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function toggleProductActive(productId: string, active: boolean): Promise<void> {
  const path = `products/${productId}`;
  try {
    await updateDoc(doc(db, 'products', productId), {
      active,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveStoreSettings(settings: StoreSettings): Promise<void> {
  const path = 'settings/store';
  try {
    await setDoc(doc(db, 'settings', 'store'), {
      whatsappNumber: sanitizeWhatsAppNumber(settings.whatsappNumber),
      instagramUrl: sanitizeExternalUrl(settings.instagramUrl),
      instagramHandle: settings.instagramHandle.trim().slice(0, LIMITS.INSTAGRAM_HANDLE_MAX),
      shippingWestMY: Math.max(0, Math.min(LIMITS.SHIPPING_RATE_MAX, Number(settings.shippingWestMY) || 0)),
      shippingEastMY: Math.max(0, Math.min(LIMITS.SHIPPING_RATE_MAX, Number(settings.shippingEastMY) || 0)),
      shopTagline: settings.shopTagline.trim().slice(0, LIMITS.TAGLINE_MAX) || 'Handmade with love',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Upload a product photo to Firebase Storage and return its public download URL.
 */
export async function uploadProductPhoto(file: File, productIdHint: string): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a photo file (JPG, PNG, or WebP).');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Please choose a photo smaller than 5 MB.');
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
  const storagePath = `products/${productIdHint || 'new'}/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, storagePath);
  const snap = await uploadBytes(storageRef, file, { contentType: file.type });
  return await getDownloadURL(snap.ref);
}

/**
 * Explicitly invoked by the shop owner inside Admin to populate Firestore
 * with starter collections, sample products, and default store settings.
 * Commits collections first so product `exists(collection)` rules pass.
 */
export async function seedSampleShop(): Promise<void> {
  try {
    const colBatch = writeBatch(db);
    for (const col of SAMPLE_COLLECTIONS) {
      colBatch.set(doc(db, 'collections', col.id), {
        name: col.name,
        slug: col.slug,
        description: col.description,
        accentKey: col.accentKey,
        sortOrder: col.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    colBatch.set(doc(db, 'settings', 'store'), {
      ...DEFAULT_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    await colBatch.commit();

    const prodBatch = writeBatch(db);
    for (const prod of SAMPLE_PRODUCTS) {
      prodBatch.set(doc(db, 'products', prod.id), {
        name: prod.name,
        description: prod.description,
        price: prod.price,
        collectionId: prod.collectionId,
        images: prod.images,
        colors: prod.colors,
        maxColorChoices: prod.maxColorChoices,
        addons: prod.addons,
        stock: prod.stock,
        isNew: prod.isNew,
        active: prod.active,
        artKey: prod.artKey || '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await prodBatch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'collections/products');
  }
}
