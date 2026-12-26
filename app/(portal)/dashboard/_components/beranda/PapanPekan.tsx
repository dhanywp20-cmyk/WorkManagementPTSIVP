'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { CATEGORY_CONFIG } from '@/lib/jadwal/tampilan';
import { akhirPekan, labelHari } from '@/lib/kpi/kinerja-tim';
import { barisRingkas, type BarisPekan, type BlokJadwal, type PekanTim } from '@/lib/kpi/pekan-tim';
import { inisial, warnaOrang } from './orang';

const LAJUR_RINGKAS = 5;
const LAJUR_LAYAR = [
  { media: '(min-height: 860px)', lajur: 8 },
  { media: '(max-height: 700px)', lajur: 4 },
];
const LAJUR_MINIMUM = 4;
const LAJUR_LEGA = 3;
const TANPA_JADWAL_MAKS = 14;
const WARNA_LAIN = '#64748b';

export const warnaKategori = (k: string) => CATEGORY_CONFIG[k]?.accent ?? WARNA_LAIN;

type Buka = (id: string, proyek: string) => void;

export function Wajah({ nama, kecil }: { nama: string; kecil?: boolean }) {
  return <span className="bb-orang" data-kecil={kecil || undefined} title={nama} style={warnaOrang(nama)} aria-hidden="true">{inisial(nama) || '?'}</span>;
}

const uraianBlok = (b: BlokJadwal, hari: string[]) => {
  const rentang = b.dari === b.sampai ? labelHari(hari[b.dari]) : `${labelHari(hari[b.dari])} sampai ${labelHari(hari[b.sampai])}`;
  return `${b.proyek}, ${b.kategori}, ${rentang}${b.jam ? `, mulai ${b.jam}` : ''}${b.selesai ? ', selesai' : ''}`;
};

function Blok({ b, hari, onBuka }: { b: BlokJadwal; hari: string[]; onBuka: Buka }) {
  const uraian = uraianBlok(b, hari);
  return (
    <button type="button" className="bd-blok" data-selesai={b.selesai || undefined} title={uraian} aria-label={uraian} onClick={() => onBuka(b.id, b.proyek)}
      style={{ gridColumn: `${b.dari + 2} / ${b.sampai + 3}`, gridRow: b.lajur + 1, ['--warna' as string]: warnaKategori(b.kategori) } as React.CSSProperties}>
      <span>{b.selesai && <i aria-hidden="true">✓</i>}{b.proyek}</span>
    </button>
  );
}

function BarisOrang({ baris, hari, onBuka }: { baris: BarisPekan; hari: string[]; onBuka: Buka }) {
  return (
    <div className="bd-pekan-baris" role="listitem" aria-label={baris.nama} data-jenis={baris.jenis}>
      <span className="bd-pekan-nama" style={{ gridRow: `1 / span ${baris.lajur}` }}>
        <Wajah nama={baris.jenis === 'tanpa-pic' ? '' : baris.nama} />
        <b title={baris.nama}>{baris.nama}</b>
      </span>
      {baris.blok.map(b => <Blok key={`${b.id}-${b.dari}`} b={b} hari={hari} onBuka={onBuka} />)}
    </div>
  );
}

function lebarHari({ hari, baris }: PekanTim, hariIni: string): string {
  return hari.map((h, i) => {
    const terisi = baris.some(b => b.blok.some(x => x.dari <= i && x.sampai >= i));
    const bobot = h === hariIni ? 1.25 : terisi ? 1 : akhirPekan(h) ? .55 : .75;
    return `minmax(0, ${bobot}fr)`;
  }).join(' ');
}

const pantauLayar = (kabari: () => void) => {
  const mq = LAJUR_LAYAR.map(l => window.matchMedia(l.media));
  mq.forEach(m => m.addEventListener('change', kabari));
  return () => mq.forEach(m => m.removeEventListener('change', kabari));
};
const lajurLayar = () => LAJUR_LAYAR.find(l => window.matchMedia(l.media).matches)?.lajur ?? LAJUR_RINGKAS;
const useLajurLayar = () => useSyncExternalStore(pantauLayar, lajurLayar, () => LAJUR_RINGKAS);

function PapanLebar({ pekan, baris, hariIni, onBuka }: { pekan: PekanTim; baris: BarisPekan[]; hariIni: string; onBuka: Buka }) {
  const { hari } = pekan;
  const lega = pekan.baris.reduce((n, b) => n + b.lajur, 0) <= LAJUR_LEGA;
  return (
    <div className="bd-pekan" data-lega={lega || undefined} style={{ ['--hari' as string]: lebarHari(pekan, hariIni) } as React.CSSProperties}>
      <div className="bd-pekan-latar" aria-hidden="true">
        <i />{hari.map(h => <i key={h} data-hari-ini={h === hariIni || undefined} data-akhir-pekan={akhirPekan(h) || undefined} />)}
      </div>
      <div className="bd-pekan-hari" aria-hidden="true">
        <span />{hari.map(h => <span key={h} data-hari-ini={h === hariIni || undefined}>{labelHari(h)}{h === hariIni && <em>Hari ini</em>}</span>)}
      </div>
      <div role="list" className="bd-pekan-isi">
        {baris.map(b => <BarisOrang key={b.kunci} baris={b} hari={hari} onBuka={onBuka} />)}
      </div>
    </div>
  );
}

function DaftarRingkas({ pekan, semuanya, hariIni, onBuka }: { pekan: PekanTim; semuanya: boolean; hariIni: string; onBuka: Buka }) {
  const posisi = pekan.hari.indexOf(hariIni);
  const semua = pekan.baris.flatMap(o => o.blok.map(b => ({ ...b, orang: o.nama })))
    .sort((a, b) => a.dari - b.dari || a.jam.localeCompare(b.jam));
  const mendatang = semua.filter(b => b.sampai >= posisi);
  const daftar = semuanya ? semua : (posisi >= 0 && mendatang.length ? mendatang : semua).slice(0, LAJUR_RINGKAS);
  return (
    <ul className="bd-pekan-ringkas">
      {daftar.map(b => (
        <li key={`${b.id}-${b.dari}`}>
          <button type="button" onClick={() => onBuka(b.id, b.proyek)} style={{ ['--warna' as string]: warnaKategori(b.kategori) } as React.CSSProperties}>
            <time>{b.dari <= posisi && b.sampai >= posisi ? 'Hari ini' : labelHari(pekan.hari[b.dari])}</time>
            <span><b>{b.proyek}</b><small>{b.orang}</small></span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function PapanPekan({ pekan, hemat, hariIni, onBuka }: { pekan: PekanTim; hemat?: boolean; hariIni: string; onBuka: Buka }) {
  const [semuanya, setSemuanya] = useState(false);
  const ringkas = barisRingkas(pekan.baris, Math.max(LAJUR_MINIMUM, useLajurLayar() - (hemat ? 1 : 0)));
  const terpotong = ringkas.length < pekan.baris.length;
  const banyakBlok = pekan.baris.reduce((n, b) => n + b.blok.length, 0) > LAJUR_RINGKAS;
  const { tanpaJadwal } = pekan;
  return (
    <>
      {pekan.baris.length === 0 ? <p className="bd-pekan-kosong">Belum ada jadwal pada minggu yang dipilih.</p> : (
        <>
          <PapanLebar pekan={pekan} baris={semuanya ? pekan.baris : ringkas} hariIni={hariIni} onBuka={onBuka} />
          <DaftarRingkas pekan={pekan} semuanya={semuanya} hariIni={hariIni} onBuka={onBuka} />
        </>
      )}
      <div className="bd-pekan-bawah">
        {tanpaJadwal.length > 0 && (
          <p className="bd-pekan-tanpa">
            <span>Belum ada jadwal</span>
            {tanpaJadwal.slice(0, TANPA_JADWAL_MAKS).map(a => <Wajah key={a.kunci} nama={a.nama} kecil />)}
            {tanpaJadwal.length > TANPA_JADWAL_MAKS && <b>+{tanpaJadwal.length - TANPA_JADWAL_MAKS}</b>}
          </p>
        )}
        {(terpotong || banyakBlok) && (
          <button type="button" className="bd-tautan" data-khusus-hp={!terpotong || undefined} aria-expanded={semuanya} onClick={() => setSemuanya(!semuanya)}>
            {semuanya ? 'Tampilkan ringkas' : 'Tampilkan semua'}
          </button>
        )}
        <p className="bd-pekan-legenda" aria-hidden="true">
          {pekan.kategori.map(k => <span key={k}><i style={{ background: warnaKategori(k) }} />{k}</span>)}
        </p>
      </div>
    </>
  );
}
