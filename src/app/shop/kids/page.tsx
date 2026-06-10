'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';

export default function KidsPage() {
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/categories?section=kids').then(r => r.json()).then(d => setCategories(Array.isArray(d) ? d : []));
  }, []);

  const defaultCategories = [
    { name: 'Clothing', icon: '🧒', color: 'from-amber-600 to-orange-800', desc: 'Colorful & comfy kids wear' },
    { name: 'Footwear', icon: '👟', color: 'from-orange-600 to-amber-800', desc: 'Fun shoes for little feet' },
    { name: 'Eyewear', icon: '🕶️', color: 'from-yellow-600 to-orange-700', desc: 'Cute & protective eyewear' },
    { name: 'Watches', icon: '⌚', color: 'from-amber-700 to-yellow-800', desc: 'Colorful kids watches' },
  ];

  const display = categories.length > 0
    ? categories.map(c => ({ name: c.name, icon: c.icon || '🛍️', color: 'from-amber-600 to-orange-800', desc: '' }))
    : defaultCategories;

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar />
      <div className="bg-gradient-to-br from-amber-800 via-orange-800 to-yellow-900 py-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="absolute rounded-full bg-white"
              style={{ width: 80+i*60, height: 80+i*60, top: `${i*15}%`, right: `${i*12}%` }} />
          ))}
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          <p className="text-amber-300 text-sm font-medium mb-2 uppercase tracking-widest">Explore</p>
          <h1 className="text-6xl font-black mb-4">Kids' <span className="text-amber-400">World</span></h1>
          <p className="text-amber-200/70 text-xl max-w-md">Fun, colorful & comfortable styles for little ones</p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-bold mb-2 text-white">Shop by Category</h2>
        <p className="text-gray-400 mb-8">Everything for your little ones</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {display.map((cat) => (
            <Link key={cat.name} href={`/shop/kids/${cat.name.toLowerCase()}`}
              className={`group bg-gradient-to-br ${cat.color} rounded-3xl p-8 hover:scale-105 transition-all duration-300 shadow-xl relative overflow-hidden`}>
              <div className="absolute -bottom-2 -right-2 text-8xl opacity-20 group-hover:opacity-30 transition-opacity">{cat.icon}</div>
              <span className="text-5xl mb-4 block">{cat.icon}</span>
              <h3 className="text-xl font-bold text-white mb-1">{cat.name}</h3>
              {cat.desc && <p className="text-white/60 text-sm mb-3">{cat.desc}</p>}
              <span className="inline-flex items-center gap-1 text-amber-200 text-sm font-medium group-hover:gap-2 transition-all">Shop Now →</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}