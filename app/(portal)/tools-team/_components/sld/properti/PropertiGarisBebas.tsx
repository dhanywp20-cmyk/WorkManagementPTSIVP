'use client';
import { ArrowLeftRight, CopyPlus, Trash2 } from 'lucide-react';
import { GAYA_GARIS_BEBAS, TEBAL_CEPAT_GARIS, skalaGB, tebalGB, ujungGB, warnaGB } from '@/lib/sld/gambar/garis-bebas';
import type { GarisBebas, JenisUjung, WarnaZona } from '@/lib/sld/tipe';
import { JENIS_UJUNG, SKALA_UJUNG, TEBAL_GARIS } from '@/lib/sld/gambar/ujung-garis';
import { LABEL_WARNA_ZONA, WARNA_ZONA } from '@/lib/sld/zona';
import { Angka, Centang, Isian, kelasKecil, kelasTombol } from './Isian';
import { ContohUjung } from './IsianUjungGaris';
import type { KeadaanSLD } from '../useKeadaanSLD';

export function PropertiGarisBebas({ a, g }: { a: KeadaanSLD; g: GarisBebas }) {
  const ubah = (p: Partial<GarisBebas>) => a.ubahGarisBebas(g.id, p);
  const u = ujungGB(g), tebal = tebalGB(g), panjang = Math.round(Math.hypot(g.dx, g.dy) * 10) / 10;
  const pilih = (label: string, nilai: JenisUjung, onPilih: (j: JenisUjung) => void) => (
    <Isian label={label}>
      <select value={nilai} onChange={e => onPilih(e.target.value as JenisUjung)} className={kelasKecil}>
        {JENIS_UJUNG.map(j => <option key={j.k} value={j.k}>{j.l}</option>)}
      </select>
    </Isian>
  );
  return (
    <div className="space-y-3">
      <ContohUjung awal={u.awal} akhir={u.akhir} warna={warnaGB(g)} tebal={tebal} skala={skalaGB(g)} putus={g.putus} />
      <div className="flex flex-wrap gap-1.5">
        {([['Panah', 'tidak', 'panah'], ['Dua arah', 'panah', 'panah'], ['Garis', 'tidak', 'tidak'], ['Titik ke panah', 'titik', 'panah']] as const).map(([l, aw, ak]) => (
          <button key={l} type="button" onClick={() => ubah({ ujungAwal: aw, ujungAkhir: ak })} aria-pressed={u.awal === aw && u.akhir === ak}
            className={`${kelasTombol} !py-1 !px-2.5 !text-[12px] ${u.awal === aw && u.akhir === ak ? '!border-blue-500 ring-2 ring-blue-200' : ''}`}>{l}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {pilih('Ujung awal', u.awal, j => ubah({ ujungAwal: j }))}
        {pilih('Ujung akhir', u.akhir, j => ubah({ ujungAkhir: j }))}
      </div>
      <Isian label="Warna">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(WARNA_ZONA) as WarnaZona[]).map(w => (
            <button key={w} type="button" onClick={() => ubah({ warna: w })} aria-pressed={g.warna === w}
              className={`${kelasTombol} !px-2.5 ${g.warna === w ? '!border-blue-500 ring-2 ring-blue-200' : ''}`}>
              <span className="w-3 h-3 rounded-full" style={{ background: WARNA_ZONA[w] }} aria-hidden="true" /> {LABEL_WARNA_ZONA[w]}
            </button>
          ))}
        </div>
      </Isian>
      <Isian label="Tebal garis (mm)">
        <div className="flex flex-wrap items-center gap-1.5">
          <Angka nilai={tebal} min={TEBAL_GARIS.min} maks={TEBAL_GARIS.maks} langkah={0.05} onUbah={v => ubah({ tebal: v })} className={`${kelasKecil} !w-20`} label="Tebal garis (mm)" />
          {TEBAL_CEPAT_GARIS.map(t => (
            <button key={t} type="button" onClick={() => ubah({ tebal: t === GAYA_GARIS_BEBAS.tebal ? undefined : t })} aria-pressed={tebal === t} title={`${t} mm`}
              className={`${kelasTombol} !px-2 !py-1.5 ${tebal === t ? '!border-blue-500 ring-2 ring-blue-200' : ''}`}>
              <span className="block w-7 border-t" style={{ borderTopWidth: Math.max(1, t * 2.4), borderColor: warnaGB(g) }} aria-hidden="true" />
            </button>
          ))}
        </div>
      </Isian>
      <div className="grid grid-cols-2 gap-2 items-end">
        <Isian label="Ukuran ujung (×)"><Angka nilai={skalaGB(g)} min={SKALA_UJUNG.min} maks={SKALA_UJUNG.maks} langkah={0.1} onUbah={v => ubah({ skalaUjung: v })} label="Ukuran ujung" /></Isian>
        <Centang label="Putus-putus" nilai={!!g.putus} onUbah={v => ubah({ putus: v || undefined })} />
      </div>
      <div className="flex flex-wrap gap-1.5 pt-1">
        <button type="button" className={kelasTombol} onClick={() => ubah({ x: g.x + g.dx, y: g.y + g.dy, dx: -g.dx, dy: -g.dy })}><ArrowLeftRight size={15} /> Balik arah</button>
        <button type="button" className={kelasTombol} onClick={() => { if (a.salin()) a.tempel(); }}><CopyPlus size={15} /> Duplikat</button>
        <button type="button" className={`${kelasTombol} text-rose-700`} onClick={() => a.hapus({ jenis: 'g', id: g.id })}><Trash2 size={15} /> Hapus</button>
      </div>
      <p className="text-[11px] text-slate-500">Panjang {panjang} mm. Seret garis untuk memindah, bulatan di ujung untuk mengubah arah (Shift = lurus). Garis keterangan tidak masuk BOQ & Sheet 2.</p>
    </div>
  );
}
