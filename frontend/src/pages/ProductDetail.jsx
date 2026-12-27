import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  RefreshCw,
  Ruler,
  ShoppingBag,
  Truck
} from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { resolveMediaUrl } from '../config/media.js';
import { buildWhatsAppLink, formatUGX } from '../utils/format.js';
import ProductCard from '../components/ProductCard.jsx';
import SizeGuideModal from '../components/SizeGuideModal.jsx';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, settings } = useStore();
  const { addToCart, toggleWishlist, isWishlisted } = useCart();

  const product = products.find((p) => p.id === id) || products[0];

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0] || 'M');
  const [selectedColor, setSelectedColor] = useState(
    product?.colors?.[0]?.name || 'Default'
  );
  const [qty, setQty] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.category === product.category && p.id !== product.id)
      .slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold mb-3">Product not found</h1>
        <Link to="/shop" className="text-sky-700 font-bold hover:underline">
          Back to Shop
        </Link>
      </div>
    );
  }

  const images = product.image_urls?.length ? product.image_urls : ['/images/brand/yebaz-logo.svg'];
  const wishlisted = isWishlisted(product.id);
  const hasDiscount = Number(product.regularPriceUgx || 0) > Number(product.priceUgx || 0);

  const waMessage = `Hello Yebaz! I'm interested in:\n• ${product.name}\n• SKU: ${product.sku}\n• Size: ${selectedSize}\n• Color: ${selectedColor}\n• Price: ${formatUGX(product.priceUgx)}`;

  function handleExpressBuy() {
    addToCart(product, { size: selectedSize, color: selectedColor, qty, openDrawer: false });
    navigate('/checkout');
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 lg:py-12">
      <div className="text-xs text-slate-500 mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-slate-900">Home</Link>
        <span>/</span>
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-slate-900">
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-slate-900 font-semibold truncate">{product.name}</span>
      </div>

      <div className="grid lg:grid-cols-12 gap-10">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="aspect-[4/5] rounded-3xl overflow-hidden bg-slate-100 border border-slate-200">
            <img
              src={resolveMediaUrl(images[selectedImage] || images[0])}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/images/brand/yebaz-logo.svg';
              }}
              className="w-full h-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto no-scrollbar">
              {images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  className={`w-20 h-24 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                    selectedImage === i ? 'border-slate-900' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={resolveMediaUrl(img)}
                    alt={`${product.name} view ${i + 1}`}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/images/brand/yebaz-logo.svg';
                    }}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-1 rounded-full bg-sky-100 text-sky-800 text-[11px] font-bold uppercase tracking-wider">
                {product.category}
              </span>
              <span className="text-xs font-mono text-slate-500">SKU: {product.sku}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 leading-tight mb-3">
              {product.name}
            </h1>
            <div className="flex items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-950">
                {formatUGX(product.priceUgx)}
              </span>
              {hasDiscount && (
                <span className="text-base text-slate-400 line-through">
                  {formatUGX(product.regularPriceUgx)}
                </span>
              )}
            </div>
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold">
              {product.inStock ? (
                <span className="text-emerald-700 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> In stock ({product.stock} available)
                </span>
              ) : (
                <span className="text-red-600">Currently sold out</span>
              )}
            </p>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>

          {/* Colors */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2.5">
              Color: <span className="text-slate-950">{selectedColor}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {(product.colors || []).map((col) => {
                const name = typeof col === 'string' ? col : col.name;
                const hex = typeof col === 'string' ? '#0F172A' : col.hex || '#0F172A';
                const active = selectedColor === name;
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setSelectedColor(name)}
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                      active
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/40 shadow-inner"
                      style={{ backgroundColor: hex }}
                    />
                    {name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sizes */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Size: <span className="text-slate-950">{selectedSize}</span>
              </p>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 hover:text-sky-900 transition"
              >
                <Ruler className="w-3.5 h-3.5" />
                Size Guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {(product.sizes || []).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`min-w-[52px] px-3 py-2 rounded-xl text-xs font-bold border transition ${
                    selectedSize === sz
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200 text-slate-800 hover:border-slate-500'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity + Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex gap-3">
              <div className="inline-flex items-center border border-slate-300 rounded-xl bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-3 text-slate-600 hover:text-slate-950"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  className="p-3 text-slate-600 hover:text-slate-950"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!product.inStock}
                onClick={() =>
                  addToCart(product, { size: selectedSize, color: selectedColor, qty })
                }
                className="flex-1 py-3 px-5 rounded-xl bg-slate-900 hover:bg-sky-700 disabled:bg-slate-300 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition"
              >
                <ShoppingBag className="w-4 h-4" />
                {product.inStock ? 'Add to Bag' : 'Sold Out'}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className={`p-3 rounded-xl border transition ${
                  wishlisted
                    ? 'bg-orange-600 border-orange-600 text-white'
                    : 'border-slate-300 text-slate-700 hover:border-orange-500'
                }`}
              >
                <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            {product.inStock && (
              <button
                type="button"
                onClick={handleExpressBuy}
                className="w-full py-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold shadow-lg shadow-orange-600/20 transition"
              >
                Buy Now — Express Checkout
              </button>
            )}

            <a
              href={buildWhatsAppLink(settings.contact.whatsapp, waMessage)}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3 rounded-xl border border-emerald-500 text-emerald-700 hover:bg-emerald-50 text-sm font-bold inline-flex items-center justify-center gap-2 transition"
            >
              <MessageCircle className="w-4 h-4" />
              Inquire on WhatsApp
            </a>
          </div>

          {/* Delivery / Exchange Card */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs text-slate-700">
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-sky-600 shrink-0" />
              <span>Free In-Store Pickup at Kooki Tower Shop 417 · Same-day Kampala delivery available.</span>
            </div>
            <div className="flex items-center gap-2.5">
              <RefreshCw className="w-4 h-4 text-sky-600 shrink-0" />
              <span>7-day easy size exchanges for unworn items with tags intact.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-slate-200">
          <h2 className="text-2xl font-extrabold text-slate-950 mb-6">Related Pieces</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        initialTab={product.category === 'Footwear' ? 'footwear' : 'clothing'}
      />
    </div>
  );
}
