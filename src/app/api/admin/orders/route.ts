import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Order from '@/models/Order';
import User from '@/models/User';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const decoded = verifyToken(token);
  if (decoded.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  await connectDB();
  const orders = await Order.find().sort({ createdAt: -1 }).lean();
  const userIds = [...new Set(orders.map((o: any) => o.userId.toString()))];
  const users = await User.find({ _id: { $in: userIds } }).lean();
  const userMap: Record<string, string> = {};
  users.forEach((u: any) => { userMap[u._id.toString()] = u.name; });
  return NextResponse.json(orders.map((o: any) => ({ ...o, userName: userMap[o.userId.toString()] || 'Unknown' })));
}