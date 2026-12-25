'use client';
import { BRAND_UMUM, brandModul, type ModulLED } from '@/lib/av/hitung/inti';
import { AsalBaris, Hapus, idBaris, kelasNo, Salin, sel, SelAngka, SelTeks, td, warnaBaris } from './Komponen';
import type { InfoBaris } from './useReferensiLED';

const TIPE = ['Indoor', 'Indoor/Outdoor', 'Outdoor'] as const;

export function BarisModul({ i, m, info, brands, aksi }: {
  i: number; m: ModulLED; info: InfoBaris; brands: string[]; aksi: { ubah: (p: Partial<ModulLED>) => void; hapus?: () => void; salin?: () => void };
}) {
  const mati = info.terkunci, { ubah } = aksi;
  return (
    <tr id={idBaris('modul', i)} className={`border-t border-slate-100 ${warnaBaris(info)}`}>
      <td className={kelasNo}>{i + 1}</td>
      <td className={td}>
        <select aria-label="Brand" value={brandModul(m)} disabled={mati} onChange={e => ubah({ brand: e.target.value === BRAND_UMUM ? undefined : e.target.value })} className={`${sel} w-32`}>
          {brands.map(b => <option key={b} value={b}>{b}</option>)}
        </select>
      </td>
      <td className={td}><SelTeks label="Model / seri" nilai={m.model ?? ''} mati={mati} maks={80} onUbah={v => ubah({ model: v || undefined })} lebar="w-36" /></td>
      <td className={td}>
        <select aria-label="Unit" value={m.unit ?? 'modul'} disabled={mati} onChange={e => ubah({ unit: e.target.value === 'cabinet' ? 'cabinet' : undefined })} className={`${sel} w-24`}>
          <option value="modul">Modul</option><option value="cabinet">Cabinet</option>
        </select>
      </td>
      <td className={td}><SelTeks label="Kode pitch" nilai={m.kode} mati={mati} maks={40} onUbah={v => ubah({ kode: v })} lebar="w-20" /></td>
      <td className={td}><SelAngka label="Pitch mm" nilai={m.pitch} mati={mati} onUbah={v => v > 0 && ubah({ pitch: v })} lebar="w-20" /></td>
      <td className={td}><SelAngka label="Lebar" nilai={m.w} mati={mati} onUbah={v => v > 0 && ubah({ w: v })} /></td>
      <td className={td}><SelAngka label="Tinggi" nilai={m.h} mati={mati} onUbah={v => v > 0 && ubah({ h: v })} /></td>
      <td className={td}><SelAngka label="Pixel W" nilai={m.pxW} mati={mati} onUbah={v => v >= 1 && ubah({ pxW: Math.round(v) })} lebar="w-16" /></td>
      <td className={td}><SelAngka label="Pixel H" nilai={m.pxH} mati={mati} onUbah={v => v >= 1 && ubah({ pxH: Math.round(v) })} lebar="w-16" /></td>
      <td className={td}>
        <select aria-label="Tipe" value={m.tipe} disabled={mati} onChange={e => ubah({ tipe: e.target.value as ModulLED['tipe'] })} className={`${sel} w-32`}>
          {TIPE.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </td>
      <td className={td}><SelTeks label="Pemakaian" nilai={m.guna} mati={mati} maks={200} onUbah={v => ubah({ guna: v })} lebar="w-56" /></td>
      <td className={td}><AsalBaris info={info} /></td>
      <td className={td}>
        <div className="flex items-center">
          {aksi.salin && <Salin label={`Salin ${m.kode} jadi modul baru`} onKlik={aksi.salin} />}
          {aksi.hapus && !mati && <Hapus label={`Hapus ${m.kode}`} onKlik={aksi.hapus} />}
        </div>
      </td>
    </tr>
  );
}
