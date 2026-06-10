import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import Product from '@/models/Product';
import Order from '@/models/Order';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function AdminDashboard() {
  const token = (await cookies()).get('token')?.value;
  if (!token) redirect('/login');
  const decoded = verifyToken(token);
  if (decoded.role !== 'admin') redirect('/dashboard');

  await connectDB();
  const [totalUsers, totalProducts, totalOrders, pendingOrders, revenue] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.countDocuments({ status: 'placed' }),
    Order.aggregate([{ $group: { _id: null, total: { $sum: '$total' } } }]),
  ]);
  const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(5).lean();
  const totalRevenue = revenue[0]?.total || 0;

  const statusColors: Record<string, string> = {
    placed: 'bg-blue-900 text-blue-300', confirmed: 'bg-purple-900 text-purple-300',
    shipped: 'bg-yellow-900 text-yellow-300', delivered: 'bg-green-900 text-green-300',
    cancelled: 'bg-red-900 text-red-300',
  };

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-gray-800 to-gray-700 rounded-3xl p-8 relative overflow-hidden">
        <div className="absolute right-8 top-4 text-8xl opacity-10">🛡️</div>
        <h1 className="text-3xl font-bold text-white">Welcome Admin 👋</h1>
        <p className="text-gray-300 mt-1">Here's your platform overview</p>
      </div>
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Users', value: totalUsers, color: 'from-blue-600 to-blue-700', emoji: '👥' },
          { label: 'Products', value: totalProducts, color: 'from-purple-600 to-purple-700', emoji: '🛍️' },
          { label: 'Total Orders', value: totalOrders, color: 'from-indigo-600 to-indigo-700', emoji: '📦' },
          { label: 'Pending', value: pendingOrders, color: 'from-yellow-600 to-yellow-700', emoji: '⏳' },
          { label: 'Revenue', value: `₹${totalRevenue.toFixed(0)}`, color: 'from-green-600 to-green-700', emoji: '💰' },
        ].map(s => (
          <div key={s.label} className={`bg-gradient-to-br ${s.color} rounded-2xl p-5`}>
            <div className="text-2xl mb-1">{s.emoji}</div>
            <p className="text-2xl font-black text-white">{s.value}</p>
            <p className="text-white/70 text-xs mt-1">{s.label}</p>
          </div>
        ))}
      </div>
      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Manage Users', href: '/admin/users', emoji: '👥', color: 'hover:bg-blue-900/30' },
          { label: 'Manage Products', href: '/admin/products', emoji: '🛍️', color: 'hover:bg-purple-900/30' },
          { label: 'Manage Orders', href: '/admin/orders', emoji: '📦', color: 'hover:bg-yellow-900/30' },
          { label: 'Analytics', href: '/admin/analytics', emoji: '📊', color: 'hover:bg-green-900/30' },
        ].map(q => (
          <Link key={q.href} href={q.href}
            className={`bg-gray-800 ${q.color} rounded-2xl p-5 flex flex-col items-center gap-2 transition-all hover:scale-105 text-center`}>
            <span className="text-3xl">{q.emoji}</span>
            <span className="text-white font-medium text-sm">{q.label}</span>
          </Link>
        ))}
      </div>
      {/* Recent Orders */}
      <div className="bg-gray-800 rounded-2xl p-6">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-bold text-white">Recent Orders</h2>
          <Link href="/admin/orders" className="text-indigo-400 hover:text-indigo-300 text-sm">View all →</Link>
        </div>
        <table className="w-full text-sm">
          <thead><tr className="text-gray-400 text-left border-b border-gray-700">
            <th className="pb-3">Order ID</th><th className="pb-3">Date</th><th className="pb-3">Items</th><th className="pb-3">Total</th><th className="pb-3">Status</th>
          </tr></thead>
          <tbody>
            {recentOrders.map((o: any) => (
              <tr key={o._id.toString()} className="border-b border-gray-700/40 hover:bg-gray-700/20 transition-colors">
                <td className="py-3 text-white font-medium">#{o._id.toString().slice(-6).toUpperCase()}</td>
                <td className="py-3 text-gray-400">{new Date(o.createdAt).toLocaleDateString()}</td>
                <td className="py-3 text-gray-400">{o.items.length} item(s)</td>
                <td className="py-3 text-white font-bold">₹{o.total}</td>
                <td className="py-3"><span className={`text-xs px-2 py-1 rounded-full capitalize ${statusColors[o.status]}`}>{o.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}