'use client';
import { useState } from 'react';
import { Save, Store, Bell, Shield, Palette } from 'lucide-react';

export default function AdminSettingsPage() {
  const [saved, setSaved] = useState('');
  const [store, setStore] = useState({
    name: 'ShopSphere', tagline: 'Your one-stop fashion destination',
    email: 'admin@shopsphere.com', phone: '+91 98765 43210',
    currency: '₹', freeShippingAbove: '999',
  });
  const [notif, setNotif] = useState({
    newOrders: true, newUsers: true, lowStock: true, orderCancelled: true,
  });

  function saveSection(section: string) {
    setSaved(section);
    setTimeout(() => setSaved(''), 2000);
  }

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-gray-400 text-sm mt-1">Configure your ShopSphere platform</p>
      </div>

      {/* Store Info */}
      <div className="bg-gray-800 rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Store size={20} className="text-indigo-400" /> Store Information
        </h2>
        <div className="grid grid-cols-2 gap-4">
          {[
            { k: 'name',             label: 'Store Name',      col: 1 },
            { k: 'tagline',          label: 'Tagline',         col: 1 },
            { k: 'email',            label: 'Support Email',   col: 1 },
            { k: 'phone',            label: 'Support Phone',   col: 1 },
            { k: 'currency',         label: 'Currency Symbol', col: 1 },
            { k: 'freeShippingAbove',label: 'Free Shipping Above (₹)', col: 1 },
          ].map(f => (
            <div key={f.k} className={f.col === 2 ? 'col-span-2' : ''}>
              <label className="text-sm text-gray-400 mb-1 block">{f.label}</label>
              <input
                value={(store as any)[f.k]}
                onChange={e => setStore(p => ({ ...p, [f.k]: e.target.value }))}
                className="w-full bg-gray-700 border border-gray-600 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          ))}
        </div>
        <button onClick={() => saveSection('store')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all
            ${saved === 'store' ? 'bg-green-600 text-white' : 'bg-indigo-600 hover:bg-indigo-500 text-white'}`}>
          <Save size={16} />
          {saved === 'store' ? '✓ Saved!' : 'Save Store Info'}
        </button>
      </div>

      {/* Notifications */}
      <div className="bg-gray-800 rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Bell size={20} className="text-yellow-400" /> Notification Preferences
        </h2>
        <div className="space-y-3">
          {[
            { k: 'newOrders',      label: 'New order placed',         desc: 'Get notified when a customer places an order' },
            { k: 'newUsers',       label: 'New user registered',      desc: 'Get notified when someone creates an account' },
            { k: 'lowStock',       label: 'Low stock alert',          desc: 'Alert when product stock falls below 5 units' },
            { k: 'orderCancelled', label: 'Order cancellation',       desc: 'Get notified when an order is cancelled' },
          ].map(item => (
            <div key={item.k} className="flex items-center justify-between py-3 border-b border-gray-700 last:border-0">
              <div>
                <p className="text-white text-sm font-medium">{item.label}</p>
                <p className="text-gray-500 text-xs mt-0.5">{item.desc}</p>
              </div>
              <div
                onClick={() => setNotif(p => ({ ...p, [item.k]: !(p as any)[item.k] }))}
                className={`w-11 h-6 rounded-full cursor-pointer transition-colors relative flex-shrink-0
                  ${(notif as any)[item.k] ? 'bg-indigo-600' : 'bg-gray-600'}`}>
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all
                  ${(notif as any)[item.k] ? 'left-6' : 'left-1'}`} />
              </div>
            </div>
          ))}
        </div>
        <button onClick={() => saveSection('notif')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all
            ${saved === 'notif' ? 'bg-green-600 text-white' : 'bg-indigo-600 hover:bg-indigo-500 text-white'}`}>
          <Save size={16} />
          {saved === 'notif' ? '✓ Saved!' : 'Save Preferences'}
        </button>
      </div>

      {/* Security */}
      <div className="bg-gray-800 rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Shield size={20} className="text-green-400" /> Security
        </h2>
        <div className="space-y-3">
          {[
            { label: 'Admin Username', value: 'admin', disabled: true },
            { label: 'Admin Password', value: '••••••••••', disabled: true },
          ].map(f => (
            <div key={f.label}>
              <label className="text-sm text-gray-400 mb-1 block">{f.label}</label>
              <input value={f.value} disabled
                className="w-full bg-gray-700/50 border border-gray-700 text-gray-500 rounded-xl px-4 py-2.5 text-sm cursor-not-allowed" />
            </div>
          ))}
          <p className="text-xs text-gray-500">
            ⚠️ Admin credentials are hardcoded in <span className="text-gray-300">src/lib/adminConfig.ts</span> and <span className="text-gray-300">.env.local</span>. Edit those files to change them.
          </p>
        </div>
      </div>

      {/* Theme */}
      <div className="bg-gray-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Palette size={20} className="text-pink-400" /> Platform Info
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Framework',   value: 'Next.js 16' },
            { label: 'Database',    value: 'MongoDB Atlas' },
            { label: 'Styling',     value: 'Tailwind CSS' },
            { label: 'Auth',        value: 'JWT + bcrypt' },
          ].map(item => (
            <div key={item.label} className="bg-gray-700/50 rounded-xl p-3 flex justify-between items-center">
              <span className="text-gray-400 text-sm">{item.label}</span>
              <span className="text-white text-sm font-medium">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}