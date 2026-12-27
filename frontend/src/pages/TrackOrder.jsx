import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, PackageSearch, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { formatDate, formatUGX } from '../utils/format.js';

const STAGES = ['Pending', 'Confirmed', 'Dispatched', 'Delivered'];

export default function TrackOrder() {
  const { findOrderByNumber } = useStore();
  const [searchParams] = useSearchParams();
  const [orderInput, setOrderInput] = useState(searchParams.get('order') || '');
  const [contactInput, setContactInput] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function lookup(code) {
    const clean = String(code || orderInput).trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError('');
    setOrder(null);
    const found = await findOrderByNumber(clean);
    if (!found) {
      setError(`We couldn't find order ${clean}. Double-check your YBZ-YY-XXXXXX code or contact WhatsApp +256 789 263 316.`);
    } else if (
      contactInput.trim() &&
      found.customer?.phone &&
      !found.customer.phone.includes(contactInput.trim()) &&
      found.customer?.email?.toLowerCase() !== contactInput.trim().toLowerCase()
    ) {
      setError('Order found, but phone/email did not match.');
    } else {
      setOrder(found);
    }
    setLoading(false);
  }

  useEffect(() => {
    const initial = searchParams.get('order');
    if (initial) lookup(initial);
  }, []);

  const activeStageIndex = Math.max(0, STAGES.indexOf(order?.status || 'Pending'));

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 lg:py-16">
      <div className="text-center mb-10">
        <p className="text-xs font-bold uppercase tracking-widest text-sky-700 mb-1">
          Order Tracking
        </p>
        <h1 className="text-3xl font-extrabold text-slate-950 mb-2">
          Track Your Yebaz Order
        </h1>
        <p className="text-sm text-slate-600">
          Enter your order number (format: <span className="font-mono font-bold">YBZ-26-XXXXXX</span>) to check live progress.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookup(orderInput);
        }}
        className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50 grid sm:grid-cols-12 gap-3 mb-8"
      >
        <input
          type="text"
          required
          value={orderInput}
          onChange={(e) => setOrderInput(e.target.value)}
          placeholder="YBZ-26-482910"
          className="sm:col-span-5 px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm font-mono uppercase focus:border-sky-600 focus:outline-none"
        />
        <input
          type="text"
          value={contactInput}
          onChange={(e) => setContactInput(e.target.value)}
          placeholder="Phone or email (optional)"
          className="sm:col-span-4 px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm focus:border-sky-600 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="sm:col-span-3 py-3 px-5 rounded-xl bg-slate-900 hover:bg-orange-600 text-white text-sm font-bold transition disabled:opacity-60"
        >
          {loading ? 'Checking...' : 'Track'}
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 font-medium mb-6">
          {error}
        </div>
      )}

      {!order && !error && (
        <div className="py-12 text-center text-slate-400">
          <PackageSearch className="w-12 h-12 mx-auto mb-2 opacity-60" />
          <p className="text-sm">Your order status and Mobile Money verification badge will appear here.</p>
        </div>
      )}

      {order && (
        <div className="p-6 sm:p-8 rounded-3xl border border-slate-200 bg-white shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-200">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Order Number</p>
              <h2 className="text-2xl font-extrabold font-mono text-slate-950">{order.orderNumber}</h2>
              <p className="text-xs text-slate-500 mt-0.5">Placed {formatDate(order.createdAt)}</p>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-bold">
                {order.status}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                  order.paymentStatus === 'Verified' || order.paymentStatus === 'Paid'
                    ? 'bg-emerald-100 text-emerald-800'
                    : order.paymentStatus === 'Rejected'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                Payment: {order.paymentStatus}
              </span>
            </div>
          </div>

          {/* 4-Stage Visual Stepper */}
          <div className="grid grid-cols-4 gap-2 py-2">
            {STAGES.map((stage, idx) => {
              const done = idx <= activeStageIndex;
              return (
                <div key={stage} className="flex flex-col items-center text-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 font-bold text-xs ${
                      done
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-400 border border-slate-200'
                    }`}
                  >
                    {idx === 2 ? (
                      <Truck className="w-4 h-4" />
                    ) : done ? (
                      <CheckCircle2 className="w-5 h-5 text-orange-400" />
                    ) : (
                      idx + 1
                    )}
                  </div>
                  <span className={`text-[11px] font-bold ${done ? 'text-slate-900' : 'text-slate-400'}`}>
                    {stage}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
              Items Summary
            </h3>
            {(order.items || []).map((it, idx) => (
              <div key={idx} className="flex justify-between text-sm">
                <span className="text-slate-700">
                  {it.qty}× {it.name} <span className="text-slate-400">({it.size}, {it.color})</span>
                </span>
                <span className="font-bold">{formatUGX(it.priceUgx * it.qty)}</span>
              </div>
            ))}
            <div className="flex justify-between text-base font-extrabold text-slate-950 pt-3 border-t border-slate-200">
              <span>Total</span>
              <span>{formatUGX(order.totalUgx)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
