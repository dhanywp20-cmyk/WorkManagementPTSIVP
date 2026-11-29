'use client';
import { useMemo, useState } from 'react';
import { Check, Copy, FileSpreadsheet, X } from 'lucide-react';
import { Modal } from '@/components/shared/Modal';
import type { EntriPustaka, JenisPustaka } from '@/lib/pustaka';
import { barisBanding, MIN_BANDING, tsvBanding } from '@/lib/pustaka-banding';
import { eksporExcel } from '@/lib/ekspor-tabel';

const tombol = 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-[13px] font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50';

export function BandingPustaka({ jenis, entri, lepas, onTutup }: { jenis: JenisPustaka; entri: EntriPustaka[]; lepas: (id: string) => void; onTutup: () => void }) {
  const [hanyaBeda, setHanyaBeda] = useState(false);
  const [pesan, setPesan] = useState<{ t: string; galat?: boolean } | null>(null);
  const semua = useMemo(() => barisBanding(jenis, entri), [jenis, entri]);
  const jumlahBeda = semua.filter(r => r.beda).length;
  const baris = hanyaBeda ? semua.filter(r => r.beda) : semua;
  const kabar = (t: string, galat = false) => { setPesan({ t, galat }); setTimeout(() => setPesan(null), 3500); };
  const salin = async () => {
    try { await navigator.clipboard.writeText(tsvBanding(jenis, entri, baris)); kabar('Tabel tersalin - tempel di Excel / Google Sheets.'); } catch { kabar('Clipboard ditolak browser.', true); }
  };
  const excel = async () => {
    try {
      await eksporExcel({
        judul: `Perbandingan ${jenis.l} - ${entri.map(e => e.nama).join(' vs ')}`.slice(0, 120), menu: 'Pustaka', baris,
        kolom: [{ judul: 'Spesifikasi', ambil: r => r.l }, ...entri.map((e, i) => ({ judul: e.nama, ambil: (r: (typeof baris)[number]) => r.nilai[i] })), { judul: 'Beda', ambil: r => (r.beda ? 'Beda' : '') }],
        filter: hanyaBeda ? [['Tampil', 'Hanya yang berbeda']] : [],
      });
    } catch (e) { kabar(e instanceof Error ? e.message : 'Gagal mengekspor.', true); }
  };
  return (
    <Modal buka onTutup={onTutup} ukuran="penuh" judul={`Bandingkan ${jenis.l.toLowerCase()}`}
      keterangan={`${entri.length} entri · ${jumlahBeda} dari ${semua.length} spesifikasi berbeda (ditandai kuning)`}
      footer={
        <div className="flex w-full flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-2 text-[13px] font-semibold text-slate-700 cursor-pointer">
            <input type="checkbox" checked={hanyaBeda} onChange={e => setHanyaBeda(e.target.checked)} className="h-4 w-4 rounded border-slate-300" />
            Hanya yang berbeda ({jumlahBeda})
          </label>
          {pesan && <span role="status" className={`text-[12.5px] font-semibold ${pesan.galat ? 'text-rose-700' : 'text-emerald-700'}`}>{pesan.t}</span>}
          <div className="ml-auto flex flex-wrap gap-2">
            <button type="button" onClick={() => void salin()} className={tombol}><Copy size={15} /> Salin tabel</button>
            <button type="button" onClick={() => void excel()} className={tombol}><FileSpreadsheet size={15} className="text-emerald-700" /> Unduh Excel</button>
          </div>
        </div>
      }>
      {!baris.length ? <p className="py-8 text-center text-[13px] text-slate-500">Semua spesifikasi yang terisi sama persis.</p> : (
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[560px] border-collapse text-[13px]">
            <thead>
              <tr className="bg-slate-50">
                <th scope="col" className="sticky left-0 z-10 w-48 bg-slate-50 px-3 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">Spesifikasi</th>
                {entri.map(e => (
                  <th key={e.id} scope="col" className="px-3 py-2.5 text-left align-top">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-slate-900 leading-snug">{e.nama}</span>
                      {entri.length > MIN_BANDING && (
                        <button type="button" onClick={() => lepas(e.id)} aria-label={`Keluarkan ${e.nama} dari perbandingan`} title="Keluarkan dari perbandingan"
                          className="shrink-0 rounded-md p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"><X size={14} /></button>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {baris.map(r => (
                <tr key={r.k} className={`border-t border-slate-100 ${r.beda ? 'bg-amber-50/70' : ''}`}>
                  <th scope="row" className={`sticky left-0 z-10 px-3 py-2 text-left font-semibold text-slate-700 ${r.beda ? 'bg-amber-50' : 'bg-white'}`}>
                    <span className="inline-flex items-center gap-1.5">
                      {r.beda ? <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" aria-label="berbeda" /> : <Check size={12} className="shrink-0 text-slate-300" aria-label="sama" />}
                      {r.l}
                    </span>
                  </th>
                  {r.nilai.map((v, i) => (
                    <td key={i} className={`px-3 py-2 align-top tabular-nums ${v === '—' ? 'text-slate-400' : r.beda ? 'font-semibold text-slate-900' : 'text-slate-700'} ${r.k === 'catatan' ? 'whitespace-pre-line text-[12.5px] font-normal' : ''}`}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  );
}
