'use client';
import { useEffect, useState } from 'react';
import { Search, Shield, ShieldOff, Trash2 } from 'lucide-react';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  async function fetchUsers() {
    setLoading(true);
    const res = await fetch('/api/admin/users');
    const data = await res.json();
    setUsers(Array.isArray(data) ? data : []);
    setLoading(false);
  }
  useEffect(() => { fetchUsers(); }, []);

  useEffect(() => {
    if (!search) { setFiltered(users); return; }
    setFiltered(users.filter(u => u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())));
  }, [search, users]);

  async function toggleBlock(id: string, isBlocked: boolean) {
    await fetch(`/api/admin/users/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isBlocked: !isBlocked }) });
    fetchUsers();
  }

  async function deleteUser(id: string) {
    if (!confirm('Delete this user and all their data?')) return;
    await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    fetchUsers();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Manage Users</h1>
        <p className="text-gray-400 text-sm mt-1">{users.length} registered users</p>
      </div>
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..."
          className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-red-500" />
      </div>
      <div className="bg-gray-800 rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-gray-700 text-gray-400 text-left">
            <th className="px-5 py-4">User</th>
            <th className="px-5 py-4">Email</th>
            <th className="px-5 py-4">Joined</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4 text-right">Actions</th>
          </tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="text-center text-gray-400 py-12">Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={5} className="text-center text-gray-400 py-12">No users found</td></tr>
            ) : filtered.map((u: any) => (
              <tr key={u._id} className="border-b border-gray-700/40 hover:bg-gray-700/20 transition-colors">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-sm overflow-hidden flex-shrink-0">
                      {u.avatar ? <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" /> : u.name?.[0]?.toUpperCase()}
                    </div>
                    <span className="text-white font-medium">{u.name}</span>
                  </div>
                </td>
                <td className="px-5 py-4 text-gray-400">{u.email}</td>
                <td className="px-5 py-4 text-gray-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="px-5 py-4">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${u.isBlocked ? 'bg-red-900/40 text-red-300 border-red-700' : 'bg-green-900/40 text-green-300 border-green-700'}`}>
                    {u.isBlocked ? 'Blocked' : 'Active'}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => toggleBlock(u._id, u.isBlocked)} title={u.isBlocked ? 'Unblock' : 'Block'}
                      className={`p-1.5 rounded-lg transition-colors ${u.isBlocked ? 'text-green-400 hover:bg-green-900/30' : 'text-yellow-400 hover:bg-yellow-900/30'}`}>
                      {u.isBlocked ? <Shield size={16} /> : <ShieldOff size={16} />}
                    </button>
                    <button onClick={() => deleteUser(u._id)} className="p-1.5 text-red-400 hover:bg-red-900/30 rounded-lg transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}