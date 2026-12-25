'use client';
import { ArrowLeftRight, CopyCheck } from 'lucide-react';
import { GAYA_KABEL } from '@/lib/sld/gambar/gaya';
import type { JenisUjung, Kabel } from '@/lib/sld/tipe';
import { JENIS_UJUNG, keduaUjung, SKALA_UJUNG, skalaUjung, TEBAL_GARIS, tebalKabel, ujungAkhir, ujungAwal } from '@/lib/sld/gambar/ujung-garis';
import { Angka, Isian, kelasKecil } from './Isian';
import type { KeadaanSLD } from '../useKeadaanSLD';

export function ContohUjung({ awal, akhir, warna, tebal, skala, putus }: { awal: JenisUjung; akhir: JenisUjung; warna: string; tebal: number; skala: number; putus?: boolean }) {
  const u = keduaUjung([{ x: 4, y: 5 }, { x: 46, y: 5 }], awal, akhir, warna, tebal, skala);
  const d = `M${u.titik.map(t => `${t.x} ${t.y}`).join(' L')}`;
  return (
    <svg viewBox="0 0 50 10" className="h-7 w-full rounded-md border border-slate-200 bg-white" aria-hidden>
      <path d={d} stroke={warna} strokeWidth={tebal} fill="none" strokeDasharray={putus ? `${tebal * 3} ${tebal * 2}` : undefined} />
      <g dangerouslySetInnerHTML={{ __html: u.svg }} />
    </svg>
  );
}

export function IsianUjungGaris({ a, c, ubah }: { a: KeadaanSLD; c: Kabel; ubah: (x: Partial<Kabel>) => void }) {
  const s = GAYA_KABEL[c.jenis];
  const awal = ujungAwal(c, true), akhir = ujungAkhir(c), tebal = tebalKabel(c, s.tebal), skala = skalaUjung(c);
  const sejenis = a.dok.kabel.filter(k => k.jenis === c.jenis && k.id !== c.id);
  const gaya = { ujungAwal: c.ujungAwal, ujungAkhir: c.ujungAkhir, tebal: c.tebal, skalaUjung: c.skalaUjung };
  const pilih = (label: string, nilai: JenisUjung, onPilih: (j: JenisUjung) => void) => (
    <Isian label={label}>
      <select value={nilai} onChange={e => onPilih(e.target.value as JenisUjung)} className={kelasKecil}>
        {JENIS_UJUNG.map(j => <option key={j.k} value={j.k}>{j.l}</option>)}
      </select>
    </Isian>
  );
  return (
    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-2.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Ujung & tebal garis</p>
        <button type="button" onClick={() => ubah({ ujungAwal: akhir, ujungAkhir: awal })} title="Tukar ujung awal & akhir"
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11.5px] font-bold text-slate-600 hover:bg-white"><ArrowLeftRight size={12} /> Tukar</button>
      </div>
      <ContohUjung awal={awal} akhir={akhir} warna={s.warna} tebal={tebal} skala={skala} />
      <div className="grid grid-cols-2 gap-2">
        {pilih('Ujung awal', awal, j => ubah({ ujungAwal: j }))}
        {pilih('Ujung akhir', akhir, j => ubah({ ujungAkhir: j, duaArah: false }))}
        <Isian label="Tebal garis (mm)">
          <Angka nilai={tebal} min={TEBAL_GARIS.min} maks={TEBAL_GARIS.maks} langkah={0.05} onUbah={v => ubah({ tebal: v })} label="Tebal garis (mm)" />
        </Isian>
        <Isian label="Ukuran ujung (×)">
          <Angka nilai={skala} min={SKALA_UJUNG.min} maks={SKALA_UJUNG.maks} langkah={0.1} onUbah={v => ubah({ skalaUjung: v })} label="Ukuran ujung" />
        </Isian>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <button type="button" onClick={() => ubah({ ujungAwal: undefined, ujungAkhir: undefined, tebal: undefined, skalaUjung: undefined })}
          className="rounded-md px-2 py-1 text-[11.5px] font-bold text-slate-600 hover:bg-white">Bawaan</button>
        {sejenis.length > 0 && (
          <button type="button" onClick={() => a.setDok(d => ({ ...d, kabel: d.kabel.map(k => (k.jenis === c.jenis ? { ...k, ...gaya } : k)) }))}
            title={`Samakan ujung & tebal ${sejenis.length} kabel ${s.label} lainnya`}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11.5px] font-bold text-blue-700 hover:bg-white"><CopyCheck size={12} /> Terapkan ke semua kabel {s.label} ({sejenis.length + 1})</button>
        )}
      </div>
    </div>
  );
}
