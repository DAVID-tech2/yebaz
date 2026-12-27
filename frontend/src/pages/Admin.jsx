import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Download,
  FileText,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Menu,
  MessageCircle,
  Package,
  Plus,
  Printer,
  Settings,
  ShoppingBag,
  Trash2,
  Upload,
  Users,
  X
} from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { YEBAZ_CATEGORIES } from '../data/seedProducts.js';
import { resolveMediaUrl, uploadMediaFile } from '../config/media.js';
import { buildWhatsAppLink, formatDate, formatUGX, slugify } from '../utils/format.js';

function downloadCsv(filename, headers, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'orders', label: 'Orders & MoMo', icon: ShoppingBag },
  { id: 'banners', label: 'Banners & Hero', icon: ImageIcon },
  { id: 'blog', label: 'Blog CMS', icon: FileText },
  { id: 'settings', label: 'Settings & Pay', icon: Settings },
  { id: 'customers', label: 'Customers & Inbox', icon: Users }
];

export default function Admin() {
  const {
    products,
    settings,
    orders,
    blogPosts,
    messages,
    subscribers,
    saveProduct,
    deleteProduct,
    toggleProductFlag,
    restockProduct,
    updateSettings,
    updateOrder,
    saveBlogPost,
    deleteBlogPost,
    toggleMessageRead,
    deleteMessage
  } = useStore();
  const { showToast } = useCart();

  const [section, setSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Products filters & editor
  const [prodSearch, setProdSearch] = useState('');
  const [prodCat, setProdCat] = useState('All');
  const [prodStockFilter, setProdStockFilter] = useState('All');
  const [editingProduct, setEditingProduct] = useState(null);

  // Orders filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState('All');

  // Blog editor
  const [editingPost, setEditingPost] = useState(null);

  // Settings drafts
  const [settingsDraft, setSettingsDraft] = useState(settings);
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneFee, setNewZoneFee] = useState('15000');
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoPct, setNewPromoPct] = useState('10');
  const [newPromoMin, setNewPromoMin] = useState('100000');

  // KPIs
  const pendingMoMoCount = orders.filter(
    (o) => o.paymentStatus === 'Pending Verification'
  ).length;
  const unreadMessagesCount = messages.filter((m) => !m.read).length;

  const verifiedRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.paymentStatus === 'Verified' || o.paymentStatus === 'Paid')
        .reduce((s, o) => s + Number(o.totalUgx || 0), 0),
    [orders]
  );
  const pendingMoMoRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.paymentStatus === 'Pending Verification')
        .reduce((s, o) => s + Number(o.totalUgx || 0), 0),
    [orders]
  );
  const avgOrderValue = orders.length
    ? Math.round(orders.reduce((s, o) => s + Number(o.totalUgx || 0), 0) / orders.length)
    : 0;
  const lowStockProducts = useMemo(
    () => products.filter((p) => Number(p.stock || 0) <= 5),
    [products]
  );

  const pipelineCounts = useMemo(() => {
    const stages = ['Pending', 'Confirmed', 'Dispatched', 'Delivered'];
    return stages.map((st) => ({
      stage: st,
      count: orders.filter((o) => (o.status || 'Pending') === st).length
    }));
  }, [orders]);

  // Filtered products
  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (prodCat !== 'All' && p.category !== prodCat) return false;
      if (prodStockFilter === 'Low' && Number(p.stock || 0) > 5) return false;
      if (prodStockFilter === 'Out' && p.inStock) return false;
      if (q && !`${p.name} ${p.sku} ${p.id} ${p.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, prodSearch, prodCat, prodStockFilter]);

  // Filtered orders
  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderFilter === 'Pending Verification' && o.paymentStatus !== 'Pending Verification')
        return false;
      if (orderFilter !== 'All' && orderFilter !== 'Pending Verification' && o.status !== orderFilter)
        return false;
      if (
        q &&
        !`${o.orderNumber} ${o.customer?.name} ${o.customer?.phone} ${o.paymentReference}`
          .toLowerCase()
          .includes(q)
      )
        return false;
      return true;
    });
  }, [orders, orderSearch, orderFilter]);

  // Buyers Directory
  const buyers = useMemo(() => {
    const map = new Map();
    orders.forEach((o) => {
      const key = o.customer?.phone || o.customer?.email || o.customer?.name || 'Guest';
      const prev = map.get(key) || {
        name: o.customer?.name || 'Guest',
        phone: o.customer?.phone || '',
        email: o.customer?.email || '',
        orderCount: 0,
        totalSpent: 0
      };
      prev.orderCount += 1;
      prev.totalSpent += Number(o.totalUgx || 0);
      map.set(key, prev);
    });
    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders]);

  async function handleFileUpload(file, folder, onSuccess) {
    try {
      showToast('Uploading image...', 'info');
      const url = await uploadMediaFile(file, folder);
      onSuccess(url);
      showToast('Image uploaded!');
    } catch (err) {
      showToast(err.message || 'Upload failed.', 'error');
    }
  }

  async function handleSaveProduct(e) {
    e.preventDefault();
    if (!editingProduct) return;
    await saveProduct({
      ...editingProduct,
      priceUgx: Number(editingProduct.priceUgx || 0),
      regularPriceUgx: Number(editingProduct.regularPriceUgx || editingProduct.priceUgx || 0),
      stock: Number(editingProduct.stock || 0),
      inStock: Number(editingProduct.stock || 0) > 0,
      image_urls: editingProduct.image_urls?.length
        ? editingProduct.image_urls
        : ['/images/brand/yebaz-logo.svg']
    });
    setEditingProduct(null);
    showToast('Product saved.');
  }

  async function handleSaveBlog(e) {
    e.preventDefault();
    if (!editingPost) return;
    await saveBlogPost({
      ...editingPost,
      slug: editingPost.slug || slugify(editingPost.title)
    });
    setEditingPost(null);
    showToast('Article saved.');
  }

  async function handleSaveSettings() {
    await updateSettings(settingsDraft);
    showToast('Store settings saved!');
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-950 text-slate-200">
      <div className="p-5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img src="/images/brand/yebaz-logo.svg" alt="Yebaz" className="w-8 h-8 rounded-lg" />
          <div>
            <p className="font-extrabold text-white text-sm leading-none">YEBAZ ADMIN</p>
            <p className="text-[10px] text-sky-400 font-semibold mt-0.5">Kooki Tower Studio</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setSection(id);
              setSidebarOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition ${
              section === id
                ? 'bg-orange-600 text-white shadow'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Icon className="w-4 h-4" />
              {label}
            </span>
            {id === 'orders' && pendingMoMoCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold">
                {pendingMoMoCount}
              </span>
            )}
            {id === 'customers' && unreadMessagesCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-sky-500 text-white text-[10px] font-extrabold">
                {unreadMessagesCount}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-800">
        <Link
          to="/"
          className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Storefront
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="w-64 h-full" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 h-14 bg-slate-950 text-white px-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-1.5 -ml-1.5"
            aria-label="Open admin menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-extrabold text-sm">YEBAZ ADMIN</span>
          <div className="flex items-center gap-2 text-[10px] font-bold">
            <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
              MoMo: {pendingMoMoCount}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-sky-500 text-white">
              Unread: {unreadMessagesCount}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* OVERVIEW */}
          {section === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-extrabold text-slate-950">Dashboard Overview</h1>
                  <p className="text-xs text-slate-500">Live store metrics & pending actions</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSection('products');
                      setEditingProduct({
                        id: `YBZ-SH-${String(products.length + 1).padStart(2, '0')}`,
                        sku: `YBZ-${Date.now().toString().slice(-4)}`,
                        name: '',
                        category: 'Shirts',
                        subcategory: 'Casual Shirts',
                        priceUgx: 85000,
                        regularPriceUgx: 85000,
                        stock: 10,
                        inStock: true,
                        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
                        colors: [{ name: 'Black', hex: '#0F172A' }],
                        description: '',
                        image_urls: ['/images/brand/yebaz-logo.svg'],
                        featured: false,
                        topSelling: false,
                        isNew: true
                      });
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-orange-600 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                  >
                    <Plus className="w-4 h-4" /> Add Product
                  </button>
                </div>
              </div>

              {/* 6 KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { label: 'Verified Revenue', value: formatUGX(verifiedRevenue), tone: 'text-emerald-700' },
                  { label: 'Pending MoMo Revenue', value: formatUGX(pendingMoMoRevenue), tone: 'text-amber-700' },
                  { label: 'Total Orders', value: String(orders.length), tone: 'text-slate-950' },
                  { label: 'Avg. Order Value', value: formatUGX(avgOrderValue), tone: 'text-sky-700' },
                  { label: 'Low Stock Alerts', value: String(lowStockProducts.length), tone: 'text-orange-600' },
                  { label: 'Subscribers / Unread', value: `${subscribers.length} / ${unreadMessagesCount}`, tone: 'text-slate-950' }
                ].map((kpi) => (
                  <div key={kpi.label} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      {kpi.label}
                    </p>
                    <p className={`text-xl sm:text-2xl font-extrabold mt-1 ${kpi.tone}`}>
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Pipeline Bar Chart + Low Stock */}
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="p-5 rounded-2xl bg-white border border-slate-200">
                  <h2 className="text-sm font-extrabold text-slate-950 mb-4">
                    Order Fulfillment Pipeline
                  </h2>
                  <div className="space-y-3">
                    {pipelineCounts.map(({ stage, count }) => {
                      const pct = orders.length ? Math.round((count / orders.length) * 100) : 0;
                      return (
                        <div key={stage}>
                          <div className="flex justify-between text-xs font-bold mb-1">
                            <span className="text-slate-700">{stage}</span>
                            <span className="text-slate-950">{count} ({pct}%)</span>
                          </div>
                          <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-sky-600 rounded-full transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-slate-200">
                  <h2 className="text-sm font-extrabold text-slate-950 mb-4">
                    Low Stock Alerts (1-Tap +10 Restock)
                  </h2>
                  {lowStockProducts.length === 0 ? (
                    <p className="text-xs text-slate-500">All products are well stocked.</p>
                  ) : (
                    <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                      {lowStockProducts.slice(0, 8).map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">{p.name}</p>
                            <p className="text-[11px] text-orange-600 font-semibold">
                              Stock: {p.stock}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              restockProduct(p.id, 10);
                              showToast(`Restocked ${p.name} (+10)`);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-emerald-600 text-white text-[11px] font-bold shrink-0"
                          >
                            +10
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Orders */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-extrabold text-slate-950">Recent Orders</h2>
                  <button
                    type="button"
                    onClick={() => setSection('orders')}
                    className="text-xs font-bold text-sky-700 hover:underline"
                  >
                    Manage All
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="text-xs text-slate-500">No orders placed yet.</p>
                ) : (
                  <div className="space-y-2">
                    {orders.slice(0, 5).map((o) => (
                      <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-slate-100 text-xs">
                        <span className="font-mono font-bold text-slate-950">{o.orderNumber}</span>
                        <span className="text-slate-600">{o.customer?.name}</span>
                        <span className="font-bold text-slate-900">{formatUGX(o.totalUgx)}</span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                          {o.paymentStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PRODUCTS & INVENTORY */}
          {section === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-extrabold text-slate-950">
                  Products & Inventory ({filteredProducts.length})
                </h1>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      downloadCsv(
                        'yebaz-products.csv',
                        ['ID', 'SKU', 'Name', 'Category', 'PriceUGX', 'Stock', 'InStock'],
                        filteredProducts.map((p) => [
                          p.id,
                          p.sku,
                          p.name,
                          p.category,
                          p.priceUgx,
                          p.stock,
                          p.inStock
                        ])
                      )
                    }
                    className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Download className="w-4 h-4" /> Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProduct({
                        id: `YBZ-NEW-${Date.now().toString().slice(-4)}`,
                        sku: `YBZ-${Date.now().toString().slice(-4)}`,
                        name: '',
                        category: 'Shirts',
                        subcategory: 'Casual Shirts',
                        priceUgx: 85000,
                        regularPriceUgx: 85000,
                        stock: 10,
                        inStock: true,
                        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
                        colors: [{ name: 'Black', hex: '#0F172A' }],
                        description: '',
                        image_urls: ['/images/brand/yebaz-logo.svg'],
                        featured: false,
                        topSelling: false,
                        isNew: true
                      })
                    }
                    className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> New Product
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <input
                  type="text"
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  placeholder="Search name, SKU, ID..."
                  className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs focus:border-sky-600 focus:outline-none"
                />
                <select
                  value={prodCat}
                  onChange={(e) => setProdCat(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold"
                >
                  <option value="All">All Categories</option>
                  {YEBAZ_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <select
                  value={prodStockFilter}
                  onChange={(e) => setProdStockFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold"
                >
                  <option value="All">All Stock</option>
                  <option value="Low">Low Stock (≤5)</option>
                  <option value="Out">Out of Stock</option>
                </select>
              </div>

              {/* Create/Edit Modal */}
              {editingProduct && (
                <form
                  onSubmit={handleSaveProduct}
                  className="p-5 sm:p-6 rounded-2xl bg-white border-2 border-slate-900 shadow-lg space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold">
                      {editingProduct.name ? `Edit: ${editingProduct.name}` : 'Create Product'}
                    </h2>
                    <button type="button" onClick={() => setEditingProduct(null)}>
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      value={editingProduct.name}
                      onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                      placeholder="Product Name"
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs sm:col-span-2"
                    />
                    <select
                      value={editingProduct.category}
                      onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                    >
                      {YEBAZ_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      required
                      value={editingProduct.priceUgx}
                      onChange={(e) => setEditingProduct({ ...editingProduct, priceUgx: e.target.value })}
                      placeholder="Price UGX"
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                    <input
                      type="number"
                      value={editingProduct.regularPriceUgx}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, regularPriceUgx: e.target.value })
                      }
                      placeholder="Regular Price UGX"
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                    <input
                      type="number"
                      required
                      value={editingProduct.stock}
                      onChange={(e) => setEditingProduct({ ...editingProduct, stock: e.target.value })}
                      placeholder="Stock qty"
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={editingProduct.description}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, description: e.target.value })
                    }
                    placeholder="Product description..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <div className="flex flex-wrap items-center gap-4">
                    <img
                      src={resolveMediaUrl(editingProduct.image_urls?.[0])}
                      alt="Preview"
                      className="w-16 h-20 rounded-xl object-cover bg-slate-100 border border-slate-200"
                    />
                    <label className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" /> Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleFileUpload(file, '/yebaz/products', (url) =>
                              setEditingProduct((prev) => ({ ...prev, image_urls: [url] }))
                            );
                          }
                        }}
                      />
                    </label>
                    <button
                      type="submit"
                      className="ml-auto px-5 py-2.5 rounded-xl bg-orange-600 text-white text-xs font-bold"
                    >
                      Save Product
                    </button>
                  </div>
                </form>
              )}

              {/* Product List (Responsive Table) */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[780px]">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                    <tr>
                      <th className="p-3">Item</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Price</th>
                      <th className="p-3">Stock</th>
                      <th className="p-3">Placement Toggles</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="p-3">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={resolveMediaUrl(p.image_urls?.[0])}
                              alt={p.name}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = '/images/brand/yebaz-logo.svg';
                              }}
                              className="w-10 h-12 rounded-lg object-cover bg-slate-100 shrink-0"
                            />
                            <div className="min-w-0 max-w-[240px]">
                              <p className="font-bold text-slate-900 truncate">{p.name}</p>
                              <p className="text-[10px] font-mono text-slate-500">{p.sku}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3 font-semibold text-slate-700">{p.category}</td>
                        <td className="p-3 font-extrabold text-slate-900">{formatUGX(p.priceUgx)}</td>
                        <td className="p-3">
                          <span className={`font-bold ${p.stock <= 5 ? 'text-orange-600' : 'text-emerald-700'}`}>
                            {p.stock}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="flex gap-1">
                            {[
                              { flag: 'isNew', label: 'New', on: 'bg-sky-600 text-white' },
                              { flag: 'topSelling', label: 'Top Selling', on: 'bg-orange-600 text-white' },
                              { flag: 'featured', label: 'Featured', on: 'bg-slate-900 text-white' }
                            ].map(({ flag, label, on }) => (
                              <button
                                key={flag}
                                type="button"
                                onClick={() => toggleProductFlag(p.id, flag)}
                                className={`px-2 py-1 rounded-md text-[10px] font-bold transition ${
                                  p[flag] ? on : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                }`}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </td>
                        <td className="p-3 text-right space-x-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingProduct(p)}
                            className="px-2.5 py-1 rounded-lg border border-slate-300 font-bold hover:bg-slate-100"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              deleteProduct(p.id);
                              showToast('Product deleted.');
                            }}
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ORDERS & MOMO VERIFICATION */}
          {section === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-extrabold text-slate-950">
                  Orders & Manual MoMo Verification
                </h1>
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      'yebaz-orders.csv',
                      ['OrderNumber', 'Customer', 'Phone', 'TotalUGX', 'Payment', 'Ref', 'PaymentStatus', 'Status'],
                      filteredOrders.map((o) => [
                        o.orderNumber,
                        o.customer?.name,
                        o.customer?.phone,
                        o.totalUgx,
                        o.paymentMethod,
                        o.paymentReference,
                        o.paymentStatus,
                        o.status
                      ])
                    )
                  }
                  className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" /> Export Orders CSV
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search order #, phone, name, Tx ID..."
                  className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                />
                {['All', 'Pending Verification', 'Pending', 'Confirmed', 'Dispatched', 'Delivered'].map(
                  (f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setOrderFilter(f)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border ${
                        orderFilter === f
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      {f}
                    </button>
                  )
                )}
              </div>

              {filteredOrders.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-sm text-slate-500">
                  No orders match this filter.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredOrders.map((o) => (
                    <div
                      key={o.id}
                      className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-mono font-extrabold text-slate-950">{o.orderNumber}</p>
                          <p className="text-xs text-slate-500">
                            {o.customer?.name} · {o.customer?.phone} · {formatDate(o.createdAt)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-base font-extrabold text-slate-950">{formatUGX(o.totalUgx)}</p>
                          <p className="text-[11px] font-semibold text-slate-500">
                            {o.paymentMethod}{' '}
                            {o.paymentReference && <span className="font-mono text-sky-700">({o.paymentReference})</span>}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            updateOrder(o.id, { paymentStatus: 'Verified', status: 'Confirmed' });
                            showToast(`Approved ${o.orderNumber}`);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateOrder(o.id, { paymentStatus: 'Rejected' });
                            showToast(`Rejected payment for ${o.orderNumber}`, 'error');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold"
                        >
                          Reject
                        </button>
                        <select
                          value={o.status || 'Pending'}
                          onChange={(e) => updateOrder(o.id, { status: e.target.value })}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Dispatched">Dispatched</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                        <a
                          href={buildWhatsAppLink(
                            o.customer?.phone || settings.contact.whatsapp,
                            `Hello ${o.customer?.name}, update on your Yebaz order ${o.orderNumber}: Status is ${o.status}.`
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-lg border border-emerald-500 text-emerald-700 text-xs font-bold inline-flex items-center gap-1"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                        </a>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-bold inline-flex items-center gap-1"
                        >
                          <Printer className="w-3.5 h-3.5" /> Print
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* BANNERS & HERO CMS */}
          {section === 'banners' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-extrabold text-slate-950">Banners & Hero CMS</h1>
                <button
                  type="button"
                  onClick={handleSaveSettings}
                  className="px-5 py-2.5 rounded-xl bg-orange-600 text-white text-xs font-bold"
                >
                  Save All Banners
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-600">
                    Hero Carousel Slides ({settingsDraft.heroSlides.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        heroSlides: [
                          ...prev.heroSlides,
                          {
                            id: `slide-${Date.now()}`,
                            eyebrow: 'NEW DROP',
                            title: 'Fresh Arrivals at Yebaz',
                            subtitle: 'Modern menswear ready at Kooki Tower Shop 417.',
                            primaryCtaLabel: 'Shop Now',
                            primaryCtaLink: '/shop',
                            secondaryCtaLabel: 'Contact Us',
                            secondaryCtaLink: '/contact',
                            image: '/images/brand/yebaz-logo.svg'
                          }
                        ]
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold"
                  >
                    + Add Slide
                  </button>
                </div>

                {settingsDraft.heroSlides.map((slide, idx) => (
                  <div key={slide.id} className="p-4 rounded-2xl bg-white border border-slate-200 grid md:grid-cols-12 gap-4">
                    <div className="md:col-span-3 space-y-2">
                      <img
                        src={resolveMediaUrl(slide.image)}
                        alt={slide.title}
                        className="w-full aspect-[4/5] rounded-xl object-cover bg-slate-100"
                      />
                      <label className="block text-center py-2 rounded-lg bg-slate-900 text-white text-[11px] font-bold cursor-pointer">
                        Upload Slide Photo
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              handleFileUpload(f, '/yebaz/hero', (url) => {
                                const next = [...settingsDraft.heroSlides];
                                next[idx] = { ...slide, image: url };
                                setSettingsDraft({ ...settingsDraft, heroSlides: next });
                              });
                            }
                          }}
                        />
                      </label>
                    </div>
                    <div className="md:col-span-9 space-y-2.5">
                      <div className="flex justify-between">
                        <span className="text-xs font-extrabold text-sky-700">Slide {idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setSettingsDraft({
                              ...settingsDraft,
                              heroSlides: settingsDraft.heroSlides.filter((_, i) => i !== idx)
                            })
                          }
                          className="text-xs text-red-600 font-bold"
                        >
                          Remove
                        </button>
                      </div>
                      <input
                        type="text"
                        value={slide.eyebrow}
                        onChange={(e) => {
                          const next = [...settingsDraft.heroSlides];
                          next[idx] = { ...slide, eyebrow: e.target.value };
                          setSettingsDraft({ ...settingsDraft, heroSlides: next });
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                        placeholder="Eyebrow"
                      />
                      <input
                        type="text"
                        value={slide.title}
                        onChange={(e) => {
                          const next = [...settingsDraft.heroSlides];
                          next[idx] = { ...slide, title: e.target.value };
                          setSettingsDraft({ ...settingsDraft, heroSlides: next });
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                        placeholder="Headline"
                      />
                      <textarea
                        rows={2}
                        value={slide.subtitle}
                        onChange={(e) => {
                          const next = [...settingsDraft.heroSlides];
                          next[idx] = { ...slide, subtitle: e.target.value };
                          setSettingsDraft({ ...settingsDraft, heroSlides: next });
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                        placeholder="Subtitle"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-600">
                  3 Homepage Promo Banners
                </h2>
                <div className="grid md:grid-cols-3 gap-4">
                  {settingsDraft.promoBanners.map((b, idx) => (
                    <div key={b.id} className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2.5">
                      <img
                        src={resolveMediaUrl(b.image)}
                        alt={b.title}
                        className="w-full aspect-[4/3] rounded-xl object-cover bg-slate-100"
                      />
                      <label className="block text-center py-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-bold cursor-pointer">
                        Upload Banner Photo
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              handleFileUpload(f, '/yebaz/banners', (url) => {
                                const next = [...settingsDraft.promoBanners];
                                next[idx] = { ...b, image: url };
                                setSettingsDraft({ ...settingsDraft, promoBanners: next });
                              });
                            }
                          }}
                        />
                      </label>
                      <input
                        type="text"
                        value={b.title}
                        onChange={(e) => {
                          const next = [...settingsDraft.promoBanners];
                          next[idx] = { ...b, title: e.target.value };
                          setSettingsDraft({ ...settingsDraft, promoBanners: next });
                        }}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                      />
                      <input
                        type="text"
                        value={b.description}
                        onChange={(e) => {
                          const next = [...settingsDraft.promoBanners];
                          next[idx] = { ...b, description: e.target.value };
                          setSettingsDraft({ ...settingsDraft, promoBanners: next });
                        }}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* BLOG CMS */}
          {section === 'blog' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-extrabold text-slate-950">Blog CMS</h1>
                <button
                  type="button"
                  onClick={() =>
                    setEditingPost({
                      id: `blog-${Date.now()}`,
                      title: '',
                      slug: '',
                      category: 'Style Guide',
                      excerpt: '',
                      content: '',
                      coverImage: '/images/shirts/ybz-sh-01.png',
                      author: 'Yebaz Editorial',
                      published: true
                    })
                  }
                  className="px-4 py-2 rounded-xl bg-orange-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> New Article
                </button>
              </div>

              {editingPost && (
                <form onSubmit={handleSaveBlog} className="p-5 rounded-2xl bg-white border-2 border-slate-900 space-y-3">
                  <div className="flex justify-between">
                    <h2 className="font-extrabold text-sm">Article Editor</h2>
                    <button type="button" onClick={() => setEditingPost(null)}><X className="w-4 h-4" /></button>
                  </div>
                  <input
                    type="text"
                    required
                    value={editingPost.title}
                    onChange={(e) => setEditingPost({ ...editingPost, title: e.target.value })}
                    placeholder="Title"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={editingPost.category}
                      onChange={(e) => setEditingPost({ ...editingPost, category: e.target.value })}
                      placeholder="Category"
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                    <label className="flex items-center gap-2 text-xs font-bold">
                      <input
                        type="checkbox"
                        checked={editingPost.published}
                        onChange={(e) => setEditingPost({ ...editingPost, published: e.target.checked })}
                      />
                      Published
                    </label>
                  </div>
                  <textarea
                    rows={2}
                    value={editingPost.excerpt}
                    onChange={(e) => setEditingPost({ ...editingPost, excerpt: e.target.value })}
                    placeholder="Short excerpt..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <textarea
                    rows={6}
                    value={editingPost.content}
                    onChange={(e) => setEditingPost({ ...editingPost, content: e.target.value })}
                    placeholder="Article body..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <div className="flex items-center gap-3">
                    <label className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" /> Cover Photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            handleFileUpload(f, '/yebaz/blog', (url) =>
                              setEditingPost((prev) => ({ ...prev, coverImage: url }))
                            );
                          }
                        }}
                      />
                    </label>
                    <button type="submit" className="ml-auto px-5 py-2 rounded-xl bg-orange-600 text-white text-xs font-bold">
                      Save Article
                    </button>
                  </div>
                </form>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                {blogPosts.map((post) => (
                  <div key={post.id} className="p-4 rounded-2xl bg-white border border-slate-200 flex gap-3">
                    <img
                      src={resolveMediaUrl(post.coverImage)}
                      alt={post.title}
                      className="w-20 h-20 rounded-xl object-cover bg-slate-100 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm text-slate-900 truncate">{post.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {post.category} · {post.published ? 'Published' : 'Draft'}
                      </p>
                      <div className="mt-2 flex gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingPost(post)}
                          className="px-2.5 py-1 rounded-lg border border-slate-300 text-[11px] font-bold"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteBlogPost(post.id);
                            showToast('Article deleted.');
                          }}
                          className="px-2.5 py-1 rounded-lg text-red-600 text-[11px] font-bold"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SETTINGS & PAY */}
          {section === 'settings' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-extrabold text-slate-950">Settings & Payments</h1>
                <button
                  type="button"
                  onClick={handleSaveSettings}
                  className="px-5 py-2.5 rounded-xl bg-orange-600 text-white text-xs font-bold"
                >
                  Save Settings
                </button>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
                <h2 className="text-sm font-extrabold">Announcement Bar</h2>
                <label className="flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={settingsDraft.announcementEnabled}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, announcementEnabled: e.target.checked })
                    }
                  />
                  Show Announcement Bar
                </label>
                <input
                  type="text"
                  value={settingsDraft.announcementText}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, announcementText: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
                <h2 className="text-sm font-extrabold">Mobile Money Merchant Codes</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">MTN MoMo Code</label>
                    <input
                      type="text"
                      value={settingsDraft.payments.mtnCode}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          payments: { ...settingsDraft.payments, mtnCode: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Airtel Money Code</label>
                    <input
                      type="text"
                      value={settingsDraft.payments.airtelCode}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          payments: { ...settingsDraft.payments, airtelCode: e.target.value }
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
                <h2 className="text-sm font-extrabold">Contact Details</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={settingsDraft.contact.phone}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        contact: { ...settingsDraft.contact, phone: e.target.value }
                      })
                    }
                    placeholder="Phone"
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    type="email"
                    value={settingsDraft.contact.email}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        contact: { ...settingsDraft.contact, email: e.target.value }
                      })
                    }
                    placeholder="Email"
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    type="text"
                    value={settingsDraft.contact.address}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        contact: { ...settingsDraft.contact, address: e.target.value }
                      })
                    }
                    placeholder="Address"
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs sm:col-span-2"
                  />
                  <input
                    type="text"
                    value={settingsDraft.contact.hours}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        contact: { ...settingsDraft.contact, hours: e.target.value }
                      })
                    }
                    placeholder="Opening Hours"
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs sm:col-span-2"
                  />
                </div>
              </div>

              {/* Delivery Zones */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
                <h2 className="text-sm font-extrabold">Delivery Zones</h2>
                <div className="space-y-2">
                  {settingsDraft.deliveryZones.map((z, idx) => (
                    <div key={z.id} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                      <span className="font-bold">{z.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold">{formatUGX(z.feeUgx)}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setSettingsDraft({
                              ...settingsDraft,
                              deliveryZones: settingsDraft.deliveryZones.filter((_, i) => i !== idx)
                            })
                          }
                          className="text-red-600 font-bold"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={newZoneName}
                    onChange={(e) => setNewZoneName(e.target.value)}
                    placeholder="New zone name"
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    type="number"
                    value={newZoneFee}
                    onChange={(e) => setNewZoneFee(e.target.value)}
                    placeholder="Fee UGX"
                    className="w-28 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newZoneName.trim()) return;
                      setSettingsDraft({
                        ...settingsDraft,
                        deliveryZones: [
                          ...settingsDraft.deliveryZones,
                          { id: `zone-${Date.now()}`, name: newZoneName.trim(), eta: '1–2 days', feeUgx: Number(newZoneFee || 0) }
                        ]
                      });
                      setNewZoneName('');
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                  >
                    Add Zone
                  </button>
                </div>
              </div>

              {/* Promo Codes */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
                <h2 className="text-sm font-extrabold">Promo Codes</h2>
                <div className="space-y-2">
                  {settingsDraft.promoCodes.map((p, idx) => (
                    <div key={p.code} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                      <span className="font-mono font-extrabold text-sky-700">{p.code}</span>
                      <span>{p.discountPercent}% off over {formatUGX(p.minOrderUgx)}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSettingsDraft({
                            ...settingsDraft,
                            promoCodes: settingsDraft.promoCodes.filter((_, i) => i !== idx)
                          })
                        }
                        className="text-red-600 font-bold"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={newPromoCode}
                    onChange={(e) => setNewPromoCode(e.target.value)}
                    placeholder="CODE"
                    className="w-28 px-3 py-2 rounded-xl border border-slate-300 text-xs uppercase font-mono"
                  />
                  <input
                    type="number"
                    value={newPromoPct}
                    onChange={(e) => setNewPromoPct(e.target.value)}
                    placeholder="%"
                    className="w-20 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    type="number"
                    value={newPromoMin}
                    onChange={(e) => setNewPromoMin(e.target.value)}
                    placeholder="Min UGX"
                    className="w-28 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newPromoCode.trim()) return;
                      setSettingsDraft({
                        ...settingsDraft,
                        promoCodes: [
                          ...settingsDraft.promoCodes,
                          {
                            code: newPromoCode.trim().toUpperCase(),
                            discountPercent: Number(newPromoPct || 10),
                            minOrderUgx: Number(newPromoMin || 0),
                            active: true
                          }
                        ]
                      });
                      setNewPromoCode('');
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                  >
                    Add Promo
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* CUSTOMERS & INBOX */}
          {section === 'customers' && (
            <div className="space-y-6">
              <h1 className="text-2xl font-extrabold text-slate-950">Customers & Inbox</h1>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
                <h2 className="text-sm font-extrabold">Buyers Directory ({buyers.length})</h2>
                {buyers.length === 0 ? (
                  <p className="text-xs text-slate-500">Customer spending aggregates appear here after orders.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 text-slate-500 uppercase">
                        <tr>
                          <th className="py-2">Name</th>
                          <th className="py-2">Phone</th>
                          <th className="py-2">Orders</th>
                          <th className="py-2 text-right">Total Spent</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {buyers.map((b, i) => (
                          <tr key={i}>
                            <td className="py-2 font-bold">{b.name}</td>
                            <td className="py-2 text-slate-600">{b.phone}</td>
                            <td className="py-2">{b.orderCount}</td>
                            <td className="py-2 text-right font-extrabold">{formatUGX(b.totalSpent)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
                <h2 className="text-sm font-extrabold flex items-center gap-2">
                  <Inbox className="w-4 h-4 text-sky-600" />
                  Contact & Team Chat Inbox ({messages.length})
                </h2>
                {messages.length === 0 ? (
                  <p className="text-xs text-slate-500">No messages yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={`p-3.5 rounded-xl border ${
                          m.read ? 'bg-slate-50 border-slate-200' : 'bg-sky-50/60 border-sky-300'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-extrabold text-slate-900">
                            {m.name} {m.phone && <span className="text-slate-500 font-normal">({m.phone})</span>}
                          </span>
                          <span className="text-[10px] font-bold uppercase text-sky-700">{m.source}</span>
                        </div>
                        <p className="text-xs text-slate-700 mb-2">{m.message}</p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => toggleMessageRead(m.id)}
                            className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[10px] font-bold"
                          >
                            Mark {m.read ? 'Unread' : 'Read'}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteMessage(m.id)}
                            className="px-2.5 py-1 rounded-lg text-red-600 text-[10px] font-bold"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold">Newsletter Subscribers ({subscribers.length})</h2>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCsv(
                        'yebaz-newsletter.csv',
                        ['Email', 'Joined'],
                        subscribers.map((s) => [s.email, formatDate(s.createdAt)])
                      )
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> Export CSV
                  </button>
                </div>
                {subscribers.length === 0 ? (
                  <p className="text-xs text-slate-500">No subscribers yet.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {subscribers.map((s) => (
                      <span key={s.id} className="px-3 py-1 rounded-full bg-slate-100 text-xs font-semibold">
                        {s.email}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
