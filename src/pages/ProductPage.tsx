import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import { AddonOption, ColorOption, ProductItem, SelectedVariation } from '../types/shop';
import { calculateUnitPrice, formatRM, toggleColorChoice } from '../utils/shopLogic';
import { CraftArtwork } from '../components/CraftArtwork';
import { RibbonBowIcon } from '../components/BrandMark';

interface ProductPageProps {
  product: ProductItem;
  collectionName?: string;
  onBack: () => void;
  onAddToCart: (item: {
    product: ProductItem;
    selectedColors: ColorOption[];
    selectedAddons: AddonOption[];
    selectedVariations: SelectedVariation[];
    quantity: number;
  }) => void;
  onGoToCart: () => void;
}

export function ProductPage({
  product,
  collectionName,
  onBack,
  onAddToCart,
  onGoToCart,
}: ProductPageProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColors, setSelectedColors] = useState<ColorOption[]>(() =>
    product.colors.length > 0 ? [product.colors[0]] : [],
  );
  const [selectedAddonNames, setSelectedAddonNames] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

    const [selectedVariationOptions, setSelectedVariationOptions] = useState<Record<string, string>>({});
  const [variationError, setVariationError] = useState('');

  const variationGroups = useMemo(
    () => (product.variations ?? []).filter((g) => g.options.length > 0),
    [product.variations],
  );

  const selectedVariations = useMemo<SelectedVariation[]>(() => {
    const result: SelectedVariation[] = [];
    for (const group of variationGroups) {
      const chosen = group.options.find((o) => o.name === selectedVariationOptions[group.name]);
      if (chosen) result.push({ group: group.name, option: chosen.name, price: chosen.price });
    }
    return result;
  }, [variationGroups, selectedVariationOptions]);

  const missingVariation = variationGroups.find((g) => !selectedVariationOptions[g.name]);
  
  const selectedAddons = useMemo(
    () => product.addons.filter((addon) => selectedAddonNames.includes(addon.name)),
    [product.addons, selectedAddonNames],
  );

  const unitPrice = useMemo(
    () => calculateUnitPrice(product.price, selectedAddons, selectedVariations),
    [product.price, selectedAddons, selectedVariations],
  );

  const liveTotal = Math.round(unitPrice * quantity * 100) / 100;

  const toggleAddon = (name: string) => {
    setSelectedAddonNames((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name],
    );
    setAddedFeedback(false);
  };

  const handleToggleColor = (choice: ColorOption) => {
    setSelectedColors((prev) => toggleColorChoice(prev, choice, product.maxColorChoices));
    setAddedFeedback(false);
  };

  const handleSelectVariation = (groupName: string, optionName: string) => {
    setSelectedVariationOptions((prev) => ({ ...prev, [groupName]: optionName }));
    setVariationError('');
    setAddedFeedback(false);
  };

  const handleAdd = () => {
    if (missingVariation) {
      setVariationError(`Please choose a ${missingVariation.name.toLowerCase()} first.`);
      return;
    }
    setVariationError('');
    onAddToCart({
      product,
      selectedColors,
      selectedAddons,
      selectedVariations,
      quantity,
    });
    setAddedFeedback(true);
  };

  const gallery = product.images.length > 0 ? product.images : [''];
  const currentAccent = selectedColors.length > 0
    ? selectedColors.map((c) => c.hex)
    : product.colors.slice(0, 2).map((c) => c.hex);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-12">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[48px] px-2 mb-6 inline-flex items-center gap-2 text-dusty-mauve-dark hover:text-cocoa-brown font-medium underline-offset-4 hover:underline cursor-pointer"
      >
        <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        <span>Back to shop</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
        {/* Left: Photo Gallery */}
        <div className="space-y-4">
          <div className="pc-card rounded-3xl overflow-hidden aspect-[4/3]">
            <CraftArtwork
              artKey={product.artKey}
              imageUrl={gallery[activeImageIdx] || undefined}
              alt={`${product.name} photo ${activeImageIdx + 1}`}
              accentColors={currentAccent}
            />
          </div>

          {gallery.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1" role="group" aria-label="Product photos">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View photo ${idx + 1} of ${product.name}`}
                  aria-pressed={activeImageIdx === idx}
                  className={`w-20 h-20 rounded-xl overflow-hidden shrink-0 border-2 cursor-pointer transition-colors ${
                    activeImageIdx === idx ? 'border-deep-rose' : 'border-rose-gold/30 hover:border-rose-gold'
                  }`}
                >
                  <CraftArtwork
                    artKey={product.artKey}
                    imageUrl={imgUrl || undefined}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    accentColors={currentAccent}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Module */}
        <section className="pc-card rounded-3xl p-6 sm:p-8" aria-labelledby="product-title">
          <div className="flex items-center gap-2 text-sm text-cocoa-muted mb-2">
            <span>{collectionName || 'Handmade craft'}</span>
            {product.isNew && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-dusty-mauve-dark">New in</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{product.stock > 0 ? `${product.stock} in stock` : 'Made to order'}</span>
          </div>

          <h1
            id="product-title"
            className="text-3xl sm:text-4xl font-semibold text-cocoa-brown mb-2"
          >
            {product.name}
          </h1>

          <p className="text-2xl font-semibold text-deep-rose tabular-nums mb-4">
            {formatRM(product.price)}
          </p>

          <p className="text-cocoa-brown text-base leading-relaxed mb-6">
            {product.description}
          </p>

          {/* Colour combination picker */}
          {product.colors.length > 0 && (
            <fieldset className="mb-6 pb-6 border-b pc-hairline">
              <legend className="text-lg font-semibold text-cocoa-brown mb-1">
                Pick your colours
              </legend>
              <p className="text-sm text-cocoa-muted mb-3">
                {product.maxColorChoices > 1
                  ? `You can combine up to ${product.maxColorChoices} colours.`
                  : 'Choose 1 colour.'}
                {selectedColors.length > 0 && (
                  <>
                    {' '}Selected: <strong className="text-cocoa-brown">{selectedColors.map((c) => c.name).join(' + ')}</strong>
                  </>
                )}
              </p>

              <div className="flex flex-wrap gap-3">
                {product.colors.map((swatch) => {
                  const isSelected = selectedColors.some((c) => c.name === swatch.name);
                  return (
                    <button
                      key={swatch.name}
                      type="button"
                      onClick={() => handleToggleColor(swatch)}
                      aria-pressed={isSelected}
                      className={`min-h-[48px] pl-2.5 pr-4 py-2 rounded-full border-2 inline-flex items-center gap-2.5 text-base cursor-pointer transition-colors ${
                        isSelected
                          ? 'border-deep-rose bg-blush-soft font-semibold text-cocoa-brown'
                          : 'border-rose-gold/40 bg-white text-cocoa-brown hover:bg-blush-soft'
                      }`}
                    >
                      <span
                        className="w-7 h-7 rounded-full border border-cocoa-brown/40 inline-flex items-center justify-center shrink-0"
                        style={{ backgroundColor: swatch.hex }}
                        aria-hidden="true"
                      >
                        {isSelected && (
                          <Check
                            className="w-4 h-4"
                            color={swatch.hex.toLowerCase() === '#ffffff' || swatch.hex.toLowerCase() === '#fbe4da' || swatch.hex.toLowerCase() === '#e8b4b0' ? '#4A2E2B' : '#FFFFFF'}
                            strokeWidth={3}
                          />
                        )}
                      </span>
                      <span>{swatch.name}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {variationGroups.map((group) => (
            <fieldset key={group.name} className="mb-6 pb-6 border-b pc-hairline">
              <legend className="text-lg font-semibold text-cocoa-brown mb-3">
                Choose {group.name.toLowerCase()}
              </legend>
              <div className="flex flex-wrap gap-3">
                {group.options.map((option) => {
                  const isSelected = selectedVariationOptions[group.name] === option.name;
                  return (
                    <button
                      key={option.name}
                      type="button"
                      onClick={() => handleSelectVariation(group.name, option.name)}
                      aria-pressed={isSelected}
                      className={`min-h-[48px] px-5 py-2 rounded-full border-2 text-base cursor-pointer transition-colors ${
                        isSelected
                          ? 'border-deep-rose bg-blush-soft font-semibold text-cocoa-brown'
                          : 'border-rose-gold/40 bg-white text-cocoa-brown hover:bg-blush-soft'
                      }`}
                    >
                      {option.name}
                      {option.price > 0 ? ` (+${formatRM(option.price)})` : ''}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
          
          {/* Add-on checkboxes */}
          {product.addons.length > 0 && (
            <fieldset className="mb-6 pb-6 border-b pc-hairline">
              <legend className="text-lg font-semibold text-cocoa-brown mb-3">
                Add-ons (optional)
              </legend>
              <div className="space-y-3">
                {product.addons.map((addon) => {
                  const checked = selectedAddonNames.includes(addon.name);
                  return (
                    <label
                      key={addon.name}
                      className={`min-h-[54px] flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border-2 cursor-pointer transition-colors ${
                        checked
                          ? 'border-deep-rose bg-blush-soft'
                          : 'border-rose-gold/35 bg-white hover:bg-blush-soft'
                      }`}
                    >
                      <span className="flex items-center gap-3 text-base font-medium text-cocoa-brown">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddon(addon.name)}
                          className="w-6 h-6 accent-deep-rose cursor-pointer"
                        />
                        <span>{addon.name}</span>
                      </span>
                      <span className="text-base font-semibold text-cocoa-brown tabular-nums whitespace-nowrap">
                        + {formatRM(addon.price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

          {/* Quantity + Live Total */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <span className="block text-base font-semibold text-cocoa-brown mb-1.5">
                Quantity
              </span>
              <div className="inline-flex items-center rounded-full border border-rose-gold/50 bg-blush-soft">
                <button
                  type="button"
                  onClick={() => {
                    setQuantity((q) => Math.max(1, q - 1));
                    setAddedFeedback(false);
                  }}
                  aria-label="Decrease quantity"
                  className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-l-full hover:bg-white text-cocoa-brown cursor-pointer"
                >
                  <Minus className="w-5 h-5" aria-hidden="true" />
                </button>
                <span className="min-w-[44px] text-center text-lg font-semibold text-cocoa-brown tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setQuantity((q) => Math.min(20, q + 1));
                    setAddedFeedback(false);
                  }}
                  aria-label="Increase quantity"
                  className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-r-full hover:bg-white text-cocoa-brown cursor-pointer"
                >
                  <Plus className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="sm:text-right">
              <span className="block text-sm text-cocoa-muted">Total for your choices</span>
              <span
                className="text-3xl font-semibold text-cocoa-brown tabular-nums"
                aria-live="polite"
              >
                {formatRM(liveTotal)}
              </span>
            </div>
          </div>

          {variationError && (
            <p role="alert" className="mb-3 text-base font-medium text-[#8F1D2C]">
              {variationError}
            </p>
          )}
          
          <button
            type="button"
            onClick={handleAdd}
            className="min-h-[56px] w-full rounded-full bg-deep-rose hover:bg-deep-rose-hover text-white font-semibold text-lg inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            <span>Add to cart — {formatRM(liveTotal)}</span>
          </button>

          {addedFeedback && (
            <div
              role="status"
              aria-live="polite"
              className="mt-4 rounded-2xl bg-blush-soft border border-rose-gold/45 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 text-cocoa-brown font-medium">
                <RibbonBowIcon className="w-6 h-4 shrink-0" />
                <span>Added to your cart!</span>
              </div>
              <button
                type="button"
                onClick={onGoToCart}
                className="min-h-[48px] px-5 rounded-full bg-white border border-deep-rose text-deep-rose font-semibold hover:bg-soft-rose-light transition-colors cursor-pointer whitespace-nowrap"
              >
                Go to cart
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
