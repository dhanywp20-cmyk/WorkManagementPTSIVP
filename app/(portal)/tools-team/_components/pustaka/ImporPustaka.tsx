'use client';
import { useRef, useState } from 'react';
import { AlertTriangle, Download, FileSpreadsheet, Loader2, Upload } from 'lucide-react';
import { Modal } from '@/components/dialog/Modal';
import { loadXLSX } from '@/lib/dokumen/xlsx-loader';
import type { EntriPustaka, JenisPustaka } from '@/lib/pustaka/inti';
import { bacaImpor, type BarisImpor, kepalaTemplate, petunjukTemplate } from '@/lib/pustaka/impor';
import { imporEntri } from './usePustaka';

const tombol = 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-[13px] font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50';
const STATUS = {
  baru: { l: 'Baru', c: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  perbarui: { l: 'Diperbarui', c: 'bg-blue-50 text-blue-800 border-blue-200' },
  galat: { l: 'Dilewati', c: 'bg-rose-50 text-rose-800 border-rose-200' },
} as const;
const GAGAL_MUAT = 'Library Excel gagal dimuat - periksa koneksi.';

function unduhTemplate(j: JenisPustaka): Promise<void> {
  return new Promise((ok, gagal) => loadXLSX(XLSX => {
    try {
      const kepala = kepalaTemplate(j), ws = XLSX.utils.aoa_to_sheet([kepala]);
      ws['!cols'] = kepala.map(h => ({ wch: Math.max(12, h.length + 2) }));
      const petunjuk = petunjukTemplate(j), wp = XLSX.utils.aoa_to_sheet(petunjuk);
      wp['!cols'] = [24, 8, 30, 70].map(wch => ({ wch }));
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, j.l.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31));
      XLSX.utils.book_append_sheet(wb, wp, 'Petunjuk');
      XLSX.writeFile(wb, `Template-Pustaka-${j.l.replace(/[^\w]+/g, '-')}.xlsx`);
      ok();
    } catch (e) { gagal(e); }
  }, () => gagal(new Error(GAGAL_MUAT))));
}

function bacaBerkas(f: File): Promise<unknown[][]> {
  return new Promise((ok, gagal) => loadXLSX(async XLSX => {
    try {
      const wb = /\.(csv|txt)$/i.test(f.name) ? XLSX.read(await f.text(), { type: 'string', raw: true }) : XLSX.read(await f.arrayBuffer(), { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames.find(n => n.toLowerCase() !== 'petunjuk') ?? wb.SheetNames[0]];
      ok(XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '', blankrows: false }) as unknown[][]);
    } catch { gagal(new Error(`${f.name}: tidak bisa dibaca - simpan ulang sebagai .xlsx atau .csv.`)); }
  }, () => gagal(new Error(GAGAL_MUAT))));
}

export function ImporPustaka({ jenis, ada, onTutup, onSelesai }: { jenis: JenisPustaka; ada: EntriPustaka[]; onTutup: () => void; onSelesai: (pesan: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [berkas, setBerkas] = useState('');
  const [hasil, setHasil] = useState<{ baris: BarisImpor[]; diabaikan: string[] } | null>(null);
  const [galat, setGalat] = useState('');
  const [sibuk, setSibuk] = useState<'' | 'template' | 'baca' | 'kirim'>('');
  const jalan = async (s: typeof sibuk, f: () => Promise<void>) => {
    setSibuk(s); setGalat('');
    try { await f(); } catch (e) { setGalat(e instanceof Error ? e.message : 'Gagal.'); } finally { setSibuk(''); }
  };
  const pilih = (f: File | undefined) => f && void jalan('baca', async () => {
    setHasil(null); setBerkas(f.name);
    const h = bacaImpor(await bacaBerkas(f), jenis, ada);
    if (!h.ok) throw new Error(h.alasan);
    setHasil(h);
  });
  const sah = hasil?.baris.filter(b => b.status !== 'galat') ?? [];
  const hitung = (s: BarisImpor['status']) => hasil?.baris.filter(b => b.status === s).length ?? 0;
  const kirim = () => void jalan('kirim', async () => {
    const h = await imporEntri(jenis.v, sah.map(b => ({ ...(b.id ? { id: b.id } : {}), nama: b.nama, data: b.data })));
    if (!h.ok) throw new Error(h.alasan);
    onSelesai(`${h.baru ?? 0} entri baru, ${h.diperbarui ?? 0} diperbarui.`);
  });
  return (
    <Modal buka onTutup={onTutup} ukuran="xl" judul={`Impor ${jenis.l.toLowerCase()} dari Excel`} keterangan="Isi template, lalu unggah. Baris dicek terlebih dahulu sebelum disimpan."
      footer={
        <div className="flex w-full flex-wrap items-center justify-end gap-2">
          <button type="button" onClick={onTutup} className={tombol}>Batal</button>
          <button type="button" disabled={!sah.length || !!sibuk} onClick={kirim}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-700 text-[13px] font-bold text-white hover:bg-blue-800 disabled:opacity-50">
            {sibuk === 'kirim' ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />} Impor {sah.length || ''} entri
          </button>
        </div>
      }>
      <div className="space-y-3">
        <ol className="grid gap-2 sm:grid-cols-2">
          <li className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Langkah 1</p>
            <p className="mt-0.5 text-[13px] text-slate-700">Unduh template - kolom sudah sesuai {jenis.l.toLowerCase()}. Sheet <b>Petunjuk</b> berisi nilai yang sah.</p>
            <button type="button" disabled={!!sibuk} onClick={() => void jalan('template', () => unduhTemplate(jenis))} className={`${tombol} mt-2`}>
              {sibuk === 'template' ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />} Unduh template
            </button>
          </li>
          <li className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Langkah 2</p>
            <p className="mt-0.5 text-[13px] text-slate-700">Unggah file .xlsx / .csv. Nama yang sama dengan entri Anda = entri itu diperbarui; sel kosong tidak menghapus nilai lama.</p>
            <input ref={input} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={e => { pilih(e.target.files?.[0]); e.target.value = ''; }} />
            <button type="button" disabled={!!sibuk} onClick={() => input.current?.click()} className={`${tombol} mt-2`}>
              {sibuk === 'baca' ? <Loader2 size={15} className="animate-spin" /> : <FileSpreadsheet size={15} className="text-emerald-700" />} {berkas ? 'Pilih file lain' : 'Pilih file'}
            </button>
            {berkas && <span className="ml-2 text-[12px] text-slate-500 break-all">{berkas}</span>}
          </li>
        </ol>
        {galat && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[13px] font-semibold text-rose-800">{galat}</p>}
        {hasil && (
          <>
            <div className="flex flex-wrap items-center gap-1.5 text-[12px] font-bold">
              {(['baru', 'perbarui', 'galat'] as const).map(s => <span key={s} className={`rounded-full border px-2.5 py-1 ${STATUS[s].c}`}>{hitung(s)} {STATUS[s].l.toLowerCase()}</span>)}
            </div>
            {hasil.diabaikan.length > 0 && (
              <p className="flex items-start gap-1.5 text-[12.5px] text-amber-800"><AlertTriangle size={14} className="mt-0.5 shrink-0" /> Kolom tidak dikenal, diabaikan: {hasil.diabaikan.join(', ')}</p>
            )}
            <div className="max-h-[45vh] overflow-auto rounded-xl border border-slate-200">
              <table className="w-full text-[12.5px]">
                <thead className="sticky top-0 bg-slate-50 text-slate-600"><tr>
                  <th className="px-3 py-2 text-left w-14">Baris</th><th className="px-3 py-2 text-left">Nama</th><th className="px-3 py-2 text-left w-28">Status</th><th className="px-3 py-2 text-left">Keterangan</th>
                </tr></thead>
                <tbody>{hasil.baris.map(b => (
                  <tr key={b.baris} className="border-t border-slate-100 align-top">
                    <td className="px-3 py-1.5 tabular-nums text-slate-500">{b.baris}</td>
                    <td className="px-3 py-1.5 font-semibold text-slate-800">{b.nama || '—'}</td>
                    <td className="px-3 py-1.5"><span className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-bold ${STATUS[b.status].c}`}>{STATUS[b.status].l}</span></td>
                    <td className={`px-3 py-1.5 ${b.status === 'galat' ? 'text-rose-700' : 'text-slate-500'}`}>{b.alasan ?? `${Object.keys(b.data).length} kolom terisi`}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
