import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Cart from '@/models/Cart';
import { verifyToken } from '@/lib/auth';

function getUser(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function GET(req: NextRequest) {
  const user = getUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await connectDB();
  const cart = await Cart.findOne({ userId: user.id }) || { items: [] };
  return NextResponse.json(cart);
}

export async function POST(req: NextRequest) {
  const user = getUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await connectDB();
  const { productId, name, image, price, quantity = 1 } = await req.json();
  let cart = await Cart.findOne({ userId: user.id });
  if (!cart) cart = await Cart.create({ userId: user.id, items: [] });
  const existing = cart.items.find((i: any) => i.productId.toString() === productId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.items.push({ productId, name, image, price, quantity });
  }
  await cart.save();
  return NextResponse.json(cart);
}

export async function PUT(req: NextRequest) {
  const user = getUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await connectDB();
  const { productId, quantity } = await req.json();
  const cart = await Cart.findOne({ userId: user.id });
  if (!cart) return NextResponse.json({ error: 'Cart not found' }, { status: 404 });
  const item = cart.items.find((i: any) => i.productId.toString() === productId);
  if (item) {
    if (quantity <= 0) {
      cart.items = cart.items.filter((i: any) => i.productId.toString() !== productId);
    } else {
      item.quantity = quantity;
    }
  }
  await cart.save();
  return NextResponse.json(cart);
}

export async function DELETE(req: NextRequest) {
  const user = getUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await connectDB();
  const { productId } = await req.json();
  const cart = await Cart.findOne({ userId: user.id });
  if (cart) {
    cart.items = cart.items.filter((i: any) => i.productId.toString() !== productId);
    await cart.save();
  }
  return NextResponse.json(cart);
}