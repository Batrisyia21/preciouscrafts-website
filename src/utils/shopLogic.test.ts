import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCartItemId,
  buildWhatsAppOrderUrl,
  calculateCartTotals,
  calculateUnitPrice,
  formatRM,
  generateOrderNumber,
  isAuthorizedOwnerEmail,
  sanitizeExternalUrl,
  sanitizeWhatsAppNumber,
  slugifyName,
  toggleColorChoice,
  validateCheckoutForm,
  validateStoreSettings,
} from './shopLogic';
import { DEFAULT_SETTINGS, OWNER_EMAIL } from '../config/constants';

test('formatRM formats currency cleanly with two decimals', () => {
  assert.equal(formatRM(25), 'RM 25.00');
  assert.equal(formatRM(18.5), 'RM 18.50');
  assert.equal(formatRM(-5), 'RM 0.00');
});

test('calculateUnitPrice sums base price and add-ons accurately', () => {
  const unit = calculateUnitPrice(28, [
    { name: 'Gift box', price: 6 },
    { name: 'Name tag', price: 4 },
  ]);
  assert.equal(unit, 38);
  assert.equal(calculateUnitPrice(19.9, [{ name: 'Gift box', price: 5.5 }]), 25.4);
});

test('toggleColorChoice handles combinations up to maxColorChoices', () => {
  const rose = { name: 'Soft Rose', hex: '#E8B4B0' };
  const white = { name: 'Pearl White', hex: '#FFFFFF' };
  const cocoa = { name: 'Cocoa Brown', hex: '#4A2E2B' };

  let picked = toggleColorChoice([], rose, 2);
  assert.equal(picked.length, 1);

  picked = toggleColorChoice(picked, white, 2);
  assert.deepEqual(picked.map((c) => c.name), ['Soft Rose', 'Pearl White']);

  // Picking a 3rd replaces the oldest pick
  picked = toggleColorChoice(picked, cocoa, 2);
  assert.deepEqual(picked.map((c) => c.name), ['Pearl White', 'Cocoa Brown']);

  // Picking an existing colour deselects it
  picked = toggleColorChoice(picked, cocoa, 2);
  assert.deepEqual(picked.map((c) => c.name), ['Pearl White']);

  // Single choice mode replaces immediately
  const single = toggleColorChoice([rose], white, 1);
  assert.deepEqual(single.map((c) => c.name), ['Pearl White']);
});

test('calculateCartTotals separates West and East Malaysia shipping', () => {
  const items = [
    {
      cartItemId: 'a',
      productId: 'p1',
      name: 'Bow bracelet',
      basePrice: 28,
      selectedColors: [{ name: 'Soft Rose', hex: '#E8B4B0' }],
      selectedAddons: [{ name: 'Gift box', price: 6 }],
      quantity: 2,
      unitPrice: 34,
    },
  ];
  const west = calculateCartTotals(items, 'west', DEFAULT_SETTINGS);
  assert.equal(west.subtotal, 68);
  assert.equal(west.shipping, 8);
  assert.equal(west.total, 76);
  assert.equal(west.itemCount, 2);

  const east = calculateCartTotals(items, 'east', DEFAULT_SETTINGS);
  assert.equal(east.shipping, 15);
  assert.equal(east.total, 83);

  const empty = calculateCartTotals([], 'east', DEFAULT_SETTINGS);
  assert.equal(empty.shipping, 0);
  assert.equal(empty.total, 0);
});

test('buildCartItemId distinguishes different colour/addon combinations', () => {
  const id1 = buildCartItemId('bow', [{ name: 'Rose', hex: '#e8b4b0' }], [{ name: 'Gift box', price: 6 }]);
  const id2 = buildCartItemId('bow', [{ name: 'White', hex: '#ffffff' }], [{ name: 'Gift box', price: 6 }]);
  const id3 = buildCartItemId('bow', [{ name: 'Rose', hex: '#e8b4b0' }], [{ name: 'Gift box', price: 6 }]);
  assert.notEqual(id1, id2);
  assert.equal(id1, id3);
});

test('buildWhatsAppOrderUrl includes items, colours, add-ons, shipping, total, and customer name', () => {
  const url = buildWhatsAppOrderUrl({
    whatsappNumber: '6012-345 6789',
    orderNumber: 'PC-261218AB',
    customerName: 'Amina binti Ahmad',
    customerPhone: '0123456789',
    customerAddress: '12 Jalan Mawar, Petaling Jaya',
    shippingRegion: 'west',
    items: [
      {
        productId: 'p1',
        name: 'Bow bracelet',
        colors: ['Soft Rose', 'Pearl White'],
        addons: [{ name: 'Gift box', price: 6 }],
        quantity: 1,
        unitPrice: 34,
        lineTotal: 34,
      },
    ],
    subtotal: 34,
    shippingCost: 8,
    total: 42,
    notes: 'Please tie a pink ribbon',
  });
  assert.ok(url.startsWith('https://wa.me/60123456789?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('Bow bracelet'));
  assert.ok(decoded.includes('Soft Rose + Pearl White'));
  assert.ok(decoded.includes('Gift box'));
  assert.ok(decoded.includes('RM 42.00'));
  assert.ok(decoded.includes('Amina binti Ahmad'));
  assert.ok(decoded.includes('West Malaysia'));
});

test('validateCheckoutForm catches missing fields in plain English', () => {
  const bad = validateCheckoutForm({ customerName: '', customerPhone: '12', customerAddress: 'KL' });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.customerName);
  assert.ok(bad.errors.customerPhone);
  assert.ok(bad.errors.customerAddress);

  const good = validateCheckoutForm({
    customerName: 'Mei Ling',
    customerPhone: '016-234 5678',
    customerAddress: '45 Lorong Bunga, 47301 Petaling Jaya',
  });
  assert.equal(good.valid, true);
  assert.deepEqual(good.errors, {});
});

test('slugifyName, sanitize helpers, order number, and owner auth check work cleanly', () => {
  assert.equal(slugifyName('Chinese New Year!'), 'chinese-new-year');
  assert.equal(sanitizeWhatsAppNumber('+60 12-345 6789'), '60123456789');
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeExternalUrl('https://instagram.com/preciouscrafts.my'), 'https://instagram.com/preciouscrafts.my');
  assert.match(generateOrderNumber(new Date('2026-12-18T00:00:00Z'), 'A1B2'), /^PC-261218A1B2$/);
  assert.equal(isAuthorizedOwnerEmail('KalysyaAlyshaa@gmail.com', OWNER_EMAIL), true);
  assert.equal(isAuthorizedOwnerEmail('someoneelse@gmail.com', OWNER_EMAIL), false);
  assert.equal(validateStoreSettings(DEFAULT_SETTINGS).valid, true);
  assert.equal(validateStoreSettings({ ...DEFAULT_SETTINGS, whatsappNumber: '123' }).valid, false);
});
