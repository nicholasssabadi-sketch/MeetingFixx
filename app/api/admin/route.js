import { NextResponse } from 'next/server';
import { byMonth } from '../../../lib/db';
export const dynamic = 'force-dynamic';
export async function GET(req) {
  const ok = process.env.ADMIN_PASSWORD && req.headers.get('x-admin') === process.env.ADMIN_PASSWORD;
  if (!ok) return NextResponse.json({ error: 'Password salah' }, { status: 401 });
  const m = new URL(req.url).searchParams.get('month') || '';
  if (!/^\d{4}-\d{2}$/.test(m)) return NextResponse.json([], { status: 400 });
  return NextResponse.json(await byMonth(m));
}
