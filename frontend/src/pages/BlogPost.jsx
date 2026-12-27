import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { resolveMediaUrl } from '../config/media.js';
import { formatDate } from '../utils/format.js';

export default function BlogPost() {
  const { slug } = useParams();
  const { blogPosts } = useStore();
  const post = blogPosts.find((b) => b.slug === slug) || blogPosts[0];

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold mb-3">Article not found</h1>
        <Link to="/blog" className="text-sky-700 font-bold hover:underline">
          Back to Journal
        </Link>
      </div>
    );
  }

  return (
    <article className="max-w-3xl mx-auto px-4 py-10 lg:py-16">
      <Link
        to="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-950 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Journal
      </Link>

      <p className="text-xs font-bold uppercase tracking-widest text-sky-700 mb-2">
        {post.category} · {formatDate(post.publishedAt)}
      </p>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950 leading-tight mb-4">
        {post.title}
      </h1>
      <p className="text-sm text-slate-500 mb-6">By {post.author || 'Yebaz Editorial'}</p>

      <div className="aspect-[16/9] rounded-3xl overflow-hidden bg-slate-100 border border-slate-200 mb-8">
        <img
          src={resolveMediaUrl(post.coverImage)}
          alt={post.title}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/images/brand/yebaz-logo.svg';
          }}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="space-y-4 text-base text-slate-700 leading-relaxed whitespace-pre-line">
        {post.content}
      </div>

      <div className="mt-12 p-6 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p className="text-sm font-extrabold">Ready to refresh your rotation?</p>
          <p className="text-xs text-slate-300">Browse modern shirts, polos, tees, bottoms, and footwear.</p>
        </div>
        <Link
          to="/shop"
          className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold shrink-0"
        >
          Shop Yebaz
        </Link>
      </div>
    </article>
  );
}
