import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Flag, Headset, MessageCircle, Send, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { buildWhatsAppLink, formatUGX } from '../utils/format.js';
import { resolveMediaUrl } from '../config/media.js';

const QUICK_CHIPS = [
  'Find a Product',
  'Track Order',
  'Delivery',
  'Returns',
  'Size Guide',
  'Pay with MoMo'
];

function WhatsAppIcon({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.52 0 .2 5.32.2 11.86c0 2.09.55 4.13 1.59 5.93L.1 24l6.39-1.67a11.84 11.84 0 0 0 5.57 1.41h.01c6.54 0 11.86-5.32 11.86-11.86 0-3.17-1.23-6.15-3.41-8.4Zm-8.46 18.25h-.01a9.84 9.84 0 0 1-5.01-1.37l-.36-.21-3.79.99 1.01-3.69-.23-.38a9.82 9.82 0 0 1-1.51-5.21c0-5.43 4.42-9.85 9.85-9.85 2.63 0 5.1 1.02 6.96 2.89a9.78 9.78 0 0 1 2.88 6.96c0 5.44-4.42 9.87-9.8 9.87Zm5.4-7.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.87 1.21 3.07.15.2 2.09 3.19 5.06 4.47.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

function localFallbackReply(query, products, settings) {
  const q = query.toLowerCase();
  if (q.includes('delivery') || q.includes('shipping') || q.includes('kampala')) {
    return {
      reply: `In-Store Pickup at ${settings.contact.address} is FREE. Kampala delivery is UGX 10,000 (FREE over ${formatUGX(settings.freeDeliveryThresholdUgx)}). Wakiso/Mukono/Entebbe is UGX 18,000; Upcountry courier is UGX 25,000.`,
      products: []
    };
  }
  if (q.includes('momo') || q.includes('pay') || q.includes('airtel')) {
    return {
      reply: `We accept MTN MoMo (*165*3#), Airtel Money (*185*9#), and Card on Pickup. After sending, paste your Transaction Reference at Checkout for manual verification by our team.`,
      products: []
    };
  }
  if (q.includes('return') || q.includes('exchange')) {
    return {
      reply: `Yebaz offers 7-day easy exchanges for unworn items with tags intact. Bring your piece to Kooki Tower Shop 417 or WhatsApp ${settings.contact.phone}.`,
      products: []
    };
  }
  if (q.includes('size')) {
    return {
      reply: `Clothing runs S–XXL (chest 92–122 cm, waist 76–106 cm). Footwear follows standard EU 40–45 sizing. Tap "Size Guide" on any product page for the full chart.`,
      products: []
    };
  }
  if (q.includes('track') || /ybz-\d{2}-\d{6}/i.test(query)) {
    return {
      reply: `Enter your YBZ-YY-XXXXXX order number on the Track Order page (/track) to check live fulfillment and Mobile Money verification status.`,
      products: []
    };
  }

  const tokens = q.split(/\s+/).filter((t) => t.length > 2);
  const matches = products
    .filter((p) => {
      const hay = `${p.name} ${p.category} ${p.subcategory}`.toLowerCase();
      return tokens.some((t) => hay.includes(t));
    })
    .slice(0, 3);

  const list = matches.length ? matches : products.filter((p) => p.featured).slice(0, 3);
  return {
    reply: matches.length
      ? `Here are matching Yebaz pieces in stock right now:`
      : `Welcome to Yebaz! Here are a few popular pieces to explore, or ask about delivery, sizing, MoMo, or tracking:`,
    products: list.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      priceUgx: p.priceUgx,
      inStock: p.inStock,
      image: p.image_urls?.[0] || '/images/brand/yebaz-logo.jpg'
    }))
  };
}

export default function YebazAssistant() {
  const { products, settings, submitMessage } = useStore();
  const { showToast } = useCart();

  const [open, setOpen] = useState(false);
  const [showBubble, setShowBubble] = useState(true);
  const [tab, setTab] = useState('ai'); // 'ai' | 'team'
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'bot',
      text: "Hey! I'm Yebaz Assistant. Ask me to find shirts, polos, tees, footwear, check sizing, Kampala delivery, Mobile Money, or track a YBZ-YY-XXXXXX order.",
      products: []
    }
  ]);

  // Team chat form state
  const [teamName, setTeamName] = useState('');
  const [teamPhone, setTeamPhone] = useState('');
  const [teamMsg, setTeamMsg] = useState('');
  const [teamSent, setTeamSent] = useState(false);

  const endRef = useRef(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing, open]);

  async function sendQuery(rawText) {
    const text = String(rawText || input).trim();
    if (!text) return;
    setInput('');

    const userEntry = { id: `u-${Date.now()}`, role: 'user', text };
    setMessages((prev) => [...prev, userEntry]);
    setTyping(true);

    const apiUrl = import.meta.env.VITE_API_URL || '';
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 7500);
    try {
      const res = await fetch(`${apiUrl}/api/assistant/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text }))
        })
      });
      if (!res.ok) throw new Error('API unavailable');
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          role: 'bot',
          text: data.reply,
          products: data.products || [],
          userPrompt: text
        }
      ]);
    } catch {
      const fallback = localFallbackReply(text, products, settings);
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          role: 'bot',
          text: fallback.reply,
          products: fallback.products || [],
          userPrompt: text
        }
      ]);
    } finally {
      window.clearTimeout(timer);
      setTyping(false);
    }
  }

  async function reportLastReply() {
    const lastBot = [...messages].reverse().find((m) => m.role === 'bot' && m.id !== 'welcome');
    if (!lastBot) {
      showToast('No assistant reply to report yet.', 'info');
      return;
    }
    const apiUrl = import.meta.env.VITE_API_URL || '';
    try {
      await fetch(`${apiUrl}/api/assistant/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reply: lastBot.text,
          userMessage: lastBot.userPrompt || '',
          reason: 'Customer reported inaccurate reply'
        })
      });
    } catch {
      // silent fallback
    }
    showToast('Thanks — reply reported to the Yebaz team.');
  }

  async function handleTeamSubmit(e) {
    e.preventDefault();
    if (!teamName.trim() || !teamMsg.trim()) return;
    await submitMessage({
      name: teamName.trim(),
      phone: teamPhone.trim(),
      subject: 'Team Chat (Assistant)',
      source: 'team_chat',
      message: teamMsg.trim()
    });
    setTeamSent(true);
    setTeamMsg('');
    showToast('Message sent to Yebaz Admin Inbox');
  }

  const whatsappUrl = buildWhatsAppLink(
    settings.contact.whatsapp,
    'Hello Yebaz, I need help choosing an outfit.'
  );

  return (
    <div className="no-print">
      {/* Open Assistant Modal */}
      {open && (
        <div className="fixed bottom-20 right-3 lg:bottom-24 lg:right-5 z-50 w-[380px] h-[590px] max-w-[calc(100vw-24px)] max-h-[calc(100vh-110px)] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
          {/* Dark Navy Header */}
          <div className="bg-slate-900 text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-orange-600/20 border border-orange-500/60 flex items-center justify-center">
                <Headset className="w-5 h-5 text-orange-400" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold leading-tight">Yebaz Assistant</h3>
                <p className="text-[11px] text-slate-300">Your shopping assistant</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
              aria-label="Close assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {/* Thin Orange Accent Bar */}
          <div className="h-1 bg-orange-600 w-full shrink-0" />

          {/* 3-Button Tab Bar */}
          <div className="grid grid-cols-3 gap-1.5 p-2 bg-slate-50 border-b border-slate-200 shrink-0">
            <button
              type="button"
              onClick={() => setTab('ai')}
              className={`py-2 px-2 rounded-lg text-[11px] font-bold transition ${
                tab === 'ai'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Shop help
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="py-2 px-2 rounded-lg text-[11px] font-bold text-center border border-emerald-500 text-emerald-700 bg-white hover:bg-emerald-50 transition flex items-center justify-center gap-1"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
            <button
              type="button"
              onClick={() => {
                setTab('team');
                setTeamSent(false);
              }}
              className={`py-2 px-2 rounded-lg text-[11px] font-bold transition ${
                tab === 'team'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Team chat
            </button>
          </div>

          {tab === 'ai' ? (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-white">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                        m.role === 'user'
                          ? 'bg-slate-900 text-white rounded-br-sm'
                          : 'bg-slate-100 text-slate-800 rounded-bl-sm border border-slate-200/70'
                      }`}
                    >
                      {m.text}
                    </div>

                    {Array.isArray(m.products) && m.products.length > 0 && (
                      <div className="mt-2 w-full space-y-1.5">
                        {m.products.map((prod) => (
                          <Link
                            key={prod.id}
                            to={`/product/${prod.id}`}
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-2.5 p-2 rounded-xl border border-slate-200 hover:border-sky-500 bg-white transition"
                          >
                            <img
                              src={resolveMediaUrl(prod.image)}
                              alt={prod.name}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = '/images/brand/yebaz-logo.jpg';
                              }}
                              className="w-11 h-12 rounded-lg object-cover bg-slate-100 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-slate-900 truncate">
                                {prod.name}
                              </p>
                              <p className="text-[11px] font-semibold text-sky-700">
                                {formatUGX(prod.priceUgx)}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {typing && (
                  <div className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-100 w-fit">
                    <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:120ms]" />
                    <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:240ms]" />
                  </div>
                )}
                <div ref={endRef} />
              </div>

              {/* Quick Chips */}
              <div className="px-3 py-2 flex gap-1.5 overflow-x-auto no-scrollbar border-t border-slate-100 bg-slate-50 shrink-0">
                {QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => sendQuery(chip)}
                    className="shrink-0 px-2.5 py-1 text-[11px] font-semibold rounded-full bg-white border border-slate-200 text-slate-700 hover:border-orange-500 hover:text-orange-600 transition"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {/* Input Box */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendQuery();
                }}
                className="p-2.5 bg-white border-t border-slate-200 shrink-0"
              >
                <div className="flex items-center gap-2 rounded-full border border-orange-200 focus-within:border-orange-500 pl-3.5 pr-1.5 py-1.5 transition">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about shirts, shoes, delivery, YBZ-..."
                    className="flex-1 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className="w-8 h-8 rounded-full bg-slate-900 hover:bg-orange-600 text-white flex items-center justify-center transition shrink-0"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                </div>
                <div className="mt-1.5 flex items-center justify-between px-1 text-[10px] text-slate-400">
                  <span>Yebaz Assistant's replies may be inaccurate.</span>
                  <button
                    type="button"
                    onClick={reportLastReply}
                    className="inline-flex items-center gap-1 hover:text-orange-600 font-semibold transition"
                  >
                    <Flag className="w-2.5 h-2.5" /> Report reply
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 bg-white">
              {teamSent ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3">
                    <Send className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mb-1">Sent to Yebaz Team</h4>
                  <p className="text-xs text-slate-600 mb-4">
                    Your message is saved in our Admin Inbox. We'll reach out shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTeamSent(false)}
                    className="px-4 py-2 text-xs font-bold bg-slate-900 text-white rounded-xl"
                  >
                    Send Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleTeamSubmit} className="space-y-3">
                  <p className="text-xs text-slate-600">
                    Leave a direct note for our Kooki Tower Shop 417 team. Saved straight to our Admin Inbox.
                  </p>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      placeholder="e.g. Samuel Kato"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={teamPhone}
                      onChange={(e) => setTeamPhone(e.target.value)}
                      placeholder="+256 7XX XXX XXX"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Message *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={teamMsg}
                      onChange={(e) => setTeamMsg(e.target.value)}
                      placeholder="Ask about stock, sizing, bulk orders, or pickup..."
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-sky-600 focus:outline-none resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition"
                  >
                    Send to Team
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      )}

      {/* Floating Stacked Right Buttons */}
      <div className="fixed bottom-20 right-4 lg:bottom-5 lg:right-5 z-40 flex flex-col items-end gap-3">
        {/* Welcome speech bubble */}
        {!open && showBubble && (
          <div className="hidden sm:flex items-center gap-2 max-w-[235px] bg-white text-slate-800 text-xs leading-snug font-medium px-3.5 py-2.5 rounded-2xl shadow-xl border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setOpen(true);
                setShowBubble(false);
              }}
              className="text-left"
            >
              Need support? Chat with <strong className="text-slate-950">Yebaz Assistant</strong> for help anytime.
            </button>
            <button
              type="button"
              onClick={() => setShowBubble(false)}
              aria-label="Dismiss chat prompt"
              className="text-slate-400 hover:text-slate-700 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Top: Official WhatsApp Circle */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-xl flex items-center justify-center transition-transform hover:scale-105"
        >
          <WhatsAppIcon className="w-7 h-7" />
        </a>

        {/* Bottom: Circular Pulsing Headset Support Button */}
        <div className="relative flex items-center justify-center">
          <span className="absolute inline-flex h-full w-full rounded-full bg-orange-500/40 animate-ping" />
          <span className="absolute -inset-1 rounded-full border border-orange-500/40 animate-pulse pointer-events-none" />
          <button
            type="button"
            onClick={() => {
              setOpen((v) => !v);
              setShowBubble(false);
            }}
            aria-label="Open Yebaz Assistant"
            className="relative w-14 h-14 rounded-full bg-[#0F172A] border-2 border-orange-500 text-white shadow-2xl flex items-center justify-center hover:bg-slate-800 transition-transform hover:scale-105"
          >
            {open ? <X className="w-6 h-6 text-orange-400" /> : <Headset className="w-6 h-6 text-orange-400" />}
          </button>
        </div>
      </div>
    </div>
  );
}
