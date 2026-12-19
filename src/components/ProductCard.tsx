import React from 'react';
import { ProductItem } from '../types/shop';
import { formatRM } from '../utils/shopLogic';
import { CraftArtwork } from './CraftArtwork';

interface ProductCardProps {
  product: ProductItem;
  collectionName?: string;
  onSelect: (product: ProductItem) => void;
}

export function ProductCard({ product, collectionName, onSelect }: ProductCardProps) {
  const accentColors = product.colors.slice(0, 2).map((c) => c.hex);

  return (
    <article className="pc-card rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="w-full text-left flex flex-col flex-1 cursor-pointer group"
        aria-label={`View ${product.name}, ${formatRM(product.price)}`}
      >
        <div className="aspect-[4/3] w-full overflow-hidden bg-blush-soft border-b pc-hairline">
          <CraftArtwork
            artKey={product.artKey}
            imageUrl={product.images[0]}
            alt={product.name}
            accentColors={accentColors}
          />
        </div>
        <div className="p-5 flex flex-col flex-1">
          <div className="text-sm text-cocoa-muted mb-1 flex items-center gap-2">
            <span>{collectionName || 'Handmade'}</span>
            {product.isNew && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-dusty-mauve-dark">New in</span>
              </>
            )}
          </div>
          <h3 className="text-xl font-semibold text-cocoa-brown group-hover:underline underline-offset-4 decoration-rose-gold mb-2">
            {product.name}
          </h3>
          <div className="mt-auto pt-2 flex items-center justify-between gap-2">
            <span className="text-xl font-semibold text-cocoa-brown tabular-nums">
              {formatRM(product.price)}
            </span>
            <span className="text-sm text-cocoa-muted">
              {product.stock > 0 ? 'In stock' : 'Made to order'}
            </span>
          </div>
        </div>
      </button>
    </article>
  );
}
