'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Tag, CheckCircle } from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const [cart, setCart] = useState<any>({ items: [] });
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState('');
  const [placing, setPlacing] = useState(false);
  const [address, setAddress] = useState({ name: '', phone: '', street: '', city: '', state: '', pincode: '' });

  useEffect(() => {
    fetch('/api/cart').then(r => r.json()).then(d => setCart(d || { items: [] }));
  }, []);

  const items = cart?.items || [];
  const subtotal = items.reduce((s: number, i: any) => s + i.price * i.quantity, 0);
  const shipping  = subtotal > 999 ? 0 : 99;
  const discountAmt = (subtotal * discount) / 100;
  const total = subtotal + shipping - discountAmt;

  async function applyCoupon() {
    const res = await fetch('/api/coupons', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: coupon }) });
    const data = await res.json();
    if (res.ok) { setDiscount(data.discount); setCouponMsg(`✅ ${data.discount}% off applied!`); }
    else { setCouponMsg(`❌ ${data.error}`); setDiscount(0); }
  }

  async function placeOrder() {
    if (!address.name || !address.phone || !address.street || !address.city || !address.pincode) {
      alert('Please fill all address fields'); return;
    }
    if (items.length === 0) { alert('Cart is empty'); return; }
    setPlacing(true);
    const res = await fetch('/api/orders', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, shippingAddress: address, subtotal, shipping, discount: discountAmt, total, couponCode: coupon, paymentMethod: 'COD' }),
    });
    if (res.ok) { router.push('/dashboard/orders'); }
    else { alert('Failed to place order. Try again.'); setPlacing(false); }
  }

  const set = (k: string, v: string) => setAddress(p => ({ ...p, [k]: v }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Checkout</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left — Shipping Address */}
        <div className="space-y-5">
          <div className="bg-gray-800 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-5">📍 Shipping Address</h2>
            <div className="grid grid-cols-2 gap-4">
              {[
                { k: 'name', label: 'Full Name', col: 2 },
                { k: 'phone', label: 'Phone Number', col: 2 },
                { k: 'street', label: 'Street Address', col: 2 },
                { k: 'city', label: 'City', col: 1 },
                { k: 'state', label: 'State', col: 1 },
                { k: 'pincode', label: 'Pincode', col: 1 },
              ].map(f => (
                <div key={f.k} className={f.col === 2 ? 'col-span-2' : 'col-span-1'}>
                  <label className="text-sm text-gray-400 mb-1 block">{f.label}</label>
                  <input value={(address as any)[f.k]} onChange={e => set(f.k, e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
                </div>
              ))}
            </div>
          </div>
          {/* Coupon */}
          <div className="bg-gray-800 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-4">🎟️ Coupon Code</h2>
            <div className="flex gap-3">
              <input value={coupon} onChange={e => setCoupon(e.target.value.toUpperCase())}
                placeholder="Enter coupon code"
                className="flex-1 bg-gray-700 border border-gray-600 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 uppercase" />
              <button onClick={applyCoupon} className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center gap-2">
                <Tag size={16} /> Apply
              </button>
            </div>
            {couponMsg && <p className="text-sm mt-2">{couponMsg}</p>}
          </div>
          {/* Payment */}
          <div className="bg-gray-800 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-3">💳 Payment</h2>
            <div className="flex items-center gap-3 bg-gray-700 rounded-xl p-4">
              <CheckCircle size={20} className="text-green-400" />
              <span className="text-white font-medium">Cash on Delivery (COD)</span>
            </div>
          </div>
        </div>
        {/* Right — Order Summary */}
        <div className="bg-gray-800 rounded-2xl p-6 h-fit sticky top-6">
          <h2 className="text-lg font-bold text-white mb-5">📦 Order Summary</h2>
          <div className="space-y-3 mb-5">
            {items.map((item: any) => (
              <div key={item.productId} className="flex items-center gap-3 py-2 border-b border-gray-700 last:border-0">
                <div className="w-12 h-12 bg-gray-700 rounded-lg flex-shrink-0 overflow-hidden">
                  {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-xl">🛍️</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{item.name}</p>
                  <p className="text-gray-400 text-xs">Qty: {item.quantity}</p>
                </div>
                <p className="text-white font-bold text-sm">₹{(item.price * item.quantity).toFixed(0)}</p>
              </div>
            ))}
          </div>
          <div className="space-y-2 text-sm border-t border-gray-700 pt-4">
            <div className="flex justify-between text-gray-400"><span>Subtotal</span><span className="text-white">₹{subtotal.toFixed(0)}</span></div>
            <div className="flex justify-between text-gray-400"><span>Shipping</span><span className={shipping === 0 ? 'text-green-400' : 'text-white'}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span></div>
            {discount > 0 && <div className="flex justify-between text-gray-400"><span>Coupon ({discount}%)</span><span className="text-green-400">-₹{discountAmt.toFixed(0)}</span></div>}
            <div className="flex justify-between font-bold text-white text-base border-t border-gray-700 pt-2 mt-2">
              <span>Total</span><span>₹{total.toFixed(0)}</span>
            </div>
          </div>
          <button onClick={placeOrder} disabled={placing || items.length === 0}
            className="mt-5 w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 disabled:opacity-50 text-white font-bold py-4 rounded-xl transition-all hover:scale-[1.02]">
            {placing ? 'Placing Order...' : '✅ Place Order'}
          </button>
        </div>
      </div>
    </div>
  );
}