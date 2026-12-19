import React from 'react';
import { RouteView, StoreSettings } from '../types/shop';
import { sanitizeExternalUrl, sanitizeWhatsAppNumber } from '../utils/shopLogic';
import { PCLogoEmblem, RibbonBowDivider } from './BrandMark';

interface FooterProps {
  settings: StoreSettings;
  onNavigate: (view: RouteView) => void;
}

export function Footer({ settings, onNavigate }: FooterProps) {
  const safeIg = sanitizeExternalUrl(settings.instagramUrl);
  const cleanWa = sanitizeWhatsAppNumber(settings.whatsappNumber);
  const waHref = cleanWa ? `https://wa.me/${cleanWa}` : '#';

  return (
    <footer className="mt-16 pb-24 sm:pb-12 px-4 sm:px-6 border-t pc-hairline bg-blush-soft">
      <div className="max-w-6xl mx-auto pt-8">
        <RibbonBowDivider className="mt-0 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-start">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <PCLogoEmblem size={48} />
              <span className="font-brand-script text-4xl text-rose-gold leading-none pt-1">
                PreciousCrafts
              </span>
            </div>
            <p className="text-cocoa-brown text-base leading-relaxed max-w-xs">
              {settings.shopTagline || 'Handmade with love'} — custom ribbon bracelets, gift sets, glass paintings, and everlasting bouquets crafted in Malaysia.
            </p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-cocoa-brown mb-3">Shop</h2>
            <ul className="space-y-1">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="min-h-[48px] inline-flex items-center text-dusty-mauve-dark hover:text-cocoa-brown underline-offset-4 hover:underline cursor-pointer"
                >
                  Browse all items
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="min-h-[48px] inline-flex items-center text-dusty-mauve-dark hover:text-cocoa-brown underline-offset-4 hover:underline cursor-pointer"
                >
                  About our craft studio
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('cart')}
                  className="min-h-[48px] inline-flex items-center text-dusty-mauve-dark hover:text-cocoa-brown underline-offset-4 hover:underline cursor-pointer"
                >
                  View cart and checkout
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-base font-semibold text-cocoa-brown mb-3">Stay connected</h2>
            <div className="flex flex-col items-start gap-1">
              {safeIg && (
                <a
                  href={safeIg}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] inline-flex items-center text-dusty-mauve-dark hover:text-cocoa-brown underline-offset-4 hover:underline"
                >
                  Instagram ({settings.instagramHandle || '@preciouscrafts.my'})
                </a>
              )}
              {cleanWa && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] inline-flex items-center text-dusty-mauve-dark hover:text-cocoa-brown underline-offset-4 hover:underline"
                >
                  Chat on WhatsApp
                </a>
              )}
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="min-h-[48px] inline-flex items-center text-cocoa-muted hover:text-cocoa-brown underline-offset-4 hover:underline cursor-pointer"
              >
                Shop owner login
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t pc-hairline flex flex-col sm:flex-row items-center justify-between gap-2 text-base text-cocoa-muted">
          <p>© {new Date().getFullYear()} PreciousCrafts. Made with care in Malaysia.</p>
        </div>
      </div>
    </footer>
  );
}
