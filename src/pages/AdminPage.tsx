import React, { useCallback, useEffect, useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import {
  Bell,
  Eye,
  EyeOff,
  LogOut,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { OWNER_EMAIL } from '../config/constants';
import { auth, googleProvider } from '../lib/firebase';
import {
  deleteCollection,
  deleteOrder,
  deleteProduct,
  ensureOwnerAdminDoc,
  fetchCollections,
  fetchOrders,
  fetchProducts,
  saveCollection,
  saveProduct,
  saveStoreSettings,
  seedSampleShop,
  toggleProductActive,
  updateOrderStatus,
} from '../lib/shopService';
import {
  CollectionAccentKey,
  CollectionItem,
  CustomerOrder,
  OrderStatus,
  ProductItem,
  StoreSettings,
} from '../types/shop';
import {
  formatRM,
  isAuthorizedOwnerEmail,
  slugifyName,
  validateStoreSettings,
} from '../utils/shopLogic';
import { ProductEditorModal } from '../components/admin/ProductEditorModal';
import { PCLogoEmblem } from '../components/BrandMark';

type AdminTab = 'listings' | 'collections' | 'orders' | 'settings';

interface AdminPageProps {
  user: User | null;
  authReady: boolean;
  storeSettings: StoreSettings;
  onCatalogUpdated: () => Promise<void>;
  onSettingsUpdated: (settings: StoreSettings) => void;
}

const ORDER_STATUSES: OrderStatus[] = ['New', 'Paid', 'Making', 'Shipped'];

export function AdminPage({
  user,
  authReady,
  storeSettings,
  onCatalogUpdated,
  onSettingsUpdated,
}: AdminPageProps) {
  const [tab, setTab] = useState<AdminTab>('listings');
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [authError, setAuthError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');

  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [showProductModal, setShowProductModal] = useState(false);

  const [newColName, setNewColName] = useState('');
  const [newColDesc, setNewColDesc] = useState('');
  const [renamingColId, setRenamingColId] = useState<string | null>(null);
  const [renamingColName, setRenamingColName] = useState('');

  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(storeSettings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    setSettingsDraft(storeSettings);
  }, [storeSettings]);

  const isOwner = Boolean(
    user && user.emailVerified && isAuthorizedOwnerEmail(user.email, OWNER_EMAIL),
  );

  const loadAdminData = useCallback(async () => {
    if (!isOwner || !user) return;
    setLoadingData(true);
    setActionError('');
    try {
      await ensureOwnerAdminDoc(user.uid, user.email || '');
      const [colRes, prodRes, orderList] = await Promise.all([
        fetchCollections(),
        fetchProducts(true),
        fetchOrders(),
      ]);
      setCollections(colRes.items);
      setProducts(prodRes.items);
      setOrders(orderList);
    } catch {
      setActionError('Could not load shop records right now. Please refresh and try again.');
    } finally {
      setLoadingData(false);
    }
  }, [isOwner, user]);

  useEffect(() => {
    if (authReady && isOwner) {
      void loadAdminData();
    }
  }, [authReady, isOwner, loadAdminData]);

  const showToast = (msg: string) => {
    setActionMessage(msg);
    setActionError('');
  };

  const handleSignIn = async () => {
    setAuthError('');
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (!isAuthorizedOwnerEmail(cred.user.email, OWNER_EMAIL)) {
        await signOut(auth);
        setAuthError(
          `Oops! Seems like you are in the wrong sign in :). This is the owner page.`,
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('popup-closed')) {
        setAuthError('Sign-in was closed before finishing. Please click the button again when ready.');
      } else {
        setAuthError('Could not sign in with Google right now. Please try again.');
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setCollections([]);
    setProducts([]);
    setOrders([]);
  };

  const handleSeedSample = async () => {
    setSeeding(true);
    setActionError('');
    try {
      await seedSampleShop();
      await loadAdminData();
      await onCatalogUpdated();
      showToast('Sample collections and products have been added to your shop!');
    } catch {
      setActionError('Could not add sample items. Please try again.');
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveProduct = async (item: ProductItem, isNew: boolean) => {
    await saveProduct(item, isNew);
    await loadAdminData();
    await onCatalogUpdated();
    showToast(isNew ? `Added "${item.name}" to your shop.` : `Saved changes to "${item.name}".`);
  };

  const handleToggleVisible = async (product: ProductItem) => {
    try {
      await toggleProductActive(product.id, !product.active);
      await loadAdminData();
      await onCatalogUpdated();
      showToast(product.active ? `"${product.name}" is now hidden from shoppers.` : `"${product.name}" is now visible in your shop.`);
    } catch {
      setActionError('Could not change visibility right now.');
    }
  };

  const handleDeleteProduct = async (product: ProductItem) => {
    try {
      await deleteProduct(product.id);
      await loadAdminData();
      await onCatalogUpdated();
      showToast(`Deleted "${product.name}".`);
    } catch {
      setActionError('Could not delete this item right now.');
    }
  };

  const handleAddCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newColName.trim();
    if (!clean) {
      setActionError('Please enter a collection name.');
      return;
    }
    try {
      const accents: CollectionAccentKey[] = ['ribbon', 'gift', 'cny', 'anime', 'glass', 'bouquet'];
      await saveCollection(
        {
          id: '',
          name: clean,
          slug: slugifyName(clean),
          description: newColDesc.trim() || `Handmade ${clean.toLowerCase()} pieces.`,
          accentKey: accents[collections.length % accents.length],
          sortOrder: collections.length + 1,
        },
        true,
      );
      setNewColName('');
      setNewColDesc('');
      await loadAdminData();
      await onCatalogUpdated();
      showToast(`Added collection "${clean}".`);
    } catch {
      setActionError('Could not add this collection right now.');
    }
  };

  const handleRenameCollection = async (col: CollectionItem) => {
    const clean = renamingColName.trim();
    if (!clean) {
      setActionError('Collection name cannot be empty.');
      return;
    }
    try {
      await saveCollection({ ...col, name: clean, slug: slugifyName(clean) }, false);
      setRenamingColId(null);
      setRenamingColName('');
      await loadAdminData();
      await onCatalogUpdated();
      showToast(`Renamed collection to "${clean}".`);
    } catch {
      setActionError('Could not rename this collection right now.');
    }
  };

  const handleDeleteCollection = async (col: CollectionItem) => {
    const inUse = products.some((p) => p.collectionId === col.id);
    if (inUse) {
      setActionError(
        `Cannot remove "${col.name}" because some items still use it. Move or delete those items first.`,
      );
      return;
    }
    try {
      await deleteCollection(col.id);
      await loadAdminData();
      await onCatalogUpdated();
      showToast(`Removed collection "${col.name}".`);
    } catch {
      setActionError('Could not remove this collection right now.');
    }
  };

  const handleOrderStatusChange = async (order: CustomerOrder, status: OrderStatus) => {
    try {
      const paymentStatus = status === 'New' ? order.paymentStatus : 'Paid';
      await updateOrderStatus(order.id, status, paymentStatus);
      await loadAdminData();
      showToast(`Order ${order.orderNumber} updated to "${status}".`);
    } catch {
      setActionError('Could not update order status right now.');
    }
  };

  const handleDeleteOrder = async (order: CustomerOrder) => {
    try {
      await deleteOrder(order.id);
      await loadAdminData();
      showToast(`Removed order ${order.orderNumber}.`);
    } catch {
      setActionError('Could not remove this order right now.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateStoreSettings(settingsDraft);
    if (!check.valid) {
      setActionError(check.error || 'Please check your settings.');
      return;
    }
    setSavingSettings(true);
    try {
      await saveStoreSettings(settingsDraft);
      onSettingsUpdated(settingsDraft);
      showToast('Shop settings saved!');
    } catch {
      setActionError('Could not save settings right now.');
    } finally {
      setSavingSettings(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center text-lg text-cocoa-brown">
        Checking sign-in status...
      </div>
    );
  }

  if (!user || !isOwner) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 pt-12 pb-16">
        <div className="pc-card rounded-3xl p-8 sm:p-10 text-center">
          <div className="flex justify-center mb-4">
            <PCLogoEmblem size={78} />
          </div>
          <h1 className="font-brand-script text-5xl text-rose-gold mb-2">
            Owner admin
          </h1>
          <p className="text-base text-cocoa-brown mb-6 leading-relaxed">
            This private area is only for the PreciousCrafts shop owner to add products, manage collections, view orders, and change shipping rates.
          </p>

          {(authError || (user && !isOwner)) && (
            <div role="alert" className="mb-5 p-4 rounded-2xl bg-[#FCEBEC] border border-[#8F1D2C]/35 text-[#8F1D2C] text-base">
              {authError ||
                `Signed in as ${user?.email}, which is not the shop owner account. Please sign out and sign in with the owner email.`}
            </div>
          )}

          {user && !isOwner ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="min-h-[54px] w-full rounded-full bg-deep-rose hover:bg-deep-rose-hover text-white font-semibold text-lg cursor-pointer"
            >
              Sign out
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSignIn}
              className="min-h-[54px] w-full rounded-full bg-deep-rose hover:bg-deep-rose-hover text-white font-semibold text-lg cursor-pointer"
            >
              Sign in with Google
            </button>
          )}
        </div>
      </div>
    );
  }

  const newOrderCount = orders.filter((o) => o.status === 'New').length;
  const collectionMap = new Map(collections.map((c) => [c.id, c.name]));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-brand-script text-5xl text-rose-gold">
            Admin (only you)
          </h1>
          <p className="text-base text-cocoa-muted">
            Signed in as {user.email}
          </p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="min-h-[48px] px-5 rounded-full border-2 border-rose-gold/50 bg-white hover:bg-blush-soft text-cocoa-brown font-semibold inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <LogOut className="w-5 h-5" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>

      {/* New Order Alert Banner */}
      {newOrderCount > 0 && (
        <div
          role="status"
          className="mb-6 rounded-2xl bg-soft-rose border border-deep-rose/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 text-cocoa-brown font-semibold text-lg">
            <Bell className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>
              You have {newOrderCount} new {newOrderCount === 1 ? 'order' : 'orders'} waiting!
            </span>
          </div>
          <button
            type="button"
            onClick={() => setTab('orders')}
            className="min-h-[48px] px-6 rounded-full bg-deep-rose hover:bg-deep-rose-hover text-white font-semibold cursor-pointer whitespace-nowrap"
          >
            View orders
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div
        className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-8"
        role="tablist"
        aria-label="Admin sections"
      >
        {(
          [
            { id: 'listings', label: `Listings (${products.length})` },
            { id: 'collections', label: `Collections (${collections.length})` },
            { id: 'orders', label: newOrderCount > 0 ? `Orders (${newOrderCount} new)` : `Orders (${orders.length})` },
            { id: 'settings', label: 'Settings' },
          ] as { id: AdminTab; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => {
              setTab(item.id);
              setActionMessage('');
              setActionError('');
            }}
            className={`min-h-[52px] px-4 py-2.5 rounded-2xl font-semibold text-base border-2 transition-colors cursor-pointer ${
              tab === item.id
                ? 'bg-deep-rose text-white border-deep-rose'
                : 'bg-white text-cocoa-brown border-rose-gold/40 hover:bg-blush-soft'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {actionMessage && (
        <div role="status" className="mb-5 p-4 rounded-2xl bg-[#E8F5EE] border border-whatsapp/40 text-[#154F2E] font-medium">
          {actionMessage}
        </div>
      )}

      {actionError && (
        <div role="alert" className="mb-5 p-4 rounded-2xl bg-[#FCEBEC] border border-[#8F1D2C]/40 text-[#8F1D2C] font-medium">
          {actionError}
        </div>
      )}

      {loadingData ? (
        <div className="pc-card rounded-3xl p-10 text-center text-lg text-cocoa-brown">
          Loading your shop records...
        </div>
      ) : (
        <>
          {/* First-time setup helper when Firestore is empty */}
          {collections.length === 0 && products.length === 0 && tab === 'listings' && (
            <div className="mb-6 pc-card rounded-3xl p-6 sm:p-8 text-center">
              <Sparkles className="w-8 h-8 text-deep-rose mx-auto mb-2" aria-hidden="true" />
              <h2 className="text-xl font-semibold text-cocoa-brown mb-2">
                Start with sample items
              </h2>
              <p className="text-base text-cocoa-muted mb-5 max-w-xl mx-auto">
                Your database is empty right now. Tap below to add the starter collections (Chinese New Year, Anime, Glass Painting, Bouquet) and sample items (Bow bracelet, Gift set, Hair clips) so you can edit them easily.
              </p>
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedSample}
                className="min-h-[54px] px-8 rounded-full bg-deep-rose hover:bg-deep-rose-hover disabled:opacity-60 text-white font-semibold text-lg cursor-pointer"
              >
                {seeding ? 'Adding sample items...' : 'Add sample shop items'}
              </button>
            </div>
          )}

          {/* LISTINGS TAB */}
          {tab === 'listings' && (
            <section aria-label="Manage product listings" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                <h2 className="text-2xl font-semibold text-cocoa-brown">Listings</h2>
                <button
                  type="button"
                  disabled={collections.length === 0}
                  onClick={() => {
                    setEditingProduct(null);
                    setShowProductModal(true);
                  }}
                  className="min-h-[52px] px-6 rounded-full bg-deep-rose hover:bg-deep-rose-hover disabled:opacity-50 text-white font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-5 h-5" aria-hidden="true" />
                  <span>Add item</span>
                </button>
              </div>

              {products.length === 0 ? (
                <p className="text-cocoa-muted text-base">
                  No saved items yet. Add sample items above or create a collection first.
                </p>
              ) : (
                products.map((product) => (
                  <article
                    key={product.id}
                    className={`pc-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      product.active ? '' : 'opacity-75'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-sm text-cocoa-muted mb-1">
                        <span>{collectionMap.get(product.collectionId) || 'No collection'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{product.active ? 'Visible in shop' : 'Hidden'}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">Stock: {product.stock}</span>
                      </div>
                      <h3 className="text-xl font-semibold text-cocoa-brown">
                        {product.name} — <span className="tabular-nums">{formatRM(product.price)}</span>
                      </h3>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(product);
                          setShowProductModal(true);
                        }}
                        className="min-h-[48px] px-5 rounded-full bg-blush-soft border border-rose-gold/50 text-cocoa-brown font-semibold hover:bg-soft-rose-light cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleVisible(product)}
                        className="min-h-[48px] px-4 rounded-full bg-white border border-rose-gold/50 text-cocoa-brown font-medium inline-flex items-center gap-2 hover:bg-blush-soft cursor-pointer"
                      >
                        {product.active ? (
                          <>
                            <EyeOff className="w-4 h-4" aria-hidden="true" />
                            <span>Hide</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-4 h-4" aria-hidden="true" />
                            <span>Show</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(product)}
                        className="min-h-[48px] px-4 rounded-full bg-white border border-[#8F1D2C]/40 text-[#8F1D2C] font-medium inline-flex items-center gap-1.5 hover:bg-[#FCEBEC] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </article>
                ))
              )}
            </section>
          )}

          {/* COLLECTIONS TAB */}
          {tab === 'collections' && (
            <section aria-label="Manage collections" className="space-y-6">
              <form onSubmit={handleAddCollection} className="pc-card rounded-2xl p-6 space-y-4">
                <h2 className="text-2xl font-semibold text-cocoa-brown">Add a new collection</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="new-col-name" className="block text-base font-semibold text-cocoa-brown mb-1.5">
                      Collection name
                    </label>
                    <input
                      id="new-col-name"
                      type="text"
                      value={newColName}
                      onChange={(e) => setNewColName(e.target.value)}
                      className="w-full min-h-[50px] px-4 rounded-xl border-2 border-rose-gold/45 bg-white text-cocoa-brown text-base"
                    />
                  </div>
                  <div>
                    <label htmlFor="new-col-desc" className="block text-base font-semibold text-cocoa-brown mb-1.5">
                      Short description (optional)
                    </label>
                    <input
                      id="new-col-desc"
                      type="text"
                      value={newColDesc}
                      onChange={(e) => setNewColDesc(e.target.value)}
                      className="w-full min-h-[50px] px-4 rounded-xl border-2 border-rose-gold/45 bg-white text-cocoa-brown text-base"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="min-h-[52px] px-7 rounded-full bg-deep-rose hover:bg-deep-rose-hover text-white font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-5 h-5" aria-hidden="true" />
                  <span>Add collection</span>
                </button>
              </form>

              <div className="space-y-3">
                {collections.map((col) => (
                  <div key={col.id} className="pc-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {renamingColId === col.id ? (
                      <div className="flex flex-wrap items-center gap-2 flex-1">
                        <label htmlFor={`rename-${col.id}`} className="sr-only">
                          New name for {col.name}
                        </label>
                        <input
                          id={`rename-${col.id}`}
                          type="text"
                          value={renamingColName}
                          onChange={(e) => setRenamingColName(e.target.value)}
                          className="flex-1 min-w-[180px] min-h-[48px] px-4 rounded-xl border-2 border-deep-rose bg-white text-cocoa-brown"
                        />
                        <button
                          type="button"
                          onClick={() => handleRenameCollection(col)}
                          className="min-h-[48px] px-5 rounded-full bg-deep-rose text-white font-semibold cursor-pointer"
                        >
                          Save name
                        </button>
                        <button
                          type="button"
                          onClick={() => setRenamingColId(null)}
                          className="min-h-[48px] px-4 rounded-full border border-rose-gold/45 bg-white text-cocoa-brown cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <div>
                          <h3 className="text-xl font-semibold text-cocoa-brown">{col.name}</h3>
                          <p className="text-base text-cocoa-muted">{col.description}</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingColId(col.id);
                              setRenamingColName(col.name);
                            }}
                            className="min-h-[48px] px-5 rounded-full bg-blush-soft border border-rose-gold/50 text-cocoa-brown font-semibold hover:bg-soft-rose-light cursor-pointer"
                          >
                            Rename
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCollection(col)}
                            className="min-h-[48px] px-5 rounded-full bg-white border border-[#8F1D2C]/40 text-[#8F1D2C] font-medium hover:bg-[#FCEBEC] cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ORDERS TAB */}
          {tab === 'orders' && (
            <section aria-label="Manage customer orders" className="space-y-4">
              <h2 className="text-2xl font-semibold text-cocoa-brown mb-2">Customer orders</h2>
              {orders.length === 0 ? (
                <div className="pc-card rounded-2xl p-8 text-center text-cocoa-muted text-lg">
                  No orders yet. New orders placed on your website will appear here.
                </div>
              ) : (
                orders.map((order) => (
                  <article
                    key={order.id}
                    className={`pc-card rounded-2xl p-5 sm:p-6 ${
                      order.status === 'New' ? 'border-2 border-deep-rose' : ''
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b pc-hairline mb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-sm text-cocoa-muted mb-1">
                          <span className="font-semibold text-cocoa-brown">{order.orderNumber}</span>
                          <span aria-hidden="true">·</span>
                          <span>{order.status === 'New' ? 'New order' : order.status}</span>
                          <span aria-hidden="true">·</span>
                          <span>{order.paymentChannel}</span>
                        </div>
                        <h3 className="text-xl font-semibold text-cocoa-brown">
                          {order.customerName} — <span className="tabular-nums">{formatRM(order.total)}</span>
                        </h3>
                        <p className="text-base text-cocoa-muted">
                          Phone: {order.customerPhone} · {order.shippingRegion === 'pickup' ? 'Self pickup' : order.shippingRegion === 'east' ? 'East Malaysia' : 'West Malaysia'}
                        </p>
                        <p className="text-base text-cocoa-brown mt-1">
                          Address: {order.customerAddress}
                        </p>
                        {order.notes && (
                          <p className="text-base text-cocoa-muted italic mt-1">
                            Note: “{order.notes}”
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 sm:min-w-[200px]">
                        <label htmlFor={`status-${order.id}`} className="text-sm font-semibold text-cocoa-brown">
                          Order status
                        </label>
                        <select
                          id={`status-${order.id}`}
                          value={order.status}
                          onChange={(e) => handleOrderStatusChange(order, e.target.value as OrderStatus)}
                          className="min-h-[48px] px-3 rounded-xl border-2 border-rose-gold/50 bg-white text-cocoa-brown font-semibold"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5 mb-4">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="text-base text-cocoa-brown flex justify-between gap-3">
                          <span>
                            {item.name} × {item.quantity}
                            {item.colors?.length > 0 ? ` (${item.colors.join(' + ')})` : ''}
                            {item.variations && item.variations.length > 0
                              ? ` (${item.variations.map((v) => `${v.group}: ${v.option}`).join(', ')})`
                              : ''}
                            {item.addons?.length > 0 ? ` + ${item.addons.map((a) => a.name).join(', ')}` : ''}
                          </span>
                          <span className="tabular-nums font-medium shrink-0">{formatRM(item.lineTotal)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleDeleteOrder(order)}
                        className="min-h-[48px] px-4 rounded-full border border-[#8F1D2C]/40 text-[#8F1D2C] font-medium inline-flex items-center gap-1.5 hover:bg-[#FCEBEC] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                        <span>Remove order</span>
                      </button>
                    </div>
                  </article>
                ))
              )}
            </section>
          )}

          {/* SETTINGS TAB */}
          {tab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="pc-card rounded-3xl p-6 sm:p-8 space-y-5 max-w-2xl">
              <h2 className="text-2xl font-semibold text-cocoa-brown">Shop settings</h2>

              <div>
                <label htmlFor="set-wa" className="block text-base font-semibold text-cocoa-brown mb-1.5">
                  WhatsApp number (with country code, numbers only)
                </label>
                <input
                  id="set-wa"
                  type="tel"
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) => setSettingsDraft((prev) => ({ ...prev, whatsappNumber: e.target.value }))}
                  className="w-full min-h-[50px] px-4 rounded-xl border-2 border-rose-gold/45 bg-white text-cocoa-brown text-base tabular-nums"
                />
                <p className="text-sm text-cocoa-muted mt-1">
                  Example: 60123456789 (no spaces or dashes)
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="set-ig-handle" className="block text-base font-semibold text-cocoa-brown mb-1.5">
                    Instagram name
                  </label>
                  <input
                    id="set-ig-handle"
                    type="text"
                    value={settingsDraft.instagramHandle}
                    onChange={(e) => setSettingsDraft((prev) => ({ ...prev, instagramHandle: e.target.value }))}
                    className="w-full min-h-[50px] px-4 rounded-xl border-2 border-rose-gold/45 bg-white text-cocoa-brown text-base"
                  />
                </div>
                <div>
                  <label htmlFor="set-ig-url" className="block text-base font-semibold text-cocoa-brown mb-1.5">
                    Instagram link
                  </label>
                  <input
                    id="set-ig-url"
                    type="url"
                    value={settingsDraft.instagramUrl}
                    onChange={(e) => setSettingsDraft((prev) => ({ ...prev, instagramUrl: e.target.value }))}
                    className="w-full min-h-[50px] px-4 rounded-xl border-2 border-rose-gold/45 bg-white text-cocoa-brown text-base"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="set-ship-west" className="block text-base font-semibold text-cocoa-brown mb-1.5">
                    West Malaysia shipping (RM)
                  </label>
                  <input
                    id="set-ship-west"
                    type="number"
                    min="0"
                    step="0.50"
                    value={settingsDraft.shippingWestMY}
                    onChange={(e) => setSettingsDraft((prev) => ({ ...prev, shippingWestMY: Number(e.target.value) }))}
                    className="w-full min-h-[50px] px-4 rounded-xl border-2 border-rose-gold/45 bg-white text-cocoa-brown text-base tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="set-ship-east" className="block text-base font-semibold text-cocoa-brown mb-1.5">
                    East Malaysia shipping (RM)
                  </label>
                  <input
                    id="set-ship-east"
                    type="number"
                    min="0"
                    step="0.50"
                    value={settingsDraft.shippingEastMY}
                    onChange={(e) => setSettingsDraft((prev) => ({ ...prev, shippingEastMY: Number(e.target.value) }))}
                    className="w-full min-h-[50px] px-4 rounded-xl border-2 border-rose-gold/45 bg-white text-cocoa-brown text-base tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="set-tagline" className="block text-base font-semibold text-cocoa-brown mb-1.5">
                  Shop tagline
                </label>
                <input
                  id="set-tagline"
                  type="text"
                  value={settingsDraft.shopTagline}
                  onChange={(e) => setSettingsDraft((prev) => ({ ...prev, shopTagline: e.target.value }))}
                  className="w-full min-h-[50px] px-4 rounded-xl border-2 border-rose-gold/45 bg-white text-cocoa-brown text-base"
                />
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="min-h-[54px] px-9 rounded-full bg-deep-rose hover:bg-deep-rose-hover disabled:opacity-60 text-white font-semibold text-lg cursor-pointer"
              >
                {savingSettings ? 'Saving settings...' : 'Save settings'}
              </button>
            </form>
          )}
        </>
      )}

      {showProductModal && (
        <ProductEditorModal
          product={editingProduct}
          collections={collections}
          onSave={handleSaveProduct}
          onClose={() => setShowProductModal(false)}
        />
      )}
    </div>
  );
}
