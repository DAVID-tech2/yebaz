import React, { useState } from 'react';
import { Ruler, X } from 'lucide-react';

const CLOTHING_ROWS = [
  { size: 'S', chest: '92–96 cm', waist: '76–80 cm', hip: '92–96 cm', length: '68 cm' },
  { size: 'M', chest: '97–102 cm', waist: '81–86 cm', hip: '97–102 cm', length: '70 cm' },
  { size: 'L', chest: '103–108 cm', waist: '87–92 cm', hip: '103–108 cm', length: '72 cm' },
  { size: 'XL', chest: '109–114 cm', waist: '93–98 cm', hip: '109–114 cm', length: '74 cm' },
  { size: 'XXL', chest: '115–122 cm', waist: '99–106 cm', hip: '115–122 cm', length: '76 cm' }
];

const FOOTWEAR_ROWS = [
  { eu: 'EU 40', uk: 'UK 6.5', us: 'US 7.5', cm: '25.0 cm' },
  { eu: 'EU 41', uk: 'UK 7', us: 'US 8', cm: '25.8 cm' },
  { eu: 'EU 42', uk: 'UK 8', us: 'US 9', cm: '26.5 cm' },
  { eu: 'EU 43', uk: 'UK 9', us: 'US 10', cm: '27.3 cm' },
  { eu: 'EU 44', uk: 'UK 10', us: 'US 11', cm: '28.0 cm' },
  { eu: 'EU 45', uk: 'UK 10.5', us: 'US 11.5', cm: '28.8 cm' }
];

export default function SizeGuideModal({ open, onClose, initialTab = 'clothing' }) {
  const [tab, setTab] = useState(initialTab);
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Ruler className="w-5 h-5 text-orange-400" />
            <div>
              <h3 className="text-base font-bold leading-tight">Yebaz Size Guide</h3>
              <p className="text-xs text-slate-300">Men's clothing (S–XXL) & footwear (EU 40–45)</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
            aria-label="Close size guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex gap-2 mb-5 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setTab('clothing')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                tab === 'clothing' ? 'bg-slate-900 text-white shadow' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Clothing (S – XXL)
            </button>
            <button
              type="button"
              onClick={() => setTab('footwear')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                tab === 'footwear' ? 'bg-slate-900 text-white shadow' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Footwear (EU 40 – 45)
            </button>
          </div>

          {tab === 'clothing' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2.5 pr-3 font-bold">Size</th>
                    <th className="py-2.5 px-3 font-bold">Chest</th>
                    <th className="py-2.5 px-3 font-bold">Waist</th>
                    <th className="py-2.5 px-3 font-bold">Hip</th>
                    <th className="py-2.5 pl-3 font-bold">Top Len.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {CLOTHING_ROWS.map((r) => (
                    <tr key={r.size} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-3 font-bold text-slate-900">{r.size}</td>
                      <td className="py-2.5 px-3 text-slate-600">{r.chest}</td>
                      <td className="py-2.5 px-3 text-slate-600">{r.waist}</td>
                      <td className="py-2.5 px-3 text-slate-600">{r.hip}</td>
                      <td className="py-2.5 pl-3 text-slate-600">{r.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2.5 pr-3 font-bold">EU</th>
                    <th className="py-2.5 px-3 font-bold">UK</th>
                    <th className="py-2.5 px-3 font-bold">US</th>
                    <th className="py-2.5 pl-3 font-bold">Foot Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {FOOTWEAR_ROWS.map((r) => (
                    <tr key={r.eu} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-3 font-bold text-slate-900">{r.eu}</td>
                      <td className="py-2.5 px-3 text-slate-600">{r.uk}</td>
                      <td className="py-2.5 px-3 text-slate-600">{r.us}</td>
                      <td className="py-2.5 pl-3 text-slate-600">{r.cm}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="mt-4 text-xs text-slate-500 bg-slate-50 rounded-xl p-3 border border-slate-200">
            Between sizes? For a relaxed streetwear drape, size up. For a clean smart-casual fit, pick your usual size. Need help? WhatsApp us at <strong className="text-slate-800">+256 789 263 316</strong>.
          </p>
        </div>
      </div>
    </div>
  );
}
