import { StoreSettings } from '../types/shop';

/**
 * Authorized shop owner email for Google Sign-In admin access.
 * Matches the rule enforced in firestore.rules.
 */
export const OWNER_EMAIL: string[] = [
  'preciousdraws.official@gmail.com',
  'kalysyaalyshaa@gmail.com',
];

/**
 * Default WhatsApp business number configuration (Malaysian format, digits only).
 * The owner can override this anytime in Admin -> Settings.
 */
export const DEFAULT_WHATSAPP_NUMBER = '60126564406';

/**
 * Default Instagram profile configuration.
 */
export const DEFAULT_INSTAGRAM_URL = 'https://instagram.com/preciouscrafts.my';
export const DEFAULT_INSTAGRAM_HANDLE = '@preciouscrafts.my';

export const DEFAULT_SETTINGS: StoreSettings = {
  whatsappNumber: DEFAULT_WHATSAPP_NUMBER,
  instagramUrl: DEFAULT_INSTAGRAM_URL,
  instagramHandle: DEFAULT_INSTAGRAM_HANDLE,
  shippingWestMY: 8,
  shippingEastMY: 15,
  shopTagline: 'Handmade with love',
};

/**
 * Validation limits synchronized verbatim with firebase-blueprint.json and firestore.rules.
 */
export const LIMITS = {
  COLLECTION_NAME_MAX: 60,
  COLLECTION_SLUG_MAX: 60,
  COLLECTION_DESC_MAX: 240,
  PRODUCT_NAME_MAX: 100,
  PRODUCT_DESC_MAX: 1000,
  PRODUCT_PRICE_MAX: 50000,
  PRODUCT_STOCK_MAX: 10000,
  PRODUCT_IMAGES_MAX: 8,
  PRODUCT_COLORS_MAX: 12,
  PRODUCT_ADDONS_MAX: 10,
  ORDER_NAME_MAX: 120,
  ORDER_PHONE_MAX: 32,
  ORDER_ADDRESS_MAX: 400,
  ORDER_NOTES_MAX: 400,
  ORDER_ITEMS_MAX: 25,
  SHIPPING_RATE_MAX: 500,
  WHATSAPP_MIN: 8,
  WHATSAPP_MAX: 20,
  TAGLINE_MAX: 120,
  INSTAGRAM_URL_MAX: 240,
  INSTAGRAM_HANDLE_MAX: 60,
} as const;

export const PATTERNS = {
  ID: /^[a-zA-Z0-9_-]+$/,
  SLUG: /^[a-z0-9-]+$/,
  WHATSAPP: /^[0-9]+$/,
  ORDER_NUMBER: /^PC-[0-9A-Z]+$/,
} as const;

/**
 * Preset palette swatches the owner can quickly add when creating products.
 */
export const PRESET_COLOR_SWATCHES = [
  { name: 'Soft Rose', hex: '#E8B4B0' },
  { name: 'Rose Gold', hex: '#B76E79' },
  { name: 'Pearl White', hex: '#FFFFFF' },
  { name: 'Cocoa Brown', hex: '#4A2E2B' },
  { name: 'Dusty Mauve', hex: '#8E5A5F' },
  { name: 'Blush Cream', hex: '#FBE4DA' },
  { name: 'Ruby Red', hex: '#A9323D' },
  { name: 'Champagne Gold', hex: '#D4B07A' },
  { name: 'Sage Leaf', hex: '#7C9381' },
  { name: 'Midnight Navy', hex: '#2D3E58' },
];
