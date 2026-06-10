import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Product from '@/models/Product';

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const section  = searchParams.get('section');
  const category = searchParams.get('category');
  const featured = searchParams.get('featured');
  const isNewArrival     = searchParams.get('new');
  const filter: Record<string, unknown> = {};
  if (section)  filter.section  = section;
  if (category) filter.category = category;
  if (featured) filter.isFeatured = true;
  if (isNewArrival)    filter.isNew = true;
  const products = await Product.find(filter).sort({ createdAt: -1 }).lean();
  return NextResponse.json(products);
}

export async function POST(req: NextRequest) {
  await connectDB();
  const body = await req.json();
  const product = await Product.create(body);
  return NextResponse.json(product, { status: 201 });
}