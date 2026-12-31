import React, { useState } from 'react';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import { LIMITS, PRESET_COLOR_SWATCHES } from '../../config/constants';
import { uploadProductPhoto } from '../../lib/shopService';
import { AddonOption, CollectionItem, ColorOption, ProductItem, VariationGroup } from '../../types/shop';
import { sanitizeExternalUrl } from '../../utils/shopLogic';

interface ProductEditorModalProps {
  product: ProductItem | null;
  collections: CollectionItem[];
  onSave: (product: ProductItem, isNew: boolean) => Promise<void>;
  onClose: () => void;
}

export function ProductEditorModal({
  product,
  collections,
  onSave,
  onClose,
}: ProductEditorModalProps) {
  const isNew = !product;
  const [name, setName] = useState(product?.name || '');
  const [description, setDescription] = useState(product?.description || '');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [stock, setStock] = useState(product ? String(product.stock) : '10');
  const [collectionId, setCollectionId] = useState(
    product?.collectionId || collections[0]?.id || '',
  );
  const [maxColorChoices, setMaxColorChoices] = useState(
    String(product?.maxColorChoices || 2),
  );
  const [isNewFlag, setIsNewFlag] = useState(product?.isNew ?? true);
  const [active, setActive] = useState(product?.active ?? true);
  const [images, setImages] = useState<string[]>(product?.images || []);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const [colors, setColors] = useState<ColorOption[]>(
    product?.colors || [
      { name: 'Soft Rose', hex: '#E8B4B0' },
      { name: 'Pearl White', hex: '#FFFFFF' },
    ],
  );
  const [customColorName, setCustomColorName] = useState('');
  const [customColorHex, setCustomColorHex] = useState('#B76E79');

  const [addons, setAddons] = useState<AddonOption[]>(
    product?.addons || [
      { name: 'Gift box', price: 6 },
      { name: 'Name tag', price: 4 },
    ],
  );
  const [newAddonName, setNewAddonName] = useState('');
  const [newAddonPrice, setNewAddonPrice] = useState('5');
  const [variations, setVariations] = useState<VariationGroup[]>(product?.variations || []);
  const [newGroupName, setNewGroupName] = useState('');
  const [newOptionInputs, setNewOptionInputs] = useState<Record<number, { name: string; price: string }>>({});

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (images.length >= LIMITS.PRODUCT_IMAGES_MAX) {
      setError(`You can add up to ${LIMITS.PRODUCT_IMAGES_MAX} photos per item.`);
      return;
    }
    setError('');
    setUploading(true);
    try {
      const url = await uploadProductPhoto(file, product?.id || 'draft');
      setImages((prev) => [...prev, url]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not upload photo right now. You can also paste an image link below.',
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const safe = sanitizeExternalUrl(newImageUrl);
    if (!safe) {
      setError('Please enter a photo link starting with https://');
      return;
    }
    if (images.length >= LIMITS.PRODUCT_IMAGES_MAX) {
      setError(`You can add up to ${LIMITS.PRODUCT_IMAGES_MAX} photos per item.`);
      return;
    }
    setImages((prev) => [...prev, safe]);
    setNewImageUrl('');
    setError('');
  };

  const handleAddPresetColor = (swatch: ColorOption) => {
    if (colors.some((c) => c.name === swatch.name)) return;
    if (colors.length >= LIMITS.PRODUCT_COLORS_MAX) {
      setError(`You can add up to ${LIMITS.PRODUCT_COLORS_MAX} colour options.`);
      return;
    }
    setColors((prev) => [...prev, swatch]);
  };

  const handleAddCustomColor = () => {
    const clean = customColorName.trim();
    if (!clean) {
      setError('Please type a colour name before adding it.');
      return;
    }
    if (colors.length >= LIMITS.PRODUCT_COLORS_MAX) {
      setError(`You can add up to ${LIMITS.PRODUCT_COLORS_MAX} colour options.`);
      return;
    }
    setColors((prev) => [...prev, { name: clean.slice(0, 40), hex: customColorHex }]);
    setCustomColorName('');
    setError('');
  };

  const handleAddAddon = () => {
    const clean = newAddonName.trim();
    const numPrice = Number(newAddonPrice);
    if (!clean) {
      setError('Please type an add-on name (for example, Greeting card).');
      return;
    }
    if (!Number.isFinite(numPrice) || numPrice < 0) {
      setError('Please enter a valid price in RM for the add-on.');
      return;
    }
    if (addons.length >= LIMITS.PRODUCT_ADDONS_MAX) {
      setError(`You can add up to ${LIMITS.PRODUCT_ADDONS_MAX} add-ons.`);
      return;
    }
    setAddons((prev) => [...prev, { name: clean.slice(0, 50), price: numPrice }]);
    setNewAddonName('');
    setNewAddonPrice('5');
    setError('');
  };

    const handleAddVariationGroup = () => {
    const clean = newGroupName.trim();
    if (!clean) {
      setError('Please type a variation name first (for example, Size).');
      return;
    }
    if (variations.length >= 6) {
      setError('You can add up to 6 variations.');
      return;
    }
    if (variations.some((g) => g.name.toLowerCase() === clean.toLowerCase())) {
      setError(`You already have a variation called "${clean}".`);
      return;
    }
    setVariations((prev) => [...prev, { name: clean.slice(0, 30), options: [] }]);
    setNewGroupName('');
    setError('');
  };

  const handleRemoveVariationGroup = (groupIndex: number) => {
    setVariations((prev) => prev.filter((_, i) => i !== groupIndex));
    setNewOptionInputs({});
  };

  const updateNewOptionInput = (groupIndex: number, field: 'name' | 'price', value: string) => {
    setNewOptionInputs((prev) => ({
      ...prev,
      [groupIndex]: { name: '', price: '0', ...prev[groupIndex], [field]: value },
    }));
  };

  const handleAddVariationOption = (groupIndex: number) => {
    const input = newOptionInputs[groupIndex] || { name: '', price: '0' };
    const clean = input.name.trim();
    const numPrice = Number(input.price || 0);
    const group = variations[groupIndex];
    if (!clean) {
      setError('Please type an option name (for example, Small).');
      return;
    }
    if (!Number.isFinite(numPrice) || numPrice < 0) {
      setError('Please enter a valid extra price in RM (0 or higher).');
      return;
    }
    if (group.options.length >= 12) {
      setError('You can add up to 12 options in one variation.');
      return;
    }
    if (group.options.some((o) => o.name.toLowerCase() === clean.toLowerCase())) {
      setError(`"${clean}" is already in ${group.name}.`);
      return;
    }
    setVariations((prev) =>
      prev.map((g, i) =>
        i === groupIndex
          ? { ...g, options: [...g.options, { name: clean.slice(0, 40), price: numPrice }] }
          : g,
      ),
    );
    setNewOptionInputs((prev) => ({ ...prev, [groupIndex]: { name: '', price: '0' } }));
    setError('');
  };

  const handleRemoveVariationOption = (groupIndex: number, optionIndex: number) => {
    setVariations((prev) =>
      prev.map((g, i) =>
        i === groupIndex ? { ...g, options: g.options.filter((_, oi) => oi !== optionIndex) } : g,
      ),
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = name.trim();
    const numPrice = Number(price);
    const numStock = Number(stock);
    const numMaxColors = Math.max(1, Math.min(4, Number(maxColorChoices) || 1));

    if (!cleanName) {
      setError('Please enter a product name.');
      return;
    }
    if (!collectionId) {
      setError('Please choose a collection for this item.');
      return;
    }
    if (!Number.isFinite(numPrice) || numPrice < 0 || numPrice > LIMITS.PRODUCT_PRICE_MAX) {
      setError('Please enter a valid price in RM (0 or higher).');
      return;
    }
    if (!Number.isFinite(numStock) || numStock < 0 || numStock > LIMITS.PRODUCT_STOCK_MAX) {
      setError('Please enter a valid stock count (0 or higher).');
      return;
    }
    const emptyGroup = variations.find((g) => g.options.length === 0);
    if (emptyGroup) {
      setError(`Please add at least one option to "${emptyGroup.name}", or remove it.`);
      return;
    }

    setSaving(true);
    try {
      await onSave(
        {
          id: product?.id || '',
          name: cleanName,
          description: description.trim(),
          price: numPrice,
          collectionId,
          images,
          colors,
          maxColorChoices: numMaxColors,
          addons,
          stock: Math.round(numStock),
          isNew: isNewFlag,
          active,
          artKey: product?.artKey || '',
          variations,
        },
        isNew,
      );
      onClose();
    } catch {
      setError('Could not save this item. Please check your internet connection and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-cocoa-brown/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="editor-title"
    >
      <form
        onSubmit={handleSubmit}
        className="pc-card rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8"
      >
        <div className="flex items-center justify-between gap-4 mb-6">
          <h2 id="editor-title" className="text-2xl font-semibold text-cocoa-brown">
            {isNew ? 'Add new item' : `Edit ${product.name}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="min-w-[48px] min-h-[48px] rounded-full border border-rose-gold/45 inline-flex items-center justify-center text-cocoa-brown hover:bg-blush-soft cursor-pointer"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5">
          <div>
            <label htmlFor="prod-name" className="block text-base font-semibold text-cocoa-brown mb-1.5">
              Item name
            </label>
            <input
              id="prod-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={LIMITS.PRODUCT_NAME_MAX}
              className="w-full min-h-[50px] px-4 py-2.5 rounded-xl border-2 border-rose-gold/45 bg-white text-cocoa-brown text-base"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="prod-price" className="block text-base font-semibold text-cocoa-brown mb-1.5">
                Price (RM)
              </label>
              <input
                id="prod-price"
                type="number"
                step="0.50"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full min-h-[50px] px-4 py-2.5 rounded-xl border-2 border-rose-gold/45 bg-white text-cocoa-brown text-base tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="prod-stock" className="block text-base font-semibold text-cocoa-brown mb-1.5">
                Stock left
              </label>
              <input
                id="prod-stock"
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full min-h-[50px] px-4 py-2.5 rounded-xl border-2 border-rose-gold/45 bg-white text-cocoa-brown text-base tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="prod-collection" className="block text-base font-semibold text-cocoa-brown mb-1.5">
                Collection
              </label>
              <select
                id="prod-collection"
                value={collectionId}
                onChange={(e) => setCollectionId(e.target.value)}
                className="w-full min-h-[50px] px-3 py-2.5 rounded-xl border-2 border-rose-gold/45 bg-white text-cocoa-brown text-base"
              >
                {collections.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="prod-desc" className="block text-base font-semibold text-cocoa-brown mb-1.5">
              Short description
            </label>
            <textarea
              id="prod-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={LIMITS.PRODUCT_DESC_MAX}
              className="w-full px-4 py-3 rounded-xl border-2 border-rose-gold/45 bg-white text-cocoa-brown text-base"
            />
          </div>

          {/* Photos upload & list */}
          <div className="p-4 rounded-2xl bg-blush-soft border border-rose-gold/30 space-y-3">
            <p className="text-base font-semibold text-cocoa-brown">Photos</p>
            <div className="flex flex-wrap gap-3 items-center">
              <label className="min-h-[48px] px-5 py-2.5 rounded-full bg-white border-2 border-deep-rose text-deep-rose font-semibold inline-flex items-center gap-2 cursor-pointer hover:bg-soft-rose-light">
                <Upload className="w-5 h-5" aria-hidden="true" />
                <span>{uploading ? 'Uploading...' : 'Upload photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  disabled={uploading}
                  className="sr-only"
                />
              </label>
              <span className="text-sm text-cocoa-muted">
                Saved to Firebase Storage (max 5 MB each)
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <label htmlFor="prod-img-url" className="sr-only">
                Or paste a photo link
              </label>
              <input
                id="prod-img-url"
                type="url"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="https://..."
                className="flex-1 min-h-[48px] px-4 py-2 rounded-xl border border-rose-gold/45 bg-white text-cocoa-brown text-base"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="min-h-[48px] px-5 rounded-xl bg-deep-rose hover:bg-deep-rose-hover text-white font-semibold cursor-pointer whitespace-nowrap"
              >
                Add link
              </button>
            </div>

            {images.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-1">
                {images.map((url, idx) => (
                  <div key={`${url}-${idx}`} className="relative w-20 h-20 rounded-xl overflow-hidden border border-rose-gold/45 bg-white">
                    <img src={url} alt={`Item photo ${idx + 1}`} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label={`Remove photo ${idx + 1}`}
                      className="absolute top-1 right-1 w-7 h-7 rounded-full bg-cocoa-brown text-white flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Colours editor */}
          <div className="p-4 rounded-2xl bg-blush-soft border border-rose-gold/30 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <p className="text-base font-semibold text-cocoa-brown">Colour options</p>
              <label className="flex items-center gap-2 text-sm text-cocoa-brown">
                <span>Max customer picks:</span>
                <select
                  value={maxColorChoices}
                  onChange={(e) => setMaxColorChoices(e.target.value)}
                  className="min-h-[40px] px-2 rounded-lg border border-rose-gold/45 bg-white text-cocoa-brown"
                >
                  <option value="1">1 colour</option>
                  <option value="2">Up to 2</option>
                  <option value="3">Up to 3</option>
                  <option value="4">Up to 4</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              {colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setColors((prev) => prev.filter((item) => item.name !== c.name))}
                  aria-label={`Remove colour ${c.name}`}
                  className="min-h-[44px] pl-2.5 pr-3 rounded-full bg-white border border-rose-gold/45 inline-flex items-center gap-2 text-sm text-cocoa-brown cursor-pointer hover:bg-[#FCEBEC]"
                >
                  <span
                    className="w-5 h-5 rounded-full border border-cocoa-brown/35"
                    style={{ backgroundColor: c.hex }}
                    aria-hidden="true"
                  />
                  <span>{c.name}</span>
                  <X className="w-4 h-4 text-cocoa-muted" aria-hidden="true" />
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {PRESET_COLOR_SWATCHES.map((swatch) => (
                <button
                  key={swatch.name}
                  type="button"
                  onClick={() => handleAddPresetColor(swatch)}
                  className="min-h-[40px] px-3 rounded-full border border-rose-gold/35 bg-white/80 hover:bg-white text-sm text-cocoa-brown inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span
                    className="w-4 h-4 rounded-full border border-cocoa-brown/30"
                    style={{ backgroundColor: swatch.hex }}
                    aria-hidden="true"
                  />
                  <span>+ {swatch.name}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 items-end pt-1">
              <div className="flex-1 min-w-[160px]">
                <label htmlFor="custom-color-name" className="block text-sm text-cocoa-brown mb-1">
                  Custom colour name
                </label>
                <input
                  id="custom-color-name"
                  type="text"
                  value={customColorName}
                  onChange={(e) => setCustomColorName(e.target.value)}
                  className="w-full min-h-[46px] px-3 rounded-xl border border-rose-gold/45 bg-white text-cocoa-brown text-base"
                />
              </div>
              <div>
                <label htmlFor="custom-color-hex" className="block text-sm text-cocoa-brown mb-1">
                  Shade
                </label>
                <input
                  id="custom-color-hex"
                  type="color"
                  value={customColorHex}
                  onChange={(e) => setCustomColorHex(e.target.value)}
                  className="w-14 h-[46px] rounded-xl border border-rose-gold/45 bg-white p-1 cursor-pointer"
                />
              </div>
              <button
                type="button"
                onClick={handleAddCustomColor}
                className="min-h-[46px] px-4 rounded-xl bg-deep-rose hover:bg-deep-rose-hover text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* Add-ons editor */}
          <div className="p-4 rounded-2xl bg-blush-soft border border-rose-gold/30 space-y-3">
            <p className="text-base font-semibold text-cocoa-brown">Add-ons (e.g. Gift box, Name tag)</p>
            {addons.map((addon) => (
              <div
                key={addon.name}
                className="flex items-center justify-between gap-2 bg-white rounded-xl px-4 py-2 border border-rose-gold/30"
              >
                <span className="text-base text-cocoa-brown">
                  {addon.name} — <strong className="tabular-nums">+ RM {addon.price.toFixed(2)}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setAddons((prev) => prev.filter((a) => a.name !== addon.name))}
                  aria-label={`Remove add-on ${addon.name}`}
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-cocoa-muted hover:text-[#8F1D2C] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}

            <div className="flex flex-wrap gap-2 items-end">
              <div className="flex-1 min-w-[160px]">
                <label htmlFor="addon-name" className="block text-sm text-cocoa-brown mb-1">
                  Add-on name
                </label>
                <input
                  id="addon-name"
                  type="text"
                  value={newAddonName}
                  onChange={(e) => setNewAddonName(e.target.value)}
                  className="w-full min-h-[46px] px-3 rounded-xl border border-rose-gold/45 bg-white text-cocoa-brown text-base"
                />
              </div>
              <div className="w-28">
                <label htmlFor="addon-price" className="block text-sm text-cocoa-brown mb-1">
                  Price (RM)
                </label>
                <input
                  id="addon-price"
                  type="number"
                  min="0"
                  step="0.50"
                  value={newAddonPrice}
                  onChange={(e) => setNewAddonPrice(e.target.value)}
                  className="w-full min-h-[46px] px-3 rounded-xl border border-rose-gold/45 bg-white text-cocoa-brown text-base tabular-nums"
                />
              </div>
              <button
                type="button"
                onClick={handleAddAddon}
                className="min-h-[46px] px-4 rounded-xl bg-deep-rose hover:bg-deep-rose-hover text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* Variations editor */}
          <div className="p-4 rounded-2xl bg-blush-soft border border-rose-gold/30 space-y-4">
            <div>
              <p className="text-base font-semibold text-cocoa-brown">Variations (e.g. Size, Length)</p>
              <p className="text-sm text-cocoa-muted">
                Customers must pick one option from each variation. Extra price is optional.
              </p>
            </div>

            {variations.map((group, gi) => {
              const input = newOptionInputs[gi] || { name: '', price: '0' };
              return (
                <div key={`${group.name}-${gi}`} className="bg-white rounded-2xl border border-rose-gold/35 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold text-cocoa-brown">{group.name}</h3>
                    <button
                      type="button"
                      onClick={() => handleRemoveVariationGroup(gi)}
                      aria-label={`Delete variation ${group.name}`}
                      className="min-h-[44px] px-3 rounded-full border border-[#8F1D2C]/40 text-[#8F1D2C] text-sm font-medium inline-flex items-center gap-1.5 hover:bg-[#FCEBEC] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>

                  {group.options.length === 0 && (
                    <p className="text-sm text-cocoa-muted">No options yet. Add one below.</p>
                  )}

                  {group.options.map((option, oi) => (
                    <div
                      key={`${option.name}-${oi}`}
                      className="flex items-center justify-between gap-2 bg-blush-soft rounded-xl px-4 py-2 border border-rose-gold/30"
                    >
                      <span className="text-base text-cocoa-brown">
                        {option.name}
                        {option.price > 0 ? (
                          <> — <strong className="tabular-nums">+ RM {option.price.toFixed(2)}</strong></>
                        ) : null}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveVariationOption(gi, oi)}
                        aria-label={`Remove option ${option.name}`}
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-cocoa-muted hover:text-[#8F1D2C] cursor-pointer"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}

                  <div className="flex flex-wrap gap-2 items-end">
                    <div className="flex-1 min-w-[140px]">
                      <label htmlFor={`opt-name-${gi}`} className="block text-sm text-cocoa-brown mb-1">
                        Option name
                      </label>
                      <input
                        id={`opt-name-${gi}`}
                        type="text"
                        value={input.name}
                        onChange={(e) => updateNewOptionInput(gi, 'name', e.target.value)}
                        className="w-full min-h-[46px] px-3 rounded-xl border border-rose-gold/45 bg-white text-cocoa-brown text-base"
                      />
                    </div>
                    <div className="w-28">
                      <label htmlFor={`opt-price-${gi}`} className="block text-sm text-cocoa-brown mb-1">
                        Extra (RM)
                      </label>
                      <input
                        id={`opt-price-${gi}`}
                        type="number"
                        min="0"
                        step="0.50"
                        value={input.price}
                        onChange={(e) => updateNewOptionInput(gi, 'price', e.target.value)}
                        className="w-full min-h-[46px] px-3 rounded-xl border border-rose-gold/45 bg-white text-cocoa-brown text-base tabular-nums"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddVariationOption(gi)}
                      className="min-h-[46px] px-4 rounded-xl bg-deep-rose hover:bg-deep-rose-hover text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Add option</span>
                    </button>
                  </div>
                </div>
              );
            })}

            <div className="flex flex-wrap gap-2 items-end">
              <div className="flex-1 min-w-[160px]">
                <label htmlFor="new-variation-name" className="block text-sm text-cocoa-brown mb-1">
                  New variation name (for example, Size)
                </label>
                <input
                  id="new-variation-name"
                  type="text"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="w-full min-h-[46px] px-3 rounded-xl border border-rose-gold/45 bg-white text-cocoa-brown text-base"
                />
              </div>
              <button
                type="button"
                onClick={handleAddVariationGroup}
                className="min-h-[46px] px-4 rounded-xl bg-deep-rose hover:bg-deep-rose-hover text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add variation</span>
              </button>
            </div>
          </div>
          
          {/* Visibility checkboxes */}
          <div className="flex flex-wrap gap-4">
            <label className="min-h-[48px] inline-flex items-center gap-3 px-4 py-2 rounded-xl border border-rose-gold/40 bg-white cursor-pointer">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="w-5 h-5 accent-deep-rose"
              />
              <span className="text-base font-medium text-cocoa-brown">Show in shop</span>
            </label>

            <label className="min-h-[48px] inline-flex items-center gap-3 px-4 py-2 rounded-xl border border-rose-gold/40 bg-white cursor-pointer">
              <input
                type="checkbox"
                checked={isNewFlag}
                onChange={(e) => setIsNewFlag(e.target.checked)}
                className="w-5 h-5 accent-deep-rose"
              />
              <span className="text-base font-medium text-cocoa-brown">Feature under “New in”</span>
            </label>
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-5 p-3.5 rounded-xl bg-[#FCEBEC] text-[#8F1D2C] font-medium">
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[52px] px-7 rounded-full border-2 border-rose-gold/50 bg-white text-cocoa-brown font-semibold hover:bg-blush-soft cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="min-h-[52px] px-8 rounded-full bg-deep-rose hover:bg-deep-rose-hover disabled:opacity-60 text-white font-semibold cursor-pointer"
          >
            {saving ? 'Saving...' : isNew ? 'Add item' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
