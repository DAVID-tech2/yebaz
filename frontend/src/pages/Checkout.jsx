import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Copy, MessageCircle, Printer, ShieldCheck, Tag } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { buildWhatsAppLink, formatUGX, generateOrderNumber } from '../utils/format.js';
import { resolveMediaUrl } from '../config/media.js';

export default function Checkout() {
  const { user, profile } = useAuth();
  const { items, subtotalUgx, clearCart, showToast } = useCart();
  const { settings, createOrder } = useStore();

  const zones = settings.deliveryZones || [];
  const defaultZone = zones.find((z) => z.isDefault) || zones[0];

  const [name, setName] = useState(profile?.name || user?.displayName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [email, setEmail] = useState(profile?.email || user?.email || '');
  const [address, setAddress] = useState('');
  const [zoneId, setZoneId] = useState(defaultZone?.id || 'pickup');
  const [paymentMethod, setPaymentMethod] = useState('MTN MoMo');
  const [paymentReference, setPaymentReference] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const selectedZone = zones.find((z) => z.id === zoneId) || defaultZone;
  const discountUgx = appliedPromo
    ? Math.round((subtotalUgx * Number(appliedPromo.discountPercent || 0)) / 100)
    : 0;
  const deliveryFeeUgx =
    selectedZone?.freeOverUgx && subtotalUgx >= selectedZone.freeOverUgx
      ? 0
      : Number(selectedZone?.feeUgx || 0);
  const totalUgx = Math.max(0, subtotalUgx - discountUgx + deliveryFeeUgx);

  function applyPromoCode() {
    const code = promoInput.trim().toUpperCase();
    const match = (settings.promoCodes || []).find(
      (p) => p.active !== false && p.code?.toUpperCase() === code
    );
    if (!match) {
      showToast('Invalid or expired promo code.', 'error');
      return;
    }
    if (subtotalUgx < Number(match.minOrderUgx || 0)) {
      showToast(`Minimum order for ${match.code} is ${formatUGX(match.minOrderUgx)}.`, 'error');
      return;
    }
    setAppliedPromo(match);
    showToast(`Promo ${match.code} applied (${match.discountPercent}% off)!`);
  }

  function copyCode(text, label) {
    navigator.clipboard?.writeText(text).catch(() => {});
    showToast(`Copied ${label}`);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (items.length === 0) return;
    if (paymentMethod !== 'Card on Pickup' && !paymentReference.trim()) {
      showToast('Please enter your Mobile Money Transaction ID / Reference.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const orderNumber = generateOrderNumber();
      const created = await createOrder({
        orderNumber,
        customer: {
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          address: address.trim() || selectedZone?.name || 'Kooki Tower Pickup'
        },
        items: items.map((i) => ({
          productId: i.productId,
          sku: i.sku,
          name: i.name,
          size: i.size,
          color: i.color,
          priceUgx: i.priceUgx,
          qty: i.qty,
          image: i.image
        })),
        deliveryZone: selectedZone,
        paymentMethod,
        paymentReference: paymentReference.trim(),
        promoCode: appliedPromo?.code || '',
        subtotalUgx,
        discountUgx,
        deliveryFeeUgx,
        totalUgx
      });
      setReceipt(created);
      clearCart();
      showToast(`Order ${orderNumber} placed!`);
    } catch (err) {
      showToast(err.message || 'Could not place order. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (receipt) {
    const waText = `Hello Yebaz! I just placed order *${receipt.orderNumber}* for *${formatUGX(receipt.totalUgx)}* via *${receipt.paymentMethod}*${receipt.paymentReference ? ` (Ref: ${receipt.paymentReference})` : ''}. Please confirm.`;
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8 print-only-full">
          <div className="text-center pb-6 border-b border-slate-200">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-sky-700">
              Yebaz Order Receipt
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 mt-1">
              {receipt.orderNumber}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {receipt.paymentStatus} · {receipt.status}
            </p>
          </div>

          <div className="py-5 space-y-2 text-sm border-b border-slate-200">
            <div className="flex justify-between"><span className="text-slate-500">Customer</span><span className="font-bold">{receipt.customer?.name}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Phone</span><span className="font-bold">{receipt.customer?.phone}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Delivery</span><span className="font-bold text-right">{receipt.deliveryZone?.name}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Payment</span><span className="font-bold">{receipt.paymentMethod}</span></div>
            {receipt.paymentReference && (
              <div className="flex justify-between"><span className="text-slate-500">Tx Ref</span><span className="font-mono font-bold text-sky-700">{receipt.paymentReference}</span></div>
            )}
          </div>

          <div className="py-5 space-y-2.5 border-b border-slate-200">
            {(receipt.items || []).map((it, idx) => (
              <div key={idx} className="flex justify-between text-sm">
                <span className="text-slate-700">
                  {it.qty}× {it.name} <span className="text-slate-400">({it.size}, {it.color})</span>
                </span>
                <span className="font-bold">{formatUGX(it.priceUgx * it.qty)}</span>
              </div>
            ))}
          </div>

          <div className="py-5 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600"><span>Subtotal</span><span>{formatUGX(receipt.subtotalUgx)}</span></div>
            {receipt.discountUgx > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold"><span>Discount ({receipt.promoCode})</span><span>-{formatUGX(receipt.discountUgx)}</span></div>
            )}
            <div className="flex justify-between text-slate-600"><span>Delivery</span><span>{receipt.deliveryFeeUgx === 0 ? 'FREE' : formatUGX(receipt.deliveryFeeUgx)}</span></div>
            <div className="flex justify-between text-lg font-extrabold text-slate-950 pt-2 border-t border-slate-200">
              <span>Total</span>
              <span>{formatUGX(receipt.totalUgx)}</span>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-2.5 pt-3 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="py-2.5 px-4 rounded-xl border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-slate-50"
            >
              <Printer className="w-4 h-4" /> Print Receipt
            </button>
            <Link
              to={`/track?order=${encodeURIComponent(receipt.orderNumber)}`}
              className="py-2.5 px-4 rounded-xl bg-slate-900 text-white text-xs font-bold text-center hover:bg-slate-800"
            >
              Track Order Status
            </Link>
            <a
              href={buildWhatsAppLink(settings.contact.whatsapp, waText)}
              target="_blank"
              rel="noreferrer"
              className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" /> Confirm WhatsApp
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-slate-950 mb-2">Your bag is empty</h1>
        <p className="text-sm text-slate-500 mb-6">
          Add items to your bag before checking out.
        </p>
        <Link
          to="/shop"
          className="inline-block px-6 py-3 rounded-xl bg-orange-600 text-white text-sm font-bold hover:bg-orange-700"
        >
          Browse Menswear
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 lg:py-12">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-sky-700 mb-1">
          Secure Checkout
        </p>
        <h1 className="text-3xl font-extrabold text-slate-950">Complete Your Order</h1>
      </div>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-8">
        {/* Left 3 Steps */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Contact Info */}
          <div className="p-6 rounded-2xl border border-slate-200 bg-white space-y-4">
            <h2 className="text-base font-extrabold text-slate-950">
              1. Contact Information
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. David Okello"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:border-sky-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+256 7XX XXX XXX"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:border-sky-600 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email (for receipt)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:border-sky-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Step 2: Delivery Zone */}
          <div className="p-6 rounded-2xl border border-slate-200 bg-white space-y-4">
            <h2 className="text-base font-extrabold text-slate-950">
              2. Delivery or Pickup Zone
            </h2>
            <div className="space-y-2.5">
              {zones.map((z) => {
                const effectiveFee =
                  z.freeOverUgx && subtotalUgx >= z.freeOverUgx ? 0 : Number(z.feeUgx || 0);
                const selected = zoneId === z.id;
                return (
                  <label
                    key={z.id}
                    className={`flex items-start justify-between gap-3 p-4 rounded-xl border cursor-pointer transition ${
                      selected
                        ? 'border-sky-600 bg-sky-50/50'
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="deliveryZone"
                        checked={selected}
                        onChange={() => setZoneId(z.id)}
                        className="mt-1 accent-sky-600"
                      />
                      <div>
                        <p className="text-sm font-bold text-slate-900">{z.name}</p>
                        <p className="text-xs text-slate-500">{z.eta}</p>
                      </div>
                    </div>
                    <span className="text-sm font-extrabold text-slate-900 shrink-0">
                      {effectiveFee === 0 ? 'FREE' : formatUGX(effectiveFee)}
                    </span>
                  </label>
                );
              })}
            </div>
            {zoneId !== 'pickup' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Delivery Landmark / Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Ntinda, Stage near Shell, Apartment 4B"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:border-sky-600 focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Step 3: Payment Method */}
          <div className="p-6 rounded-2xl border border-slate-200 bg-white space-y-4">
            <h2 className="text-base font-extrabold text-slate-950">
              3. Payment Method
            </h2>
            <div className="grid sm:grid-cols-3 gap-2.5">
              {['MTN MoMo', 'Airtel Money', 'Card on Pickup'].map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`py-3 px-3 rounded-xl border text-xs font-bold transition ${
                    paymentMethod === method
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>

            {paymentMethod === 'MTN MoMo' && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-slate-800 space-y-2">
                <p className="font-extrabold text-amber-900">MTN MoMo Instructions (*165*3#)</p>
                <p>1. Dial <strong>*165*3#</strong> (Pay Merchant).</p>
                <div className="flex items-center justify-between gap-2 bg-white border border-amber-200 rounded-lg px-3 py-2">
                  <span>Merchant Code: <strong>{settings.payments.mtnCode}</strong></span>
                  <button
                    type="button"
                    onClick={() => copyCode(settings.payments.mtnCode, 'MTN code')}
                    className="inline-flex items-center gap-1 font-bold text-amber-800"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </button>
                </div>
                <p>2. Send exactly <strong>{formatUGX(totalUgx)}</strong> and paste your Transaction ID below for manual verification.</p>
              </div>
            )}

            {paymentMethod === 'Airtel Money' && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-slate-800 space-y-2">
                <p className="font-extrabold text-red-900">Airtel Money Instructions (*185*9#)</p>
                <p>1. Dial <strong>*185*9#</strong> (Pay Merchant).</p>
                <div className="flex items-center justify-between gap-2 bg-white border border-red-200 rounded-lg px-3 py-2">
                  <span>Merchant Code: <strong>{settings.payments.airtelCode}</strong></span>
                  <button
                    type="button"
                    onClick={() => copyCode(settings.payments.airtelCode, 'Airtel code')}
                    className="inline-flex items-center gap-1 font-bold text-red-800"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </button>
                </div>
                <p>2. Send exactly <strong>{formatUGX(totalUgx)}</strong> and paste your Transaction ID below for manual verification.</p>
              </div>
            )}

            {paymentMethod === 'Card on Pickup' ? (
              <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3">
                {settings.payments.cardPickupNote}
              </p>
            ) : (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Transaction ID / Reference *
                </label>
                <input
                  type="text"
                  required
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="Paste SMS Transaction ID here"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:border-sky-600 focus:outline-none font-mono"
                />
              </div>
            )}
          </div>
        </div>

        {/* Sticky Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 p-6 rounded-2xl border border-slate-200 bg-slate-50 space-y-5">
            <h2 className="text-base font-extrabold text-slate-950">Order Summary</h2>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.key} className="flex gap-3">
                  <img
                    src={resolveMediaUrl(item.image)}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/images/brand/yebaz-logo.svg';
                    }}
                    className="w-14 h-16 rounded-xl object-cover bg-slate-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 line-clamp-2">{item.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {item.qty}× · {item.size} · {item.color}
                    </p>
                  </div>
                  <p className="text-xs font-extrabold text-slate-900 shrink-0">
                    {formatUGX(item.priceUgx * item.qty)}
                  </p>
                </div>
              ))}
            </div>

            {/* Promo code */}
            <div className="pt-3 border-t border-slate-200">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (e.g. YEBAZ10)"
                    className="w-full pl-8 pr-3 py-2 text-xs font-semibold uppercase rounded-xl border border-slate-300 bg-white focus:border-sky-600 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={applyPromoCode}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
                >
                  Apply
                </button>
              </div>
              {appliedPromo && (
                <p className="text-[11px] text-emerald-700 font-bold mt-1.5">
                  Applied {appliedPromo.code} — {appliedPromo.discountPercent}% off!
                </p>
              )}
            </div>

            <div className="space-y-2 text-sm pt-3 border-t border-slate-200">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">{formatUGX(subtotalUgx)}</span>
              </div>
              {discountUgx > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Discount</span>
                  <span>-{formatUGX(discountUgx)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Delivery</span>
                <span className="font-semibold text-slate-900">
                  {deliveryFeeUgx === 0 ? 'FREE' : formatUGX(deliveryFeeUgx)}
                </span>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-slate-950 pt-2 border-t border-slate-200">
                <span>Total</span>
                <span>{formatUGX(totalUgx)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold shadow-lg shadow-orange-600/20 disabled:opacity-60 transition"
            >
              {submitting ? 'Placing Order...' : `Place Order · ${formatUGX(totalUgx)}`}
            </button>

            <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Instant printable YBZ receipt after submission
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
