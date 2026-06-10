'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Users, ShoppingBag, Package, BarChart2, Settings, LogOut, Shield } from 'lucide-react';

const menu = [
  { label: 'Dashboard',  href: '/admin',           icon: LayoutDashboard },
  { label: 'Users',      href: '/admin/users',     icon: Users },
  { label: 'Products',   href: '/admin/products',  icon: ShoppingBag },
  { label: 'Orders',     href: '/admin/orders',    icon: Package },
  { label: 'Analytics',  href: '/admin/analytics', icon: BarChart2 },
  { label: 'Settings',   href: '/admin/settings',  icon: Settings },
];

export default function AdminSidebar({ adminName }: { adminName: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login'); router.refresh();
  }

  return (
    <aside className="w-64 min-h-screen bg-gray-900 text-white flex flex-col fixed left-0 top-0 z-40">
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-xl font-black mb-4">Shop<span className="text-red-400">Sphere</span></h1>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-red-700 flex items-center justify-center">
            <Shield size={18} />
          </div>
          <div>
            <p className="font-semibold text-sm">{adminName}</p>
            <p className="text-xs text-red-400">Administrator</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menu.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || (href !== '/admin' && pathname.startsWith(href));
          return (
            <Link key={href} href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all
                ${active ? 'bg-red-700 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
              <Icon size={18} /> {label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-gray-700">
        <button onClick={handleSignOut}
          className="flex items-center gap-3 text-sm text-gray-400 hover:text-red-400 px-3 py-2 w-full rounded-xl hover:bg-gray-800 transition-all">
          <LogOut size={18} /> Sign Out
        </button>
      </div>
    </aside>
  );
}