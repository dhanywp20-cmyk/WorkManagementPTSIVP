'use client';

import type { SetStateAction, Dispatch } from 'react';
import { Settings2 } from 'lucide-react';
import { type Kertas, KERTAS } from '@/lib/sld/tipe';
import { Menu, JudulMenu, Segmen, Sakelar, GarisMenu } from '../bersama/MenuBilah';
import { PengaturanWatermark } from './properti/PengaturanWatermark';
import type { Sheet } from './usePintasanSLD';
import type { KeadaanSLD } from './useKeadaanSLD';

interface MenuLembarProps {
  a: KeadaanSLD;
  tanpaKoneksi: boolean;
  sheet: Sheet;
  setSheet: Dispatch<SetStateAction<Sheet>>;
  tampilan: { grid: boolean; jepret: boolean; };
  setTampilan: (x: Partial<{ grid: boolean; jepret: boolean; }>) => void;
}

export function MenuLembar({ a, tanpaKoneksi, sheet, setSheet, tampilan, setTampilan }: MenuLembarProps) {
  return (
    <Menu label="Pengaturan lembar & logo" ikon={Settings2} kanan lebar="w-72">
      <JudulMenu>Kertas Sheet 1</JudulMenu>
      <div className="px-2.5 pb-1.5">
        <Segmen label="Ukuran kertas sheet 1" nilai={a.dok.kertas ?? 'a3'} onPilih={a.aturKertas}
          opsi={(['a3', '169'] as Kertas[]).map(k => [k, KERTAS[k].label, k === 'a3' ? 'A3 landscape (template baku)' : '420 x 236 mm - isi diskalakan otomatis'] as const)} />
      </div>
      <div className="px-2.5 py-1.5">
        <Sakelar label="Pakai Sheet 2 (koneksi & catatan)" nilai={!tanpaKoneksi} judul="Matikan bila proyek tidak butuh daftar koneksi; tidak tampil & tidak ikut ekspor."
          onUbah={v => { a.aturSheet2(v); if (!v && sheet === 2) setSheet(1); }} />
      </div>
      <GarisMenu />
      <JudulMenu>Tampilan kanvas</JudulMenu>
      <div className="space-y-2 px-2.5 py-1.5">
        <Sakelar label="Grid (5 mm)" nilai={tampilan.grid} onUbah={v => setTampilan({ grid: v })} judul="Hanya di layar, tidak ikut ekspor" />
        <Sakelar label="Jepret ke objek (garis bantu)" nilai={tampilan.jepret} onUbah={v => setTampilan({ jepret: v })} judul="Tahan Shift saat menyeret untuk mematikan sementara" />
        <Sakelar label="Lompatan di persilangan kabel" nilai={!a.dok.tanpaLompat} onUbah={a.aturLompat} judul="Seperti line jumps Visio: kabel mendatar melompati kabel tegak. Ikut PDF & PNG." />
      </div>
      <GarisMenu />
      <JudulMenu>Logo &amp; watermark</JudulMenu>
      <PengaturanWatermark a={a} />
      <p className="px-2.5 pt-1 pb-1.5 text-[11px] text-slate-500">Foto, logo &amp; draf hanya tersimpan di browser ini.</p>
    </Menu>
  );
}
