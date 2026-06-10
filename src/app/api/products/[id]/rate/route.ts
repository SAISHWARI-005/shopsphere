import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Product from '@/models/Product';
import { verifyToken } from '@/lib/auth';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const token = req.cookies.get('token')?.value;
  if (!token) return NextResponse.json({ error: 'Login to rate products' }, { status: 401 });

  const { id: userId, name } = verifyToken(token);
  const { id } = await params;
  const { rating, review } = await req.json();

  if (!rating || rating < 1 || rating > 5) {
    return NextResponse.json({ error: 'Rating must be between 1 and 5' }, { status: 400 });
  }

  await connectDB();
  const product = await Product.findById(id);
  if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

  // Remove existing rating by this user if any
  product.ratings = product.ratings.filter((r: any) => r.userId !== userId);

  // Add new rating
  product.ratings.push({ userId, rating, review: review?.trim() || '', userName: name });

  // Recalculate average
  const total = product.ratings.reduce((sum: number, r: any) => sum + r.rating, 0);
  product.avgRating = parseFloat((total / product.ratings.length).toFixed(1));

  await product.save();
  return NextResponse.json({ success: true, avgRating: product.avgRating, totalRatings: product.ratings.length });
}