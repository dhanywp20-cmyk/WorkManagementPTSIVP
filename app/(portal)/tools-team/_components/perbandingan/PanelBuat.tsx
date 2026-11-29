'use client';
import type React from 'react';
import { ClipboardCopy, Info, Loader2, Sparkles, X } from 'lucide-react';
import { type Bahasa, MAKS_PRODUK, MIN_PRODUK } from '@/lib/perbandingan/inti';
import { Segmen } from '../bersama/ui';
import { UnggahBrosur } from './UnggahBrosur';
import type { useBuatPerbandingan } from './useBuatPerbandingan';

export type CaraSusun = 'otomatis' | 'salin';
const tombol = 'inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-bold disabled:opacity-50';

function Langkah({ no, judul, ket, aksi, children }: { no: number; judul: string; ket?: string; aksi?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="mb-2.5 flex items-start gap-2.5">
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-50 text-[12px] font-extrabold text-blue-700 ring-1 ring-blue-200">{no}</span>
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-bold text-slate-900 leading-6">{judul}</p>
          {ket && <p className="text-[12px] text-slate-500">{ket}</p>}
        </div>
        {aksi}
      </div>
      {children}
    </div>
  );
}

export function PanelBuat({ b, bahasa, setBahasa, cara, setCara, jawaban, setJawaban, galatBrosur, buatOtomatis, salinPrompt, pakaiJawaban }: {
  b: ReturnType<typeof useBuatPerbandingan>; bahasa: Bahasa; setBahasa: (v: Bahasa) => void; cara: CaraSusun; setCara: (v: CaraSusun) => void;
  jawaban: string; setJawaban: (v: string) => void; galatBrosur: (t: string) => void;
  buatOtomatis: () => void; salinPrompt: () => void; pakaiJawaban: () => void;
}) {
  const n = b.brosur.length;
  const membaca = b.brosur.some(x => x.status === 'membaca'), adaGalat = b.brosur.some(x => x.status === 'galat');
  const syarat = n < MIN_PRODUK ? `Tambahkan minimal ${MIN_PRODUK} brosur PDF.` : membaca ? 'Menunggu brosur selesai dibaca…' : adaGalat ? 'Hapus brosur yang gagal dibaca.' : null;
  return (
    <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Langkah no={1} judul="Brosur produk" ket="Tandai produk yang kita tawarkan sebagai Unggulan - tampil di kolom pertama (RECOMMENDED)."
          aksi={<span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11.5px] font-bold tabular-nums text-slate-600">{n} / {MAKS_PRODUK}</span>}>
          <UnggahBrosur daftar={b.brosur} unggulan={b.unggulan} kunci={b.sibuk} tambah={f => { const t = b.tambah(f); if (t) galatBrosur(t); }}
            ubah={b.ubahNama} hapus={b.hapus} pilihUnggulan={b.setUnggulan} />
        </Langkah>
        <div className="space-y-5 lg:border-l lg:border-slate-100 lg:pl-5">
          <Langkah no={2} judul="Pengaturan">
            <div className="space-y-3">
              <Segmen label="Bahasa dokumen" nilai={bahasa} onUbah={setBahasa} opsi={[{ v: 'en', l: 'English' }, { v: 'id', l: 'Indonesia' }]} />
              <Segmen label="Cara menyusun" nilai={cara} onUbah={setCara} opsi={[{ v: 'otomatis', l: 'Otomatis' }, { v: 'salin', l: 'AI chat lain' }]} />
              <p className="text-[12px] leading-relaxed text-slate-500">
                {cara === 'otomatis'
                  ? 'Disusun Gemini milik platform (±30 detik). Teks brosur dikirim ke Google Gemini dan tidak disimpan di platform.'
                  : 'Salin prompt ke Claude.ai / ChatGPT / Gemini, lalu tempel jawabannya di sini.'}
              </p>
            </div>
          </Langkah>
          <Langkah no={3} judul={cara === 'otomatis' ? 'Susun comparison' : 'Salin prompt & tempel jawaban'}>
            {cara === 'otomatis' ? (
              <div className="flex gap-2">
                <button type="button" disabled={!b.siap || b.sibuk} onClick={buatOtomatis} className={`${tombol} flex-1 text-white bg-blue-700 hover:bg-blue-800`}>
                  {b.sibuk ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />} {b.sibuk ? 'Menyusun…' : 'Buat Comparison'}
                </button>
                {b.sibuk && <button type="button" onClick={b.batalkan} className={`${tombol} border border-slate-200 text-slate-600 hover:bg-slate-50`}><X size={14} /> Batal</button>}
              </div>
            ) : (
              <div className="space-y-2">
                <button type="button" disabled={!b.siap} onClick={salinPrompt} className={`${tombol} w-full border border-slate-200 text-slate-800 hover:bg-slate-50`}><ClipboardCopy size={15} /> Salin prompt</button>
                <textarea value={jawaban} onChange={e => setJawaban(e.target.value)} rows={5} placeholder="Tempel jawaban JSON dari AI di sini" aria-label="Jawaban AI"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-[12px]" />
                <button type="button" disabled={!jawaban.trim() || !b.siap} onClick={pakaiJawaban} className={`${tombol} w-full text-white bg-blue-700 hover:bg-blue-800`}>Pakai jawaban</button>
              </div>
            )}
            {syarat && <p className="mt-2 flex items-center gap-1.5 text-[12px] text-slate-500"><Info size={13} className="shrink-0" /> {syarat}</p>}
          </Langkah>
        </div>
      </div>
    </section>
  );
}
