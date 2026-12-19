import React from 'react';
import { CollectionItem, ProductItem } from '../types/shop';
import { RibbonBowDivider } from '../components/BrandMark';
import { ProductCard } from '../components/ProductCard';

interface ShopPageProps {
  collections: CollectionItem[];
  products: ProductItem[];
  selectedCollectionId: string;
  onSelectCollection: (collectionId: string) => void;
  onSelectProduct: (product: ProductItem) => void;
}

export function ShopPage({
  collections,
  products,
  selectedCollectionId,
  onSelectCollection,
  onSelectProduct,
}: ShopPageProps) {
  const collectionMap = new Map(collections.map((c) => [c.id, c.name]));

  const filteredProducts =
    selectedCollectionId === 'all'
      ? products
      : selectedCollectionId === 'new'
        ? products.filter((p) => p.isNew)
        : products.filter((p) => p.collectionId === selectedCollectionId);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-10">
      <header className="text-center mb-8">
        <h1 className="font-brand-script text-5xl sm:text-6xl text-rose-gold mb-2">
          Our handmade shop
        </h1>
        <p className="text-lg text-cocoa-brown max-w-2xl mx-auto">
          Choose a collection below to browse gifts, accessories, and custom keepsakes.
        </p>
      </header>

      {/* Collection filter buttons (interactive controls, >=48px tall) */}
      <div
        className="flex flex-wrap items-center justify-center gap-2.5 mb-8"
        role="group"
        aria-label="Filter products by collection"
      >
        <button
          type="button"
          onClick={() => onSelectCollection('all')}
          aria-pressed={selectedCollectionId === 'all'}
          className={`min-h-[48px] px-5 py-2.5 rounded-full text-base font-medium border transition-colors cursor-pointer whitespace-nowrap ${
            selectedCollectionId === 'all'
              ? 'bg-deep-rose text-white border-deep-rose'
              : 'bg-white text-cocoa-brown border-rose-gold/45 hover:bg-blush-soft'
          }`}
        >
          All ({products.length})
        </button>

        <button
          type="button"
          onClick={() => onSelectCollection('new')}
          aria-pressed={selectedCollectionId === 'new'}
          className={`min-h-[48px] px-5 py-2.5 rounded-full text-base font-medium border transition-colors cursor-pointer whitespace-nowrap ${
            selectedCollectionId === 'new'
              ? 'bg-deep-rose text-white border-deep-rose'
              : 'bg-white text-cocoa-brown border-rose-gold/45 hover:bg-blush-soft'
          }`}
        >
          New in
        </button>

        {collections.map((col) => {
          const isActive = selectedCollectionId === col.id;
          return (
            <button
              key={col.id}
              type="button"
              onClick={() => onSelectCollection(col.id)}
              aria-pressed={isActive}
              className={`min-h-[48px] px-5 py-2.5 rounded-full text-base font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-deep-rose text-white border-deep-rose'
                  : 'bg-white text-cocoa-brown border-rose-gold/45 hover:bg-blush-soft'
              }`}
            >
              {col.name}
            </button>
          );
        })}
      </div>

      <RibbonBowDivider className="mt-2 mb-8" />

      {filteredProducts.length === 0 ? (
        <div className="pc-card rounded-2xl p-10 text-center max-w-xl mx-auto">
          <p className="text-xl text-cocoa-brown font-medium mb-2">
            No items in this collection yet.
          </p>
          <p className="text-cocoa-muted mb-6">
            Please choose another collection to keep browsing.
          </p>
          <button
            type="button"
            onClick={() => onSelectCollection('all')}
            className="min-h-[48px] px-7 py-3 rounded-full bg-deep-rose hover:bg-deep-rose-hover text-white font-semibold cursor-pointer"
          >
            Show all items
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              collectionName={collectionMap.get(product.collectionId)}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      )}
    </div>
  );
}
