import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { YEBAZ_CATEGORIES } from '../data/seedProducts.js';
import { formatUGX } from '../utils/format.js';
import ProductCard from '../components/ProductCard.jsx';

export default function Shop() {
  const { products } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [size, setSize] = useState('All');
  const [color, setColor] = useState('All');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const maxCatalogPrice = useMemo(() => {
    const max = Math.max(...products.map((p) => Number(p.priceUgx || 0)), 300000);
    return Math.ceil(max / 50000) * 50000;
  }, [products]);
  const [maxPrice, setMaxPrice] = useState(maxCatalogPrice);

  useEffect(() => {
    setMaxPrice(maxCatalogPrice);
  }, [maxCatalogPrice]);

  useEffect(() => {
    const urlCat = searchParams.get('category') || 'All';
    const urlQ = searchParams.get('q') || '';
    const urlSort = searchParams.get('sort') || 'featured';
    setCategory(urlCat);
    setQuery(urlQ);
    setSortBy(urlSort);
  }, [searchParams]);

  const allSizes = useMemo(() => {
    const s = new Set();
    products.forEach((p) => (p.sizes || []).forEach((sz) => s.add(sz)));
    return ['All', ...Array.from(s)];
  }, [products]);

  const allColors = useMemo(() => {
    const c = new Set();
    products.forEach((p) =>
      (p.colors || []).forEach((col) => c.add(typeof col === 'string' ? col : col.name))
    );
    return ['All', ...Array.from(c).slice(0, 14)];
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (size !== 'All' && !(p.sizes || []).includes(size)) return false;
      if (color !== 'All') {
        const names = (p.colors || []).map((c) => (typeof c === 'string' ? c : c.name));
        if (!names.includes(color)) return false;
      }
      if (Number(p.priceUgx || 0) > maxPrice) return false;
      if (inStockOnly && !p.inStock) return false;
      if (q) {
        const hay = `${p.name} ${p.category} ${p.subcategory} ${p.sku} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.priceUgx - b.priceUgx);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.priceUgx - a.priceUgx);
    else if (sortBy === 'newest') sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew));
    else sorted.sort((a, b) => Number(b.featured) - Number(a.featured) || Number(b.topSelling) - Number(a.topSelling));
    return sorted;
  }, [products, category, size, color, maxPrice, inStockOnly, query, sortBy]);

  function resetAll() {
    setQuery('');
    setCategory('All');
    setSize('All');
    setColor('All');
    setSortBy('featured');
    setInStockOnly(false);
    setMaxPrice(maxCatalogPrice);
    setSearchParams({});
  }

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-3">
          Category
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {['All', ...YEBAZ_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                const next = new URLSearchParams(searchParams);
                if (cat === 'All') next.delete('category');
                else next.set('category', cat);
                setSearchParams(next);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                category === cat
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-3">
          Size
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {allSizes.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setSize(sz)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition ${
                size === sz
                  ? 'bg-sky-600 border-sky-600 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-3">
          Color
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {allColors.map((col) => (
            <button
              key={col}
              type="button"
              onClick={() => setColor(col)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                color === col
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
              }`}
            >
              {col}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
            Max Price
          </h3>
          <span className="text-xs font-bold text-sky-700">{formatUGX(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={20000}
          max={maxCatalogPrice}
          step={5000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-sky-600"
        />
      </div>

      <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 cursor-pointer">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="w-4 h-4 rounded accent-sky-600"
        />
        In stock only
      </label>

      <button
        type="button"
        onClick={resetAll}
        className="w-full py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
      >
        Reset All Filters
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 lg:py-12">
      {/* Page Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-sky-700 mb-1">
            Yebaz Collection
          </p>
          <h1 className="text-3xl font-extrabold text-slate-950">
            {category === 'All' ? 'Shop All Menswear' : category}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Showing {filtered.length} of {products.length} items
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search items..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-300 focus:border-sky-600 focus:outline-none"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 text-sm font-semibold rounded-xl border border-slate-300 bg-white focus:border-sky-600 focus:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 p-5 rounded-2xl border border-slate-200 bg-slate-50">
            {filterPanel}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="py-20 text-center bg-slate-50 rounded-2xl border border-slate-200">
              <p className="text-base font-bold text-slate-900 mb-1">No matching items found</p>
              <p className="text-sm text-slate-500 mb-5">
                Try adjusting your search or clearing active filters.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 lg:hidden flex justify-end"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-80 max-w-[90vw] bg-white h-full overflow-y-auto p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-200">
              <h2 className="text-base font-extrabold">Filter Catalog</h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterPanel}
          </div>
        </div>
      )}
    </div>
  );
}
