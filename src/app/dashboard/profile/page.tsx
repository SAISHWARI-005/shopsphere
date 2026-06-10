'use client';
import { useEffect, useState } from 'react';
import { Camera, Save, User, MapPin, Phone, Mail, Calendar } from 'lucide-react';

export default function ProfilePage() {
  const [user,          setUser]          = useState<any>(null);
  const [form,          setForm]          = useState({ name:'', phone:'', street:'', city:'', state:'', pincode:'', country:'' });
  const [saving,        setSaving]        = useState(false);
  const [saved,         setSaved]         = useState(false);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [activeTab,     setActiveTab]     = useState<'personal'|'address'>('personal');

  useEffect(() => {
    fetch('/api/user/profile').then(r => r.json()).then(d => {
      setUser(d);
      setAvatarPreview(d.avatar || '');
      setForm({
        name:    d.name    || '',
        phone:   d.phone   || '',
        street:  d.address?.street  || '',
        city:    d.address?.city    || '',
        state:   d.address?.state   || '',
        pincode: d.address?.pincode || '',
        country: d.address?.country || '',
      });
    });
  }, []);

  function handleAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setAvatarPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  async function handleSave() {
    setSaving(true);
    await fetch('/api/user/profile', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.name, phone: form.phone, avatar: avatarPreview,
        address: { street: form.street, city: form.city, state: form.state, pincode: form.pincode, country: form.country }
      }),
    });
    setSaving(false); setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  if (!user) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8 max-w-6xl">
      <h1 className="text-3xl font-black text-white">My Profile</h1>

      {/* ── Profile Hero Card ── */}
      <div className="bg-gradient-to-br from-indigo-900/60 via-purple-900/40 to-gray-800 border border-indigo-700/40 rounded-3xl overflow-hidden shadow-2xl">
        {/* Cover */}
        <div className="h-36 bg-gradient-to-r from-indigo-700 via-purple-700 to-fuchsia-700 relative">
          <div className="absolute inset-0 opacity-20">
            {[{w:200,h:200,t:-50,r:-20},{w:150,h:150,t:-20,r:30}].map((c,i)=>(
              <div key={i} className="absolute rounded-full bg-white" style={{width:c.w,height:c.h,top:`${c.t}%`,right:`${c.r}%`}} />
            ))}
          </div>
        </div>

        <div className="px-8 pb-8">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-end -mt-14 mb-6">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center overflow-hidden border-4 border-gray-800 shadow-2xl">
                {avatarPreview
                  ? <img src={avatarPreview} alt="avatar" className="w-full h-full object-cover" />
                  : <User size={48} className="text-white" />}
              </div>
              <label className="absolute -bottom-2 -right-2 bg-indigo-600 hover:bg-indigo-500 text-white p-2.5 rounded-xl cursor-pointer transition-colors shadow-lg border-2 border-gray-800">
                <Camera size={16} />
                <input type="file" accept="image/*" onChange={handleAvatar} className="hidden" />
              </label>
            </div>

            {/* User info */}
            <div className="flex-1 pt-4 md:pt-0">
              <h2 className="text-3xl font-black text-white">{user.name}</h2>
              <div className="flex flex-wrap gap-4 mt-2">
                <span className="flex items-center gap-1.5 text-gray-400 text-sm">
                  <Mail size={14} className="text-indigo-400" /> {user.email}
                </span>
                {form.phone && (
                  <span className="flex items-center gap-1.5 text-gray-400 text-sm">
                    <Phone size={14} className="text-green-400" /> {form.phone}
                  </span>
                )}
                <span className="flex items-center gap-1.5 text-gray-400 text-sm">
                  <Calendar size={14} className="text-purple-400" /> Joined {new Date(user.createdAt).toLocaleDateString('en-IN', { month:'long', year:'numeric' })}
                </span>
              </div>
            </div>

            {/* Stats */}
            <div className="flex gap-4">
              {[{ label: 'Orders', value: '–' }, { label: 'Reviews', value: '–' }].map(s => (
                <div key={s.label} className="bg-gray-700/50 rounded-xl px-5 py-3 text-center border border-gray-600/50">
                  <p className="text-2xl font-black text-white">{s.value}</p>
                  <p className="text-gray-400 text-xs font-medium">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Two Column Layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left — Form */}
        <div className="lg:col-span-2 space-y-5">
          {/* Tab Switcher */}
          <div className="flex gap-2 bg-gray-800 p-1.5 rounded-2xl w-fit border border-gray-700">
            <button onClick={() => setActiveTab('personal')}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'personal' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}>
              👤 Personal Info
            </button>
            <button onClick={() => setActiveTab('address')}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'address' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}>
              📍 Delivery Address
            </button>
          </div>

          {/* Personal Info Tab */}
          {activeTab === 'personal' && (
            <div className="bg-gray-800 border border-gray-700 rounded-2xl p-7 space-y-5 shadow-xl">
              <h3 className="text-xl font-black text-white">Personal Information</h3>
              <div>
                <label className="text-sm font-semibold text-gray-300 mb-2 block">Full Name</label>
                <input value={form.name} onChange={e => set('name', e.target.value)}
                  className="w-full bg-gray-700 border-2 border-gray-600 focus:border-indigo-500 text-white rounded-xl px-4 py-3.5 text-base focus:outline-none transition-all" />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-300 mb-2 block">Email (cannot change)</label>
                <input value={user.email} disabled
                  className="w-full bg-gray-700/50 border-2 border-gray-700 text-gray-500 rounded-xl px-4 py-3.5 text-base cursor-not-allowed" />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-300 mb-2 block">Phone Number</label>
                <input value={form.phone} onChange={e => set('phone', e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full bg-gray-700 border-2 border-gray-600 focus:border-indigo-500 text-white rounded-xl px-4 py-3.5 text-base focus:outline-none transition-all" />
              </div>
            </div>
          )}

          {/* Address Tab */}
          {activeTab === 'address' && (
            <div className="bg-gray-800 border border-gray-700 rounded-2xl p-7 space-y-5 shadow-xl">
              <h3 className="text-xl font-black text-white flex items-center gap-2">
                <MapPin size={22} className="text-indigo-400" /> Delivery Address
              </h3>
              <div>
                <label className="text-sm font-semibold text-gray-300 mb-2 block">Street Address</label>
                <input value={form.street} onChange={e => set('street', e.target.value)}
                  placeholder="123, Main Street, Apartment 4B"
                  className="w-full bg-gray-700 border-2 border-gray-600 focus:border-indigo-500 text-white rounded-xl px-4 py-3.5 text-base focus:outline-none transition-all" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { k: 'city',    label: 'City',    placeholder: 'Mumbai'     },
                  { k: 'state',   label: 'State',   placeholder: 'Maharashtra'},
                  { k: 'pincode', label: 'Pincode', placeholder: '400001'     },
                  { k: 'country', label: 'Country', placeholder: 'India'      },
                ].map(f => (
                  <div key={f.k}>
                    <label className="text-sm font-semibold text-gray-300 mb-2 block">{f.label}</label>
                    <input value={(form as any)[f.k]} onChange={e => set(f.k, e.target.value)}
                      placeholder={f.placeholder}
                      className="w-full bg-gray-700 border-2 border-gray-600 focus:border-indigo-500 text-white rounded-xl px-4 py-3.5 text-base focus:outline-none transition-all" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Save Button */}
          <button onClick={handleSave} disabled={saving}
            className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-black text-base transition-all hover:scale-[1.02] shadow-lg ${
              saved ? 'bg-green-600 text-white shadow-green-900/50' : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-indigo-900/50'}`}>
            <Save size={18} />
            {saved ? '✓ Saved Successfully!' : saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        {/* Right — Info Cards */}
        <div className="space-y-5">
          {/* Account Summary */}
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 shadow-xl">
            <h3 className="font-black text-white text-lg mb-5">Account Details</h3>
            <div className="space-y-4">
              {[
                { icon: '📧', label: 'Email',   value: user.email,                           color: 'text-indigo-400' },
                { icon: '📅', label: 'Joined',  value: new Date(user.createdAt).toLocaleDateString(), color: 'text-purple-400' },
                { icon: '🛡️', label: 'Role',    value: 'Customer',                            color: 'text-green-400'  },
                { icon: '✅', label: 'Status',  value: 'Active',                              color: 'text-green-400'  },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-3 py-2.5 border-b border-gray-700/50 last:border-0">
                  <span className="text-xl w-7">{item.icon}</span>
                  <div className="flex-1">
                    <p className="text-gray-500 text-xs font-medium">{item.label}</p>
                    <p className={`font-semibold text-sm ${item.color}`}>{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 shadow-xl">
            <h3 className="font-black text-white text-lg mb-4">Quick Actions</h3>
            <div className="space-y-2">
              {[
                { label: '📦 View Orders',  href: '/dashboard/orders' },
                { label: '🛒 My Cart',      href: '/dashboard/cart'   },
                { label: '🏠 Go Shopping',  href: '/home'             },
              ].map(l => (
                <a key={l.href} href={l.href}
                  className="flex items-center justify-between bg-gray-700/50 hover:bg-gray-700 rounded-xl px-4 py-3 transition-colors group">
                  <span className="text-sm font-semibold text-gray-300 group-hover:text-white">{l.label}</span>
                  <span className="text-gray-500 group-hover:text-indigo-400 transition-colors">→</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}