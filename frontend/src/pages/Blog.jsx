import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { resolveMediaUrl } from '../config/media.js';
import { formatDate } from '../utils/format.js';

export default function Blog() {
  const { blogPosts } = useStore();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const published = useMemo(() => blogPosts.filter((p) => p.published !== false), [blogPosts]);
  const categories = useMemo(() => {
    const s = new Set(published.map((p) => p.category || 'Style'));
    return ['All', ...Array.from(s)];
  }, [published]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return published.filter((post) => {
      if (category !== 'All' && post.category !== category) return false;
      if (q && !`${post.title} ${post.excerpt} ${post.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [published, category, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-sky-700 mb-1">
            Yebaz Journal
          </p>
          <h1 className="text-3xl font-extrabold text-slate-950">Style & Care Guides</h1>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-300 focus:border-sky-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
              category === cat
                ? 'bg-slate-900 border-slate-900 text-white'
                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((post) => (
          <Link
            key={post.id}
            to={`/blog/${post.slug}`}
            className="group rounded-2xl border border-slate-200 overflow-hidden bg-white hover:shadow-lg transition flex flex-col"
          >
            <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
              <img
                src={resolveMediaUrl(post.coverImage)}
                alt={post.title}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/images/brand/yebaz-logo.jpg';
                }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-sky-700 mb-2">
                <span>{post.category}</span>
                <span className="text-slate-400 font-medium normal-case">
                  {formatDate(post.publishedAt)}
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-slate-950 leading-snug mb-2 group-hover:text-sky-700 transition">
                {post.title}
              </h2>
              <p className="text-sm text-slate-600 line-clamp-3 flex-1 mb-4">{post.excerpt}</p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-600">
                Read Article <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
