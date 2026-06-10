import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = verifyToken(token);
  await connectDB();
  const user = await User.findById(id).select('-password').lean();
  return NextResponse.json(user);
}

export async function PUT(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = verifyToken(token);
  await connectDB();
  const body = await req.json();
  delete body.password; delete body.role; delete body.email;
  const user = await User.findByIdAndUpdate(id, body, { returnDocument: 'after' }).select('-password');
  return NextResponse.json(user);
}