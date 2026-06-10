import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import Order from '@/models/Order';
import Cart from '@/models/Cart';
import { verifyToken } from '@/lib/auth';

function isAdmin(req: NextRequest) {
  try {
    const token = req.cookies.get('token')?.value;
    if (!token) return false;
    return verifyToken(token).role === 'admin';
  } catch { return false; }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const body = await req.json();
  await connectDB();
  await User.findByIdAndUpdate(id, body);
  return NextResponse.json({ success: true });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  await connectDB();
  await Promise.all([
    User.findByIdAndDelete(id),
    Order.deleteMany({ userId: id }),
    Cart.findOneAndDelete({ userId: id }),
  ]);
  return NextResponse.json({ success: true });
}