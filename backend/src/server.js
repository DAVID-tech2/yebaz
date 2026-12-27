import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import crypto from 'node:crypto';
import admin from 'firebase-admin';
import { answerAssistantMessage, getCatalogCount } from './rag.js';

const app = express();
const PORT = Number(process.env.PORT || 5000);

// Optional Firebase Admin init (graceful when credentials are not provided yet)
let firestoreDb = null;
try {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const cred = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    admin.initializeApp({ credential: admin.credential.cert(cred) });
    firestoreDb = admin.firestore();
    console.log('[Firebase Admin] Initialized from FIREBASE_SERVICE_ACCOUNT_JSON');
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    admin.initializeApp({ credential: admin.credential.applicationDefault() });
    firestoreDb = admin.firestore();
    console.log('[Firebase Admin] Initialized from GOOGLE_APPLICATION_CREDENTIALS');
  } else {
    console.log('[Firebase Admin] No credentials set; running with local RAG fallback.');
  }
} catch (err) {
  console.warn('[Firebase Admin] Init skipped:', err.message);
}

app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN
      ? process.env.FRONTEND_ORIGIN.split(',').map((s) => s.trim())
      : true,
    credentials: true
  })
);
app.use(express.json({ limit: '1mb' }));

// Root route for UptimeRobot & browser checks (prevents 404 DOWN alerts)
app.get('/', (req, res) => {
  res.status(200).json({
    ok: true,
    service: 'yebaz-menswear-api',
    status: 'live',
    health: '/api/health',
    catalogItems: getCatalogCount(),
    firestoreConnected: Boolean(firestoreDb)
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'yebaz-menswear-api',
    catalogItems: getCatalogCount(),
    firestoreConnected: Boolean(firestoreDb),
    timestamp: new Date().toISOString()
  });
});

// RAG Assistant chat
app.post('/api/assistant/chat', async (req, res) => {
  try {
    const { message, history } = req.body || {};
    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Message is required.' });
    }
    const result = await answerAssistantMessage(message.slice(0, 1000), history, firestoreDb);
    res.json(result);
  } catch (err) {
    console.error('[Assistant Error]', err);
    res.status(500).json({ error: 'Assistant temporarily unavailable.' });
  }
});

// Report assistant reply
app.post('/api/assistant/report', async (req, res) => {
  try {
    const { reply, reason, userMessage } = req.body || {};
    if (firestoreDb) {
      await firestoreDb.collection('messages').add({
        name: 'Yebaz Assistant Report',
        email: 'assistant@yebaz.ug',
        subject: 'Reported AI Reply',
        source: 'assistant_report',
        message: `Reason: ${reason || 'Inaccurate reply'}\nUser asked: ${userMessage || 'N/A'}\nBot replied: ${String(reply || '').slice(0, 1000)}`,
        read: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
    }
    res.json({ ok: true, message: 'Thank you for reporting this reply.' });
  } catch (err) {
    console.error('[Report Error]', err);
    res.status(500).json({ error: 'Could not save report.' });
  }
});

// Track order by YBZ-YY-XXXXXX
app.get('/api/orders/track/:orderNumber', async (req, res) => {
  const orderNumber = String(req.params.orderNumber || '').trim().toUpperCase();
  if (!/^YBZ-\d{2}-\d{6}$/.test(orderNumber)) {
    return res.status(400).json({ error: 'Order number must follow the YBZ-YY-XXXXXX format.' });
  }
  if (!firestoreDb) {
    return res.status(503).json({
      error: 'Live order database is not connected on this server yet. Use the storefront lookup.'
    });
  }
  try {
    const snap = await firestoreDb
      .collection('orders')
      .where('orderNumber', '==', orderNumber)
      .limit(1)
      .get();
    if (snap.empty) {
      return res.status(404).json({ error: `Order ${orderNumber} not found.` });
    }
    const data = snap.docs[0].data();
    res.json({
      id: snap.docs[0].id,
      orderNumber: data.orderNumber,
      status: data.status,
      paymentStatus: data.paymentStatus,
      paymentMethod: data.paymentMethod,
      totalUgx: data.totalUgx,
      subtotalUgx: data.subtotalUgx,
      discountUgx: data.discountUgx || 0,
      deliveryFeeUgx: data.deliveryFeeUgx || 0,
      deliveryZone: data.deliveryZone,
      items: data.items || [],
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : null
    });
  } catch (err) {
    console.error('[Track Order Error]', err);
    res.status(500).json({ error: 'Unable to look up order right now.' });
  }
});

// ImageKit signed upload authentication
app.get('/api/media/imagekit-auth', (req, res) => {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
  const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT;
  if (!privateKey || !publicKey) {
    return res.status(503).json({
      error: 'ImageKit credentials are not configured on the backend.'
    });
  }
  const token = req.query.token ? String(req.query.token) : crypto.randomUUID();
  const expire = req.query.expire ? Number(req.query.expire) : Math.floor(Date.now() / 1000) + 1800;
  const signature = crypto
    .createHmac('sha1', privateKey)
    .update(`${token}${expire}`)
    .digest('hex');

  res.json({ token, expire, signature, publicKey, urlEndpoint });
});

// Order update notification stub (extensible to email/SMS/WhatsApp API)
app.post('/api/notifications/order-update', (req, res) => {
  const { orderNumber, status, paymentStatus, customerPhone } = req.body || {};
  if (!orderNumber) {
    return res.status(400).json({ error: 'orderNumber is required.' });
  }
  console.log(
    `[Notification] Order ${orderNumber} -> Status: ${status || 'updated'}, Payment: ${paymentStatus || 'unchanged'}, Phone: ${customerPhone || 'N/A'}`
  );
  res.json({ ok: true, queued: true });
});

// Contact form endpoint (optional server-side backup to Firestore direct save)
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, phone, message } = req.body || {};
    if (!name || !message) {
      return res.status(400).json({ error: 'Name and message are required.' });
    }
    if (firestoreDb) {
      await firestoreDb.collection('messages').add({
        name: String(name).slice(0, 120),
        email: String(email || '').slice(0, 180),
        phone: String(phone || '').slice(0, 40),
        subject: 'Contact Form',
        source: 'contact_api',
        message: String(message).slice(0, 4000),
        read: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
    }
    res.json({ ok: true, message: 'Message received. The Yebaz team will respond shortly.' });
  } catch (err) {
    console.error('[Contact Error]', err);
    res.status(500).json({ error: 'Failed to submit message.' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Yebaz API listening on http://0.0.0.0:${PORT} (catalog items: ${getCatalogCount()})`);
});
