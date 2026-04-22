import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Order from '@/lib/models/Order';
import { verifyToken, verifyAdmin } from '@/lib/auth';

export async function GET(req: NextRequest) {
  await connectDB();
  const admin = verifyAdmin(req);
  if (admin.isAdmin) {
    const orders = await Order.find({}).sort({ date: -1 });
    return NextResponse.json({ success: true, orders });
  }
  const user = verifyToken(req);
  if (user.error) return NextResponse.json({ success: false, message: user.error }, { status: 401 });
  const orders = await Order.find({ userId: user.userId }).sort({ date: -1 });
  return NextResponse.json({ success: true, orders });
}

export async function POST(req: NextRequest) {
  const auth = verifyToken(req);
  if (auth.error) return NextResponse.json({ success: false, message: auth.error }, { status: 401 });
  await connectDB();
  const body = await req.json();
  const order = await Order.create({ ...body, userId: auth.userId });
  return NextResponse.json({ success: true, order }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const auth = verifyAdmin(req);
  if (auth.error) return NextResponse.json({ success: false, message: auth.error }, { status: 401 });
  await connectDB();
  const { orderId, status } = await req.json();
  const order = await Order.findByIdAndUpdate(orderId, { status }, { new: true });
  return NextResponse.json({ success: true, order });
}
