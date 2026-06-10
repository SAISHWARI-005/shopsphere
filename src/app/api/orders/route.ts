import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Order from '@/models/Order';
import Cart from '@/models/Cart';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = verifyToken(token);
  await connectDB();
  const orders = await Order.find({ userId: id }).sort({ createdAt: -1 }).lean();
  return NextResponse.json(orders);
}

export async function POST(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = verifyToken(token);
  await connectDB();
  const body = await req.json();
  const order = await Order.create({ ...body, userId: id });
  await Cart.findOneAndUpdate({ userId: id }, { items: [] });
  return NextResponse.json(order, { status: 201 });
}