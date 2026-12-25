'use client';

import { Download, FileDown, FileBox, FileSpreadsheet, Image as IkonGambar, ClipboardCheck } from 'lucide-react';
import { alatAvBoleh } from '@/lib/lisensi/klien';
import { Menu, JudulMenu, Segmen, Sakelar, GarisMenu, ItemMenu } from '../bersama/MenuBilah';
import { cetakPdf, unduhVsdx, unduhExcel, unduhPng } from './ekspor';
import type { KeadaanSLD } from './useKeadaanSLD';

interface MenuEksporProps {
  sibuk: string;
  simpleMode: boolean;
  setSimple: (v: boolean) => void;
  opsi: { logo: string | null; simple: boolean; sheet2: boolean; sheet3: boolean; };
  setIkutSheet: (v: { s2: boolean; s3: boolean; }) => void;
  ikutSheet: { s2: boolean; s3: boolean; };
  tanpaKoneksi: boolean;
  isiEkspor: string;
  ekspor: (k: string, f: () => Promise<void>) => () => undefined;
  a: KeadaanSLD;
  keChecklist: () => void;
}

export function MenuEkspor({
  sibuk, simpleMode, setSimple, opsi, setIkutSheet, ikutSheet, tanpaKoneksi, isiEkspor, ekspor, a, keChecklist,
}: MenuEksporProps) {
  return (
    <Menu label="Ekspor" ikon={Download} teks={sibuk ? 'Membuat...' : 'Ekspor'} utama kanan lebar="w-64" disabled={!!sibuk}>
      <JudulMenu>Isi ekspor</JudulMenu>
      <div className="px-2.5 pb-1">
        <Segmen label="Isi ekspor" nilai={simpleMode} onPilih={setSimple}
          opsi={[[false, 'Full Detail', 'Sheet 1 + Sheet 2 - untuk internal'], [true, 'Simple', 'Hanya Sheet 1 - aman untuk klien']] as const} />
        <p className="pt-1 text-[11px] text-slate-500">{simpleMode ? 'Hanya diagram - aman dibagikan ke klien.' : 'Diagram + koneksi, perangkat & catatan - internal.'}</p>
      </div>
      {!simpleMode && (
        <div className="px-2.5 pb-1.5 space-y-1.5">
          <Sakelar label="Sertakan Sheet 2 (koneksi)" nilai={opsi.sheet2} onUbah={v => setIkutSheet({ ...ikutSheet, s2: v })}
            judul={tanpaKoneksi ? 'Sheet 2 dimatikan di Pengaturan' : 'Daftar koneksi, gambar & daftar perangkat, catatan pemasangan'} />
          <Sakelar label="Sertakan Sheet 3 (BOQ)" nilai={opsi.sheet3} onUbah={v => setIkutSheet({ ...ikutSheet, s3: v })} judul="Bill of Quantity di PDF & Excel" />
          <p className="text-[11px] font-semibold text-slate-600">Isi: {isiEkspor}</p>
        </div>
      )}
      <GarisMenu />
      <ItemMenu ikon={FileDown} label="PDF A3" onClick={ekspor('pdf', () => cetakPdf(a.proyek, opsi))} />
      <ItemMenu ikon={FileBox} label="Visio (.vsdx)" onClick={ekspor('vsdx', () => unduhVsdx(a.proyek, opsi))} />
      <ItemMenu ikon={FileSpreadsheet} label={`Excel (${isiEkspor})`} onClick={ekspor('xlsx', () => unduhExcel(a.proyek, opsi))} />
      {(!opsi.sheet2 || simpleMode ? [1] as const : [1, 2] as const).map(n => (
        <ItemMenu key={n} ikon={IkonGambar} label={`PNG Sheet ${n}`} onClick={ekspor(`png${n}`, () => unduhPng(a.dok, n, opsi))} />
      ))}
      {alatAvBoleh('cekbarang') && <>
        <GarisMenu />
        <JudulMenu>Lanjutkan ke</JudulMenu>
        <ItemMenu ikon={ClipboardCheck} label="Checklist Barang (dari BOQ)" onClick={keChecklist} />
      </>}
    </Menu>
  );
}
