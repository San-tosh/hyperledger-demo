import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

export async function POST(req: NextRequest) {
  const { username, password } = await req.json();
  if (!username || !password) {
    return NextResponse.json({ success: false, message: 'Missing credentials' }, { status: 400 });
  }
  // Demo check: any non-empty credentials succeed
  const token = jwt.sign({ username }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '1d' });
  const res = NextResponse.json({ success: true });
  res.cookies.set('auth_token', token, { httpOnly: true, sameSite: 'lax', path: '/' });
  return res;
}
