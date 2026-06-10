'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const slides = [
  {
    bg: 'from-blue-950 via-indigo-900 to-blue-800',
    title: "Men's Collection",
    sub: "Redefine your style with premium fashion",
    emoji: '🕴️',
    accent: 'text-blue-300',
  },
  {
    bg: 'from-purple-950 via-fuchsia-900 to-rose-800',
    title: "Women's Fashion",
    sub: "Elegance & confidence in every outfit",
    emoji: '✨',
    accent: 'text-fuchsia-300',
  },
  {
    bg: 'from-orange-950 via-amber-900 to-yellow-800',
    title: "Kids' World",
    sub: "Bright colors for bright futures",
    emoji: '🌟',
    accent: 'text-amber-300',
  },
];

const circles = [
  { w: 300, h: 300, t: -10, l: -10 },
  { w: 200, h: 200, t: 60,  l: 60  },
  { w: 150, h: 150, t: 30,  l: 70  },
  { w: 250, h: 250, t: 70,  l: 30  },
  { w: 100, h: 100, t: 20,  l: 40  },
  { w: 180, h: 180, t: 50,  l: 80  },
];

export default function LoginPage() {
  const router = useRouter();
  const [current,  setCurrent]  = useState(0);
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const [showPass, setShowPass] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setCurrent(c => (c + 1) % 3), 4000);
    return () => clearInterval(t);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Login failed'); return; }
      router.push(data.role === 'admin' ? '/admin' : '/dashboard');
    } catch { setError('Something went wrong'); }
    finally { setLoading(false); }
  }

  const slide = slides[current];

  return (
    <div className="min-h-screen flex font-sans">
      {/* ── Left Panel ── */}
      <div className={`hidden lg:flex lg:w-[55%] bg-gradient-to-br ${slide.bg} transition-all duration-1000 flex-col items-center justify-center text-white relative overflow-hidden`}>
        {/* Background blobs */}
        {circles.map((c, i) => (
          <div key={i} className="absolute rounded-full bg-white/5 backdrop-blur-sm"
            style={{ width: c.w, height: c.h, top: `${c.t}%`, left: `${c.l}%` }} />
        ))}

        {/* Content */}
        <div className="relative z-10 text-center px-12 max-w-lg">
          {/* Big icon */}
          <div className="text-[120px] mb-8 drop-shadow-2xl leading-none">{slide.emoji}</div>
          <h2 className={`text-5xl font-black mb-4 leading-tight ${slide.accent}`}>{slide.title}</h2>
          <p className="text-xl text-white/70 leading-relaxed">{slide.sub}</p>

          {/* Slide indicators */}
          <div className="flex gap-3 mt-10 justify-center">
            {slides.map((_, i) => (
              <button key={i} onClick={() => setCurrent(i)}
                className={`rounded-full transition-all duration-300 ${i === current ? 'w-10 h-3 bg-white' : 'w-3 h-3 bg-white/30 hover:bg-white/50'}`} />
            ))}
          </div>
        </div>

        {/* Bottom brand */}
        <div className="absolute bottom-8 left-0 right-0 text-center">
          <p className="text-7xl font-black text-white/8 select-none tracking-widest">ShopSphere</p>
        </div>

        {/* Feature badges */}
        <div className="absolute bottom-20 flex gap-4 px-12">
          {['Free Shipping', 'Easy Returns', 'Secure Payment'].map(f => (
            <div key={f} className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-xs font-semibold text-white/80">
              ✓ {f}
            </div>
          ))}
        </div>
      </div>

      {/* ── Right Panel ── */}
      <div className="flex-1 flex items-center justify-center bg-gray-950 px-8 lg:px-16">
        <div className="w-full max-w-lg">
          {/* Logo */}
          <div className="mb-10">
            <h1 className="text-5xl font-black text-white mb-2">
              Shop<span className="text-indigo-400">Sphere</span>
            </h1>
            <p className="text-gray-400 text-lg">Welcome back! Sign in to continue.</p>
          </div>

          {error && (
            <div className="bg-red-900/30 border border-red-600 text-red-300 px-5 py-4 rounded-2xl mb-6 flex items-center gap-3">
              <span className="text-xl">⚠️</span>
              <span className="text-sm font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sm font-semibold text-gray-300 mb-2 block">Email / Username</label>
              <input
                type="text" value={email} onChange={e => setEmail(e.target.value)} required
                placeholder="admin or your@email.com"
                className="w-full bg-gray-800/80 border-2 border-gray-700 hover:border-gray-600 focus:border-indigo-500 text-white rounded-2xl px-5 py-4 text-base focus:outline-none transition-all placeholder-gray-500"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-300 mb-2 block">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)} required placeholder="Enter your password"
                  className="w-full bg-gray-800/80 border-2 border-gray-700 hover:border-gray-600 focus:border-indigo-500 text-white rounded-2xl px-5 py-4 text-base focus:outline-none transition-all placeholder-gray-500 pr-14"
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors text-lg">
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-500 hover:via-purple-500 hover:to-indigo-500 disabled:opacity-50 text-white font-bold py-4 rounded-2xl text-lg transition-all transform hover:scale-[1.01] hover:shadow-lg hover:shadow-indigo-500/25 mt-2">
              {loading ? (
                <span className="flex items-center justify-center gap-3">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : '🚀 Sign In'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-800 text-center">
            <p className="text-gray-400">
              Don't have an account?{' '}
              <Link href="/register" className="text-indigo-400 hover:text-indigo-300 font-bold text-base hover:underline transition-colors">
                Create Account →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}