import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Product from '@/models/Product';
import { verifyToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const decoded = verifyToken(token);
  if (decoded.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  await connectDB();
  const { products } = await req.json();

  if (!Array.isArray(products) || products.length === 0) {
    return NextResponse.json({ error: 'No products provided' }, { status: 400 });
  }

  const errors: string[] = [];
  const valid: any[] = [];

  products.forEach((p: any, i: number) => {
    if (!p.name)     { errors.push(`Row ${i+1}: Missing product name`); return; }
    if (!p.price)    { errors.push(`Row ${i+1}: Missing price`); return; }
    if (!p.section)  { errors.push(`Row ${i+1}: Missing section (men/women/kids)`); return; }
    if (!p.category) { errors.push(`Row ${i+1}: Missing category`); return; }
    if (!['men','women','kids'].includes(p.section.toLowerCase())) {
      errors.push(`Row ${i+1}: Invalid section "${p.section}" — must be men, women, or kids`); return;
    }
    valid.push({
      name:            String(p.name).trim(),
      description:     String(p.description || '').trim(),
      brand:           String(p.brand || '').trim(),
      price:           Number(p.price),
      discountPercent: Number(p.discountPercent || p.discount || 0),
      section:         String(p.section).toLowerCase().trim(),
      category:        String(p.category).trim(),
      stock:           Number(p.stock || 20),
      avgRating:       Number(p.avgRating || 0),
      isFeatured:      String(p.isFeatured).toLowerCase() === 'true' || p.isFeatured === true || p.isFeatured === 1,
      isNewArrival:    String(p.isNewArrival).toLowerCase() !== 'false' && p.isNewArrival !== 0,
      tags:            typeof p.tags === 'string'
        ? p.tags.split(',').map((t: string) => t.trim()).filter(Boolean)
        : Array.isArray(p.tags) ? p.tags : [],
      images:          typeof p.images === 'string'
        ? p.images.split(',').map((u: string) => u.trim()).filter(Boolean)
        : Array.isArray(p.images) ? p.images : [],
    });
  });

  let inserted = 0;
  if (valid.length > 0) {
    await Product.insertMany(valid);
    inserted = valid.length;
  }

  return NextResponse.json({ inserted, skipped: errors.length, errors });
}