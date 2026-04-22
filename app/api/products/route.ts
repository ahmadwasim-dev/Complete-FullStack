import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Product from '@/lib/models/Product';
import { verifyAdmin } from '@/lib/auth';

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const query: Record<string, unknown> = {};
  if (searchParams.get('category')) query.category = searchParams.get('category');
  if (searchParams.get('subCategory')) query.subCategory = searchParams.get('subCategory');
  if (searchParams.get('bestseller') === 'true') query.bestseller = true;
  if (searchParams.get('search')) query.name = { $regex: searchParams.get('search'), $options: 'i' };
  const sort = searchParams.get('sort');
  const sortOpt: Record<string, 1 | -1> = sort === 'low' ? { price: 1 } : sort === 'high' ? { price: -1 } : { createdAt: -1 };
  const products = await Product.find(query).sort(sortOpt);
  return NextResponse.json({ success: true, products });
}

export async function POST(req: NextRequest) {
  const auth = verifyAdmin(req);
  if (auth.error) return NextResponse.json({ success: false, message: auth.error }, { status: 401 });
  await connectDB();
  const body = await req.json();
  const product = await Product.create(body);
  return NextResponse.json({ success: true, product }, { status: 201 });
}
