'use client';
import {
  AlignHorizontalDistributeCenter, AlignVerticalDistributeCenter, BoxSelect, BringToFront, FlipHorizontal2, FlipVertical2, Route, Scaling, SendToBack,
  Group, Lock, LockOpen, Network, StretchHorizontal, Ungroup, StretchVertical, WandSparkles, Workflow,
} from 'lucide-react';
import { Keterangan } from '@/components/shared/Keterangan';
import { Pemisah, TombolIkon } from '../bersama/MenuBilah';
import { adaGrup, semuaIdObjek, terkunci } from '@/lib/sld/kelompok';
import { RATA } from './PanelPilihan';
import type { KeadaanSLD } from './useKeadaanSLD';

const UKURAN = [['w', StretchHorizontal, 'Samakan lebar'], ['h', StretchVertical, 'Samakan tinggi'], ['wh', Scaling, 'Samakan lebar & tinggi']] as const;

export function BilahSusun({ a, onPesan }: { a: KeadaanSLD; onPesan: (t: string) => void }) {
  const idPer = new Set(a.dok.perangkat.map(p => p.id)), idZona = new Set((a.dok.zona ?? []).map(z => z.id));
  const nPer = a.terpilih.filter(id => idPer.has(id)).length;
  const bisaSamakan = nPer >= 2 || a.terpilih.filter(id => idZona.has(id)).length >= 2;
  const bisaUrut = a.terpilih.some(id => !a.dok.kabel.some(c => c.id === id));
  const tunggal = a.terpilih.length <= 1 ? a.pilih : null;
  const kunciSemua = a.terpilih.length > 0 && a.terpilih.every(id => terkunci(a.dok, id));
  const kabelPilih = tunggal?.jenis === 'k' ? a.dok.kabel.find(c => c.id === tunggal.id) : undefined;
  const syarat = (n: number) => (nPer < n ? ` - pilih ≥ ${n} perangkat` : '');
  const status = nPer === 0 ? 'Pilih ≥ 2 perangkat (Shift+klik / seret kotak)' : nPer === 1 ? '1 perangkat terpilih - Shift+klik untuk menambah' : `${nPer} perangkat terpilih`;
  const rapikanLabel = () => {
    const n = a.rapikanSemuaLabel();
    onPesan(n ? `${n} label dipindah ke posisi kosong (bisa Ctrl+Z).` : 'Tidak ada posisi label yang lebih baik - geser perangkat sedikit.');
  };
  const sambung = (cara: 'rantai' | 'bintang') => {
    const h = a.hubungkanTerpilih(cara);
    onPesan(h.kabel.length ? `${h.kabel.length} kabel dibuat dengan preset terakhir${h.dilewati ? ` (${h.dilewati} pasangan sudah tersambung / batas kabel, dilewati)` : ''} - bisa Ctrl+Z.`
      : 'Semua perangkat terpilih sudah tersambung.');
  };
  return (
    <div className="flex items-center gap-x-1 px-1.5 py-1" role="group" aria-label="Susun & rapikan">
      <span className="inline-flex shrink-0 items-center gap-1 pl-1 pr-1.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-500">
        Susun
        <Keterangan>
          Pilih beberapa perangkat (Shift+klik atau seret kotak), lalu ratakan, sebarkan, samakan ukuran (ikut yang diklik terakhir) atau sambungkan dengan preset kabel terakhir.
        </Keterangan>
      </span>
      <div className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto" role="toolbar" aria-label="Alat susun">
        {RATA.map(([k, Ikon, l]) => <TombolIkon key={k} ikon={Ikon} label={`${l}${syarat(2)}`} onClick={() => a.ratakanTerpilih(k)} disabled={nPer < 2} />)}
        <Pemisah />
        <TombolIkon ikon={AlignHorizontalDistributeCenter} label={`Jarak horizontal sama${syarat(3)}`} onClick={() => a.ratakanTerpilih('sebarH')} disabled={nPer < 3} />
        <TombolIkon ikon={AlignVerticalDistributeCenter} label={`Jarak vertikal sama${syarat(3)}`} onClick={() => a.ratakanTerpilih('sebarV')} disabled={nPer < 3} />
        <Pemisah />
        {UKURAN.map(([k, Ikon, l]) => (
          <TombolIkon key={k} ikon={Ikon} label={`${l} (ikut yang diklik terakhir)${bisaSamakan ? '' : ' - pilih ≥ 2 perangkat / area'}`} onClick={() => a.samakanUkuranTerpilih(k)} disabled={!bisaSamakan} />
        ))}
        <Pemisah />
        <TombolIkon ikon={Workflow} label={`Sambungkan berantai (urut posisi, preset kabel terakhir)${syarat(2)}`} onClick={() => sambung('rantai')} disabled={nPer < 2} />
        <TombolIkon ikon={Network} label={`Sambungkan dari yang pertama dipilih ke semua${syarat(2)}`} onClick={() => sambung('bintang')} disabled={nPer < 2} />
        <Pemisah />
        <TombolIkon ikon={Group} label="Kelompokkan (Ctrl+G)" onClick={() => a.kelompokkanTerpilih(true)} disabled={a.terpilih.filter(id => !a.dok.kabel.some(c => c.id === id)).length < 2} />
        <TombolIkon ikon={Ungroup} label="Pisahkan kelompok (Ctrl+Shift+G)" onClick={() => a.kelompokkanTerpilih(false)} disabled={!adaGrup(a.dok, a.terpilih)} />
        <TombolIkon ikon={kunciSemua ? LockOpen : Lock} label={`${kunciSemua ? 'Buka kunci posisi' : 'Kunci posisi'} (Ctrl+Shift+L)`} aktif={kunciSemua}
          onClick={() => a.kunciTerpilih(!kunciSemua)} disabled={!bisaUrut} />
        <Pemisah />
        <TombolIkon ikon={BringToFront} label="Bawa ke depan (Ctrl+Shift+F)" onClick={() => a.urutkanTerpilih('depan')} disabled={!bisaUrut} />
        <TombolIkon ikon={SendToBack} label="Kirim ke belakang (Ctrl+Shift+B)" onClick={() => a.urutkanTerpilih('belakang')} disabled={!bisaUrut} />
        <Pemisah />
        <TombolIkon ikon={FlipHorizontal2} label="Balik horizontal (H)" onClick={() => tunggal && a.balikPerangkat(tunggal.id, 'h')} disabled={tunggal?.jenis !== 'p'} />
        <TombolIkon ikon={FlipVertical2} label="Balik vertikal (V)" onClick={() => tunggal && a.balikPerangkat(tunggal.id, 'v')} disabled={tunggal?.jenis !== 'p'} />
        <TombolIkon ikon={Route} label="Jalur kabel otomatis (kabel terpilih)" onClick={() => kabelPilih && a.ubahKabel(kabelPilih.id, { tengah: undefined, jalur: undefined })}
          disabled={!kabelPilih || (kabelPilih.tengah === undefined && !kabelPilih.jalur?.length)} />
        <Pemisah />
        <TombolIkon ikon={BoxSelect} label="Pilih semua (Ctrl+A)" onClick={() => a.pilihBanyak(semuaIdObjek(a.dok))} />
        <TombolIkon ikon={WandSparkles} label="Rapikan semua label" teks="Rapikan label" onClick={rapikanLabel} disabled={!a.dok.perangkat.length} />
        <span className="ml-auto shrink-0 pl-2 pr-1 text-[11.5px] font-semibold text-slate-500 whitespace-nowrap">{status}</span>
      </div>
    </div>
  );
}
