import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { email } = await req.json();
  if (!email) return NextResponse.json({ success: false, message: 'Email required' }, { status: 400 });
  console.log('New subscriber:', email);
  return NextResponse.json({ success: true, message: 'Subscribed!' });
}
