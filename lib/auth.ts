import { verify } from 'jsonwebtoken';
import { NextRequest } from 'next/server';

const SECRET = process.env.JWT_SECRET || 'fallback_secret_key_12345';

function extractToken(req: NextRequest, cookieName: string): string | null {
  // 1. Try Authorization header first (sent from frontend localStorage)
  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token && token !== 'null' && token !== 'undefined') return token;
  }

  // 2. Try cookie
  const cookie = req.cookies.get(cookieName)?.value;
  if (cookie && cookie !== 'null' && cookie !== 'undefined') return cookie;

  return null;
}

export function verifyAdmin(req: NextRequest): { isAdmin?: boolean; error?: string } {
  const token = extractToken(req, 'adminToken');
  if (!token) return { error: 'No admin token found. Please log in.' };

  try {
    const decoded = verify(token, SECRET) as { isAdmin?: boolean };
    if (!decoded.isAdmin) return { error: 'Not an admin account' };
    return { isAdmin: true };
  } catch (err: any) {
    console.error('verifyAdmin error:', err.message);
    return { error: 'Invalid or expired token. Please log in again.' };
  }
}

export function verifyToken(req: NextRequest): { userId?: string; error?: string } {
  const token = extractToken(req, 'token');
  if (!token) return { error: 'No token found. Please log in.' };

  try {
    const decoded = verify(token, SECRET) as { id?: string; isAdmin?: boolean };
    // Admin token can also act as user token
    if (decoded.isAdmin) return { userId: 'admin' };
    if (!decoded.id) return { error: 'Invalid token structure' };
    return { userId: decoded.id };
  } catch (err: any) {
    console.error('verifyToken error:', err.message);
    return { error: 'Invalid or expired token. Please log in again.' };
  }
}