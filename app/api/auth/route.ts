import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { connectDB } from '@/lib/db';
import User from '@/lib/models/User';

const SECRET = process.env.JWT_SECRET as string;

export async function POST(req: NextRequest) {
  const { action, name, email, password } = await req.json();

  // Admin login
  if (action === 'login' && email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
    const token = jwt.sign({ isAdmin: true }, SECRET, { expiresIn: '7d' });
    const res = NextResponse.json({ success: true, token, isAdmin: true });
    res.cookies.set('adminToken', token, { httpOnly: true, maxAge: 604800 });
    return res;
  }

  await connectDB();

  if (action === 'login') {
    const user = await User.findOne({ email });
    if (!user) return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return NextResponse.json({ success: false, message: 'Wrong password' }, { status: 401 });
    const token = jwt.sign({ id: user._id }, SECRET, { expiresIn: '7d' });
    const res = NextResponse.json({ success: true, token, user: { name: user.name, email: user.email, id: user._id } });
    res.cookies.set('token', token, { httpOnly: true, maxAge: 604800 });
    return res;
  }

  if (action === 'register') {
    const exists = await User.findOne({ email });
    if (exists) return NextResponse.json({ success: false, message: 'Email already registered' }, { status: 400 });
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed });
    const token = jwt.sign({ id: user._id }, SECRET, { expiresIn: '7d' });
    const res = NextResponse.json({ success: true, token, user: { name: user.name, email: user.email, id: user._id } });
    res.cookies.set('token', token, { httpOnly: true, maxAge: 604800 });
    return res;
  }

  return NextResponse.json({ success: false, message: 'Invalid action' }, { status: 400 });
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.delete('token');
  res.cookies.delete('adminToken');
  return res;
}
