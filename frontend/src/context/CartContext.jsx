import React, { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);
const CART_KEY = 'yebaz_cart_v1';
const WISHLIST_KEY = 'yebaz_wishlist_v1';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => readJson(CART_KEY, []));
  const [wishlist, setWishlist] = useState(() => readJson(WISHLIST_KEY, []));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // ignore quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  function showToast(message, type = 'success') {
    const id = Date.now();
    setToast({ id, message, type });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3000);
  }

  function addToCart(product, { size, color, qty = 1, openDrawer = true } = {}) {
    if (!product || !product.inStock) {
      showToast('This item is currently sold out.', 'error');
      return;
    }
    const chosenSize = size || product.sizes?.[0] || 'M';
    const chosenColor =
      typeof color === 'string'
        ? color
        : color?.name || product.colors?.[0]?.name || 'Default';
    const key = `${product.id}__${chosenSize}__${chosenColor}`;

    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, qty: Math.min(99, i.qty + qty) } : i
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          sku: product.sku,
          name: product.name,
          category: product.category,
          priceUgx: Number(product.priceUgx || 0),
          image: product.image_urls?.[0] || '/images/brand/yebaz-logo.svg',
          size: chosenSize,
          color: chosenColor,
          qty: Math.max(1, qty)
        }
      ];
    });
    showToast(`Added ${product.name} to bag`);
    if (openDrawer) setDrawerOpen(true);
  }

  function updateQty(key, qty) {
    if (qty <= 0) {
      removeItem(key);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, qty: Math.min(99, qty) } : i))
    );
  }

  function removeItem(key) {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }

  function clearCart() {
    setItems([]);
  }

  function toggleWishlist(productId) {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  }

  function isWishlisted(productId) {
    return wishlist.includes(productId);
  }

  const itemCount = items.reduce((sum, i) => sum + i.qty, 0);
  const subtotalUgx = items.reduce((sum, i) => sum + i.priceUgx * i.qty, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotalUgx,
        wishlist,
        drawerOpen,
        setDrawerOpen,
        toast,
        showToast,
        addToCart,
        updateQty,
        removeItem,
        clearCart,
        toggleWishlist,
        isWishlisted
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
