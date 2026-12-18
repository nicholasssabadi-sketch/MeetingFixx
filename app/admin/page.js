'use client';
import { useState } from 'react';
import { ROOMS } from '../../lib/config';
const hm = (s) => s.slice(11, 16);
const hours = (b) => (new Date(b.ends_at) - new Date(b.starts_at)) / 36e5;

export default function Admin() {
  const [pw, setPw] = useState('');
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');

  async function load(m = month) {
    setErr('');
    const r = await fetch('/api/admin?month=' + m, { headers: { 'x-admin': pw }, cache: 'no-store' });
    const j = await r.json();
    if (!r.ok) { setRows(null); setErr(j.error || 'Gagal memuat'); } else setRows(j);
  }
  async function del(b) {
    if (!window.confirm(`Hapus booking ${b.name} (${b.room}, ${hm(b.starts_at)}-${hm(b.ends_at)})?`)) return;
    await fetch('/api/bookings', { method: 'DELETE', headers: { 'Content-Type': 'application/json', 'x-admin': pw }, body: JSON.stringify({ id: b.id }) });
    load();
  }
  function csv() {
    const head = 'Tanggal,Mulai,Selesai,Ruangan,Nama,Divisi,Keperluan,Durasi (jam)';
    const body = rows.map((b) => [b.starts_at.slice(0, 10), hm(b.starts_at), hm(b.ends_at), b.room, b.name, b.division, b.purpose, hours(b)].map((x) => `"${String(x).replace(/"/g, '""')}"`).join(','));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + [head, ...body].join('\n')], { type: 'text/csv' }));
    a.download = `rekap-booking-${month}.csv`; a.click();
  }
  const by = (k) => Object.entries((rows || []).reduce((a, b) => ({ ...a, [b[k]]: (a[b[k]] || 0) + hours(b) }), {})).sort((x, y) => y[1] - x[1]);

  return (
    <>
      <header className="top"><img src="/logo.png" alt="Logo SSA" /><div><h1>Rekapan booking</h1><p>Khusus admin</p></div><a className="adm" href="/">Kembali ke kalender</a></header>
      <main className="wrap one">
        <section className="card form">
          <div className="two">
            <label>Password admin<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
            <label>Bulan<input type="month" value={month} onChange={(e) => { setMonth(e.target.value); if (rows) load(e.target.value); }} /></label>
          </div>
          <button className="go" onClick={() => load()}>Tampilkan rekapan</button>
          {err && <p className="err">{err}</p>}
        </section>
        {rows && (
          <>
            <section className="stats">
              <div className="card"><b>{rows.length}</b><span>Total booking</span></div>
              {ROOMS.map((r, j) => <div key={r} className={'card d' + j}><b>{rows.filter((x) => x.room === r).reduce((s, x) => s + hours(x), 0)} jam</b><span>{r}</span></div>)}
              <div className="card"><b>{by('division')[0]?.[0] || '-'}</b><span>Divisi terbanyak</span></div>
            </section>
            <section className="card">
              <h2>Jam pemakaian per divisi</h2>
              {by('division').map(([d, h]) => <p key={d} className="row"><span>{d}</span><b>{h} jam</b></p>)}
              {!rows.length && <p className="note">Belum ada booking di bulan ini.</p>}
            </section>
            <section className="card tbl">
              <div className="rowhead"><h2>Daftar booking</h2><button className="go sm" onClick={csv} disabled={!rows.length}>Unduh CSV</button></div>
              <div className="scroll"><table>
                <thead><tr><th>Tanggal</th><th>Jam</th><th>Ruangan</th><th>Nama</th><th>Divisi</th><th>Keperluan</th><th /></tr></thead>
                <tbody>{rows.map((b) => (
                  <tr key={b.id}><td>{b.starts_at.slice(0, 10)}</td><td>{hm(b.starts_at)}-{hm(b.ends_at)}</td><td>{b.room}</td><td>{b.name}</td><td>{b.division}</td><td>{b.purpose}</td><td><button className="lnk" onClick={() => del(b)}>Hapus</button></td></tr>
                ))}</tbody>
              </table></div>
            </section>
          </>
        )}
      </main>
    </>
  );
}
