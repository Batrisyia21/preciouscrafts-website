import { LIMITS, PATTERNS } from '../config/constants';
import {
  AddonOption,
  CartItem,
  ColorOption,
  OrderLineItem,
  ShippingRegion,
  StoreSettings,
  SelectedVariation,
} from '../types/shop';

/**
 * Format a numeric value as Malaysian Ringgit (RM) with two decimal places.
 */
export function formatRM(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  return `RM ${safe.toFixed(2)}`;
}

/**
 * Calculate single-unit price from base price and chosen add-ons.
 */
export function calculateUnitPrice(
  basePrice: number,
  selectedAddons: AddonOption[],
  selectedVariations: SelectedVariation[] = [],
): number {
  const safeBase = Number.isFinite(basePrice) && basePrice > 0 ? basePrice : 0;
  const addonSum = selectedAddons.reduce((sum, addon) => {
    const val = Number.isFinite(addon.price) && addon.price > 0 ? addon.price : 0;
    return sum + val;
  }, 0);
  const variationSum = selectedVariations.reduce((sum, v) => {
    const val = Number.isFinite(v.price) && v.price > 0 ? v.price : 0;
    return sum + val;
  }, 0);
  return Math.round((safeBase + addonSum + variationSum) * 100) / 100;
}

/**
 * Build a deterministic cart key so identical product+colour+addon picks stack cleanly.
 */
export function buildCartItemId(
  productId: string,
  selectedColors: ColorOption[],
  selectedAddons: AddonOption[],
  selectedVariations: SelectedVariation[] = [],
): string {
  const colorKey = selectedColors
    .map((c) => c.name.trim().toLowerCase())
    .sort()
    .join('|');
  const addonKey = selectedAddons
    .map((a) => a.name.trim().toLowerCase())
    .sort()
    .join('|');
  const variationKey = selectedVariations
    .map((v) => `${v.group}:${v.option}`.trim().toLowerCase())
    .sort()
    .join('|');
  return `${productId}__${colorKey || 'default'}__${addonKey || 'none'}${variationKey ? `__${variationKey}` : ''}`;
}

/**
 * Compute cart subtotal, shipping cost, and grand total.
 */
export function calculateCartTotals(
  items: CartItem[],
  region: ShippingRegion,
  settings: Pick<StoreSettings, 'shippingWestMY' | 'shippingEastMY'>,
): { subtotal: number; shipping: number; total: number; itemCount: number } {
  const subtotal = Math.round(
    items.reduce((sum, item) => sum + item.unitPrice * Math.max(1, item.quantity), 0) * 100,
  ) / 100;
  const shipping = items.length === 0 || region === 'pickup'
    ? 0
    : Math.max(0, region === 'east' ? settings.shippingEastMY : settings.shippingWestMY);
  const total = Math.round((subtotal + shipping) * 100) / 100;
  const itemCount = items.reduce((sum, item) => sum + Math.max(1, item.quantity), 0);
  return { subtotal, shipping, total, itemCount };
}

/**
 * Toggle a color swatch inside a customer's chosen colour combination.
 * Enforces the product's maxColorChoices limit (1 to 4).
 */
export function toggleColorChoice(
  current: ColorOption[],
  choice: ColorOption,
  maxChoices: number,
): ColorOption[] {
  const safeMax = Math.max(1, Math.min(4, maxChoices));
  const exists = current.some((c) => c.name === choice.name);
  if (exists) {
    return current.filter((c) => c.name !== choice.name);
  }
  if (safeMax === 1) {
    return [choice];
  }
  if (current.length >= safeMax) {
    return [...current.slice(1), choice];
  }
  return [...current, choice];
}

/**
 * Convert a collection name into a Firestore-safe slug.
 */
export function slugifyName(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return (cleaned || 'collection').slice(0, LIMITS.COLLECTION_SLUG_MAX);
}

/**
 * Generate a human-friendly order number matching ^PC-[0-9A-Z]+$.
 */
export function generateOrderNumber(now: Date = new Date(), randomSuffix?: string): string {
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const suffix = (randomSuffix || Math.random().toString(36).slice(2, 6)).toUpperCase().replace(/[^0-9A-Z]/g, 'X').slice(0, 4);
  return `PC-${yy}${mm}${dd}${suffix}`;
}

/**
 * Sanitize a WhatsApp phone number to digits only for wa.me links.
 */
export function sanitizeWhatsAppNumber(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, LIMITS.WHATSAPP_MAX);
}

/**
 * Ensure external links only use safe http/https schemes.
 */
export function sanitizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

/**
 * Build the pre-filled WhatsApp order message and https://wa.me URL.
 */
export function buildWhatsAppOrderUrl(params: {
  whatsappNumber: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  shippingRegion: ShippingRegion;
  items: OrderLineItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  notes?: string;
}): string {
  const cleanNumber = sanitizeWhatsAppNumber(params.whatsappNumber);
  const regionLabel = params.shippingRegion === 'pickup'
    ? 'Self pickup'
    : params.shippingRegion === 'east'
      ? 'East Malaysia (Sabah/Sarawak)'
      : 'West Malaysia (Peninsular)';

  const lines: string[] = [
    `Hello PreciousCrafts! I would like to place an order:`,
    `Order Ref: ${params.orderNumber}`,
    ``,
    `Items:`,
  ];

  params.items.forEach((item, index) => {
    const colorText = item.colors.length > 0 ? ` — Colours: ${item.colors.join(' + ')}` : '';
    const variationText = item.variations && item.variations.length > 0
      ? ` — ${item.variations.map((v) => `${v.group}: ${v.option}`).join(', ')}`
      : '';
    const addonText = item.addons.length > 0
      ? ` — Add-ons: ${item.addons.map((a) => a.name).join(', ')}`
      : '';
    lines.push(`${index + 1}. ${item.name} x${item.quantity}${colorText}${variationText}${addonText} (${formatRM(item.lineTotal)})`);
  });

  lines.push(``);
  lines.push(`Subtotal: ${formatRM(params.subtotal)}`);
  lines.push(`Shipping (${regionLabel}): ${formatRM(params.shippingCost)}`);
  lines.push(`Total: ${formatRM(params.total)}`);
  lines.push(``);
  lines.push(`Name: ${params.customerName.trim()}`);
  if (params.customerPhone.trim()) {
    lines.push(`Phone: ${params.customerPhone.trim()}`);
  }
  if (params.customerAddress.trim()) {
    lines.push(`Delivery address: ${params.customerAddress.trim()}`);
  }
  if (params.notes?.trim()) {
    lines.push(`Note: ${params.notes.trim()}`);
  }

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}

/**
 * Validate checkout form fields with plain-language error messages for all shoppers.
 */
export function validateCheckoutForm(fields: {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  notes?: string;
  shippingRegion?: string;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const name = fields.customerName.trim();
  const phone = fields.customerPhone.trim();
  const address = fields.customerAddress.trim();
  const notes = (fields.notes ?? '').trim();

  if (!name) {
    errors.customerName = 'Please enter your full name so we know who to send your parcel to.';
  } else if (name.length > LIMITS.ORDER_NAME_MAX) {
    errors.customerName = `Please shorten your name to ${LIMITS.ORDER_NAME_MAX} characters or fewer.`;
  }

  const phoneDigits = phone.replace(/\D/g, '');
  if (!phone) {
    errors.customerPhone = 'Please enter your phone number so we can contact you about your order.';
  } else if (phoneDigits.length < 6 || phone.length > LIMITS.ORDER_PHONE_MAX) {
    errors.customerPhone = 'Please enter a valid phone number (for example, 012-345 6789).';
  }

  if (fields.shippingRegion === 'pickup') {
    // address not needed for self pickup
  } else if (!address) {
    errors.customerAddress = 'Please enter your delivery address.';
  } else if (address.length < 5) {
    errors.customerAddress = 'Please include your street, town, and postcode.';
  } else if (address.length > LIMITS.ORDER_ADDRESS_MAX) {
    errors.customerAddress = `Please keep your address under ${LIMITS.ORDER_ADDRESS_MAX} characters.`;
  }

  if (notes.length > LIMITS.ORDER_NOTES_MAX) {
    errors.notes = `Please keep your note under ${LIMITS.ORDER_NOTES_MAX} characters.`;
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Validate store settings in the admin panel.
 */
export function validateStoreSettings(settings: StoreSettings): { valid: boolean; error?: string } {
  const digits = sanitizeWhatsAppNumber(settings.whatsappNumber);
  if (!PATTERNS.WHATSAPP.test(digits) || digits.length < LIMITS.WHATSAPP_MIN || digits.length > LIMITS.WHATSAPP_MAX) {
    return {
      valid: false,
      error: 'Please enter a WhatsApp number with country code using numbers only (for example, 60123456789).',
    };
  }
  if (settings.instagramUrl.trim() && !sanitizeExternalUrl(settings.instagramUrl)) {
    return {
      valid: false,
      error: 'Please start your Instagram link with https:// (for example, https://instagram.com/preciouscrafts.my).',
    };
  }
  if (!Number.isFinite(settings.shippingWestMY) || settings.shippingWestMY < 0 || settings.shippingWestMY > LIMITS.SHIPPING_RATE_MAX) {
    return { valid: false, error: 'West Malaysia shipping must be between RM 0 and RM 500.' };
  }
  if (!Number.isFinite(settings.shippingEastMY) || settings.shippingEastMY < 0 || settings.shippingEastMY > LIMITS.SHIPPING_RATE_MAX) {
    return { valid: false, error: 'East Malaysia shipping must be between RM 0 and RM 500.' };
  }
  return { valid: true };
}

/**
 * Convert cart items into Firestore order line items.
 */
export function mapCartItemsToOrderLines(items: CartItem[]): OrderLineItem[] {
  return items.slice(0, LIMITS.ORDER_ITEMS_MAX).map((item) => ({
    productId: item.productId,
    name: item.name.slice(0, LIMITS.PRODUCT_NAME_MAX),
    colors: item.selectedColors.map((c) => c.name),
    variations: (item.selectedVariations ?? []).map((v) => ({
      group: v.group,
      option: v.option,
      price: v.price,
    })),
    addons: item.selectedAddons.map((a) => ({ name: a.name, price: a.price })),
    quantity: Math.max(1, item.quantity),
    unitPrice: item.unitPrice,
    lineTotal: Math.round(item.unitPrice * Math.max(1, item.quantity) * 100) / 100,
  }));
}

/**
 * Check if a signed-in Google email matches the authorized shop owner.
 */
export function isAuthorizedOwnerEmail(
  email: string | null | undefined,
  ownerEmail: string | string[],
): boolean {
  if (!email) return false;
  const list = Array.isArray(ownerEmail) ? ownerEmail : [ownerEmail];
  const clean = email.trim().toLowerCase();
  return list.some((owner) => owner.trim().toLowerCase() === clean);
}
