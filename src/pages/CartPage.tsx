import React, { useMemo, useState } from 'react';
import { MessageCircle, Minus, Plus, Trash2 } from 'lucide-react';
import {
  CartItem,
  CustomerOrder,
  PaymentChannel,
  ShippingRegion,
  StoreSettings,
} from '../types/shop';
import {
  buildWhatsAppOrderUrl,
  calculateCartTotals,
  formatRM,
  generateOrderNumber,
  mapCartItemsToOrderLines,
  validateCheckoutForm,
} from '../utils/shopLogic';
import { submitCustomerOrder } from '../lib/shopService';
import { CraftArtwork } from '../components/CraftArtwork';
import { RibbonBowDivider } from '../components/BrandMark';
import { sendOrderEmail } from '../lib/orderEmail';

interface CartPageProps {
  items: CartItem[];
  settings: StoreSettings;
  shippingRegion: ShippingRegion;
  onChangeShippingRegion: (region: ShippingRegion) => void;
  onUpdateQuantity: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
  onContinueShopping: () => void;
  onOrderComplete: (order: CustomerOrder, whatsappUrl?: string) => void;
}

const PAYMENT_CHANNELS: { id: PaymentChannel; label: string; hint: string }[] = [
  { id: 'FPX Online Banking', label: 'FPX Online Banking', hint: 'Maybank2u, CIMB Clicks, Public Bank & more' },
  { id: 'Debit / Credit Card', label: 'Debit or Credit Card', hint: 'Visa & Mastercard' },
  { id: 'E-Wallet', label: 'E-Wallet', hint: "Touch 'n Go eWallet, GrabPay, Boost" },
];

export function CartPage({
  items,
  settings,
  shippingRegion,
  onChangeShippingRegion,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onContinueShopping,
  onOrderComplete,
}: CartPageProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentChannel, setPaymentChannel] = useState<PaymentChannel>('FPX Online Banking');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState<'website' | 'whatsapp' | null>(null);

  const totals = useMemo(
    () => calculateCartTotals(items, shippingRegion, settings),
    [items, shippingRegion, settings],
  );

  const handlePlaceOrder = async (method: 'website' | 'whatsapp') => {
    setSubmitError('');
    const validation = validateCheckoutForm({
      customerName,
      customerPhone,
      customerAddress,
      notes,
      shippingRegion,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      const firstKey = Object.keys(validation.errors)[0];
      const el = document.getElementById(`checkout-${firstKey}`);
      if (el) el.focus();
      return;
    }

    setErrors({});
    setSubmitting(method);

    const orderNumber = generateOrderNumber();
    const addressForOrder = shippingRegion === 'pickup'
      ? (customerAddress.trim() || 'Self pickup')
      : customerAddress.trim();
    const orderLines = mapCartItemsToOrderLines(items);
    const channelLabel = method === 'whatsapp' ? 'WhatsApp Order' : paymentChannel;
    const paymentStatus = method === 'whatsapp' ? 'Pending' : 'Awaiting Payment Gateway';

    const orderPayload: Omit<CustomerOrder, 'id' | 'createdAtMs'> = {
      orderNumber,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: addressForOrder,
      shippingRegion,
      shippingCost: totals.shipping,
      subtotal: totals.subtotal,
      total: totals.total,
      items: orderLines,
      paymentMethod: method,
      paymentChannel: channelLabel,
      paymentStatus,
      status: 'New',
      notes: notes.trim() || undefined,
    };

    try {
      let savedId = `local-${orderNumber}`;
      try {
        savedId = await submitCustomerOrder(orderPayload);
      } catch (dbErr) {
        console.warn('Could not save order to Firestore; continuing with receipt:', dbErr);
        // If website checkout fails to save remotely, still inform clearly only on hard failure for website
        if (method === 'website') {
          setSubmitError('We could not save your order online right now. Please try "Order via WhatsApp" below so your order reaches us safely.');
          setSubmitting(null);
          return;
        }
      }

      const whatsappUrl = buildWhatsAppOrderUrl({
        whatsappNumber: settings.whatsappNumber,
        orderNumber,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerAddress: addressForOrder,
        shippingRegion,
        items: orderLines,
        subtotal: totals.subtotal,
        shippingCost: totals.shipping,
        total: totals.total,
        notes: notes.trim() || undefined,
      });

      const finalOrder: CustomerOrder = {
        ...orderPayload,
        id: savedId,
        createdAtMs: Date.now(),
      };

      void sendOrderEmail({
        order_ref: orderNumber,
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        customer_address: addressForOrder,
        items: items
          .map(
            (item) =>
              `${item.quantity}x ${item.name}` +
              (item.selectedColors.length ? ` - Colours: ${item.selectedColors.map((c) => c.name).join(' + ')}` : '') +
              (item.selectedAddons.length ? ` - Add-ons: ${item.selectedAddons.map((a) => a.name).join(', ')}` : '') +
              (item.selectedVariations && item.selectedVariations.length
                ? ' - ' + item.selectedVariations.map((v) => v.group + ': ' + v.option).join(', ')
                : '') +
              ` (${formatRM(item.unitPrice * item.quantity)})`,
            
          )
          .join('\n'),
        subtotal: formatRM(totals.subtotal),
        shipping: formatRM(totals.shipping),
        total: formatRM(totals.total),
        notes: notes.trim() || 'None',
      });

      onClearCart();
      onOrderComplete(finalOrder, whatsappUrl);
    } catch {
      setSubmitError('Sorry, something went wrong while sending your order. Please try again or use WhatsApp.');
    } finally {
      setSubmitting(null);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 pb-14 text-center">
        <h1 className="font-brand-script text-5xl sm:text-6xl text-rose-gold mb-4">
          Your cart
        </h1>
        <div className="pc-card rounded-3xl p-10">
          <p className="text-xl text-cocoa-brown font-medium mb-2">
            Your shopping cart is empty.
          </p>
          <p className="text-cocoa-muted mb-8">
            Take a look at our handmade bow bracelets, gift sets, and hair clips.
          </p>
          <button
            type="button"
            onClick={onContinueShopping}
            className="min-h-[54px] px-9 py-3.5 rounded-full bg-deep-rose hover:bg-deep-rose-hover text-white font-semibold text-lg cursor-pointer"
          >
            Browse the shop
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-12">
      <header className="text-center mb-8">
        <h1 className="font-brand-script text-5xl sm:text-6xl text-rose-gold mb-2">
          Send your order
        </h1>
        <p className="text-lg text-cocoa-brown">
          Review your items, pick your shipping area, and send your order to us on WhatsApp.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left column: Cart items */}
        <section className="lg:col-span-7 space-y-4" aria-label="Items in your cart">
          {items.map((item) => (
            <article
              key={item.cartItemId}
              className="pc-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4"
            >
              <div className="w-full sm:w-28 h-28 rounded-xl overflow-hidden bg-blush-soft border pc-hairline shrink-0">
                <CraftArtwork
                  artKey={item.artKey}
                  imageUrl={item.image}
                  alt={item.name}
                  accentColors={item.selectedColors.map((c) => c.hex)}
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-xl font-semibold text-cocoa-brown">
                    {item.name}
                  </h2>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.cartItemId)}
                    aria-label={`Remove ${item.name} from cart`}
                    className="min-w-[48px] min-h-[48px] -mr-2 -mt-2 rounded-full inline-flex items-center justify-center text-cocoa-muted hover:text-cocoa-brown hover:bg-blush-soft cursor-pointer"
                  >
                    <Trash2 className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>

                {item.selectedColors.length > 0 && (
                  <p className="text-base text-cocoa-brown mt-0.5">
                    Colours: {item.selectedColors.map((c) => c.name).join(' + ')}
                  </p>
                )}

                {item.selectedVariations && item.selectedVariations.length > 0 && (
                  <p className="text-base text-cocoa-brown">
                    {item.selectedVariations.map((v) => `${v.group}: ${v.option}`).join(', ')}
                  </p>
                )}

                {item.selectedAddons.length > 0 && (
                  <p className="text-base text-cocoa-muted">
                    Add-ons: {item.selectedAddons.map((a) => a.name).join(', ')}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center rounded-full border border-rose-gold/45 bg-blush-soft">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.cartItemId, -1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-l-full hover:bg-white text-cocoa-brown cursor-pointer"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <span className="min-w-[36px] text-center font-semibold text-cocoa-brown tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.cartItemId, 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-r-full hover:bg-white text-cocoa-brown cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <span className="text-xl font-semibold text-cocoa-brown tabular-nums">
                    {formatRM(item.unitPrice * item.quantity)}
                  </span>
                </div>
              </div>
            </article>
          ))}

          {/* Shipping selector */}
          <div className="pc-card rounded-2xl p-5 sm:p-6">
            <h2 id="shipping-heading" className="text-lg font-semibold text-cocoa-brown mb-4">
              How would you like to receive your order?
            </h2>
            <div
              role="radiogroup"
              aria-labelledby="shipping-heading"
              className="grid grid-cols-1 gap-3"
            >
              <label
                className={`min-h-[60px] flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl border-2 cursor-pointer ${
                  shippingRegion === 'west'
                    ? 'border-deep-rose bg-blush-soft'
                    : 'border-rose-gold/35 bg-white hover:bg-blush-soft'
                }`}
              >
                <span className="flex items-center gap-3 text-base font-medium text-cocoa-brown">
                  <input
                    type="radio"
                    name="shippingRegion"
                    value="west"
                    checked={shippingRegion === 'west'}
                    onChange={() => onChangeShippingRegion('west')}
                    className="w-5 h-5 accent-deep-rose cursor-pointer shrink-0"
                  />
                  <span>West Malaysia (Peninsular)</span>
                </span>
                <span className="font-semibold text-cocoa-brown tabular-nums whitespace-nowrap shrink-0">
                  {formatRM(settings.shippingWestMY)}
                </span>
              </label>

              <label
                className={`min-h-[60px] flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl border-2 cursor-pointer ${
                  shippingRegion === 'east'
                    ? 'border-deep-rose bg-blush-soft'
                    : 'border-rose-gold/35 bg-white hover:bg-blush-soft'
                }`}
              >
                <span className="flex items-center gap-3 text-base font-medium text-cocoa-brown">
                  <input
                    type="radio"
                    name="shippingRegion"
                    value="east"
                    checked={shippingRegion === 'east'}
                    onChange={() => onChangeShippingRegion('east')}
                    className="w-5 h-5 accent-deep-rose cursor-pointer shrink-0"
                  />
                  <span>East Malaysia (Sabah / Sarawak)</span>
                </span>
                <span className="font-semibold text-cocoa-brown tabular-nums whitespace-nowrap shrink-0">
                  {formatRM(settings.shippingEastMY)}
                </span>
              </label>

              <label
                className={`min-h-[60px] flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl border-2 cursor-pointer ${
                  shippingRegion === 'pickup'
                    ? 'border-deep-rose bg-blush-soft'
                    : 'border-rose-gold/35 bg-white hover:bg-blush-soft'
                }`}
              >
                <span className="flex items-center gap-3 text-base font-medium text-cocoa-brown">
                  <input
                    type="radio"
                    name="shippingRegion"
                    value="pickup"
                    checked={shippingRegion === 'pickup'}
                    onChange={() => onChangeShippingRegion('pickup')}
                    className="w-5 h-5 accent-deep-rose cursor-pointer shrink-0"
                  />
                  <span>Self pickup (we will WhatsApp you the details)</span>
                </span>
                <span className="font-semibold text-cocoa-brown tabular-nums whitespace-nowrap shrink-0">
                  Free
                </span>
              </label>
            </div>
          </div>
        </section>

        {/* Right column: Delivery details & two ways to order */}
        <section className="lg:col-span-5 pc-card rounded-3xl p-6 sm:p-7" aria-labelledby="checkout-heading">
          <h2 id="checkout-heading" className="text-2xl font-semibold text-cocoa-brown mb-4">
            Your details
          </h2>

          <div className="space-y-4 mb-6">
            <div>
              <label htmlFor="checkout-customerName" className="block text-base font-semibold text-cocoa-brown mb-1.5">
                Full name
              </label>
              <input
                id="checkout-customerName"
                type="text"
                autoComplete="name"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (errors.customerName) setErrors((prev) => ({ ...prev, customerName: '' }));
                }}
                aria-invalid={Boolean(errors.customerName)}
                className="w-full min-h-[50px] px-4 py-2.5 rounded-xl border-2 border-rose-gold/45 bg-white text-cocoa-brown text-base"
              />
              {errors.customerName && (
                <p role="alert" className="text-sm text-[#8F1D2C] font-medium mt-1.5">
                  {errors.customerName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="checkout-customerPhone" className="block text-base font-semibold text-cocoa-brown mb-1.5">
                Phone number (WhatsApp)
              </label>
              <input
                id="checkout-customerPhone"
                type="tel"
                autoComplete="tel"
                value={customerPhone}
                onChange={(e) => {
                  setCustomerPhone(e.target.value);
                  if (errors.customerPhone) setErrors((prev) => ({ ...prev, customerPhone: '' }));
                }}
                aria-invalid={Boolean(errors.customerPhone)}
                className="w-full min-h-[50px] px-4 py-2.5 rounded-xl border-2 border-rose-gold/45 bg-white text-cocoa-brown text-base"
              />
              {errors.customerPhone && (
                <p role="alert" className="text-sm text-[#8F1D2C] font-medium mt-1.5">
                  {errors.customerPhone}
                </p>
              )}
            </div>

            {shippingRegion !== 'pickup' && (
            <div>
              <label htmlFor="checkout-customerAddress" className="block text-base font-semibold text-cocoa-brown mb-1.5">
                Delivery address (with postcode)
              </label>
              <textarea
                id="checkout-customerAddress"
                rows={3}
                autoComplete="street-address"
                value={customerAddress}
                onChange={(e) => {
                  setCustomerAddress(e.target.value);
                  if (errors.customerAddress) setErrors((prev) => ({ ...prev, customerAddress: '' }));
                }}
                aria-invalid={Boolean(errors.customerAddress)}
                className="w-full px-4 py-3 rounded-xl border-2 border-rose-gold/45 bg-white text-cocoa-brown text-base leading-snug"
              />
              {errors.customerAddress && (
                <p role="alert" className="text-sm text-[#8F1D2C] font-medium mt-1.5">
                  {errors.customerAddress}
                </p>
              )}
            </div>
            )}

            <div>
              <label htmlFor="checkout-notes" className="block text-base font-semibold text-cocoa-brown mb-1.5">
                Gift message or special request (optional)
              </label>
              <input
                id="checkout-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full min-h-[50px] px-4 py-2.5 rounded-xl border-2 border-rose-gold/45 bg-white text-cocoa-brown text-base"
              />
              {errors.notes && (
                <p role="alert" className="text-sm text-[#8F1D2C] font-medium mt-1.5">
                  {errors.notes}
                </p>
              )}
            </div>
          </div>

          {/* Summary Box */}
          <div className="rounded-2xl bg-blush-soft border border-rose-gold/35 p-4 mb-6 space-y-2">
            <div className="flex justify-between text-base text-cocoa-brown">
              <span>Items subtotal ({totals.itemCount})</span>
              <span className="tabular-nums font-medium">{formatRM(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-base text-cocoa-brown">
              <span>{shippingRegion === 'pickup' ? 'Self pickup' : `Shipping (${shippingRegion === 'east' ? 'East Malaysia' : 'West Malaysia'})`}</span>
              <span className="tabular-nums font-medium">{formatRM(totals.shipping)}</span>
            </div>
            <div className="pt-2 mt-2 border-t pc-hairline flex justify-between text-xl font-semibold text-cocoa-brown">
              <span>Total</span>
              <span className="tabular-nums">{formatRM(totals.total)}</span>
            </div>
          </div>

          {submitError && (
            <div role="alert" className="mb-4 p-3.5 rounded-xl bg-[#FCEBEC] border border-[#8F1D2C]/40 text-[#8F1D2C] text-base">
              {submitError}
            </div>
          )}

          {/* Option B: Order via WhatsApp */}
          <button
            type="button"
            disabled={submitting !== null}
            onClick={() => handlePlaceOrder('whatsapp')}
            className="min-h-[56px] w-full rounded-full bg-whatsapp hover:bg-whatsapp-hover disabled:opacity-60 text-white font-semibold text-lg inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
          >
            <MessageCircle className="w-5 h-5" aria-hidden="true" />
            <span>{submitting === 'whatsapp' ? 'Preparing message...' : 'Order via WhatsApp'}</span>
          </button>
          <p className="text-center text-sm text-cocoa-muted mt-1.5">
            Opens WhatsApp with your order already filled in
          </p>
        </section>
      </div>
    </div>
  );
}
