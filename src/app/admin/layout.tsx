import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import AdminSidebar from '@/components/AdminSidebar';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const token = (await cookies()).get('token')?.value;
  if (!token) redirect('/login');
  const decoded = verifyToken(token);
  if (decoded.role !== 'admin') redirect('/dashboard');
  return (
    <div className="flex bg-gray-950 min-h-screen">
      <AdminSidebar adminName={decoded.name} />
      <main className="ml-64 flex-1 p-8 text-white">{children}</main>
    </div>
  );
}