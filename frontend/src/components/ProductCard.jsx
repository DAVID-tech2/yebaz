import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { resolveMediaUrl } from '../config/media.js';
import { formatUGX } from '../utils/format.js';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useCart();
  if (!product) return null;

  const wishlisted = isWishlisted(product.id);
  const imgUrl = resolveMediaUrl(product.image_urls?.[0]);
  const hasDiscount =
    Number(product.regularPriceUgx || 0) > Number(product.priceUgx || 0);
  const discountPct = hasDiscount
    ? Math.round(
        ((product.regularPriceUgx - product.priceUgx) / product.regularPriceUgx) * 100
      )
    : 0;

  return (
    <div className="group flex flex-col bg-white rounded-2xl border border-slate-200/80 overflow-hidden hover:shadow-lg hover:border-slate-300 transition-all duration-300">
      <div className="relative aspect-[4/5] bg-slate-100 overflow-hidden">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <img
            src={imgUrl}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/images/brand/yebaz-logo.jpg';
            }}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {!product.inStock ? (
            <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full bg-slate-900 text-white">
              Sold Out
            </span>
          ) : (
            <>
              {hasDiscount && (
                <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full bg-orange-600 text-white">
                  -{discountPct}%
                </span>
              )}
              {product.isNew && (
                <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full bg-sky-600 text-white">
                  New
                </span>
              )}
            </>
          )}
        </div>

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm border transition ${
            wishlisted
              ? 'bg-orange-600 border-orange-600 text-white'
              : 'bg-white/90 border-slate-200 text-slate-700 hover:text-orange-600'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Hover Quick-Add */}
        {product.inStock && (
          <div className="absolute inset-x-3 bottom-3 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
            <button
              type="button"
              onClick={() => addToCart(product, { qty: 1 })}
              className="w-full py-2.5 px-3 bg-slate-900/95 hover:bg-orange-600 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Quick Add
            </button>
          </div>
        )}
      </div>

      <div className="p-3.5 sm:p-4 flex flex-col flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-700 mb-1">
          {product.category}
        </p>
        <Link
          to={`/product/${product.id}`}
          className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug hover:text-sky-700 transition mb-2 flex-1"
        >
          {product.name}
        </Link>
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-sm sm:text-base font-extrabold text-slate-900">
            {formatUGX(product.priceUgx)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-slate-400 line-through">
              {formatUGX(product.regularPriceUgx)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
