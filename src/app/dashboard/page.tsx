import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Order from '@/models/Order';
import Cart from '@/models/Cart';
import Link from 'next/link';

export default async function DashboardPage() {
  const token = (await cookies()).get('token')?.value;
  if (!token) redirect('/login');
  const { id, name, role } = verifyToken(token);
  if (role === 'admin') redirect('/admin');
  await connectDB();
  const [orders, cart] = await Promise.all([
    Order.find({ userId: id }).sort({ createdAt: -1 }).limit(5).lean(),
    Cart.findOne({ userId: id }).lean(),
  ]);
  const cartCount = (cart as any)?.items?.reduce((s: number, i: any) => s + i.quantity, 0) || 0;
  const delivered = orders.filter((o: any) => o.status === 'delivered').length;
  const pending   = orders.filter((o: any) => o.status === 'placed' || o.status === 'confirmed').length;

  const statusColors: Record<string, string> = {
    placed:    'bg-blue-900/60 text-blue-300 border border-blue-700',
    confirmed: 'bg-purple-900/60 text-purple-300 border border-purple-700',
    shipped:   'bg-yellow-900/60 text-yellow-300 border border-yellow-700',
    delivered: 'bg-green-900/60 text-green-300 border border-green-700',
    cancelled: 'bg-red-900/60 text-red-300 border border-red-700',
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative bg-gradient-to-r from-indigo-700 via-purple-700 to-fuchsia-700 rounded-3xl p-10 overflow-hidden shadow-2xl">
        <div className="absolute inset-0">
          {[{ w:300,h:300,t:-20,r:-5 }, { w:200,h:200,t:30,r:25 }, { w:150,h:150,t:60,r:50 }].map((c,i)=>(
            <div key={i} className="absolute rounded-full bg-white/10"
              style={{width:c.w,height:c.h,top:`${c.t}%`,right:`${c.r}%`}} />
          ))}
        </div>
        <div className="relative z-10">
          <p className="text-indigo-200 font-semibold text-lg mb-2">Welcome back 👋</p>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-3">
            Hello, {name}!
          </h1>
          <p className="text-indigo-100/80 text-lg mb-7">Discover the latest trends in fashion on ShopSphere</p>
          <Link href="/home"
            className="inline-flex items-center gap-2 bg-white text-indigo-700 font-black px-8 py-4 rounded-2xl hover:bg-indigo-50 transition-all transform hover:scale-105 text-base shadow-xl">
            🛍️ Start Shopping →
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          { label: 'Total Orders',  value: orders.length, icon: '📦', color: 'from-blue-800 to-blue-900',    border: 'border-blue-700/50'   },
          { label: 'Cart Items',    value: cartCount,     icon: '🛒', color: 'from-indigo-800 to-indigo-900', border: 'border-indigo-700/50' },
          { label: 'Delivered',     value: delivered,     icon: '✅', color: 'from-green-800 to-green-900',   border: 'border-green-700/50'  },
        ].map(s => (
          <div key={s.label}
            className={`bg-gradient-to-br ${s.color} border ${s.border} rounded-2xl p-7 flex items-center gap-5 shadow-xl hover:scale-[1.02] transition-transform`}>
            <span className="text-5xl">{s.icon}</span>
            <div>
              <p className="text-4xl font-black text-white">{s.value}</p>
              <p className="text-white/70 font-semibold mt-1">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Men's Shop",   href: '/shop/men',          emoji: '🕴️', color: 'from-blue-900/50 to-blue-800/30',    border: 'border-blue-700/40'    },
          { label: "Women's Shop", href: '/shop/women',        emoji: '✨',  color: 'from-fuchsia-900/50 to-rose-800/30', border: 'border-fuchsia-700/40' },
          { label: "Kids' Shop",   href: '/shop/kids',         emoji: '🌟', color: 'from-amber-900/50 to-orange-800/30', border: 'border-amber-700/40'   },
          { label: 'My Cart',      href: '/dashboard/cart',    emoji: '🛒', color: 'from-indigo-900/50 to-purple-800/30',border: 'border-indigo-700/40'  },
        ].map(q => (
          <Link key={q.href} href={q.href}
            className={`bg-gradient-to-br ${q.color} border ${q.border} rounded-2xl p-5 flex flex-col items-center gap-3 transition-all hover:scale-105 hover:shadow-xl text-center`}>
            <span className="text-4xl">{q.emoji}</span>
            <span className="text-white font-bold text-sm">{q.label}</span>
          </Link>
        ))}
      </div>

      {/* Recent Orders */}
      {orders.length > 0 && (
        <div className="bg-gray-800 border border-gray-700 rounded-2xl overflow-hidden shadow-xl">
          <div className="flex justify-between items-center p-7 border-b border-gray-700">
            <h2 className="text-2xl font-black text-white">Recent Orders</h2>
            <Link href="/dashboard/orders" className="text-indigo-400 hover:text-indigo-300 font-bold text-sm hover:underline">
              View All →
            </Link>
          </div>
          <div className="divide-y divide-gray-700">
            {orders.map((o: any) => (
              <div key={o._id.toString()} className="flex items-center justify-between px-7 py-5 hover:bg-gray-700/30 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-900/50 rounded-xl flex items-center justify-center text-2xl">📦</div>
                  <div>
                    <p className="text-white font-bold">Order #{o._id.toString().slice(-6).toUpperCase()}</p>
                    <p className="text-gray-400 text-sm">{new Date(o.createdAt).toLocaleDateString()} · {o.items.length} item(s)</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-white font-black text-lg">₹{o.total}</span>
                  <span className={`text-xs px-3 py-1.5 rounded-full capitalize font-bold ${statusColors[o.status]}`}>{o.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No orders yet */}
      {orders.length === 0 && (
        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-16 text-center shadow-xl">
          <p className="text-6xl mb-4">🛍️</p>
          <h3 className="text-2xl font-black text-white mb-2">No Orders Yet</h3>
          <p className="text-gray-400 mb-6 text-lg">Start shopping to see your orders here</p>
          <Link href="/home" className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-8 py-4 rounded-2xl transition-colors inline-block text-base">
            Browse Products →
          </Link>
        </div>
      )}
    </div>
  );
}