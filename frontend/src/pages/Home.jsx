import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Flame,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Truck
} from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { YEBAZ_CATEGORIES } from '../data/seedProducts.js';
import { resolveMediaUrl } from '../config/media.js';
import ProductCard from '../components/ProductCard.jsx';

export default function Home() {
  const { products, settings, subscribeNewsletter } = useStore();
  const { showToast } = useCart();

  const slides = settings.heroSlides || [];
  const [slideIndex, setSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [submittingNews, setSubmittingNews] = useState(false);

  // Auto-scroll hero carousel every 3 seconds
  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const id = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 3000);
    return () => window.clearInterval(id);
  }, [paused, slides.length]);

  const currentSlide = slides[slideIndex] || slides[0];

  const featuredProducts = useMemo(() => {
    const list = products.filter((p) => p.featured);
    return (list.length ? list : products).slice(0, 8);
  }, [products]);

  const topSellingProducts = useMemo(() => {
    const list = products.filter((p) => p.topSelling);
    return (list.length ? list : products.slice(8)).slice(0, 8);
  }, [products]);

  const newArrivals = useMemo(() => {
    const list = products.filter((p) => p.isNew);
    return (list.length ? list : products.slice(16)).slice(0, 8);
  }, [products]);

  const categoryCards = useMemo(() => {
    return YEBAZ_CATEGORIES.map((cat) => {
      const sample = products.find((p) => p.category === cat && p.image_urls?.[0]);
      const count = products.filter((p) => p.category === cat).length;
      return {
        name: cat,
        count,
        image: sample?.image_urls?.[0] || '/images/brand/yebaz-logo.jpg'
      };
    });
  }, [products]);

  async function handleNewsletter(e) {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmittingNews(true);
    try {
      await subscribeNewsletter(newsletterEmail);
      setNewsletterEmail('');
      showToast('Subscribed! Welcome to Yebaz updates.');
    } catch (err) {
      showToast(err.message || 'Please enter a valid email.', 'error');
    } finally {
      setSubmittingNews(false);
    }
  }

  return (
    <div className="bg-white">
      {/* Hero Carousel */}
      {currentSlide && (
        <section
          className="relative bg-slate-950 text-white overflow-hidden"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="max-w-7xl mx-auto px-4 py-10 lg:py-16 grid lg:grid-cols-12 gap-8 items-center min-h-[520px]">
            <div className="lg:col-span-7 space-y-5 z-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-[11px] font-bold uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5" />
                {currentSlide.eyebrow}
              </span>
              <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold leading-[1.08] tracking-tight text-white">
                {currentSlide.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
                {currentSlide.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to={currentSlide.primaryCtaLink || '/shop'}
                  className="px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-sm font-bold inline-flex items-center gap-2 shadow-lg shadow-orange-600/25 transition"
                >
                  {currentSlide.primaryCtaLabel || 'Shop Collection'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to={currentSlide.secondaryCtaLink || '/contact'}
                  className="px-6 py-3 rounded-xl border border-slate-600 hover:border-white text-white text-sm font-bold transition"
                >
                  {currentSlide.secondaryCtaLabel || 'Visit Showroom'}
                </Link>
              </div>

              {/* Dots + Arrows */}
              {slides.length > 1 && (
                <div className="flex items-center gap-4 pt-5">
                  <div className="flex items-center gap-2">
                    {slides.map((s, idx) => (
                      <button
                        key={s.id || idx}
                        type="button"
                        onClick={() => setSlideIndex(idx)}
                        aria-label={`Go to slide ${idx + 1}`}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          idx === slideIndex
                            ? 'w-7 bg-orange-500'
                            : 'w-2 bg-slate-600 hover:bg-slate-400'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5 ml-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)
                      }
                      aria-label="Previous slide"
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSlideIndex((prev) => (prev + 1) % slides.length)}
                      aria-label="Next slide"
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 4:5 Framed Image */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-full max-w-[360px] aspect-[4/5] rounded-3xl overflow-hidden border border-slate-700/80 shadow-2xl bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 relative">
                <img
                  key={currentSlide.image}
                  src={resolveMediaUrl(currentSlide.image)}
                  alt={currentSlide.title}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/images/brand/yebaz-logo.jpg';
                  }}
                  className={`w-full h-full transition-transform duration-500 hover:scale-105 ${
                    String(currentSlide.image || '').includes('/brand/ceo-')
                      ? 'object-contain object-bottom pt-4'
                      : 'object-cover object-center'
                  }`}
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/60 to-transparent pointer-events-none" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Trust Strip */}
      <section className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: Truck, title: 'Same-Day Kampala Delivery', sub: 'Free over UGX 150,000' },
            { icon: Smartphone, title: 'MTN MoMo & Airtel Money', sub: 'Manual fast verification' },
            { icon: RefreshCw, title: '7-Day Easy Exchanges', sub: 'Hassle-free size swaps' },
            { icon: ShieldCheck, title: 'Quality Guaranteed', sub: 'Curated menswear fits' }
          ].map(({ icon: Icon, title, sub }) => (
            <div key={title} className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">{title}</p>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-sky-700 mb-1">
              Curated Wardrobe
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-sm font-bold text-slate-900 hover:text-orange-600 inline-flex items-center gap-1 transition"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categoryCards.map((cat) => (
            <Link
              key={cat.name}
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className="group relative aspect-[4/5] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200"
            >
              <img
                src={resolveMediaUrl(cat.image)}
                alt={cat.name}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/images/brand/yebaz-logo.jpg';
                }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
              <div className="absolute inset-x-3 bottom-3 text-white">
                <p className="text-sm font-extrabold leading-tight">{cat.name}</p>
                <p className="text-[11px] text-slate-300">{cat.count} styles</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Essentials */}
      <section className="max-w-7xl mx-auto px-4 pb-14">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-sky-700 mb-1">
              Handpicked Picks
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
              Featured Essentials
            </h2>
          </div>
          <Link
            to="/shop?sort=featured"
            className="text-sm font-bold text-slate-900 hover:text-orange-600 inline-flex items-center gap-1 transition"
          >
            Shop All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {featuredProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Top Selling */}
      <section className="bg-slate-50 border-y border-slate-200/80 py-14">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-orange-600 mb-1 inline-flex items-center gap-1.5">
                <Flame className="w-4 h-4" /> Customer Favorites
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
                Top Selling
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-sm font-bold text-slate-900 hover:text-orange-600 inline-flex items-center gap-1 transition"
            >
              Browse More <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {topSellingProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 3-Card Promo Strip */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="grid md:grid-cols-3 gap-5">
          {(settings.promoBanners || []).slice(0, 3).map((banner) => (
            <Link
              key={banner.id}
              to={banner.ctaLink || '/shop'}
              className="group relative aspect-[4/3] md:aspect-[4/5] rounded-2xl overflow-hidden bg-slate-900"
            >
              <img
                src={resolveMediaUrl(banner.image)}
                alt={banner.title}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/images/brand/yebaz-logo.jpg';
                }}
                className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
              <div className="absolute inset-x-5 bottom-5 text-white">
                <p className="text-[11px] font-bold uppercase tracking-widest text-sky-300 mb-1">
                  {banner.eyebrow}
                </p>
                <h3 className="text-2xl font-extrabold mb-1.5">{banner.title}</h3>
                <p className="text-xs text-slate-200 leading-relaxed mb-3 line-clamp-2">
                  {banner.description}
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-400 group-hover:text-orange-300">
                  {banner.ctaLabel} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-sky-700 mb-1">
              Just Landed
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
              New Arrivals
            </h2>
          </div>
          <Link
            to="/shop?sort=newest"
            className="text-sm font-bold text-slate-900 hover:text-orange-600 inline-flex items-center gap-1 transition"
          >
            View New <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Brand Story Highlight */}
      <section className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 grid lg:grid-cols-2 gap-12 items-center">
          <div className="grid grid-cols-2 gap-4">
            <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-gradient-to-b from-slate-700 via-slate-800 to-slate-900 border border-slate-700/60">
              <img
                src={resolveMediaUrl(settings.about.showroomImagePrimary)}
                alt="Yebaz Founder & CEO"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/images/brand/yebaz-logo.jpg';
                }}
                className="w-full h-full object-contain object-bottom pt-3"
              />
            </div>
            <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-gradient-to-b from-slate-700 via-slate-800 to-slate-900 border border-slate-700/60 mt-8">
              <img
                src={resolveMediaUrl(settings.about.showroomImageSecondary)}
                alt="Yebaz Founder & CEO — Knit Polo"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/images/brand/yebaz-logo.jpg';
                }}
                className="w-full h-full object-contain object-bottom pt-3"
              />
            </div>
          </div>

          <div className="space-y-5">
            <p className="text-xs font-bold uppercase tracking-widest text-sky-400">
              Our Kampala Showroom
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">
              {settings.about.headline}
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {settings.about.story}
            </p>
            <div className="flex items-start gap-2.5 text-sm text-slate-200 bg-white/5 border border-white/10 rounded-xl p-4">
              <MapPin className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">{settings.contact.address}</p>
                <p className="text-xs text-slate-400 mt-0.5">{settings.contact.hours}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/about"
                className="px-5 py-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-sm font-bold transition"
              >
                Read Our Story
              </Link>
              <Link
                to="/contact"
                className="px-5 py-3 rounded-xl border border-slate-600 hover:border-white text-white text-sm font-bold transition"
              >
                Visit Showroom
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why Men Choose Yebaz */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-sky-700 mb-1">
            The Yebaz Standard
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
            Why Men Choose Yebaz
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              title: 'Fabric First',
              text: 'Every shirt, polo, knit, and shoe is selected for breathable wear in Kampala weather and lasting structure after wash.'
            },
            {
              title: 'Honest Sizing',
              text: 'Straightforward S–XXL clothing measurements and standard EU 40–45 footwear sizing, with 7-day easy exchanges.'
            },
            {
              title: 'Direct Local Service',
              text: 'Order online with MTN MoMo or Airtel Money, chat directly on WhatsApp, or pick up at Kooki Tower Shop 417.'
            }
          ].map((card, i) => (
            <div
              key={card.title}
              className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-sky-300 transition"
            >
              <span className="inline-flex w-9 h-9 rounded-xl bg-slate-900 text-white font-extrabold text-sm items-center justify-center mb-4">
                0{i + 1}
              </span>
              <h3 className="text-lg font-extrabold text-slate-950 mb-2">{card.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{card.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter Banner */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="bg-sky-600 rounded-3xl px-6 py-10 sm:px-12 sm:py-12 text-white flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="max-w-xl text-center lg:text-left">
            <h2 className="text-2xl sm:text-3xl font-extrabold mb-2">
              Get First Dibs on New Drops
            </h2>
            <p className="text-sm text-sky-100">
              Join the Yebaz list for restocks, Kampala pop-ups, and exclusive member promo codes like <strong>YEBAZ10</strong>.
            </p>
          </div>
          <form
            onSubmit={handleNewsletter}
            className="w-full max-w-md flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 px-4 py-3 rounded-xl bg-white text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={submittingNews}
              className="px-6 py-3 rounded-xl bg-slate-950 hover:bg-orange-600 text-white text-sm font-bold transition shrink-0 disabled:opacity-60"
            >
              {submittingNews ? 'Saving...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>

      {/* Embedded Interactive Showroom Map */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="rounded-3xl overflow-hidden border border-slate-200 bg-slate-50 grid lg:grid-cols-12">
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Find Us In Kampala
            </p>
            <h3 className="text-2xl font-extrabold text-slate-950">
              Visit Yebaz at Kooki Tower
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {settings.contact.address}
            </p>
            <p className="text-xs font-semibold text-slate-700">
              {settings.contact.hours}
            </p>
            <p className="text-sm font-extrabold text-slate-950">
              {settings.contact.phone}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href="https://www.google.com/maps/search/?api=1&query=Kooki+Tower+opposite+CPS+Kampala+Uganda"
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-orange-600 text-white text-xs font-bold transition"
              >
                Open in Google Maps
              </a>
              <Link
                to="/contact"
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-800 hover:border-slate-900 text-xs font-bold transition"
              >
                Contact Page
              </Link>
            </div>
          </div>
          <div className="lg:col-span-7 min-h-[300px] bg-slate-200">
            <iframe
              title="Yebaz Showroom — Kooki Tower opposite CPS Kampala Uganda"
              src="https://maps.google.com/maps?q=Kooki+Tower+opposite+CPS+Kampala+Uganda&t=&z=16&ie=UTF8&iwloc=&output=embed"
              className="w-full h-full min-h-[300px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
