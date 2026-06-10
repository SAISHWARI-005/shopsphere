import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { signToken } from '@/lib/auth';
import { ADMIN_CREDENTIALS } from '@/lib/adminConfig';

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  if (email === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
    const token = signToken({ id: 'admin', role: 'admin', name: ADMIN_CREDENTIALS.name, email: 'admin' });
    const res = NextResponse.json({ success: true, role: 'admin' });
    res.cookies.set('token', token, { httpOnly: true, maxAge: 60 * 60 * 24 * 7, path: '/' });
    return res;
  }
  await connectDB();
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) return NextResponse.json({ error: 'No account found' }, { status: 401 });
  if (user.isBlocked) return NextResponse.json({ error: 'Account blocked' }, { status: 403 });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return NextResponse.json({ error: 'Incorrect password' }, { status: 401 });
  const token = signToken({ id: user._id.toString(), role: user.role, name: user.name, email: user.email });
  const res = NextResponse.json({ success: true, role: user.role });
  res.cookies.set('token', token, { httpOnly: true, maxAge: 60 * 60 * 24 * 7, path: '/' });
  return res;
}