import React from 'react';
import { ArrowRight, Instagram } from 'lucide-react';
import { CollectionItem, ProductItem, StoreSettings } from '../types/shop';
import { sanitizeExternalUrl } from '../utils/shopLogic';
import { PCLogoEmblem, RibbonBowDivider, RibbonBowIcon } from '../components/BrandMark';
import { ProductCard } from '../components/ProductCard';

interface HomePageProps {
  collections: CollectionItem[];
  products: ProductItem[];
  settings: StoreSettings;
  onShopAll: () => void;
  onSelectCollection: (collectionId: string) => void;
  onSelectProduct: (product: ProductItem) => void;
}

export function HomePage({
  collections,
  products,
  settings,
  onShopAll,
  onSelectCollection,
  onSelectProduct,
}: HomePageProps) {
  const newInProducts = products.filter((p) => p.isNew).slice(0, 3);
  const displayNewIn = newInProducts.length > 0 ? newInProducts : products.slice(0, 3);
  const safeIg = sanitizeExternalUrl(settings.instagramUrl);

  const collectionMap = new Map(collections.map((c) => [c.id, c.name]));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-6">
      {/* Hero section in Soft Rose (#E8B4B0) matching the brand brief PDF */}
      <section
        aria-labelledby="hero-heading"
        className="rounded-3xl bg-soft-rose px-6 sm:px-12 py-12 sm:py-16 text-center border border-rose-gold/30"
      >
        <div className="flex justify-center mb-4">
          <PCLogoEmblem size={88} />
        </div>
        <h1
          id="hero-heading"
          className="font-brand-script text-5xl sm:text-7xl text-cocoa-brown mb-3 text-balance"
        >
          {settings.shopTagline || 'Handmade with love'}
        </h1>
        <p className="text-lg sm:text-xl text-cocoa-brown max-w-2xl mx-auto mb-8 leading-relaxed">
          Thoughtfully crafted bow bracelets, gift sets, hair clips, glass paintings, and satin bouquets — made to order right here in Malaysia.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onShopAll}
            className="min-h-[54px] px-9 py-3.5 rounded-full bg-deep-rose hover:bg-deep-rose-hover text-white font-semibold text-lg inline-flex items-center gap-2.5 transition-colors cursor-pointer"
          >
            <span>Shop now</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </section>

      <RibbonBowDivider />

      {/* Collections Grid */}
      <section aria-labelledby="collections-heading" className="mb-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h2
              id="collections-heading"
              className="font-brand-script text-4xl sm:text-5xl text-rose-gold"
            >
              Collections
            </h2>
            <p className="text-cocoa-brown text-base">
              Pick a collection to see handmade pieces ready to customize.
            </p>
          </div>
          <button
            type="button"
            onClick={onShopAll}
            className="min-h-[48px] inline-flex items-center gap-1.5 text-dusty-mauve-dark hover:text-cocoa-brown font-medium underline underline-offset-4 cursor-pointer self-start sm:self-auto"
          >
            <span>View all</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {collections.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => onSelectCollection(col.id)}
              className="min-h-[132px] rounded-2xl bg-blush-soft hover:bg-white border border-rose-gold/35 p-6 text-left flex flex-col justify-between transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <RibbonBowIcon className="w-8 h-5 shrink-0" />
                <ArrowRight
                  className="w-5 h-5 text-dusty-mauve-dark group-hover:translate-x-0.5 transition-transform"
                  aria-hidden="true"
                />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-cocoa-brown mb-1">
                  {col.name}
                </h3>
                <p className="text-sm text-cocoa-muted leading-relaxed">
                  {col.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      <RibbonBowDivider />

      {/* New In Row */}
      <section aria-labelledby="new-in-heading" className="mb-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h2
              id="new-in-heading"
              className="font-brand-script text-4xl sm:text-5xl text-rose-gold"
            >
              New in
            </h2>
            <p className="text-cocoa-brown text-base">
              Freshly tied bows, gift bundles, and hand-painted keepsakes.
            </p>
          </div>
          <button
            type="button"
            onClick={onShopAll}
            className="min-h-[48px] inline-flex items-center gap-1.5 text-dusty-mauve-dark hover:text-cocoa-brown font-medium underline underline-offset-4 cursor-pointer self-start sm:self-auto"
          >
            <span>See the full shop</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayNewIn.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              collectionName={collectionMap.get(product.collectionId)}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      </section>

      {/* Follow on Instagram button strip matching the brand brief PDF */}
      {safeIg && (
        <section className="text-center pt-4">
          <a
            href={safeIg}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[54px] w-full sm:w-auto px-10 py-3.5 rounded-full bg-white hover:bg-blush-soft border-2 border-deep-rose text-deep-rose font-semibold text-lg inline-flex items-center justify-center gap-3 transition-colors"
          >
            <Instagram className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>Follow on Instagram</span>
          </a>
        </section>
      )}
    </div>
  );
}
