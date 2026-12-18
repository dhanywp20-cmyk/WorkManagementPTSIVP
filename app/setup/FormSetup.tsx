'use client';
import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Keterangan } from '@/components/shared/Keterangan';
import { PemuatTeks } from '@/components/shared/LoadingScreen';

type Isian = { kunci: string; perusahaan: string; nama: string; username: string; sandi: string; ulang: string };
const KOSONG: Isian = { kunci: '', perusahaan: '', nama: '', username: '', sandi: '', ulang: '' };
const GAYA_ISIAN = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 min-h-11 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--merek-utama)]';

function Kolom({ id, label, info, children }: { id: string; label: string; info?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="text-[13px] font-semibold text-slate-700 flex items-center gap-1.5">
        {label}{info && <Keterangan>{info}</Keterangan>}
      </label>
      {children}
    </div>
  );
}

export function FormSetup() {
  const [tahap, setTahap] = useState<'cek' | 'isi' | 'sudah' | 'selesai' | 'galat'>('cek');
  const [galatAwal, setGalatAwal] = useState('');
  const [f, setF] = useState<Isian>(KOSONG);
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState('');
  const ubah = (k: keyof Isian) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF(v => ({ ...v, [k]: e.target.value }));

  useEffect(() => {
    fetch('/api/setup', { cache: 'no-store' })
      .then(async r => {
        const j = await r.json().catch(() => ({})) as { perlu?: boolean; error?: string };
        if (!r.ok) { setGalatAwal(j.error ?? 'Server belum siap.'); setTahap('galat'); return; }
        setTahap(j.perlu ? 'isi' : 'sudah');
      })
      .catch(() => { setGalatAwal('Server tidak bisa dihubungi.'); setTahap('galat'); });
  }, []);

  const kirim = async (e: React.FormEvent) => {
    e.preventDefault();
    setGalat('');
    if (f.sandi !== f.ulang) { setGalat('Ulangi password belum sama.'); return; }
    setSibuk(true);
    try {
      const r = await fetch('/api/setup', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kunci: f.kunci, perusahaan: f.perusahaan, nama: f.nama, username: f.username, sandi: f.sandi }),
      });
      const j = await r.json().catch(() => ({})) as { error?: string };
      if (!r.ok) throw new Error(j.error ?? 'Pemasangan gagal.');
      setF(KOSONG);
      setTahap('selesai');
    } catch (err) { setGalat((err as Error).message); }
    setSibuk(false);
  };

  const kartu = 'w-full max-w-lg rounded-2xl bg-white shadow-xl ring-1 ring-black/5 p-6 sm:p-8';
  if (tahap === 'cek') return <div className={kartu}><PemuatTeks label="Memeriksa server…" /></div>;
  if (tahap === 'galat' || tahap === 'sudah' || tahap === 'selesai') {
    const selesai = tahap === 'selesai';
    return (
      <div className={`${kartu} text-center`} role="status">
        {selesai && <CheckCircle2 size={40} className="mx-auto text-emerald-600" aria-hidden="true" />}
        <h1 className="mt-2 text-xl font-extrabold text-slate-900">
          {selesai ? 'Platform siap dipakai' : tahap === 'sudah' ? 'Platform sudah dipasang' : 'Server belum siap'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {tahap === 'galat' ? galatAwal : 'Masuk dengan akun admin untuk mulai mengatur tim, merek, dan menu.'}
        </p>
        {tahap !== 'galat' && <a href="/dashboard" className="tombol-utama mt-5 inline-flex items-center justify-center rounded-lg px-5 min-h-11 text-sm font-semibold">Ke halaman masuk</a>}
      </div>
    );
  }
  return (
    <form onSubmit={kirim} className={kartu} noValidate>
      <p className="text-[11px] font-bold tracking-widest uppercase text-[var(--merek-utama)]">Pemasangan pertama</p>
      <h1 className="mt-1 text-2xl font-extrabold text-slate-900">Siapkan platform Anda</h1>
      <p className="mt-1 text-sm text-slate-600">Sekali saja. Setelah ini halaman ini tertutup otomatis.</p>

      <div className="mt-6 space-y-4">
        <Kolom id="s-kunci" label="Kunci lisensi" info="Kunci dari penyedia platform, diawali WM1. Kunci ini sekaligus membuktikan Anda pemilik server ini.">
          <textarea id="s-kunci" value={f.kunci} onChange={ubah('kunci')} rows={3} spellCheck={false} autoComplete="off" required
            className={`${GAYA_ISIAN} py-2 font-mono text-[12px]`} placeholder="WM1.xxxxx.yyyyy" />
        </Kolom>
        <Kolom id="s-perusahaan" label="Nama perusahaan" info="Tampil di platform. Bisa diubah lagi di Admin Panel → Merek.">
          <input id="s-perusahaan" value={f.perusahaan} onChange={ubah('perusahaan')} className={GAYA_ISIAN} autoComplete="organization" required maxLength={80} />
        </Kolom>
        <p className="pt-2 border-t border-slate-100 text-[11px] font-bold tracking-widest uppercase text-slate-500">Akun admin pertama</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Kolom id="s-nama" label="Nama lengkap admin">
            <input id="s-nama" value={f.nama} onChange={ubah('nama')} className={GAYA_ISIAN} autoComplete="name" required maxLength={80} />
          </Kolom>
          <Kolom id="s-username" label="Username admin" info="Huruf kecil, angka, titik, @, - atau _. 3 sampai 40 karakter.">
            <input id="s-username" value={f.username} onChange={ubah('username')} className={GAYA_ISIAN} autoComplete="username" autoCapitalize="none" required maxLength={40} />
          </Kolom>
          <Kolom id="s-sandi" label="Password" info="Minimal 10 karakter, berisi huruf dan angka.">
            <input id="s-sandi" type="password" value={f.sandi} onChange={ubah('sandi')} className={GAYA_ISIAN} autoComplete="new-password" required minLength={10} />
          </Kolom>
          <Kolom id="s-ulang" label="Ulangi password">
            <input id="s-ulang" type="password" value={f.ulang} onChange={ubah('ulang')} className={GAYA_ISIAN} autoComplete="new-password" required />
          </Kolom>
        </div>
      </div>

      {galat && <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{galat}</p>}
      <button type="submit" disabled={sibuk} className="tombol-utama mt-6 w-full rounded-lg min-h-11 text-sm font-semibold">
        {sibuk ? 'Memasang…' : 'Pasang platform'}
      </button>
    </form>
  );
}
