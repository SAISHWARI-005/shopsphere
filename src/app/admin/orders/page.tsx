'use client';
import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';

const statusColors: Record<string, string> = {
  placed:    'bg-blue-900/50 text-blue-300',
  confirmed: 'bg-purple-900/50 text-purple-300',
  shipped:   'bg-yellow-900/50 text-yellow-300',
  delivered: 'bg-green-900/50 text-green-300',
  cancelled: 'bg-red-900/50 text-red-300',
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  async function fetchOrders() {
    setLoading(true);
    const res = await fetch('/api/admin/orders');
    const data = await res.json();
    setOrders(Array.isArray(data) ? data : []);
    setLoading(false);
  }
  useEffect(() => { fetchOrders(); }, []);

  useEffect(() => {
    let result = [...orders];
    if (search) result = result.filter(o => o._id.toString().includes(search) || o.userName?.toLowerCase().includes(search.toLowerCase()));
    if (statusFilter !== 'all') result = result.filter(o => o.status === statusFilter);
    setFiltered(result);
  }, [orders, search, statusFilter]);

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/orders/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
    fetchOrders();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Manage Orders</h1>
        <p className="text-gray-400 text-sm mt-1">{orders.length} total orders</p>
      </div>
      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by order ID or user..."
            className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none">
          <option value="all">All Status</option>
          {['placed','confirmed','shipped','delivered','cancelled'].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      {/* Table */}
      <div className="bg-gray-800 rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-gray-700 text-gray-400 text-left">
            <th className="px-5 py-4">Order</th>
            <th className="px-5 py-4">User</th>
            <th className="px-5 py-4">Items</th>
            <th className="px-5 py-4">Total</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4">Update</th>
          </tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="text-center text-gray-400 py-12">Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="text-center text-gray-400 py-12">No orders found</td></tr>
            ) : filtered.map((o: any) => (
              <tr key={o._id} className="border-b border-gray-700/40 hover:bg-gray-700/20 transition-colors">
                <td className="px-5 py-4">
                  <p className="text-white font-medium">#{o._id.toString().slice(-6).toUpperCase()}</p>
                  <p className="text-gray-500 text-xs">{new Date(o.createdAt).toLocaleDateString()}</p>
                </td>
                <td className="px-5 py-4 text-gray-300">{o.userName || 'Unknown'}</td>
                <td className="px-5 py-4 text-gray-400">{o.items?.length} item(s)</td>
                <td className="px-5 py-4 text-white font-bold">₹{o.total}</td>
                <td className="px-5 py-4">
                  <span className={`text-xs px-2.5 py-1 rounded-full capitalize font-medium ${statusColors[o.status]}`}>{o.status}</span>
                </td>
                <td className="px-5 py-4">
                  <select value={o.status} onChange={e => updateStatus(o._id, e.target.value)}
                    className="bg-gray-700 border border-gray-600 text-white rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-indigo-500">
                    {['placed','confirmed','shipped','delivered','cancelled'].map(s => <option key={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}