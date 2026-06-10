import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Coupon from '@/models/Coupon';

export async function POST(req: NextRequest) {
  const { code } = await req.json();
  await connectDB();
  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
  if (!coupon || coupon.usedCount >= coupon.maxUses) {
    return NextResponse.json({ error: 'Invalid or expired coupon' }, { status: 400 });
  }
  return NextResponse.json({ discount: coupon.discountPercent, code: coupon.code });
}