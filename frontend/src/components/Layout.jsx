import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Grid2x2,
  Heart,
  Home,
  Menu,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  User,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { resolveMediaUrl } from '../config/media.js';
import { buildWhatsAppLink, formatUGX } from '../utils/format.js';
import YebazAssistant from './YebazAssistant.jsx';

export default function Layout({ children }) {
  const { user, isAdmin } = useAuth();
  const {
    items,
    itemCount,
    subtotalUgx,
    wishlist,
    drawerOpen,
    setDrawerOpen,
    updateQty,
    removeItem,
    toast
  } = useCart();
  const { settings } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const threshold = Number(settings.freeDeliveryThresholdUgx || 150000);
  const remainingForFree = Math.max(0, threshold - subtotalUgx);
  const progressPct = Math.min(100, Math.round((subtotalUgx / threshold) * 100));

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Shop', to: '/shop' },
    { label: 'Shirts', to: '/shop?category=Shirts' },
    { label: 'Polos & Tees', to: '/shop?category=Polos%20%26%20Tees' },
    { label: 'Footwear', to: '/shop?category=Footwear' },
    { label: 'About', to: '/about' },
    { label: 'Blog', to: '/blog' },
    { label: 'Contact', to: '/contact' }
  ];

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Announcement Bar */}
      {settings.announcementEnabled && (
        <div className="bg-slate-900 text-white text-[11px] sm:text-xs no-print">
          <div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium text-slate-100 truncate">
              {settings.announcementText}
            </p>
            <div className="hidden md:flex items-center gap-4 text-slate-300 shrink-0">
              <a
                href={buildWhatsAppLink(settings.contact.whatsapp)}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition"
              >
                WhatsApp {settings.contact.phone}
              </a>
              <Link to="/track" className="hover:text-white transition">
                Track Order
              </Link>
              {isAdmin ? (
                <Link to="/admin" className="text-orange-400 font-bold hover:text-orange-300">
                  Admin Panel
                </Link>
              ) : user ? (
                <Link to="/account" className="hover:text-white transition">
                  My Account
                </Link>
              ) : (
                <Link to="/auth" className="hover:text-white transition">
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sticky Header */}
      <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 no-print">
        <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between gap-3">
          {/* Left: Mobile Menu + Brand */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-700 hover:text-slate-950"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <img
                src="/images/brand/yebaz-logo.jpg"
                alt="Yebaz"
                className="w-9 h-9 rounded-xl"
              />
              <div className="leading-none">
                <span className="block text-lg font-extrabold tracking-tight text-slate-950">
                  YEBAZ
                </span>
                <span className="hidden sm:block text-[9px] font-bold uppercase tracking-[0.2em] text-sky-700">
                  Kampala Menswear
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-5">
            {navLinks.map((link) => {
              const active =
                link.to === '/'
                  ? location.pathname === '/'
                  : location.pathname + location.search === link.to;
              return (
                <Link
                  key={link.label}
                  to={link.to}
                  className={`text-sm font-semibold transition ${
                    active ? 'text-sky-700' : 'text-slate-700 hover:text-slate-950'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition"
              aria-label="Toggle search"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              to="/account?tab=wishlist"
              className="relative p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition hidden sm:flex"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-orange-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              to={user ? '/account' : '/auth'}
              className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition hidden sm:flex"
              aria-label="Account"
            >
              <User className="w-5 h-5" />
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-orange-400" />
                Admin
              </Link>
            )}

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative p-2 rounded-xl text-slate-900 hover:bg-slate-100 transition"
              aria-label="Open bag"
            >
              <ShoppingBag className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-orange-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Inline Search Toggle Bar */}
        {searchOpen && (
          <div className="bg-white border-b border-slate-200 shadow-lg px-4 py-3">
            <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto flex gap-2">
              <div className="flex-1 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search shirts, polos, loafers, sneakers, jackets..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:border-sky-600 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-slate-900 hover:bg-orange-600 text-white text-sm font-bold rounded-xl transition"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-300 pb-16 lg:pb-0 no-print">
        <div className="max-w-7xl mx-auto px-4 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <img src="/images/brand/yebaz-logo.jpg" alt="Yebaz" className="w-9 h-9 rounded-xl" />
              <span className="text-xl font-extrabold text-white tracking-tight">YEBAZ</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Modern men's casual, smart-casual, and streetwear in Kampala, Uganda.
            </p>
            <div className="space-y-1.5 text-xs text-slate-300">
              <p>{settings.contact.address}</p>
              <p>{settings.contact.hours}</p>
              <p className="font-semibold text-white">{settings.contact.phone}</p>
              <p>{settings.contact.email}</p>
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Shop Categories
            </h4>
            <ul className="space-y-2.5 text-sm">
              {['Shirts', 'Polos & Tees', 'Sweaters & Jackets', 'Bottoms', 'Footwear', 'Accessories'].map(
                (cat) => (
                  <li key={cat}>
                    <Link
                      to={`/shop?category=${encodeURIComponent(cat)}`}
                      className="text-slate-400 hover:text-white transition"
                    >
                      {cat}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Customer Care
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/track" className="text-slate-400 hover:text-white transition">
                  Track Order
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-slate-400 hover:text-white transition">
                  About Yebaz
                </Link>
              </li>
              <li>
                <Link to="/blog" className="text-slate-400 hover:text-white transition">
                  Style Journal
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-slate-400 hover:text-white transition">
                  Contact & Showroom
                </Link>
              </li>
              <li>
                <Link to="/account" className="text-slate-400 hover:text-white transition">
                  My Account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              Payments Accepted
            </h4>
            <div className="flex flex-wrap gap-2 mb-5">
              <span className="px-3 py-1.5 rounded-lg bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-bold">
                MTN MoMo
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-bold">
                Airtel Money
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-300 text-xs font-bold">
                Card on Pickup
              </span>
            </div>
            <a
              href={buildWhatsAppLink(settings.contact.whatsapp, 'Hello Yebaz!')}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold transition"
            >
              Chat on WhatsApp
            </a>
            <div className="flex items-center gap-4 mt-4 text-xs text-slate-400">
              <a href={settings.contact.instagram} target="_blank" rel="noreferrer" className="hover:text-white">
                Instagram
              </a>
              <a href={settings.contact.tiktok} target="_blank" rel="noreferrer" className="hover:text-white">
                TikTok
              </a>
              <a href={settings.contact.threads} target="_blank" rel="noreferrer" className="hover:text-white">
                Threads
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800">
          <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} Yebaz Menswear · Kooki Tower, Kampala, Uganda. All rights reserved.</p>
            <p>All prices in UGX</p>
          </div>
        </div>
      </footer>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-72 max-w-[85vw] h-full bg-white shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <span className="font-extrabold text-lg text-slate-950">YEBAZ</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-slate-100"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/track"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-slate-100"
              >
                Track Order
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-bold text-orange-600 hover:bg-orange-50"
                >
                  Admin Panel
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Cart Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] flex justify-end no-print"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-slate-900" />
                <h2 className="text-base font-extrabold text-slate-900">
                  Your Bag ({itemCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-600"
                aria-label="Close bag"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Kampala Delivery Progress Bar */}
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-200">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1.5">
                <Truck className="w-4 h-4 text-sky-600" />
                {remainingForFree === 0 ? (
                  <span className="text-emerald-700">
                    You unlocked FREE Kampala delivery!
                  </span>
                ) : (
                  <span>
                    Add <strong>{formatUGX(remainingForFree)}</strong> more for free Kampala delivery
                  </span>
                )}
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-600 rounded-full transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-12 h-12 text-slate-300 mb-3" />
                  <p className="text-sm font-bold text-slate-900 mb-1">Your bag is empty</p>
                  <p className="text-xs text-slate-500 mb-5">
                    Explore shirts, polos, tees, bottoms, and footwear.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setDrawerOpen(false)}
                    className="px-5 py-2.5 bg-slate-900 hover:bg-orange-600 text-white text-xs font-bold rounded-xl transition"
                  >
                    Start Shopping
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.key} className="flex gap-3.5 pb-4 border-b border-slate-100">
                    <img
                      src={resolveMediaUrl(item.image)}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/images/brand/yebaz-logo.jpg';
                      }}
                      className="w-20 h-24 rounded-xl object-cover bg-slate-100 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
                        {item.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Size: {item.size} · Color: {item.color}
                      </p>
                      <p className="text-sm font-extrabold text-slate-900 mt-1">
                        {formatUGX(item.priceUgx)}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center border border-slate-200 rounded-lg">
                          <button
                            type="button"
                            onClick={() => updateQty(item.key, item.qty - 1)}
                            className="p-1.5 text-slate-600 hover:text-slate-950"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-bold">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.key, item.qty + 1)}
                            className="p-1.5 text-slate-600 hover:text-slate-950"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          className="p-1.5 text-slate-400 hover:text-red-600 transition"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 font-medium">Subtotal</span>
                  <span className="text-lg font-extrabold text-slate-950">
                    {formatUGX(subtotalUgx)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Promo codes & delivery zones applied at checkout.
                </p>
                <Link
                  to="/checkout"
                  onClick={() => setDrawerOpen(false)}
                  className="block w-full py-3 bg-orange-600 hover:bg-orange-700 text-white text-center text-sm font-bold rounded-xl shadow-lg shadow-orange-600/20 transition"
                >
                  Proceed to Checkout
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sticky Mobile Bottom Navbar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 items-center no-print">
        <Link
          to="/"
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold ${
            location.pathname === '/' ? 'text-sky-700' : 'text-slate-600'
          }`}
        >
          <Home className="w-5 h-5" />
          Home
        </Link>
        <Link
          to="/shop"
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold ${
            location.pathname.startsWith('/shop') ? 'text-sky-700' : 'text-slate-600'
          }`}
        >
          <Grid2x2 className="w-5 h-5" />
          Categories
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-slate-600"
        >
          <ShoppingBag className="w-5 h-5" />
          {itemCount > 0 && (
            <span className="absolute top-0 right-4 min-w-[16px] h-4 px-1 rounded-full bg-orange-600 text-white text-[9px] font-bold flex items-center justify-center">
              {itemCount}
            </span>
          )}
          Cart
        </button>
        <Link
          to="/account?tab=wishlist"
          className="relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-slate-600"
        >
          <Heart className="w-5 h-5" />
          {wishlist.length > 0 && (
            <span className="absolute top-0 right-4 min-w-[16px] h-4 px-1 rounded-full bg-sky-600 text-white text-[9px] font-bold flex items-center justify-center">
              {wishlist.length}
            </span>
          )}
          Wishlist
        </Link>
        <Link
          to={user ? '/account' : '/auth'}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold ${
            location.pathname.startsWith('/account') || location.pathname.startsWith('/auth')
              ? 'text-sky-700'
              : 'text-slate-600'
          }`}
        >
          <User className="w-5 h-5" />
          Account
        </Link>
      </nav>

      {/* Toast Notification (bottom-left, clear of bottom nav and assistant buttons) */}
      {toast && (
        <div
          className={`fixed bottom-20 lg:bottom-5 left-4 z-50 px-4 py-2.5 rounded-xl shadow-xl text-xs font-bold text-white flex items-center gap-2 no-print ${
            toast.type === 'error'
              ? 'bg-red-600'
              : toast.type === 'info'
              ? 'bg-sky-700'
              : 'bg-slate-900 border border-slate-700'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Floating WhatsApp + RAG Assistant */}
      <YebazAssistant />
    </div>
  );
}
