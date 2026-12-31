export type RouteView =
  | 'home'
  | 'shop'
  | 'product'
  | 'cart'
  | 'about'
  | 'admin'
  | 'order-confirmation';

export type TextSizeMode = 'normal' | 'large' | 'xlarge';

export type CollectionAccentKey = 'cny' | 'anime' | 'glass' | 'bouquet' | 'ribbon' | 'gift';

export type ShippingRegion = 'west' | 'east' | 'pickup';

export type OrderStatus = 'New' | 'Paid' | 'Making' | 'Shipped';

export type PaymentMethod = 'website' | 'whatsapp';

export type PaymentChannel = 'FPX Online Banking' | 'Debit / Credit Card' | 'E-Wallet' | 'WhatsApp Order';

export type PaymentStatus = 'Pending' | 'Awaiting Payment Gateway' | 'Paid';

export interface ColorOption {
  name: string;
  hex: string;
}

export interface AddonOption {
  name: string;
  price: number;
}

export interface CollectionItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  accentKey: CollectionAccentKey;
  sortOrder: number;
}

export interface VariationOption {
  name: string;
  price: number;
}

export interface VariationGroup {
  name: string;
  options: VariationOption[];
}

export interface SelectedVariation {
  group: string;
  option: string;
  price: number;
}

export interface ProductItem {
  id: string;
  name: string;
  description: string;
  price: number;
  collectionId: string;
  images: string[];
  colors: ColorOption[];
  maxColorChoices: number;
  addons: AddonOption[];
  stock: number;
  isNew: boolean;
  active: boolean;
  artKey?: string;
  variations?: VariationGroup[];
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  name: string;
  basePrice: number;
  selectedColors: ColorOption[];
  selectedAddons: AddonOption[];
  quantity: number;
  unitPrice: number;
  artKey?: string;
  image?: string;
  selectedVariations?: SelectedVariation[];
}

export interface OrderLineItem {
  productId: string;
  name: string;
  colors: string[];
  addons: { name: string; price: number }[];
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  variations?: SelectedVariation[];
}

export interface CustomerOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  shippingRegion: ShippingRegion;
  shippingCost: number;
  subtotal: number;
  total: number;
  items: OrderLineItem[];
  paymentMethod: PaymentMethod;
  paymentChannel: string;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  notes?: string;
  adminNotes?: string;
  createdAtMs: number;
}

export interface StoreSettings {
  whatsappNumber: string;
  instagramUrl: string;
  instagramHandle: string;
  shippingWestMY: number;
  shippingEastMY: number;
  shopTagline: string;
}
