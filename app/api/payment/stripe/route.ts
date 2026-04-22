import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const auth = verifyToken(req);
  if (auth.error) return NextResponse.json({ success: false, message: auth.error }, { status: 401 });

  const { amount } = await req.json();

  // Stripe is optional — only runs if key is configured
  if (!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY.includes('your_stripe')) {
    return NextResponse.json({
      success: false,
      message: 'Stripe not configured. Add STRIPE_SECRET_KEY to .env.local',
    }, { status: 503 });
  }

  try {
    const Stripe = (await import('stripe')).default;
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: 'usd',
    });
    return NextResponse.json({ success: true, clientSecret: paymentIntent.client_secret });
  } catch (err) {
    console.error('Stripe error:', err);
    return NextResponse.json({ success: false, message: 'Payment setup failed' }, { status: 500 });
  }
}
