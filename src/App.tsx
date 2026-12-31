import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { DEFAULT_SETTINGS } from './config/constants';
import { SAMPLE_COLLECTIONS, SAMPLE_PRODUCTS } from './data/sampleCatalog';
import { auth } from './lib/firebase';
import {
  fetchCollections,
  fetchProducts,
  fetchStoreSettings,
} from './lib/shopService';
import {
  AddonOption,
  CartItem,
  CollectionItem,
  ColorOption,
  CustomerOrder,
  ProductItem,
  SelectedVariation,
  RouteView,
  ShippingRegion,
  StoreSettings,
  TextSizeMode,
} from './types/shop';
import { buildCartItemId, calculateUnitPrice } from './utils/shopLogic';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductPage } from './pages/ProductPage';
import { CartPage } from './pages/CartPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';

const CART_STORAGE_KEY = 'preciouscrafts_cart_v1';
const TEXT_SIZE_KEY = 'preciouscrafts_text_size_v1';

const TEXT_SIZES: TextSizeMode[] = ['normal', 'large', 'xlarge'];

function loadStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadStoredTextSize(): TextSizeMode {
  try {
    const raw = localStorage.getItem(TEXT_SIZE_KEY);
    if (raw === 'large' || raw === 'xlarge' || raw === 'normal') return raw;
    return 'normal';
  } catch {
    return 'normal';
  }
}

export default function App() {
  const [view, setView] = useState<RouteView>('home');
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<CustomerOrder | null>(null);
  const [confirmedWhatsappUrl, setConfirmedWhatsappUrl] = useState<string | undefined>(undefined);

  const [collections, setCollections] = useState<CollectionItem[]>(SAMPLE_COLLECTIONS);
  const [products, setProducts] = useState<ProductItem[]>(SAMPLE_PRODUCTS);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [shippingRegion, setShippingRegion] = useState<ShippingRegion>('west');
  const [cart, setCart] = useState<CartItem[]>(loadStoredCart);
  const [textSize, setTextSize] = useState<TextSizeMode>(loadStoredTextSize);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Apply text size preference to <html> for smooth scaling
  useEffect(() => {
    document.documentElement.setAttribute('data-text-size', textSize);
    try {
      localStorage.setItem(TEXT_SIZE_KEY, textSize);
    } catch {
      // Ignore storage errors
    }
  }, [textSize]);

  // Persist shopping cart locally
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  // Track Firebase Auth readiness
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load live catalog and settings from Firestore (keeps friendly sample preview if database is empty)
  const refreshPublicCatalog = useCallback(async () => {
    try {
      const [colRes, prodRes, loadedSettings] = await Promise.all([
        fetchCollections(),
        fetchProducts(false),
        fetchStoreSettings(),
      ]);
      if (colRes.fromDatabase && colRes.items.length > 0) {
        setCollections(colRes.items);
      } else {
        setCollections(SAMPLE_COLLECTIONS);
      }
      if (prodRes.fromDatabase && prodRes.items.length > 0) {
        setProducts(prodRes.items);
      } else {
        setProducts(SAMPLE_PRODUCTS);
      }
      setSettings(loadedSettings);
    } catch (err) {
      // Keep sample storefront visible gracefully if Firestore is temporarily unreachable
      console.warn('Using bundled sample catalog while Firestore loads:', err);
    }
  }, []);

  useEffect(() => {
    void refreshPublicCatalog();
  }, [refreshPublicCatalog]);

  const navigate = (nextView: RouteView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleIncreaseText = () => {
    const idx = TEXT_SIZES.indexOf(textSize);
    if (idx < TEXT_SIZES.length - 1) setTextSize(TEXT_SIZES[idx + 1]);
  };

  const handleDecreaseText = () => {
    const idx = TEXT_SIZES.indexOf(textSize);
    if (idx > 0) setTextSize(TEXT_SIZES[idx - 1]);
  };

  const handleSelectCollection = (collectionId: string) => {
    setSelectedCollectionId(collectionId);
    navigate('shop');
  };

  const handleSelectProduct = (product: ProductItem) => {
    setSelectedProduct(product);
    navigate('product');
  };

  const handleAddToCart = (payload: {
    product: ProductItem;
    selectedColors: ColorOption[];
    selectedAddons: AddonOption[];
    selectedVariations?: SelectedVariation[];
    quantity: number;
  }) => {
    const unitPrice = calculateUnitPrice(
      payload.product.price,
      payload.selectedAddons,
      payload.selectedVariations,
    );
    const cartItemId = buildCartItemId(
      payload.product.id,
      payload.selectedColors,
      payload.selectedAddons,
      payload.selectedVariations,
    );

    setCart((prev) => {
      const existing = prev.find((item) => item.cartItemId === cartItemId);
      if (existing) {
        return prev.map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: Math.min(20, item.quantity + payload.quantity) }
            : item,
        );
      }
      return [
        ...prev,
        {
          cartItemId,
          productId: payload.product.id,
          name: payload.product.name,
          basePrice: payload.product.price,
          selectedColors: payload.selectedColors,
          selectedAddons: payload.selectedAddons,
          selectedVariations: payload.selectedVariations ?? [],
          quantity: payload.quantity,
          unitPrice,
          artKey: payload.product.artKey,
          image: payload.product.images[0],
        },
      ];
    });
  };

  const handleUpdateQuantity = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: Math.max(0, Math.min(20, item.quantity + delta)) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const collectionMap = new Map(collections.map((c) => [c.id, c.name]));

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-blush-cream text-cocoa-brown">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-3 focus:rounded-xl focus:bg-cocoa-brown focus:text-white focus:font-semibold"
        >
          Skip to main content
        </a>

        <Header
          currentView={view}
          cartCount={cartCount}
          textSize={textSize}
          onNavigate={navigate}
          onIncreaseText={handleIncreaseText}
          onDecreaseText={handleDecreaseText}
        />

        <main id="main-content" className="flex-1">
          {view === 'home' && (
            <HomePage
              collections={collections}
              products={products}
              settings={settings}
              onShopAll={() => handleSelectCollection('all')}
              onSelectCollection={handleSelectCollection}
              onSelectProduct={handleSelectProduct}
            />
          )}

          {view === 'shop' && (
            <ShopPage
              collections={collections}
              products={products}
              selectedCollectionId={selectedCollectionId}
              onSelectCollection={setSelectedCollectionId}
              onSelectProduct={handleSelectProduct}
            />
          )}

          {view === 'product' && selectedProduct && (
            <ProductPage
              product={selectedProduct}
              collectionName={collectionMap.get(selectedProduct.collectionId)}
              onBack={() => navigate('shop')}
              onAddToCart={handleAddToCart}
              onGoToCart={() => navigate('cart')}
            />
          )}

          {view === 'cart' && (
            <CartPage
              items={cart}
              settings={settings}
              shippingRegion={shippingRegion}
              onChangeShippingRegion={setShippingRegion}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              onClearCart={() => setCart([])}
              onContinueShopping={() => handleSelectCollection('all')}
              onOrderComplete={(order, waUrl) => {
                setConfirmedOrder(order);
                setConfirmedWhatsappUrl(waUrl);
                navigate('order-confirmation');
              }}
            />
          )}

          {view === 'order-confirmation' && confirmedOrder && (
            <OrderConfirmationPage
              order={confirmedOrder}
              whatsappUrl={confirmedWhatsappUrl}
              onContinueShopping={() => handleSelectCollection('all')}
            />
          )}

          {view === 'about' && (
            <AboutPage
              settings={settings}
              onShopNow={() => handleSelectCollection('all')}
            />
          )}

          {view === 'admin' && (
            <AdminPage
              user={user}
              authReady={authReady}
              storeSettings={settings}
              onCatalogUpdated={refreshPublicCatalog}
              onSettingsUpdated={setSettings}
            />
          )}
        </main>

        <Footer settings={settings} onNavigate={navigate} />

        {view !== 'admin' && view !== 'cart' && (
          <FloatingWhatsApp whatsappNumber={settings.whatsappNumber} />
        )}
      </div>
    </ErrorBoundary>
  );
}
