import React from 'react';
import { Heart, Instagram, MessageCircle } from 'lucide-react';
import { StoreSettings } from '../types/shop';
import { sanitizeExternalUrl, sanitizeWhatsAppNumber } from '../utils/shopLogic';
import { PCLogoEmblem, RibbonBowDivider } from '../components/BrandMark';

interface AboutPageProps {
  settings: StoreSettings;
  onShopNow: () => void;
}

export function AboutPage({ settings, onShopNow }: AboutPageProps) {
  const safeIg = sanitizeExternalUrl(settings.instagramUrl);
  const cleanWa = sanitizeWhatsAppNumber(settings.whatsappNumber);
  const waHref = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent('Hello PreciousCrafts! I have a question about a handmade gift.')}`
    : '';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 pb-14">
      <section className="text-center mb-10">
        <div className="flex justify-center mb-4">
          <PCLogoEmblem size={104} />
        </div>
        <h1 className="font-brand-script text-5xl sm:text-6xl text-rose-gold mb-2">
          PreciousCrafts
        </h1>
        <p className="text-xl text-cocoa-brown italic">
          {settings.shopTagline || 'Handmade with love'}
        </p>
      </section>

      <article className="pc-card rounded-3xl p-7 sm:p-10 space-y-5 text-lg text-cocoa-brown leading-relaxed">
        <p>
          Welcome to PreciousCrafts. Every bow bracelet, hair clip, gift set, glass painting, and satin rose bouquet is made carefully by hand in small batches right here in Malaysia.
        </p>
        <p>
          Because we craft each order individually, you can pick the exact colour combinations that match your outfit or your loved one’s favourite shades, and add a keepsake gift box or name tag for special occasions.
        </p>
        <p>
          Whether you prefer paying right on our website or chatting with us on WhatsApp to double-check a colour, we are always happy to help make your gift feel truly personal.
        </p>

        <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-5 border-t pc-hairline">
          <div>
            <Heart className="w-6 h-6 text-deep-rose mb-2" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-cocoa-brown mb-1">Custom colours</h2>
            <p className="text-base text-cocoa-muted">
              Mix satin ribbons, pearls, and cords to suit every gift.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-cocoa-brown mb-1">Malaysia-wide delivery</h2>
            <p className="text-base text-cocoa-muted">
              Simple flat rates for West Malaysia (RM {settings.shippingWestMY}) and East Malaysia (RM {settings.shippingEastMY}).
            </p>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-cocoa-brown mb-1">Friendly support</h2>
            <p className="text-base text-cocoa-muted">
              Ask us anytime on WhatsApp before you place your order.
            </p>
          </div>
        </div>
      </article>

      <RibbonBowDivider />

      {/* Stay connected card mirroring the PDF name card back */}
      <section className="rounded-3xl bg-soft-rose border border-rose-gold/30 p-7 sm:p-10 text-center">
        <h2 className="font-brand-script text-4xl sm:text-5xl text-cocoa-brown mb-2">
          Let’s stay connected
        </h2>
        <p className="text-base text-cocoa-brown mb-6">
          Chat with us about custom orders or follow along for new handmade drops.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[54px] w-full sm:w-auto px-8 py-3 rounded-full bg-whatsapp hover:bg-whatsapp-hover text-white font-semibold text-lg inline-flex items-center justify-center gap-2.5 transition-colors"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
          )}
          {safeIg && (
            <a
              href={safeIg}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[54px] w-full sm:w-auto px-8 py-3 rounded-full bg-white hover:bg-blush-soft border-2 border-deep-rose text-deep-rose font-semibold text-lg inline-flex items-center justify-center gap-2.5 transition-colors"
            >
              <Instagram className="w-5 h-5" aria-hidden="true" />
              <span>Follow on Instagram</span>
            </a>
          )}
        </div>

        <div className="mt-8">
          <button
            type="button"
            onClick={onShopNow}
            className="min-h-[48px] text-cocoa-brown font-semibold underline underline-offset-4 hover:text-deep-rose cursor-pointer"
          >
            Browse our handmade collection
          </button>
        </div>
      </section>
    </div>
  );
}
