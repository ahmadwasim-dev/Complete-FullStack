import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/lib/models/User';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const auth = verifyToken(req);
  if (auth.error) return NextResponse.json({ success: false, message: auth.error }, { status: 401 });
  await connectDB();
  const user = await User.findById(auth.userId);
  return NextResponse.json({ success: true, cartData: user?.cartData || {} });
}

export async function POST(req: NextRequest) {
  const auth = verifyToken(req);
  if (auth.error) return NextResponse.json({ success: false, message: auth.error }, { status: 401 });
  await connectDB();
  const { cartData } = await req.json();
  await User.findByIdAndUpdate(auth.userId, { cartData });
  return NextResponse.json({ success: true });
}
