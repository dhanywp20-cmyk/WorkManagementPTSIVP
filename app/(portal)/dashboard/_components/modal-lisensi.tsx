'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { Check, KeyRound, Lock } from 'lucide-react';
import { fiturAvBoleh, LABEL_ALASAN, type StatusLisensi } from '@/lib/lisensi/inti';
import { DAFTAR_EDISI, FITUR_AV, MODUL, NAMA_EDISI, modulAktif, modulBawaanEdisi, termasukEdisi, type Edisi } from '@/lib/lisensi/edisi';
import { MODUL_PAKET } from '@/lib/lisensi/paket';
import { muatLisensi } from '@/components/shared/Lisensi';
import { PemuatTeks } from '@/components/shared/LoadingScreen';
import { Keterangan } from '@/components/shared/Keterangan';

type StatusAdmin = StatusLisensi & { sumber: 'env' | 'platform'; host: string };

const tanggal = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });

function Baris({ label, isi }: { label: string; isi: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3 py-1.5 border-b border-black/5 last:border-0 text-sm">
      <span className="text-slate-500">{label}</span><span className="font-semibold text-slate-800 text-right break-all">{isi}</span>
    </div>
  );
}

function KartuStatus({ s }: { s: StatusAdmin }) {
  const masa = s.kedaluwarsa
    ? `${tanggal(s.kedaluwarsa)}${s.sisaHari !== null && s.sisaHari >= 0 ? ` · ${s.sisaHari} hari lagi` : ''}`
    : s.sah ? 'Seumur hidup' : '-';
  const judul = s.sah ? `${s.demo ? 'Lisensi DEMO' : 'Lisensi aktif'} · ${s.edisi ? NAMA_EDISI[s.edisi] : ''}` : 'Lisensi tidak aktif';
  return (
    <section className={`rounded-xl border p-4 ${s.sah ? 'border-emerald-200 bg-emerald-50/60' : 'border-rose-200 bg-rose-50/70'}`} aria-live="polite">
      <h3 className={`text-base font-extrabold ${s.sah ? 'text-emerald-800' : 'text-rose-800'}`}>{judul}</h3>
      {!s.sah && s.alasan && <p className="text-sm text-rose-700 mt-0.5">{LABEL_ALASAN[s.alasan]}.</p>}
      <div className="mt-3">
        <Baris label="Pelanggan" isi={s.pelanggan ?? '-'} />
        <Baris label="Berlaku sampai" isi={masa} />
        <Baris label="Domain" isi={s.domain?.length ? s.domain.join(', ') : '-'} />
        <Baris label="Server ini" isi={s.host} />
      </div>
    </section>
  );
}

function DaftarModul({ edisi, modul, sah }: { edisi: Edisi | null; modul: string[] | null; sah: boolean }) {
  const aktif = sah && edisi ? modulAktif(edisi, modul, MODUL_PAKET) : new Set<string>();
  const bawaan = new Set(edisi ? modulBawaanEdisi(edisi) : []);
  return (
    <section>
      <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
        Menu per edisi
        {sah && modul && <span className="text-[10px] font-semibold rounded-full px-2 py-0.5 bg-amber-50 text-amber-800 ring-1 ring-amber-200">Custom</span>}
        <Keterangan>Menu bertanda centang aktif di server ini. Menu bergembok tidak termasuk lisensi Anda; hubungi penyedia platform untuk membukanya.</Keterangan>
      </h3>
      <div className="mt-2 grid gap-3 sm:grid-cols-3">
        {DAFTAR_EDISI.map(e => {
          const milik = sah && edisi === e;
          const termasuk = sah && !!edisi && !milik && termasukEdisi(e, edisi);
          return (
          <div key={e} className={`rounded-xl border p-3 ${milik ? 'border-[var(--merek-utama)] bg-white shadow-sm' : termasuk ? 'border-slate-200 bg-white' : 'border-slate-200 bg-slate-50/60'}`}>
            <p className="text-[11px] font-bold tracking-widest uppercase text-slate-500 flex items-center justify-between">
              {NAMA_EDISI[e]}
              {milik && <span className="text-[10px] normal-case tracking-normal rounded-full px-2 py-0.5 bg-[var(--merek-utama)] text-white">Edisi Anda</span>}
              {termasuk && <span className="text-[10px] normal-case tracking-normal rounded-full px-2 py-0.5 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">Termasuk</span>}
            </p>
            <ul className="mt-2 space-y-1">
              {MODUL.filter(m => m.edisi === e).map(m => {
                const on = aktif.has(m.kunci);
                return (
                  <li key={m.kunci} className={`flex items-center gap-2 text-[13px] ${on ? 'text-slate-800' : 'text-slate-400'}`}>
                    {on ? <Check size={14} className="text-emerald-600 shrink-0" aria-hidden="true" /> : <Lock size={13} className="shrink-0" aria-hidden="true" />}
                    <span>{m.nama}</span>
                    {on && !bawaan.has(m.kunci) && <span className="text-[10px] font-semibold text-amber-700">tambahan</span>}
                    <span className="sr-only">{on ? 'aktif' : 'terkunci'}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          );
        })}
      </div>
    </section>
  );
}

function DaftarFiturAv({ s }: { s: Pick<StatusLisensi, 'sah' | 'edisi' | 'pemilik' | 'modul' | 'fiturAv'> }) {
  if (!s.sah || !s.edisi || !modulAktif(s.edisi, s.modul, MODUL_PAKET).has('tools-team')) return null;
  return (
    <section>
      <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
        Alat AV Solution Tools
        <Keterangan>Alat bercentang terbuka di menu AV Solution Tools. Alat bergembok tidak termasuk lisensi Anda; hubungi penyedia platform untuk membukanya.</Keterangan>
      </h3>
      <ul className="mt-2 grid gap-x-4 gap-y-1 sm:grid-cols-2 rounded-xl border border-slate-200 bg-white p-3">
        {FITUR_AV.map(f => {
          const on = fiturAvBoleh(f.kunci, s);
          return (
            <li key={f.kunci} title={f.ket} className={`flex items-center gap-2 text-[13px] ${on ? 'text-slate-800' : 'text-slate-400'}`}>
              {on ? <Check size={14} className="text-emerald-600 shrink-0" aria-hidden="true" /> : <Lock size={13} className="shrink-0" aria-hidden="true" />}
              <span>{f.nama}</span>
              <span className="sr-only">{on ? 'aktif' : 'terkunci'}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function PasangKunci({ dariEnv, onTerpasang }: { dariEnv: boolean; onTerpasang: () => void }) {
  const [kunci, setKunci] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const [pesan, setPesan] = useState<{ galat: boolean; teks: string } | null>(null);
  const pasang = async () => {
    setSibuk(true); setPesan(null);
    try {
      const r = await fetch('/api/lisensi', {
        method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kunci }),
      });
      const j = await r.json().catch(() => ({})) as { error?: string };
      if (!r.ok) throw new Error(j.error ?? 'Kunci gagal dipasang.');
      setPesan({ galat: false, teks: 'Kunci terpasang. Halaman dimuat ulang…' });
      setKunci('');
      onTerpasang();
    } catch (e) { setPesan({ galat: true, teks: (e as Error).message }); }
    setSibuk(false);
  };
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <label htmlFor="isian-kunci-lisensi" className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
        <KeyRound size={15} aria-hidden="true" />Pasang atau perbarui kunci
        <Keterangan>Tempel kunci dari penyedia platform (diawali WM1.). Kunci diperiksa terlebih dahulu: tanda tangan, domain server ini, dan masa berlaku. Kunci lama langsung diganti.</Keterangan>
      </label>
      {dariEnv ? (
        <p className="mt-2 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          Kunci sedang diatur lewat environment <code>LISENSI_KUNCI</code>. Kosongkan variabel itu agar kunci bisa dipasang dari sini.
        </p>
      ) : (
        <>
          <textarea id="isian-kunci-lisensi" value={kunci} onChange={e => setKunci(e.target.value)} rows={3} spellCheck={false}
            placeholder="WM1.xxxxx.yyyyy" autoComplete="off"
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-[12px] focus:outline-none focus:ring-2 focus:ring-[var(--merek-utama)]" />
          <div className="mt-2 flex items-center gap-3">
            <button type="button" onClick={pasang} disabled={sibuk || !kunci.trim()} className="tombol-utama rounded-lg px-4 min-h-10 text-sm font-semibold">
              {sibuk ? 'Memeriksa…' : 'Pasang kunci'}
            </button>
            {pesan && <p role="status" className={`text-sm ${pesan.galat ? 'text-rose-700' : 'text-emerald-700'}`}>{pesan.teks}</p>}
          </div>
        </>
      )}
    </section>
  );
}

export function LisensiInline() {
  const [s, setS] = useState<StatusAdmin | null | undefined>(undefined);
  const muat = useCallback(async () => {
    const r = await fetch('/api/lisensi', { credentials: 'include', cache: 'no-store' }).catch(() => null);
    setS(r?.ok ? await r.json() as StatusAdmin : null);
  }, []);
  useEffect(() => { void muat(); }, [muat]);

  if (s === undefined) return <PemuatTeks label="Memuat status lisensi…" />;
  if (!s) return <p className="text-sm text-rose-700">Status lisensi tidak terbaca. Pastikan Anda masuk sebagai admin.</p>;
  if (s.pemilik) {
    return (
      <section className="max-w-4xl rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
        <h3 className="text-base font-extrabold text-emerald-800">Server pemilik</h3>
        <p className="text-sm text-emerald-900 mt-0.5">Tanpa batasan lisensi. Semua menu aktif.</p>
      </section>
    );
  }
  const terpasang = () => { void muatLisensi(true).then(() => window.setTimeout(() => window.location.reload(), 900)); };
  return (
    <div className="space-y-5 max-w-4xl">
      <KartuStatus s={s} />
      {!s.sah && <PasangKunci dariEnv={s.sumber === 'env'} onTerpasang={terpasang} />}
      <DaftarModul edisi={s.edisi} modul={s.modul} sah={s.sah} />
      <DaftarFiturAv s={s} />
      {s.sah && <PasangKunci dariEnv={s.sumber === 'env'} onTerpasang={terpasang} />}
    </div>
  );
}
