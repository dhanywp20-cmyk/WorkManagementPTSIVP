'use client';
import { useState } from 'react';
import { CheckCircle2, Clock, CopyPlus, Download, Eye, Search, Trash2, XCircle } from 'lucide-react';
import type { Peran, RingkasPengajuan } from './usePengajuan';

const STATUS = {
  menunggu: { l: 'Menunggu verifikasi', c: 'bg-amber-50 text-amber-800 border-amber-200', I: Clock },
  disetujui: { l: 'Disetujui', c: 'bg-emerald-50 text-emerald-800 border-emerald-200', I: CheckCircle2 },
  ditolak: { l: 'Ditolak', c: 'bg-rose-50 text-rose-800 border-rose-200', I: XCircle },
} as const;
type Saring = 'semua' | keyof typeof STATUS;
const tgl = (s: string | null) => (s ? new Date(s).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '');
const kecil = 'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[12px] font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-60';

export function DaftarPengajuan({ daftar, peran, buka, unduh, dasar, hapus, sibuk }: {
  daftar: RingkasPengajuan[]; peran: Peran; sibuk: string | null; buka: (r: RingkasPengajuan) => void; unduh: (r: RingkasPengajuan) => void;
  dasar: (r: RingkasPengajuan) => void; hapus: (r: RingkasPengajuan) => void;
}) {
  const [cari, setCari] = useState('');
  const [saring, setSaring] = useState<Saring>('semua');
  if (!daftar.length) return <p className="text-[13px] text-slate-500 py-6 text-center">Belum ada pengajuan.</p>;
  const q = cari.trim().toLowerCase();
  const tampil = daftar.filter(r => (saring === 'semua' || r.status === saring) && (!q || `${r.judul} ${r.dibuat_nama ?? ''}`.toLowerCase().includes(q)));
  const jumlah = (s: Saring) => (s === 'semua' ? daftar.length : daftar.filter(r => r.status === s).length);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={cari} onChange={e => setCari(e.target.value)} placeholder="Cari judul / produk / pengaju" aria-label="Cari pengajuan"
            className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-2.5 py-2 text-base sm:text-[13px]" />
        </label>
        <div className="inline-flex rounded-lg border border-slate-200 bg-white overflow-hidden" role="group" aria-label="Saring status">
          {(['semua', 'menunggu', 'disetujui', 'ditolak'] as const).map(s => (
            <button key={s} type="button" onClick={() => setSaring(s)} aria-pressed={saring === s}
              className={`px-2.5 py-2 text-[12px] font-bold capitalize ${saring === s ? 'bg-slate-800 text-white' : 'text-slate-700 hover:bg-slate-50'}`}>{s} ({jumlah(s)})</button>
          ))}
        </div>
      </div>
      {!tampil.length ? <p className="text-[13px] text-slate-500 py-4 text-center">Tidak ada yang cocok.</p> : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {tampil.map(r => {
            const s = STATUS[r.status], I = s.I;
            const bolehHapus = peran.verifikator || r.status !== 'disetujui';
            return (
              <li key={r.id} className="flex flex-wrap items-center gap-2 px-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-bold text-slate-900">{r.judul}</p>
                  <p className="text-[11.5px] text-slate-500">
                    {peran.verifikator ? `${r.dibuat_nama ?? '—'} · ` : ''}{tgl(r.created_at)}
                    {r.diverifikasi_nama ? ` · ${r.status === 'disetujui' ? 'disetujui' : 'diputuskan'} ${r.diverifikasi_nama} ${tgl(r.diverifikasi_at)}` : ''}
                  </p>
                  {r.catatan_verifikator && <p className={`text-[12px] mt-0.5 ${r.status === 'ditolak' ? 'text-rose-700' : 'text-slate-600'}`}>“{r.catatan_verifikator}”</p>}
                </div>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11.5px] font-bold ${s.c}`}><I size={12} /> {s.l}</span>
                <button type="button" onClick={() => buka(r)} disabled={sibuk === r.id} className={kecil}>
                  <Eye size={13} /> {peran.verifikator && r.status === 'menunggu' ? 'Periksa' : 'Buka'}
                </button>
                {r.status !== 'menunggu' && (
                  <button type="button" onClick={() => dasar(r)} disabled={sibuk === r.id} className={kecil} title="Salin isinya jadi Comparison baru untuk diubah (mis. produk lain / customer lain)">
                    <CopyPlus size={13} /> Pakai jadi dasar
                  </button>
                )}
                {r.status === 'disetujui' && (
                  <button type="button" onClick={() => unduh(r)} disabled={sibuk === r.id}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[12px] font-bold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60">
                    <Download size={13} /> PDF
                  </button>
                )}
                {bolehHapus && (
                  <button type="button" onClick={() => hapus(r)} disabled={sibuk === r.id} aria-label={r.status === 'menunggu' && !peran.verifikator ? 'Tarik pengajuan' : 'Hapus'}
                    title={r.status === 'menunggu' && !peran.verifikator ? 'Tarik pengajuan' : 'Hapus dari database'}
                    className="inline-flex items-center px-2 py-1.5 rounded-lg text-rose-700 hover:bg-rose-50 disabled:opacity-60"><Trash2 size={14} /></button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
