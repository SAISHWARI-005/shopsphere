'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import ProductCard from '@/components/ProductCard';

const slides = [
  { bg: 'from-blue-950 via-indigo-900 to-slate-900', title: "Men's Collection", sub: "Premium styles for the modern man", cta: "Shop Men's", href: '/shop/men', emoji: '🕴️', accent: 'text-blue-300' },
  { bg: 'from-purple-950 via-fuchsia-900 to-rose-900', title: "Women's Fashion", sub: "Elegance meets everyday comfort", cta: "Shop Women's", href: '/shop/women', emoji: '✨', accent: 'text-fuchsia-300' },
  { bg: 'from-orange-950 via-amber-900 to-yellow-900', title: "Kids' World", sub: "Bright colors for bright futures", cta: "Shop Kids'", href: '/shop/kids', emoji: '🌟', accent: 'text-amber-300' },
];

const sections = [
  { label: "Men's",   href: '/shop/men',   color: 'from-blue-800 to-indigo-900',   emoji: '🕴️', desc: 'Smart casuals & formals',     hover: 'hover:shadow-blue-900/50'  },
  { label: "Women's", href: '/shop/women', color: 'from-fuchsia-800 to-rose-900',  emoji: '✨',  desc: 'Trendy & elegant wear',       hover: 'hover:shadow-fuchsia-900/50' },
  { label: "Kids'",   href: '/shop/kids',  color: 'from-amber-700 to-orange-900',  emoji: '🌟', desc: 'Fun & comfortable styles',    hover: 'hover:shadow-amber-900/50'  },
];

const categoryLinks = [
  { name: 'Clothing', emoji: '👕', color: 'from-blue-900/60 to-blue-800/40',       border: 'border-blue-700/50'   },
  { name: 'Footwear', emoji: '👟', color: 'from-rose-900/60 to-rose-800/40',       border: 'border-rose-700/50'   },
  { name: 'Eyewear',  emoji: '🕶️', color: 'from-purple-900/60 to-purple-800/40',   border: 'border-purple-700/50' },
  { name: 'Watches',  emoji: '⌚', color: 'from-amber-900/60 to-amber-800/40',     border: 'border-amber-700/50'  },
];

export default function HomePage() {
  const [current,     setCurrent]     = useState(0);
  const [featured,    setFeatured]    = useState<any[]>([]);
  const [newArrivals, setNewArrivals] = useState<any[]>([]);

  useEffect(() => {
    const t = setInterval(() => setCurrent(c => (c + 1) % 3), 4500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    fetch('/api/products?featured=true').then(r => r.json()).then(d => setFeatured(Array.isArray(d) ? d.slice(0,8) : []));
    fetch('/api/products?new=true').then(r => r.json()).then(d => setNewArrivals(Array.isArray(d) ? d.slice(0,8) : []));
  }, []);

  const slide = slides[current];

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar />

      {/* ── Hero Banner ── */}
      <div className={`relative bg-gradient-to-br ${slide.bg} transition-all duration-1000 overflow-hidden min-h-[520px] flex items-center`}>
        <div className="absolute inset-0">
          {[
            { w: 400, h: 400, t: -20, r: -10 },
            { w: 250, h: 250, t: 50,  r: 30  },
            { w: 180, h: 180, t: 10,  r: 50  },
          ].map((c, i) => (
            <div key={i} className="absolute rounded-full bg-white/5"
              style={{ width: c.w, height: c.h, top: `${c.t}%`, right: `${c.r}%` }} />
          ))}
        </div>
        <div className="max-w-7xl mx-auto px-8 lg:px-16 relative z-10 py-20 w-full">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-5 py-2 mb-6">
              <span className="text-2xl">{slide.emoji}</span>
              <span className={`text-sm font-semibold ${slide.accent}`}>New Season Collection</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black mb-6 leading-none">{slide.title}</h1>
            <p className="text-xl md:text-2xl text-white/70 mb-10 leading-relaxed">{slide.sub}</p>
            <div className="flex gap-4 flex-wrap">
              <Link href={slide.href}
                className="bg-white text-gray-900 font-black px-10 py-5 rounded-2xl hover:bg-gray-100 transition-all transform hover:scale-105 text-lg shadow-2xl">
                {slide.cta} →
              </Link>
              <Link href="/register"
                className="bg-white/10 backdrop-blur-sm border-2 border-white/30 hover:border-white/60 text-white font-bold px-8 py-5 rounded-2xl transition-all text-lg">
                Join Free
              </Link>
            </div>
          </div>
        </div>
        {/* Slide dots */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3">
          {slides.map((_, i) => (
            <button key={i} onClick={() => setCurrent(i)}
              className={`rounded-full transition-all duration-300 ${i === current ? 'w-10 h-3 bg-white' : 'w-3 h-3 bg-white/40 hover:bg-white/60'}`} />
          ))}
        </div>
      </div>

      {/* ── Shop by Section ── */}
      <div className="max-w-7xl mx-auto px-8 lg:px-16 py-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="text-4xl font-black text-white">Shop by Section</h2>
            <p className="text-gray-400 mt-2 text-lg">Find your perfect style</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sections.map(s => (
            <Link key={s.href} href={s.href}
              className={`group relative bg-gradient-to-br ${s.color} rounded-3xl p-10 overflow-hidden hover:scale-[1.02] transition-all duration-300 shadow-xl ${s.hover} hover:shadow-2xl`}>
              <div className="absolute -bottom-6 -right-6 text-[120px] opacity-15 group-hover:opacity-25 transition-opacity leading-none">
                {s.emoji}
              </div>
              <span className="text-6xl mb-5 block">{s.emoji}</span>
              <h3 className="text-3xl font-black text-white mb-2">{s.label}</h3>
              <p className="text-white/60 text-base mb-6">{s.desc}</p>
              <span className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white text-sm font-bold px-5 py-2.5 rounded-xl transition-colors">
                Explore Collection →
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* ── Categories ── */}
      <div className="max-w-7xl mx-auto px-8 lg:px-16 pb-16">
        <h2 className="text-3xl font-black mb-6 text-white">Browse Categories</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {categoryLinks.map(c => (
            <div key={c.name}
              className={`bg-gradient-to-br ${c.color} border ${c.border} rounded-2xl p-8 flex flex-col items-center gap-3 cursor-pointer transition-all hover:scale-105 hover:shadow-xl`}>
              <span className="text-5xl">{c.emoji}</span>
              <span className="text-white font-bold text-lg">{c.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Trending Products ── */}
      {featured.length > 0 && (
        <div className="max-w-7xl mx-auto px-8 lg:px-16 pb-20">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-4xl font-black text-white">Trending Now 🔥</h2>
              <p className="text-gray-400 mt-2 text-lg">Our most popular picks this season</p>
            </div>
            <Link href="/shop/men" className="text-indigo-400 hover:text-indigo-300 font-semibold text-sm hover:underline">View All →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {featured.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      )}

      {/* ── New Arrivals ── */}
      {newArrivals.length > 0 && (
        <div className="max-w-7xl mx-auto px-8 lg:px-16 pb-20">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-4xl font-black text-white">New Arrivals ✨</h2>
              <p className="text-gray-400 mt-2 text-lg">Fresh styles just dropped</p>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {newArrivals.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      )}

      {/* ── Empty State ── */}
      {featured.length === 0 && newArrivals.length === 0 && (
        <div className="max-w-7xl mx-auto px-8 py-24 text-center">
          <p className="text-8xl mb-6">🛍️</p>
          <h3 className="text-3xl font-black text-white mb-3">Products Coming Soon</h3>
          <p className="text-gray-400 text-lg mb-8">Admin can add products from the admin panel</p>
          <Link href="/login" className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-2xl font-bold text-lg transition-colors">
            Admin Login →
          </Link>
        </div>
      )}

      {/* ── Footer ── */}
      <footer className="border-t border-gray-800 py-14 mt-8">
        <div className="max-w-7xl mx-auto px-8 lg:px-16">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
              <h3 className="text-3xl font-black mb-1">Shop<span className="text-indigo-400">Sphere</span></h3>
              <p className="text-gray-400">Your one-stop fashion destination</p>
            </div>
            <div className="flex gap-8 text-gray-400">
              {[
                { label: "Men's",   href: '/shop/men'   },
                { label: "Women's", href: '/shop/women' },
                { label: "Kids'",   href: '/shop/kids'  },
                { label: 'Sign In', href: '/login'      },
              ].map(l => (
                <Link key={l.href} href={l.href} className="hover:text-white transition-colors font-medium">{l.label}</Link>
              ))}
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-6 text-center text-gray-600 text-sm">
            © 2026 ShopSphere. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}