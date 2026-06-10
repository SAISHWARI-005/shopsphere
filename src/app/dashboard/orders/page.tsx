'use client';
import { useEffect, useState } from 'react';
import { Package, XCircle } from 'lucide-react';

const statusColors: Record<string, string> = {
  placed:    'bg-blue-900/50 text-blue-300 border border-blue-700',
  confirmed: 'bg-purple-900/50 text-purple-300 border border-purple-700',
  shipped:   'bg-yellow-900/50 text-yellow-300 border border-yellow-700',
  delivered: 'bg-green-900/50 text-green-300 border border-green-700',
  cancelled: 'bg-red-900/50 text-red-300 border border-red-700',
};

const statusSteps = ['placed', 'confirmed', 'shipped', 'delivered'];

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  async function fetchOrders() {
    const res = await fetch('/api/orders');
    setOrders(await res.json());
    setLoading(false);
  }
  useEffect(() => { fetchOrders(); }, []);

  async function cancelOrder(id: string) {
    if (!confirm('Cancel this order?')) return;
    await fetch(`/api/orders/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'cancelled' }) });
    fetchOrders();
  }

  if (loading) return <div className="text-center py-20 text-gray-400">Loading orders...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">My Orders</h1>
      {orders.length === 0 ? (
        <div className="text-center py-24 bg-gray-800 rounded-2xl">
          <Package size={64} className="text-gray-600 mx-auto mb-4" />
          <p className="text-xl font-bold text-white mb-2">No orders yet</p>
          <p className="text-gray-400">Start shopping to see your orders here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order: any) => {
            const oid = order._id.toString();
            const isExpanded = expanded === oid;
            const stepIdx = statusSteps.indexOf(order.status);
            return (
              <div key={oid} className="bg-gray-800 rounded-2xl overflow-hidden">
                {/* Order Header */}
                <div className="p-5 flex items-center justify-between cursor-pointer hover:bg-gray-700/30 transition-colors"
                  onClick={() => setExpanded(isExpanded ? null : oid)}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-900/50 rounded-xl flex items-center justify-center">
                      <Package size={22} className="text-indigo-400" />
                    </div>
                    <div>
                      <p className="text-white font-bold">Order #{oid.slice(-6).toUpperCase()}</p>
                      <p className="text-gray-400 text-xs">{new Date(order.createdAt).toLocaleDateString()} · {order.items.length} item(s)</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-white font-bold">₹{order.total}</span>
                    <span className={`text-xs px-2.5 py-1 rounded-full capitalize font-medium ${statusColors[order.status]}`}>{order.status}</span>
                  </div>
                </div>
                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t border-gray-700 p-5 space-y-5">
                    {/* Progress Bar */}
                    {order.status !== 'cancelled' && (
                      <div>
                        <div className="flex justify-between mb-2">
                          {statusSteps.map((step, i) => (
                            <div key={step} className="flex flex-col items-center gap-1">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${i <= stepIdx ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-500'}`}>
                                {i < stepIdx ? '✓' : i + 1}
                              </div>
                              <span className={`text-xs capitalize ${i <= stepIdx ? 'text-indigo-400' : 'text-gray-600'}`}>{step}</span>
                            </div>
                          ))}
                        </div>
                        <div className="relative h-1.5 bg-gray-700 rounded-full mt-1">
                          <div className="absolute h-full bg-indigo-600 rounded-full transition-all"
                            style={{ width: `${Math.max(0, (stepIdx / (statusSteps.length - 1)) * 100)}%` }} />
                        </div>
                      </div>
                    )}
                    {/* Items */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-300 mb-3">Items</h4>
                      <div className="space-y-2">
                        {order.items.map((item: any, i: number) => (
                          <div key={i} className="flex items-center gap-3 bg-gray-700/40 rounded-xl p-3">
                            <div className="w-10 h-10 bg-gray-600 rounded-lg overflow-hidden flex-shrink-0">
                              {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center">🛍️</div>}
                            </div>
                            <span className="text-white text-sm flex-1">{item.name}</span>
                            <span className="text-gray-400 text-xs">×{item.quantity}</span>
                            <span className="text-white text-sm font-medium">₹{(item.price * item.quantity).toFixed(0)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    {/* Shipping Address */}
                    <div className="bg-gray-700/40 rounded-xl p-4">
                      <h4 className="text-sm font-semibold text-gray-300 mb-2">Delivery Address</h4>
                      <p className="text-white text-sm">{order.shippingAddress?.name}</p>
                      <p className="text-gray-400 text-xs">{order.shippingAddress?.street}, {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}</p>
                      <p className="text-gray-400 text-xs">📱 {order.shippingAddress?.phone}</p>
                    </div>
                    {/* Cancel Button */}
                    {order.status === 'placed' && (
                      <button onClick={() => cancelOrder(oid)}
                        className="flex items-center gap-2 text-red-400 hover:text-red-300 bg-red-900/20 hover:bg-red-900/30 px-4 py-2 rounded-xl text-sm transition-colors">
                        <XCircle size={16} /> Cancel Order
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}