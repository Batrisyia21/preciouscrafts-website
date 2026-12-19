import React from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { CustomerOrder } from '../types/shop';
import { formatRM } from '../utils/shopLogic';
import { RibbonBowDivider } from '../components/BrandMark';

interface OrderConfirmationPageProps {
  order: CustomerOrder;
  whatsappUrl?: string;
  onContinueShopping: () => void;
}

export function OrderConfirmationPage({
  order,
  whatsappUrl,
  onContinueShopping,
}: OrderConfirmationPageProps) {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-10 pb-16">
      <div className="pc-card rounded-3xl p-7 sm:p-10 text-center">
        <CheckCircle2 className="w-14 h-14 text-whatsapp mx-auto mb-3" aria-hidden="true" />
        <h1 className="font-brand-script text-5xl text-rose-gold mb-2">
          Thank you!
        </h1>
        <p className="text-xl font-semibold text-cocoa-brown mb-1">
          Order {order.orderNumber} received
        </p>
        <p className="text-base text-cocoa-muted mb-6">
          {order.paymentMethod === 'whatsapp'
            ? 'Please tap the green button below to send your order details on WhatsApp so we can confirm right away.'
            : 'Your order has been saved with our online payment placeholder (no money has been charged yet). Billplz, ToyyibPay, or Stripe will connect here when launched.'}
        </p>

        <div className="rounded-2xl bg-blush-soft border border-rose-gold/35 p-5 text-left space-y-3 mb-7">
          <div className="flex justify-between text-base">
            <span className="text-cocoa-muted">Customer</span>
            <span className="font-semibold text-cocoa-brown">{order.customerName}</span>
          </div>
          <div className="flex justify-between text-base">
            <span className="text-cocoa-muted">Payment option</span>
            <span className="font-semibold text-cocoa-brown">{order.paymentChannel}</span>
          </div>
          <div className="flex justify-between text-base">
            <span className="text-cocoa-muted">Shipping region</span>
            <span className="font-semibold text-cocoa-brown">
              {order.shippingRegion === 'east' ? 'East Malaysia' : 'West Malaysia'}
            </span>
          </div>
          <div className="border-t pc-hairline pt-3 space-y-2">
            {order.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="flex justify-between gap-4 text-base">
                <div>
                  <span className="font-medium text-cocoa-brown">
                    {item.name} × {item.quantity}
                  </span>
                  {item.colors.length > 0 && (
                    <span className="block text-sm text-cocoa-muted">
                      {item.colors.join(' + ')}
                    </span>
                  )}
                  {item.addons.length > 0 && (
                    <span className="block text-sm text-cocoa-muted">
                      Add-ons: {item.addons.map((a) => a.name).join(', ')}
                    </span>
                  )}
                </div>
                <span className="font-semibold text-cocoa-brown tabular-nums shrink-0">
                  {formatRM(item.lineTotal)}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t pc-hairline pt-3 flex justify-between text-xl font-semibold text-cocoa-brown">
            <span>Total</span>
            <span className="tabular-nums">{formatRM(order.total)}</span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[56px] w-full rounded-full bg-whatsapp hover:bg-whatsapp-hover text-white font-semibold text-lg inline-flex items-center justify-center gap-2.5 transition-colors"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
              <span>
                {order.paymentMethod === 'whatsapp'
                  ? 'Open WhatsApp to send order'
                  : 'Send copy on WhatsApp'}
              </span>
            </a>
          )}
          <RibbonBowDivider className="my-2" />
          <button
            type="button"
            onClick={onContinueShopping}
            className="min-h-[52px] w-full rounded-full bg-deep-rose hover:bg-deep-rose-hover text-white font-semibold text-lg cursor-pointer"
          >
            Back to shop
          </button>
        </div>
      </div>
    </div>
  );
}
