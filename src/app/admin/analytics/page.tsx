'use client';
import { useEffect, useState } from 'react';
import { TrendingUp, ShoppingBag, Users, Package, Star, BarChart2 } from 'lucide-react';

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/analytics')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!data) return (
    <div className="text-center py-20 text-gray-400">Failed to load analytics.</div>
  );

  const statusColors: Record<string, string> = {
    placed:    'bg-blue-500',
    confirmed: 'bg-purple-500',
    shipped:   'bg-yellow-500',
    delivered: 'bg-green-500',
    cancelled: 'bg-red-500',
  };

  const maxOrders = Math.max(...(data.ordersByStatus?.map((s: any) => s.count) || [1]));
  const maxSection = Math.max(...(data.productsBySection?.map((s: any) => s.count) || [1]));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-gray-400 text-sm mt-1">Platform performance overview</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue',   value: `₹${(data.totalRevenue||0).toLocaleString()}`, icon: TrendingUp, color: 'from-green-600 to-emerald-700',  change: '+12%' },
          { label: 'Total Orders',    value: data.totalOrders||0,    icon: Package,    color: 'from-indigo-600 to-indigo-700', change: '+8%' },
          { label: 'Total Users',     value: data.totalUsers||0,     icon: Users,      color: 'from-blue-600 to-blue-700',     change: '+5%' },
          { label: 'Total Products',  value: data.totalProducts||0,  icon: ShoppingBag,color: 'from-purple-600 to-purple-700', change: '72 listed' },
        ].map(card => (
          <div key={card.label} className={`bg-gradient-to-br ${card.color} rounded-2xl p-5 relative overflow-hidden`}>
            <div className="absolute -right-3 -top-3 opacity-20">
              <card.icon size={64} />
            </div>
            <p className="text-white/70 text-xs font-medium uppercase tracking-wide">{card.label}</p>
            <p className="text-3xl font-black text-white mt-1">{card.value}</p>
            <p className="text-white/60 text-xs mt-2">{card.change}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Orders by Status */}
        <div className="bg-gray-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
            <Package size={20} className="text-indigo-400" /> Orders by Status
          </h2>
          <div className="space-y-4">
            {data.ordersByStatus?.map((s: any) => (
              <div key={s._id}>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-gray-300 text-sm capitalize">{s._id}</span>
                  <span className="text-white font-bold text-sm">{s.count}</span>
                </div>
                <div className="h-2.5 bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${statusColors[s._id] || 'bg-gray-500'}`}
                    style={{ width: `${(s.count / maxOrders) * 100}%` }}
                  />
                </div>
              </div>
            ))}
            {(!data.ordersByStatus || data.ordersByStatus.length === 0) && (
              <p className="text-gray-500 text-sm text-center py-4">No orders yet</p>
            )}
          </div>
        </div>

        {/* Products by Section */}
        <div className="bg-gray-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
            <ShoppingBag size={20} className="text-purple-400" /> Products by Section
          </h2>
          <div className="space-y-4">
            {data.productsBySection?.map((s: any) => {
              const sectionColors: Record<string,string> = { men: 'bg-blue-500', women: 'bg-rose-500', kids: 'bg-amber-500' };
              return (
                <div key={s._id}>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-gray-300 text-sm capitalize">{s._id}</span>
                    <span className="text-white font-bold text-sm">{s.count} products</span>
                  </div>
                  <div className="h-2.5 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${sectionColors[s._id] || 'bg-gray-500'}`}
                      style={{ width: `${(s.count / maxSection) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-gray-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
            <Star size={20} className="text-yellow-400" /> Top Rated Products
          </h2>
          <div className="space-y-3">
            {data.topProducts?.length > 0 ? data.topProducts.map((p: any, i: number) => (
              <div key={p._id} className="flex items-center gap-3 py-2 border-b border-gray-700 last:border-0">
                <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0
                  ${i === 0 ? 'bg-yellow-500 text-gray-900' : i === 1 ? 'bg-gray-400 text-gray-900' : i === 2 ? 'bg-amber-700 text-white' : 'bg-gray-700 text-gray-300'}`}>
                  {i+1}
                </span>
                <div className="w-10 h-10 bg-gray-700 rounded-lg overflow-hidden flex-shrink-0">
                  {p.images?.[0] ? (
                    <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                  ) : <div className="w-full h-full flex items-center justify-center text-lg">🛍️</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{p.name}</p>
                  <p className="text-gray-400 text-xs capitalize">{p.section} · {p.category}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="flex items-center gap-1 justify-end">
                    <Star size={12} className="text-yellow-400 fill-yellow-400" />
                    <span className="text-white text-sm font-bold">{(p.avgRating||0).toFixed(1)}</span>
                  </div>
                  <p className="text-gray-400 text-xs">₹{(p.price*(1-(p.discountPercent||0)/100)).toFixed(0)}</p>
                </div>
              </div>
            )) : <p className="text-gray-500 text-sm text-center py-4">No products yet</p>}
          </div>
        </div>

        {/* Revenue Summary */}
        <div className="bg-gray-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
            <TrendingUp size={20} className="text-green-400" /> Revenue Summary
          </h2>
          <div className="space-y-4">
            {[
              { label: 'Total Revenue',     value: `₹${(data.totalRevenue||0).toLocaleString()}`,    color: 'text-green-400' },
              { label: 'Avg Order Value',   value: `₹${(data.avgOrderValue||0).toFixed(0)}`,         color: 'text-blue-400' },
              { label: 'Completed Orders',  value: data.completedOrders||0,                          color: 'text-purple-400' },
              { label: 'Cancelled Orders',  value: data.cancelledOrders||0,                          color: 'text-red-400' },
              { label: 'Pending Revenue',   value: `₹${(data.pendingRevenue||0).toLocaleString()}`,  color: 'text-yellow-400' },
            ].map(item => (
              <div key={item.label} className="flex justify-between items-center py-2 border-b border-gray-700/50 last:border-0">
                <span className="text-gray-400 text-sm">{item.label}</span>
                <span className={`font-bold text-sm ${item.color}`}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category breakdown */}
      <div className="bg-gray-800 rounded-2xl p-6">
        <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
          <BarChart2 size={20} className="text-indigo-400" /> Products by Category
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {data.productsByCategory?.map((c: any) => (
            <div key={c._id} className="bg-gray-700/50 rounded-xl p-4 text-center hover:bg-gray-700 transition-colors">
              <p className="text-2xl font-black text-white">{c.count}</p>
              <p className="text-gray-400 text-sm mt-1">{c._id}</p>
            </div>
          ))}
          {(!data.productsByCategory || data.productsByCategory.length === 0) && (
            <p className="text-gray-500 text-sm col-span-4 text-center py-4">No data yet</p>
          )}
        </div>
      </div>
    </div>
  );
}