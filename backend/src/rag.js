import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ORDER_CODE_REGEX = /\b(YBZ-\d{2}-\d{6})\b/i;

const STORE_POLICIES = [
  {
    id: 'policy-location',
    title: 'Store Location & Hours',
    keywords: ['location', 'where', 'address', 'shop', 'kooki', 'cps', 'kampala', 'hours', 'open', 'visit', 'pickup'],
    content:
      'Yebaz is located at Kooki Tower (opposite CPS), Level 4, Shop 417, Kampala, Uganda. Opening hours: Mon – Sat 9:00 AM – 8:00 PM, Sun 11:00 AM – 6:00 PM. Call or WhatsApp: +256 789 263 316.'
  },
  {
    id: 'policy-delivery',
    title: 'Delivery Zones & Fees',
    keywords: ['delivery', 'deliver', 'shipping', 'fee', 'fees', 'same-day', 'wakiso', 'mukono', 'entebbe', 'upcountry', 'free'],
    content:
      'In-Store Pickup at Kooki Tower, Level 4, Shop 417 is FREE. Kampala Central & Suburbs delivery is UGX 10,000 (FREE on orders over UGX 150,000). Wakiso / Mukono / Entebbe Road is UGX 18,000. Upcountry Bus / Courier is UGX 25,000.'
  },
  {
    id: 'policy-payment',
    title: 'Mobile Money & Payment Methods',
    keywords: ['pay', 'payment', 'momo', 'mtn', 'airtel', 'money', 'merchant', 'code', 'card', 'ussd', 'verify', 'verification'],
    content:
      'We accept MTN MoMo (*165*3#), Airtel Money (*185*9#), and Card on Pickup at Kooki Tower. After sending Mobile Money, paste your Transaction ID/Reference on Checkout so the Yebaz team can manually verify and confirm your order.'
  },
  {
    id: 'policy-returns',
    title: 'Returns & Exchanges',
    keywords: ['return', 'returns', 'exchange', 'refund', 'swap', 'wrong size', 'damaged', 'policy'],
    content:
      'Yebaz offers 7-day easy size or item exchanges for unworn pieces with tags intact and your YBZ order receipt. Bring the item to Kooki Tower Shop 417 or message WhatsApp +256 789 263 316 to arrange a swap.'
  },
  {
    id: 'policy-promos',
    title: 'Promo Codes',
    keywords: ['promo', 'discount', 'coupon', 'code', 'offer', 'sale', 'yeBaz10', 'kooki15'],
    content:
      'Active default promo codes: YEBAZ10 gives 10% off orders over UGX 100,000. KOOKI15 gives 15% off orders over UGX 250,000. Apply them in the Checkout order summary.'
  },
  {
    id: 'policy-sizing',
    title: 'Size Guide',
    keywords: ['size', 'sizing', 'fit', 'chest', 'waist', 'eu', 'shoes', 'small', 'medium', 'large', 'xl', 'xxl'],
    content:
      'Men’s tops & bottoms run S (chest 92–96 cm, waist 76–80 cm), M (97–102 / 81–86 cm), L (103–108 / 87–92 cm), XL (109–114 / 93–98 cm), XXL (115–122 / 99–106 cm). Footwear follows standard EU 40–45 sizing. Use the Size Guide modal on any product page.'
  }
];

function stripBom(text) {
  return String(text || '').replace(/^\uFEFF/, '');
}

function loadCatalog() {
  const candidates = [
    path.resolve(__dirname, '../../data/products.json'),
    path.resolve(__dirname, '../../frontend/src/data/rawProducts.json')
  ];
  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      try {
        const raw = stripBom(fs.readFileSync(filePath, 'utf8'));
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      } catch (err) {
        console.warn(`[RAG] Failed to parse ${filePath}:`, err.message);
      }
    }
  }
  return [];
}

let catalogCache = loadCatalog();

export function refreshCatalog() {
  catalogCache = loadCatalog();
  return catalogCache.length;
}

export function getCatalogCount() {
  return catalogCache.length;
}

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);
}

function formatUGX(val) {
  return `UGX ${Number(val || 0).toLocaleString('en-UG')}`;
}

function scoreProduct(product, tokens, rawLower) {
  const hay = [
    product.name,
    product.category,
    product.subcategory,
    product.description,
    product.sku,
    ...(product.colors || []).map((c) => (typeof c === 'string' ? c : c?.name || '')),
    ...(product.sizes || [])
  ]
    .join(' ')
    .toLowerCase();

  let score = 0;
  for (const t of tokens) {
    if (product.name.toLowerCase().includes(t)) score += 5;
    else if ((product.category || '').toLowerCase().includes(t)) score += 4;
    else if ((product.subcategory || '').toLowerCase().includes(t)) score += 3;
    else if (hay.includes(t)) score += 1.5;
  }
  if (rawLower.includes('shirt') && product.category === 'Shirts') score += 3;
  if ((rawLower.includes('polo') || rawLower.includes('tee') || rawLower.includes('t-shirt')) && product.category === 'Polos & Tees') score += 3;
  if ((rawLower.includes('shoe') || rawLower.includes('loafer') || rawLower.includes('sneaker')) && product.category === 'Footwear') score += 3;
  if ((rawLower.includes('jacket') || rawLower.includes('sweater') || rawLower.includes('knit')) && product.category === 'Sweaters & Jackets') score += 3;
  if ((rawLower.includes('pant') || rawLower.includes('trouser') || rawLower.includes('chino') || rawLower.includes('short') || rawLower.includes('jean')) && product.category === 'Bottoms') score += 3;
  if ((rawLower.includes('belt') || rawLower.includes('cap') || rawLower.includes('hat') || rawLower.includes('accessor')) && product.category === 'Accessories') score += 3;
  if (product.inStock) score += 0.5;
  return score;
}

function retrieveContext(query) {
  const rawLower = String(query || '').toLowerCase();
  const tokens = tokenize(query);

  const scoredProducts = catalogCache
    .map((p) => ({ p, score: scoreProduct(p, tokens, rawLower) }))
    .filter((x) => x.score > 0.6)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((x) => x.p);

  const matchedPolicies = STORE_POLICIES.filter((pol) =>
    pol.keywords.some((kw) => rawLower.includes(kw))
  );

  return {
    products: scoredProducts.length > 0 ? scoredProducts : catalogCache.filter((p) => p.inStock).slice(0, 4),
    hasStrongProductMatch: scoredProducts.length > 0,
    policies: matchedPolicies
  };
}

async function lookupOrder(orderNumber, firestoreDb) {
  if (!firestoreDb) return null;
  try {
    const snap = await firestoreDb
      .collection('orders')
      .where('orderNumber', '==', orderNumber.toUpperCase())
      .limit(1)
      .get();
    if (snap.empty) return null;
    const data = snap.docs[0].data();
    return {
      orderNumber: data.orderNumber,
      status: data.status || 'Pending',
      paymentStatus: data.paymentStatus || 'Pending Verification',
      totalUgx: data.totalUgx || 0,
      deliveryZone: data.deliveryZone?.name || 'In-Store Pickup',
      itemCount: Array.isArray(data.items) ? data.items.reduce((sum, i) => sum + (i.qty || 1), 0) : 0
    };
  } catch (err) {
    console.warn('[RAG] Order lookup error:', err.message);
    return null;
  }
}

function buildLocalSynthesis(query, context, orderInfo, orderCode) {
  const lines = [];

  if (orderCode) {
    if (orderInfo) {
      lines.push(
        `Order **${orderInfo.orderNumber}** is currently **${orderInfo.status}** (Payment: **${orderInfo.paymentStatus}**). Total: ${formatUGX(orderInfo.totalUgx)} · ${orderInfo.itemCount} item(s) · ${orderInfo.deliveryZone}.`
      );
    } else {
      lines.push(
        `I couldn't find order **${orderCode}** in the live database right now. You can double-check it on the Track Order page (/track) or send it to our team on WhatsApp at +256 789 263 316.`
      );
    }
  }

  if (context.policies.length > 0) {
    for (const pol of context.policies.slice(0, 2)) {
      lines.push(`**${pol.title}:** ${pol.content}`);
    }
  }

  if (context.hasStrongProductMatch || lines.length === 0) {
    const top = context.products.slice(0, 4);
    if (top.length > 0) {
      lines.push(
        context.hasStrongProductMatch
          ? 'Here are matching pieces currently in the Yebaz catalog:'
          : "Welcome to Yebaz (Kooki Tower, Level 4, Shop 417, Kampala). Here are popular picks you can explore:"
      );
      for (const p of top) {
        lines.push(`• ${p.name} — ${formatUGX(p.priceUgx)} (${p.inStock ? 'In stock' : 'Sold out'})`);
      }
    }
  }

  if (lines.length === 0) {
    lines.push(
      'I can help you find shirts, polos, tees, knitwear, bottoms, footwear, or accessories, check sizing, Mobile Money payments, Kampala delivery, or track a YBZ-YY-XXXXXX order.'
    );
  }

  return lines.join('\n');
}

async function fetchWithTimeout(url, options, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function callGemini(systemPrompt, userMessage) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const models = [
    process.env.GEMINI_MODEL || 'gemini-flash-lite-latest',
    'gemini-flash-latest'
  ];
  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
      const res = await fetchWithTimeout(
        url,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userMessage }] }],
            generationConfig: { temperature: 0.4, maxOutputTokens: 320 }
          })
        },
        4500
      );
      if (!res.ok) continue;
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (text) return text;
    } catch {
      // timeout or network error — try next model fast
    }
  }
  return null;
}

async function callGroq(systemPrompt, userMessage) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;
  const models = [
    process.env.GROQ_MODEL || 'openai/gpt-oss-20b',
    'openai/gpt-oss-120b'
  ];
  for (const model of models) {
    try {
      const res = await fetchWithTimeout(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${key}`
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userMessage }
            ],
            temperature: 0.4,
            max_tokens: 320
          })
        },
        4500
      );
      if (!res.ok) continue;
      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content?.trim();
      if (text) return text;
    } catch {
      // timeout or network error — try next model fast
    }
  }
  return null;
}

export async function answerAssistantMessage(message, history = [], firestoreDb = null) {
  const query = String(message || '').trim();
  const orderMatch = query.match(ORDER_CODE_REGEX);
  const orderCode = orderMatch ? orderMatch[1].toUpperCase() : null;
  const orderInfo = orderCode ? await lookupOrder(orderCode, firestoreDb) : null;

  const context = retrieveContext(query);

  const productSnippet = context.products
    .map(
      (p) =>
        `- ${p.id} | ${p.name} | ${p.category} | ${formatUGX(p.priceUgx)} | ${p.inStock ? `In stock (${p.stock})` : 'Sold out'} | Sizes: ${(p.sizes || []).join(', ')}`
    )
    .join('\n');

  const policySnippet = (context.policies.length ? context.policies : STORE_POLICIES.slice(0, 4))
    .map((pol) => `- ${pol.title}: ${pol.content}`)
    .join('\n');

  const orderSnippet = orderCode
    ? orderInfo
      ? `LIVE ORDER FOUND: ${orderInfo.orderNumber} | Status: ${orderInfo.status} | Payment: ${orderInfo.paymentStatus} | Total: ${formatUGX(orderInfo.totalUgx)} | Items: ${orderInfo.itemCount} | Zone: ${orderInfo.deliveryZone}`
      : `LIVE ORDER LOOKUP: No order found for ${orderCode}.`
    : 'No order number detected in message.';

  const systemPrompt = [
    'You are Yebaz Assistant, the concise, friendly shopping assistant for Yebaz — a modern men’s casual, smart-casual, and streetwear store at Kooki Tower (opposite CPS), Level 4, Shop 417, Kampala, Uganda.',
    'Keep answers crisp (2–5 short sentences or bullet points), always quote prices in UGX formatted like UGX 85,000, and never mention full suits/tuxedos (Yebaz does not sell suits).',
    'Never invent stock, order statuses, or promo codes outside the context below.',
    '',
    'STORE POLICIES:',
    policySnippet,
    '',
    'MATCHING CATALOG ITEMS:',
    productSnippet || 'No specific products matched.',
    '',
    orderSnippet
  ].join('\n');

  // Groq first for sub-second replies -> Gemini flash-lite fallback -> instant local RAG
  let reply = await callGroq(systemPrompt, query);
  let provider = 'groq';

  if (!reply) {
    reply = await callGemini(systemPrompt, query);
    provider = 'gemini';
  }

  if (!reply) {
    reply = buildLocalSynthesis(query, context, orderInfo, orderCode);
    provider = 'local-rag';
  }

  return {
    reply,
    provider,
    order: orderInfo,
    products: (context.hasStrongProductMatch ? context.products : context.products.slice(0, 3)).slice(0, 4).map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      priceUgx: p.priceUgx,
      inStock: p.inStock,
      image: p.image_urls?.[0] || '/images/brand/yebaz-logo.svg'
    }))
  };
}
