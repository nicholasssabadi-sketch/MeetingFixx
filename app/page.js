'use client';
import { useEffect, useState, useCallback } from 'react';
import { ROOMS, DIVISIONS, POINTS } from '../lib/config';

const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hm = (s) => s.slice(11, 16);
const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const HARI = ['Sen','Sel','Rab','Kam','Jum','Sab','Min'];
const fmtLong = (s) => { const d = new Date(s + 'T00:00:00'); return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`; };

export default function Home() {
  const today = ymd(new Date());
  const [cur, setCur] = useState(() => new Date());
  const [sel, setSel] = useState(today);
  const [list, setList] = useState([]);
  const [f, setF] = useState({ room: ROOMS[0], start: '08:30', end: '09:30', name: '', division: DIVISIONS[0], purpose: '', pin: '' });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const month = `${cur.getFullYear()}-${pad(cur.getMonth() + 1)}`;

  const load = useCallback(async () => {
    try { const r = await fetch('/api/bookings?month=' + month, { cache: 'no-store' }); setList(await r.json()); } catch { setList([]); }
  }, [month]);
  useEffect(() => { load(); }, [load]);

  const set = (k) => (e) => {
    const v = e.target.value;
    setF((p) => { const n = { ...p, [k]: v }; if (n.end <= n.start) n.end = POINTS[Math.min(POINTS.indexOf(n.start) + 1, POINTS.length - 1)]; return n; });
  };
  const shift = (n) => { const d = new Date(cur.getFullYear(), cur.getMonth() + n, 1); setCur(d); };

  const offset = (new Date(cur.getFullYear(), cur.getMonth(), 1).getDay() + 6) % 7;
  const total = new Date(cur.getFullYear(), cur.getMonth() + 1, 0).getDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  const dayList = list.filter((b) => b.starts_at.startsWith(sel));
  const at = (room, s) => dayList.find((b) => b.room === room && hm(b.starts_at) <= s && hm(b.ends_at) > s);
  const past = sel < today;

  async function submit(e) {
    e.preventDefault(); setBusy(true); setMsg(null);
    try {
      const r = await fetch('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, date: sel }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { setMsg({ ok: true, t: `Booking tersimpan: ${f.room}, ${f.start}-${f.end}` }); setF((x) => ({ ...x, purpose: '', pin: '' })); load(); }
      else setMsg({ ok: false, t: j.error || `Gagal menyimpan (kode ${r.status})` });
    } catch { setMsg({ ok: false, t: 'Tidak bisa terhubung ke server' }); }
    finally { setBusy(false); }
  }
  async function cancel(b) {
    const pin = window.prompt(`Batalkan booking ${b.name}? Masukkan PIN booking:`);
    if (!pin) return;
    const r = await fetch('/api/bookings', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: b.id, pin }) });
    const j = await r.json();
    if (r.ok) { setMsg({ ok: true, t: 'Booking dibatalkan' }); load(); } else setMsg({ ok: false, t: j.error });
  }

  return (
    <>
      <header className="top">
        <img src="/logo.png" alt="Logo SSA" />
        <div><h1>Booking ruang meeting</h1><p>PT Saras Subur Abadi</p></div>
        <a className="adm" href="/admin">Rekapan admin</a>
      </header>
      <main className="wrap">
        <section className="card cal">
          <div className="calhead">
            <button onClick={() => shift(-1)} aria-label="Bulan sebelumnya">‹</button>
            <h2>{BULAN[cur.getMonth()]} {cur.getFullYear()}</h2>
            <button onClick={() => shift(1)} aria-label="Bulan berikutnya">›</button>
          </div>
          <div className="grid">
            {HARI.map((h) => <b key={h} className="hd">{h}</b>)}
            {cells.map((d, i) => {
              if (!d) return <span key={i} />;
              const key = `${month}-${pad(d)}`;
              return (
                <button key={i} className={'day' + (key === sel ? ' sel' : '') + (key === today ? ' now' : '')} onClick={() => setSel(key)}>
                  {d}
                  <span className="dots">{ROOMS.map((r, j) => list.some((b) => b.room === r && b.starts_at.startsWith(key)) && <i key={j} className={'dot d' + j} />)}</span>
                </button>
              );
            })}
          </div>
          <div className="legend">{ROOMS.map((r, j) => <span key={r}><i className={'dot d' + j} /> {r}</span>)}</div>
        </section>

        <section className="card detail">
          <h2>{fmtLong(sel)}</h2>
          <div className="tl">
            <span />{ROOMS.map((r, j) => <b key={r} className={'rh d' + j}>{r}</b>)}
            {POINTS.slice(0, -1).map((s, k) => (
              <div key={s} style={{ display: 'contents' }}>
                <em>{s}</em>
                {ROOMS.map((r, j) => {
                  const b = at(r, s);
                  return b ? (
                    <div key={r} className={'cell busy d' + j}>
                      <strong>{b.name}</strong><small>{b.division}{hm(b.starts_at) === s ? ` · ${b.purpose}` : ''}</small>
                      {hm(b.starts_at) === s && <button onClick={() => cancel(b)}>Batalkan</button>}
                    </div>
                  ) : <div key={r} className="cell free">Kosong</div>;
                })}
              </div>
            ))}
          </div>
        </section>

        <form className="card form" onSubmit={submit}>
          <h2>Booking untuk {fmtLong(sel)}</h2>
          {past && <p className="note">Tanggal sudah lewat. Pilih hari ini atau tanggal berikutnya.</p>}
          <label>Nama<input required value={f.name} onChange={set('name')} placeholder="Nama lengkap" /></label>
          <label>Divisi<select value={f.division} onChange={set('division')}>{DIVISIONS.map((d) => <option key={d}>{d}</option>)}</select></label>
          <label>Ruangan<select value={f.room} onChange={set('room')}>{ROOMS.map((r) => <option key={r}>{r}</option>)}</select></label>
          <div className="two">
            <label>Jam mulai<select value={f.start} onChange={set('start')}>{POINTS.slice(0, -1).map((p) => <option key={p}>{p}</option>)}</select></label>
            <label>Jam selesai<select value={f.end} onChange={set('end')}>{POINTS.filter((p) => p > f.start).map((p) => <option key={p}>{p}</option>)}</select></label>
          </div>
          <label>Keperluan<input required value={f.purpose} onChange={set('purpose')} placeholder="Contoh: meeting tim sales" /></label>
          <label>PIN pembatalan (4-6 angka)<input required inputMode="numeric" pattern="\d{4,6}" maxLength={6} value={f.pin} onChange={set('pin')} placeholder="Simpan PIN ini untuk membatalkan" /></label>
          <button className="go" disabled={busy || past}>{busy ? 'Menyimpan...' : 'Simpan booking'}</button>
          {msg && <p className={msg.ok ? 'ok' : 'err'} role="status">{msg.t}</p>}
        </form>
      </main>
    </>
  );
}
