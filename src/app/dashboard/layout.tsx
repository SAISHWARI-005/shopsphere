import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import UserSidebar from '@/components/UserSidebar';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const token = (await cookies()).get('token')?.value;
  if (!token) redirect('/login');
  const decoded = verifyToken(token);
  if (decoded.role === 'admin') redirect('/admin');
  await connectDB();
  const user = await User.findById(decoded.id).lean() as any;
  if (!user) redirect('/login');
  return (
    <div className="flex bg-gray-950 min-h-screen">
      <UserSidebar user={{ name: user.name, email: user.email, avatar: user.avatar }} />
      <main className="ml-72 flex-1 p-10 text-white min-h-screen">{children}</main>
    </div>
  );
}