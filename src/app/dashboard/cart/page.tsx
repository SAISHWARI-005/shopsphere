'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';

export default function CartPage() {
  const [cart, setCart] = useState<any>({ items: [] });
  const [loading, setLoading] = useState(true);

  async function fetchCart() {
    const res = await fetch('/api/cart');
    const data = await res.json();
    setCart(data || { items: [] });
    setLoading(false);
  }

  useEffect(() => { fetchCart(); }, []);

  async function updateQty(productId: string, qty: number) {
    await fetch('/api/cart', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productId, quantity: qty }) });
    fetchCart();
  }

  async function removeItem(productId: string) {
    await fetch('/api/cart', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productId }) });
    fetchCart();
  }

  const items = cart?.items || [];
  const subtotal = items.reduce((s: number, i: any) => s + i.price * i.quantity, 0);
  const shipping = subtotal > 999 ? 0 : 99;
  const total = subtotal + shipping;

  if (loading) return <div className="text-center py-20 text-gray-400">Loading cart...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Shopping Cart</h1>
      {items.length === 0 ? (
        <div className="text-center py-24 bg-gray-800 rounded-2xl">
          <ShoppingBag size={64} className="text-gray-600 mx-auto mb-4" />
          <p className="text-xl font-bold text-white mb-2">Your cart is empty</p>
          <p className="text-gray-400 mb-6">Add items from the shop to get started</p>
          <Link href="/home" className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-medium transition-colors">
            Start Shopping →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item: any) => (
              <div key={item.productId} className="bg-gray-800 rounded-2xl p-5 flex gap-4 items-center">
                <div className="w-20 h-20 bg-gray-700 rounded-xl flex-shrink-0 overflow-hidden">
                  {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-3xl">🛍️</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-semibold text-sm truncate">{item.name}</h3>
                  <p className="text-indigo-400 font-bold mt-1">₹{item.price.toFixed(0)}</p>
                </div>
                {/* Qty Controls */}
                <div className="flex items-center gap-2 bg-gray-700 rounded-xl p-1">
                  <button onClick={() => updateQty(item.productId, item.quantity - 1)}
                    className="w-7 h-7 bg-gray-600 hover:bg-gray-500 rounded-lg flex items-center justify-center transition-colors">
                    <Minus size={12} />
                  </button>
                  <span className="text-white font-bold w-6 text-center text-sm">{item.quantity}</span>
                  <button onClick={() => updateQty(item.productId, item.quantity + 1)}
                    className="w-7 h-7 bg-gray-600 hover:bg-gray-500 rounded-lg flex items-center justify-center transition-colors">
                    <Plus size={12} />
                  </button>
                </div>
                <p className="text-white font-bold text-sm min-w-16 text-right">₹{(item.price * item.quantity).toFixed(0)}</p>
                <button onClick={() => removeItem(item.productId)} className="text-red-400 hover:text-red-300 p-1.5 hover:bg-red-900/20 rounded-lg transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
          {/* Order Summary */}
          <div className="bg-gray-800 rounded-2xl p-6 h-fit sticky top-6">
            <h2 className="text-lg font-bold text-white mb-5">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal ({items.length} items)</span>
                <span className="text-white">₹{subtotal.toFixed(0)}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'text-green-400' : 'text-white'}>
                  {shipping === 0 ? 'FREE' : `₹${shipping}`}
                </span>
              </div>
              {shipping > 0 && <p className="text-xs text-gray-500">Free shipping on orders above ₹999</p>}
              <div className="border-t border-gray-700 pt-3 flex justify-between font-bold text-white text-base">
                <span>Total</span>
                <span>₹{total.toFixed(0)}</span>
              </div>
            </div>
            <Link href="/dashboard/checkout"
              className="mt-5 block w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-center font-bold py-3.5 rounded-xl transition-all hover:scale-[1.02]">
              Proceed to Checkout →
            </Link>
            <Link href="/home" className="mt-3 block text-center text-gray-400 hover:text-white text-sm transition-colors">
              ← Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}