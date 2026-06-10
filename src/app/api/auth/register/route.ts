import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';

export async function POST(req: NextRequest) {
  const { name, email, password } = await req.json();
  await connectDB();
  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
  const hashed = await bcrypt.hash(password, 10);
  await User.create({ name, email: email.toLowerCase().trim(), password: hashed });
  return NextResponse.json({ success: true }, { status: 201 });
}