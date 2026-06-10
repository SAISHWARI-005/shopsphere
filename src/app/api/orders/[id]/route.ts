import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Order from '@/models/Order';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = req.cookies.get('token')?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  await connectDB();
  const order = await Order.findById(id).lean();
  return NextResponse.json(order);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = req.cookies.get('token')?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const decoded = verifyToken(token);
  const { id } = await params;
  const { status } = await req.json();
  await connectDB();
  const filter = decoded.role === 'admin' ? { _id: id } : { _id: id, userId: decoded.id, status: 'placed' };
  const order = await Order.findOneAndUpdate(filter, { status }, { returnDocument: 'after' });
  if (!order) return NextResponse.json({ error: 'Cannot update' }, { status: 400 });
  return NextResponse.json(order);
}