import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  getDocs
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase.js';
import { seedProducts } from '../data/seedProducts.js';
import { seedBlog } from '../data/seedBlog.js';
import { defaultSettings } from '../data/defaultSettings.js';
import { useAuth } from './AuthContext.jsx';

const StoreContext = createContext(null);

const LS_KEYS = {
  products: 'yebaz_products_v2',
  settings: 'yebaz_settings_v2',
  orders: 'yebaz_orders_v1',
  blog: 'yebaz_blog_v1',
  messages: 'yebaz_messages_v1',
  newsletter: 'yebaz_newsletter_v1'
};

function readLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage limits
  }
}

export function StoreProvider({ children }) {
  const { user, isAdmin } = useAuth();

  const [products, setProducts] = useState(() => readLS(LS_KEYS.products, seedProducts));
  const [settings, setSettings] = useState(() => readLS(LS_KEYS.settings, defaultSettings));
  const [orders, setOrders] = useState(() => readLS(LS_KEYS.orders, []));
  const [blogPosts, setBlogPosts] = useState(() => readLS(LS_KEYS.blog, seedBlog));
  const [messages, setMessages] = useState(() => readLS(LS_KEYS.messages, []));
  const [subscribers, setSubscribers] = useState(() => readLS(LS_KEYS.newsletter, []));
  const [loadingStore, setLoadingStore] = useState(isFirebaseConfigured);

  // Sync public Firestore collections when Firebase is configured
  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setLoadingStore(false);
      return;
    }

    const unsubs = [];

    unsubs.push(
      onSnapshot(
        collection(db, 'products'),
        (snap) => {
          if (!snap.empty) {
            const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            setProducts(list);
            writeLS(LS_KEYS.products, list);
          }
          setLoadingStore(false);
        },
        () => setLoadingStore(false)
      )
    );

    unsubs.push(
      onSnapshot(doc(db, 'settings', 'store'), (snap) => {
        if (snap.exists()) {
          const merged = { ...defaultSettings, ...snap.data() };
          setSettings(merged);
          writeLS(LS_KEYS.settings, merged);
        }
      })
    );

    unsubs.push(
      onSnapshot(
        isAdmin
          ? query(collection(db, 'blogPosts'), orderBy('publishedAt', 'desc'))
          : query(
              collection(db, 'blogPosts'),
              where('published', '==', true),
              orderBy('publishedAt', 'desc')
            ),
        (snap) => {
          if (!snap.empty) {
            const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            setBlogPosts(list);
            writeLS(LS_KEYS.blog, list);
          }
        },
        () => {}
      )
    );

    if (user) {
      const ordersQuery = isAdmin
        ? query(collection(db, 'orders'), orderBy('createdAt', 'desc'))
        : query(
            collection(db, 'orders'),
            where('userId', '==', user.uid),
            orderBy('createdAt', 'desc')
          );
      unsubs.push(
        onSnapshot(
          ordersQuery,
          (snap) => {
            setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          },
          () => {}
        )
      );
    } else {
      setOrders(readLS(LS_KEYS.orders, []));
    }

    if (isAdmin) {
      unsubs.push(
        onSnapshot(
          query(collection(db, 'messages'), orderBy('createdAt', 'desc')),
          (snap) => setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
          () => {}
        )
      );
      unsubs.push(
        onSnapshot(
          query(collection(db, 'newsletter'), orderBy('createdAt', 'desc')),
          (snap) => setSubscribers(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
          () => {}
        )
      );
    }

    return () => unsubs.forEach((u) => u && u());
  }, [user, isAdmin]);

  // Products CRUD
  async function saveProduct(product) {
    const id = product.id || `YBZ-${Date.now().toString().slice(-6)}`;
    const payload = {
      ...product,
      id,
      priceUgx: Number(product.priceUgx || 0),
      regularPriceUgx: Number(product.regularPriceUgx || product.priceUgx || 0),
      stock: Number(product.stock || 0),
      inStock: Number(product.stock || 0) > 0 && product.inStock !== false
    };

    if (isFirebaseConfigured && db) {
      await setDoc(
        doc(db, 'products', id),
        {
          ...payload,
          updatedAt: serverTimestamp(),
          createdAt: product.createdAt || serverTimestamp()
        },
        { merge: true }
      );
    }

    setProducts((prev) => {
      const exists = prev.some((p) => p.id === id);
      const next = exists ? prev.map((p) => (p.id === id ? payload : p)) : [payload, ...prev];
      writeLS(LS_KEYS.products, next);
      return next;
    });
    return payload;
  }

  async function deleteProduct(id) {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'products', id));
    }
    setProducts((prev) => {
      const next = prev.filter((p) => p.id !== id);
      writeLS(LS_KEYS.products, next);
      return next;
    });
  }

  async function toggleProductFlag(id, flag) {
    const target = products.find((p) => p.id === id);
    if (!target) return;
    const updated = { ...target, [flag]: !target[flag] };
    return saveProduct(updated);
  }

  async function restockProduct(id, amount = 10) {
    const target = products.find((p) => p.id === id);
    if (!target) return;
    const nextStock = Number(target.stock || 0) + amount;
    return saveProduct({ ...target, stock: nextStock, inStock: true });
  }

  // Settings
  async function updateSettings(nextPartial) {
    const merged = { ...settings, ...nextPartial };
    if (isFirebaseConfigured && db) {
      await setDoc(
        doc(db, 'settings', 'store'),
        { ...merged, updatedAt: serverTimestamp() },
        { merge: true }
      );
    }
    setSettings(merged);
    writeLS(LS_KEYS.settings, merged);
    return merged;
  }

  // Orders
  async function createOrder(orderData) {
    const base = {
      orderNumber: orderData.orderNumber,
      userId: user?.uid || null,
      customer: orderData.customer,
      items: orderData.items,
      deliveryZone: orderData.deliveryZone,
      paymentMethod: orderData.paymentMethod,
      paymentReference: orderData.paymentReference || '',
      promoCode: orderData.promoCode || '',
      subtotalUgx: Number(orderData.subtotalUgx || 0),
      discountUgx: Number(orderData.discountUgx || 0),
      deliveryFeeUgx: Number(orderData.deliveryFeeUgx || 0),
      totalUgx: Number(orderData.totalUgx || 0),
      status: 'Pending',
      paymentStatus:
        orderData.paymentMethod === 'Card on Pickup' ? 'Awaiting Payment' : 'Pending Verification'
    };

    if (isFirebaseConfigured && db) {
      const ref = await addDoc(collection(db, 'orders'), {
        ...base,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      const created = { id: ref.id, ...base, createdAt: new Date().toISOString() };
      setOrders((prev) => {
        const next = [created, ...prev];
        writeLS(LS_KEYS.orders, next);
        return next;
      });
      return created;
    }

    const created = {
      id: `local-${Date.now()}`,
      ...base,
      createdAt: new Date().toISOString()
    };
    setOrders((prev) => {
      const next = [created, ...prev];
      writeLS(LS_KEYS.orders, next);
      return next;
    });
    return created;
  }

  async function updateOrder(id, updates) {
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'orders', id), {
        ...updates,
        updatedAt: serverTimestamp()
      });
    }
    setOrders((prev) => {
      const next = prev.map((o) => (o.id === id ? { ...o, ...updates } : o));
      writeLS(LS_KEYS.orders, next);
      return next;
    });
  }

  async function findOrderByNumber(orderNumber) {
    const clean = String(orderNumber || '').trim().toUpperCase();
    if (!clean) return null;

    const localMatch = orders.find((o) => o.orderNumber?.toUpperCase() === clean);
    if (localMatch) return localMatch;

    const lsMatch = readLS(LS_KEYS.orders, []).find(
      (o) => o.orderNumber?.toUpperCase() === clean
    );
    if (lsMatch) return lsMatch;

    // Try backend API lookup (supports guest lookup securely via Admin SDK)
    const apiUrl = import.meta.env.VITE_API_URL || '';
    try {
      const res = await fetch(`${apiUrl}/api/orders/track/${encodeURIComponent(clean)}`);
      if (res.ok) return await res.json();
    } catch {
      // ignore offline API
    }

    if (isFirebaseConfigured && db && user) {
      try {
        const q = query(collection(db, 'orders'), where('orderNumber', '==', clean));
        const snap = await getDocs(q);
        if (!snap.empty) return { id: snap.docs[0].id, ...snap.docs[0].data() };
      } catch {
        // ignore permission error for non-owned guest lookup
      }
    }
    return null;
  }

  // Blog CRUD
  async function saveBlogPost(post) {
    const id = post.id || `blog-${Date.now()}`;
    const payload = {
      ...post,
      id,
      published: Boolean(post.published),
      publishedAt: post.publishedAt || new Date().toISOString()
    };

    if (isFirebaseConfigured && db) {
      await setDoc(
        doc(db, 'blogPosts', id),
        {
          ...payload,
          updatedAt: serverTimestamp(),
          createdAt: serverTimestamp()
        },
        { merge: true }
      );
    }

    setBlogPosts((prev) => {
      const exists = prev.some((b) => b.id === id);
      const next = exists ? prev.map((b) => (b.id === id ? payload : b)) : [payload, ...prev];
      writeLS(LS_KEYS.blog, next);
      return next;
    });
    return payload;
  }

  async function deleteBlogPost(id) {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'blogPosts', id));
    }
    setBlogPosts((prev) => {
      const next = prev.filter((b) => b.id !== id);
      writeLS(LS_KEYS.blog, next);
      return next;
    });
  }

  // Messages / Team Chat
  async function submitMessage(msg) {
    const base = {
      name: String(msg.name || 'Guest').slice(0, 120),
      email: String(msg.email || '').slice(0, 180),
      phone: String(msg.phone || '').slice(0, 40),
      subject: String(msg.subject || 'Store Inquiry').slice(0, 120),
      source: String(msg.source || 'contact_form').slice(0, 40),
      message: String(msg.message || '').slice(0, 4000),
      read: false
    };

    if (isFirebaseConfigured && db) {
      const ref = await addDoc(collection(db, 'messages'), {
        ...base,
        createdAt: serverTimestamp()
      });
      const created = { id: ref.id, ...base, createdAt: new Date().toISOString() };
      setMessages((prev) => {
        const next = [created, ...prev];
        writeLS(LS_KEYS.messages, next);
        return next;
      });
      return created;
    }

    const created = { id: `msg-${Date.now()}`, ...base, createdAt: new Date().toISOString() };
    setMessages((prev) => {
      const next = [created, ...prev];
      writeLS(LS_KEYS.messages, next);
      return next;
    });
    return created;
  }

  async function toggleMessageRead(id) {
    const target = messages.find((m) => m.id === id);
    if (!target) return;
    const read = !target.read;
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'messages', id), { read, updatedAt: serverTimestamp() });
    }
    setMessages((prev) => {
      const next = prev.map((m) => (m.id === id ? { ...m, read } : m));
      writeLS(LS_KEYS.messages, next);
      return next;
    });
  }

  async function deleteMessage(id) {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'messages', id));
    }
    setMessages((prev) => {
      const next = prev.filter((m) => m.id !== id);
      writeLS(LS_KEYS.messages, next);
      return next;
    });
  }

  // Newsletter
  async function subscribeNewsletter(email) {
    const clean = String(email || '').trim().toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      throw new Error('Please enter a valid email address.');
    }
    if (isFirebaseConfigured && db) {
      await addDoc(collection(db, 'newsletter'), {
        email: clean,
        createdAt: serverTimestamp()
      });
    }
    const created = { id: `sub-${Date.now()}`, email: clean, createdAt: new Date().toISOString() };
    setSubscribers((prev) => {
      if (prev.some((s) => s.email === clean)) return prev;
      const next = [created, ...prev];
      writeLS(LS_KEYS.newsletter, next);
      return next;
    });
    return created;
  }

  return (
    <StoreContext.Provider
      value={{
        products,
        settings,
        orders,
        blogPosts,
        messages,
        subscribers,
        loadingStore,
        saveProduct,
        deleteProduct,
        toggleProductFlag,
        restockProduct,
        updateSettings,
        createOrder,
        updateOrder,
        findOrderByNumber,
        saveBlogPost,
        deleteBlogPost,
        submitMessage,
        toggleMessageRead,
        deleteMessage,
        subscribeNewsletter
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
