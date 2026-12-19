import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { RouteView, TextSizeMode } from '../types/shop';
import { PCLogoEmblem } from './BrandMark';

interface HeaderProps {
  currentView: RouteView;
  cartCount: number;
  textSize: TextSizeMode;
  onNavigate: (view: RouteView) => void;
  onIncreaseText: () => void;
  onDecreaseText: () => void;
}

export function Header({
  currentView,
  cartCount,
  textSize,
  onNavigate,
  onIncreaseText,
  onDecreaseText,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const go = (view: RouteView) => {
    setMobileMenuOpen(false);
    onNavigate(view);
  };

  const navLinkClass = (view: RouteView) =>
    `min-h-[48px] px-3 inline-flex items-center whitespace-nowrap shrink-0 text-base font-medium transition-colors underline-offset-8 ${
      currentView === view
        ? 'text-cocoa-brown underline decoration-rose-gold decoration-2'
        : 'text-dusty-mauve-dark hover:text-cocoa-brown hover:underline decoration-rose-gold/60'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-blush-cream/95 backdrop-blur-sm border-b pc-hairline">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 min-h-[72px] flex items-center justify-between gap-2 sm:gap-6">
        {/* Zone 1: Brand PC logo + wordmark (desktop) */}
        <button
          type="button"
          onClick={() => go('home')}
          className="min-h-[48px] min-w-[48px] inline-flex items-center gap-2.5 text-left shrink-0 cursor-pointer rounded-lg px-0.5"
          aria-label="PreciousCrafts home"
        >
          <PCLogoEmblem size={44} className="shrink-0" />
          <span className="hidden lg:inline font-brand-script text-4xl text-rose-gold whitespace-nowrap leading-none pt-1">
            PreciousCrafts
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-4 lg:gap-6">
          <button type="button" onClick={() => go('shop')} className={navLinkClass('shop') + ' cursor-pointer'}>
            Shop
          </button>
          <button type="button" onClick={() => go('about')} className={navLinkClass('about') + ' cursor-pointer'}>
            About
          </button>
        </nav>

        {/* Zone 3: Accessible A- / A+ text size control + Cart button */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <div
            className="inline-flex items-center rounded-full border border-rose-gold/50 bg-white overflow-hidden shrink-0"
            role="group"
            aria-label="Text size controls"
          >
            <button
              type="button"
              onClick={onDecreaseText}
              disabled={textSize === 'normal'}
              aria-label="Decrease text size"
              title="Smaller text"
              className="min-w-[48px] min-h-[48px] px-2 text-base font-semibold text-cocoa-brown hover:bg-blush-soft disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              A-
            </button>
            <span className="w-px h-6 bg-rose-gold/40" aria-hidden="true" />
            <button
              type="button"
              onClick={onIncreaseText}
              disabled={textSize === 'xlarge'}
              aria-label="Increase text size"
              title="Larger text"
              className="min-w-[48px] min-h-[48px] px-2 text-base font-semibold text-cocoa-brown hover:bg-blush-soft disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            onClick={() => go('cart')}
            aria-label={cartCount > 0 ? `Cart (${cartCount} items)` : 'Cart'}
            className="min-h-[48px] min-w-[48px] px-3 sm:px-4 rounded-full bg-deep-rose hover:bg-deep-rose-hover text-white font-semibold text-base inline-flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Cart{cartCount > 0 ? ` (${cartCount})` : ''}</span>
            {cartCount > 0 && (
              <span className="sm:hidden text-sm font-bold tabular-nums">{cartCount}</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden min-w-[48px] min-h-[48px] rounded-full border border-rose-gold/50 bg-white text-cocoa-brown inline-flex items-center justify-center shrink-0 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down nav */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t pc-hairline bg-blush-soft px-4 py-3 flex flex-col gap-1"
        >
          <button
            type="button"
            onClick={() => go('home')}
            className="min-h-[48px] w-full text-left px-4 rounded-xl text-base font-medium text-cocoa-brown hover:bg-white cursor-pointer"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => go('shop')}
            className="min-h-[48px] w-full text-left px-4 rounded-xl text-base font-medium text-cocoa-brown hover:bg-white cursor-pointer"
          >
            Shop all crafts
          </button>
          <button
            type="button"
            onClick={() => go('about')}
            className="min-h-[48px] w-full text-left px-4 rounded-xl text-base font-medium text-cocoa-brown hover:bg-white cursor-pointer"
          >
            About PreciousCrafts
          </button>
          <button
            type="button"
            onClick={() => go('cart')}
            className="min-h-[48px] w-full text-left px-4 rounded-xl text-base font-medium text-cocoa-brown hover:bg-white cursor-pointer"
          >
            Cart {cartCount > 0 ? `(${cartCount})` : ''}
          </button>
        </nav>
      )}
    </header>
  );
}
