import { createClient } from '@supabase/supabase-js';
export const db = () => createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
export const COLS = 'id,room,starts_at,ends_at,name,division,purpose';
export async function byMonth(m) {
  const [y, mo] = m.split('-').map(Number);
  const next = mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, '0')}`;
  const { data, error } = await db().from('bookings').select(COLS)
    .gte('starts_at', `${m}-01T00:00:00`).lt('starts_at', `${next}-01T00:00:00`).order('starts_at');
  return error ? [] : data;
}
