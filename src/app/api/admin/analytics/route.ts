import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import Product from '@/models/Product';
import Order from '@/models/Order';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const decoded = verifyToken(token);
  if (decoded.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  await connectDB();

  const [
    totalUsers, totalProducts, totalOrders,
    revenueData, ordersByStatus,
    productsBySection, productsByCategory,
    topProducts, completedOrders, cancelledOrders, pendingRevenueData,
  ] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([{ $match: { status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Product.aggregate([{ $group: { _id: '$section', count: { $sum: 1 } } }]),
    Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Product.find().sort({ avgRating: -1 }).limit(5).lean(),
    Order.countDocuments({ status: 'delivered' }),
    Order.countDocuments({ status: 'cancelled' }),
    Order.aggregate([{ $match: { status: 'placed' } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
  ]);

  const totalRevenue   = revenueData[0]?.total || 0;
  const pendingRevenue = pendingRevenueData[0]?.total || 0;
  const avgOrderValue  = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  return NextResponse.json({
    totalUsers, totalProducts, totalOrders, totalRevenue,
    avgOrderValue, completedOrders, cancelledOrders, pendingRevenue,
    ordersByStatus, productsBySection, productsByCategory, topProducts,
  });
}