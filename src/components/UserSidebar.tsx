'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, User, ShoppingBag, ShoppingCart, LogOut, Home } from 'lucide-react';

const menu = [
  { label: 'Overview',    href: '/dashboard',         icon: LayoutDashboard, color: 'text-indigo-400' },
  { label: 'My Orders',   href: '/dashboard/orders',  icon: ShoppingBag,     color: 'text-purple-400' },
  { label: 'Cart',        href: '/dashboard/cart',    icon: ShoppingCart,    color: 'text-blue-400'   },
  { label: 'Profile',     href: '/dashboard/profile', icon: User,            color: 'text-green-400'  },
  { label: 'Go Shopping', href: '/home',              icon: Home,            color: 'text-amber-400'  },
];

export default function UserSidebar({ user }: { user: { name: string; email: string; avatar?: string } }) {
  const pathname = usePathname();
  const router   = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <aside className="w-72 min-h-screen bg-gray-900 border-r-2 border-gray-800 text-white flex flex-col fixed left-0 top-0 z-40 shadow-2xl">
      {/* Brand */}
      <div className="px-7 pt-7 pb-5 border-b-2 border-gray-800">
        <h1 className="text-2xl font-black mb-5">
          Shop<span className="text-indigo-400">Sphere</span>
        </h1>
        {/* User Card */}
        <div className="bg-gradient-to-br from-indigo-900/60 to-purple-900/40 border border-indigo-700/50 rounded-2xl p-4 flex items-center gap-3">
          {user.avatar ? (
            <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-full object-cover border-2 border-indigo-400 flex-shrink-0" />
          ) : (
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-black text-xl flex-shrink-0 shadow-lg">
              {user.name?.[0]?.toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="font-bold text-white truncate">{user.name}</p>
            <p className="text-xs text-indigo-300 truncate">{user.email}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-5 space-y-1.5">
        {menu.map(({ label, href, icon: Icon, color }) => {
          const active = pathname === href;
          return (
            <Link key={href} href={href}
              className={`flex items-center gap-4 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all
                ${active
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
              <Icon size={20} className={active ? 'text-white' : color} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-4 py-5 border-t-2 border-gray-800">
        <button onClick={handleLogout}
          className="flex items-center gap-4 text-sm font-semibold text-gray-400 hover:text-red-400 px-4 py-3.5 w-full rounded-xl hover:bg-red-900/20 transition-all">
          <LogOut size={20} className="text-red-400" />
          Logout
        </button>
      </div>
    </aside>
  );
}