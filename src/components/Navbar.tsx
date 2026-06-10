'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { ShoppingCart, User, ChevronDown, Menu, X } from 'lucide-react';

export default function Navbar() {
  const router   = useRouter();
  const pathname = usePathname();
  const [cartCount, setCartCount] = useState(0);
  const [loggedIn,  setLoggedIn]  = useState(false);
  const [menuOpen,  setMenuOpen]  = useState(false);

  useEffect(() => {
    fetch('/api/cart').then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data?.items) {
          setLoggedIn(true);
          setCartCount(data.items.reduce((s: number, i: any) => s + i.quantity, 0));
        }
      });
  }, [pathname]);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  }

  const shopLinks = [
    { label: "Men's",   href: '/shop/men',   color: 'hover:text-blue-400',    dot: 'bg-blue-400'    },
    { label: "Women's", href: '/shop/women', color: 'hover:text-fuchsia-400', dot: 'bg-fuchsia-400' },
    { label: "Kids'",   href: '/shop/kids',  color: 'hover:text-amber-400',   dot: 'bg-amber-400'   },
  ];

  return (
    <nav className="bg-gray-900 border-b-2 border-indigo-900/50 sticky top-0 z-50 shadow-xl shadow-black/20">
      <div className="max-w-7xl mx-auto px-8 lg:px-16">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/home" className="text-3xl font-black text-white hover:opacity-90 transition-opacity">
            Shop<span className="text-indigo-400">Sphere</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/home"
              className={`text-base font-semibold transition-colors ${pathname === '/home' ? 'text-white' : 'text-gray-400 hover:text-white'}`}>
              Home
            </Link>
            <div className="relative group">
              <button className="flex items-center gap-1.5 text-base font-semibold text-gray-400 hover:text-white transition-colors">
                Shop <ChevronDown size={16} className="group-hover:rotate-180 transition-transform duration-200" />
              </button>
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-48 bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl shadow-black/50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 overflow-hidden">
                {shopLinks.map(s => (
                  <Link key={s.href} href={s.href}
                    className={`flex items-center gap-3 px-5 py-3.5 text-sm font-semibold text-gray-300 ${s.color} hover:bg-gray-700/50 transition-colors`}>
                    <span className={`w-2 h-2 rounded-full ${s.dot}`} />
                    {s.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-3">
            {loggedIn && (
              <Link href="/dashboard/cart"
                className="relative p-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white rounded-xl transition-all">
                <ShoppingCart size={22} />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-6 h-6 bg-indigo-500 text-white text-xs rounded-full flex items-center justify-center font-black shadow-lg">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </Link>
            )}

            {loggedIn ? (
              <div className="relative group">
                <button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all">
                  <User size={16} /> Account <ChevronDown size={14} className="group-hover:rotate-180 transition-transform" />
                </button>
                <div className="absolute right-0 top-full mt-3 w-52 bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 overflow-hidden">
                  {[
                    { label: '🏠 Dashboard', href: '/dashboard'        },
                    { label: '📦 My Orders', href: '/dashboard/orders' },
                    { label: '👤 Profile',   href: '/dashboard/profile'},
                    { label: '🛒 Cart',      href: '/dashboard/cart'   },
                  ].map(l => (
                    <Link key={l.href} href={l.href}
                      className="block px-5 py-3 text-sm font-semibold text-gray-300 hover:text-white hover:bg-gray-700/50 transition-colors">
                      {l.label}
                    </Link>
                  ))}
                  <div className="border-t border-gray-700">
                    <button onClick={handleLogout}
                      className="block w-full text-left px-5 py-3 text-sm font-semibold text-red-400 hover:bg-red-900/20 transition-colors">
                      🚪 Logout
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Link href="/login"
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-all hover:shadow-lg hover:shadow-indigo-500/25">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}