import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Heart, LogOut, MapPin, Package, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { formatDate, formatUGX } from '../utils/format.js';
import ProductCard from '../components/ProductCard.jsx';

export default function Account() {
  const { user, profile, isAdmin, logout, updateUserProfile } = useAuth();
  const { wishlist, showToast } = useCart();
  const { orders, products } = useStore();
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState(searchParams.get('tab') || 'orders');
  const [name, setName] = useState(profile?.name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [newAddress, setNewAddress] = useState('');

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t) setTab(t);
  }, [searchParams]);

  useEffect(() => {
    setName(profile?.name || user?.displayName || '');
    setPhone(profile?.phone || '');
  }, [profile, user]);

  const myOrders = isAdmin
    ? orders
    : orders.filter((o) => o.userId === user?.uid || o.customer?.email === user?.email);

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));
  const savedAddresses = profile?.addresses || [];

  async function saveProfile(e) {
    e.preventDefault();
    await updateUserProfile({ name, phone });
    showToast('Profile updated.');
  }

  async function addAddress(e) {
    e.preventDefault();
    if (!newAddress.trim()) return;
    await updateUserProfile({ addresses: [...savedAddresses, newAddress.trim()] });
    setNewAddress('');
    showToast('Address saved.');
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-sky-700 mb-1">
            My Account
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
            Hello, {profile?.name || user?.displayName || 'Customer'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">{profile?.email || user?.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin && (
            <Link
              to="/admin"
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-orange-600 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
            >
              <ShieldCheck className="w-4 h-4 text-orange-400" />
              Admin Panel
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {[
          { id: 'orders', label: 'Orders', icon: Package },
          { id: 'wishlist', label: `Wishlist (${wishlistedProducts.length})`, icon: Heart },
          { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
          { id: 'profile', label: 'Profile', icon: User }
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition ${
              tab === id
                ? 'bg-slate-900 border-slate-900 text-white'
                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="space-y-4">
          {myOrders.length === 0 ? (
            <div className="p-12 text-center rounded-2xl border border-slate-200 bg-slate-50">
              <p className="text-sm font-bold text-slate-900 mb-1">No orders yet</p>
              <p className="text-xs text-slate-500 mb-4">When you place a YBZ order, it will appear here.</p>
              <Link to="/shop" className="px-5 py-2.5 rounded-xl bg-orange-600 text-white text-xs font-bold">
                Start Shopping
              </Link>
            </div>
          ) : (
            myOrders.map((o) => (
              <div
                key={o.id}
                className="p-5 rounded-2xl border border-slate-200 bg-white flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <p className="font-mono font-extrabold text-slate-950">{o.orderNumber}</p>
                  <p className="text-xs text-slate-500">
                    {formatDate(o.createdAt)} · {(o.items || []).length} item(s) · {o.paymentMethod}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-full bg-sky-100 text-sky-800 text-[11px] font-bold">
                    {o.status}
                  </span>
                  <span className="text-sm font-extrabold text-slate-950">{formatUGX(o.totalUgx)}</span>
                  <Link
                    to={`/track?order=${encodeURIComponent(o.orderNumber)}`}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold hover:bg-slate-50"
                  >
                    Track
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'wishlist' && (
        wishlistedProducts.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border border-slate-200 bg-slate-50">
            <p className="text-sm font-bold text-slate-900 mb-1">Your wishlist is empty</p>
            <Link to="/shop" className="text-xs font-bold text-sky-700 hover:underline">
              Explore the collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {wishlistedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )
      )}

      {tab === 'addresses' && (
        <div className="max-w-lg space-y-4">
          <form onSubmit={addAddress} className="flex gap-2">
            <input
              type="text"
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
              placeholder="Add delivery address or landmark..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-sky-600 focus:outline-none"
            />
            <button type="submit" className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold">
              Add
            </button>
          </form>
          {savedAddresses.length === 0 ? (
            <p className="text-xs text-slate-500">No saved addresses yet.</p>
          ) : (
            <ul className="space-y-2">
              {savedAddresses.map((addr, i) => (
                <li key={i} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium">
                  {addr}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === 'profile' && (
        <form onSubmit={saveProfile} className="max-w-md space-y-4 p-6 rounded-2xl border border-slate-200 bg-slate-50">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:border-sky-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Phone / WhatsApp</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:border-sky-600 focus:outline-none"
            />
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold">
            Save Changes
          </button>
        </form>
      )}
    </div>
  );
}
