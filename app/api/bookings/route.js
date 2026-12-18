import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { db, byMonth } from '../../../lib/db';
import { ROOMS, POINTS } from '../../../lib/config';
export const dynamic = 'force-dynamic';
const hash = (p) => crypto.createHash('sha256').update(p + (process.env.PIN_SALT || 'ssa')).digest('hex');
const bad = (m, s = 400) => NextResponse.json({ error: m }, { status: s });

export async function GET(req) {
  const m = new URL(req.url).searchParams.get('month') || '';
  if (!/^\d{4}-\d{2}$/.test(m)) return NextResponse.json([], { status: 400 });
  return NextResponse.json(await byMonth(m));
}

async function post(req) {
  const { room, date, start, end, name, division, purpose, pin } = await req.json();
  if (!ROOMS.includes(room) || !/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !POINTS.includes(start) || !POINTS.includes(end) || start >= end) return bad('Data tidak valid');
  if (!name?.trim() || !division || !purpose?.trim()) return bad('Lengkapi semua isian');
  if (!/^\d{4,6}$/.test(pin || '')) return bad('PIN harus 4-6 angka');
  const { error } = await db().from('bookings').insert({
    room, starts_at: `${date}T${start}:00`, ends_at: `${date}T${end}:00`,
    name: name.trim(), division, purpose: purpose.trim(), pin_hash: hash(pin),
  });
  if (error) return error.code === '23P01' ? bad('Jadwal bentrok dengan booking lain', 409) : bad('Gagal menyimpan: ' + error.message, 500);
  return NextResponse.json({ ok: true });
}

async function del(req) {
  const { id, pin } = await req.json();
  const admin = process.env.ADMIN_PASSWORD && req.headers.get('x-admin') === process.env.ADMIN_PASSWORD;
  const d = db();
  const { data } = await d.from('bookings').select('pin_hash').eq('id', id).single();
  if (!data) return bad('Booking tidak ditemukan', 404);
  if (!admin && data.pin_hash !== hash(pin || '')) return bad('PIN salah', 403);
  await d.from('bookings').delete().eq('id', id);
  return NextResponse.json({ ok: true });
}

const safe = (fn) => async (req) => { try { return await fn(req); } catch (e) { return bad('Kesalahan server: ' + e.message, 500); } };
export const POST = safe(post);
export const DELETE = safe(del);
