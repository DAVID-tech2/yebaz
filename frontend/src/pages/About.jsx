import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { resolveMediaUrl } from '../config/media.js';

export default function About() {
  const { settings, products } = useStore();
  const gallery = products.slice(0, 4).map((p) => p.image_urls?.[0]).filter(Boolean);

  return (
    <div>
      {/* Showroom Hero */}
      <section className="bg-slate-950 text-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-bold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" /> About Yebaz
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight">
              {settings.about.headline}
            </h1>
            <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
              {settings.about.story}
            </p>
            <p className="text-sm text-sky-300 font-semibold max-w-2xl">
              Mission: {settings.about.mission}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[4/5] max-w-sm mx-auto rounded-3xl overflow-hidden border border-slate-700 bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 shadow-2xl">
              <img
                src={resolveMediaUrl('/images/brand/ceo-hero.png')}
                alt="Yebaz Founder & CEO"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/images/brand/yebaz-logo.jpg';
                }}
                className="w-full h-full object-contain object-bottom pt-4"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3 Quality Standards */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 mb-8 text-center">
          Our 3 Quality Standards
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: ShieldCheck,
              title: 'Curated Fabrics',
              desc: 'Breathable linen, heavyweight cotton tees, durable knitwear, and clean leather footwear built for daily Kampala wear.'
            },
            {
              icon: Sparkles,
              title: 'Modern Casual Focus',
              desc: 'Zero stiff suits or outdated stock. Every piece is selected for effortless casual, smart-casual, and streetwear styling.'
            },
            {
              icon: Truck,
              title: 'Fast Local Fulfillment',
              desc: 'Order online with MTN MoMo or Airtel Money, get same-day delivery in Kampala, or pick up free at Kooki Tower Shop 417.'
            }
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="w-11 h-11 rounded-xl bg-slate-900 text-orange-400 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-950 mb-2">{title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4-Image Gallery */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {gallery.map((img, i) => (
            <div key={i} className="aspect-[4/5] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
              <img
                src={resolveMediaUrl(img)}
                alt={`Yebaz look ${i + 1}`}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/images/brand/yebaz-logo.jpg';
                }}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Kooki Tower CTA Strip */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="rounded-3xl bg-sky-600 text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-sky-100 inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4" /> Visit Us In Person
            </p>
            <h3 className="text-2xl sm:text-3xl font-extrabold">{settings.contact.address}</h3>
            <p className="text-sm text-sky-100">{settings.contact.hours}</p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/shop" className="px-6 py-3 rounded-xl bg-slate-950 hover:bg-orange-600 text-white text-sm font-bold transition">
              Shop Online
            </Link>
            <Link to="/contact" className="px-6 py-3 rounded-xl bg-white text-slate-950 hover:bg-slate-100 text-sm font-bold transition">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
