'use client';
import { useState } from 'react';
import { Calculator } from 'lucide-react';
import { Modal } from '@/components/dialog/Modal';
import { angkaDari, type EntriPustaka, teksDari } from '@/lib/pustaka/inti';
import { hitungProyeksi, RASIO_RESOLUSI } from '@/lib/av/proyektor/proyeksi-cepat';
import { Angka, Catatan, f, Nilai, Segmen } from '../bersama/Ui';

const ket = 'Rumus lensa pabrikan: jarak = throw ratio × lebar gambar − koreksi b (bila diisi di Pustaka). Kecerahan = lumen brosur × gain ÷ luas layar (ft²) → foot-lambert, '
  + '× 3,426 = nits. Lumen brosur diukur di mode paling terang; mode warna akurat / ECO biasanya 20-40% lebih redup.';

export function HitungProyeksi({ e }: { e: EntriPustaka }) {
  const [buka, setBuka] = useState(false);
  const [mode, setMode] = useState<'lebar' | 'jarak'>('lebar');
  const [lebarM, setLebarM] = useState(3);
  const [jarakM, setJarakM] = useState(5);
  const [gain, setGain] = useState(1);
  const trMin = angkaDari(e, 'throwMin'), trMaks = angkaDari(e, 'throwMaks', trMin);
  if (!trMin) return null;
  const rasio = RASIO_RESOLUSI[teksDari(e, 'resolusi')] ?? 16 / 10;
  const b = angkaDari(e, 'koreksiJarak'), bTele = typeof e.data.koreksiJarakTele === 'number' ? (e.data.koreksiJarakTele as number) : b;
  const h = hitungProyeksi({ lumen: angkaDari(e, 'lumen'), trMin, trMaks, b, bTele, rasio, gain, mode, lebarM, jarakM,
    shiftAtas: angkaDari(e, 'shiftAtas'), shiftBawah: angkaDari(e, 'shiftBawah'), shiftH: angkaDari(e, 'shiftHorizontal') });
  const zoom = trMaks > trMin;
  const gambar = (u: typeof h.besar) => `${f(u.lebarM)} × ${f(u.tinggiM)} m`;
  return (
    <>
      <button type="button" onClick={() => setBuka(true)} title="Hitung jarak lempar, ukuran gambar & kecerahan untuk model ini"
        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-blue-200 bg-blue-50 text-[11.5px] font-semibold text-blue-800 hover:bg-blue-100">
        <Calculator size={13} aria-hidden="true" /> Hitung
      </button>
      {buka && (
        <Modal buka onTutup={() => setBuka(false)} ukuran="lg" judul={`Hitung proyeksi · ${e.nama}`} ikon={<Calculator size={18} />}
          keterangan={`Throw ${f(trMin)}${zoom ? `–${f(trMaks)}` : ''} : 1 · ${f(angkaDari(e, 'lumen'), 0)} lm · rasio ${f(rasio, 2)} : 1`}>
          <div className="space-y-3">
            <Segmen<'lebar' | 'jarak'> nilai={mode} onUbah={setMode} label="Hitung dari"
              opsi={[{ v: 'lebar', l: 'Lebar layar → jarak' }, { v: 'jarak', l: 'Jarak tersedia → ukuran gambar' }]} />
            <div className="grid grid-cols-2 gap-2">
              {mode === 'lebar'
                ? <Angka label="Lebar gambar" satuan="m" nilai={lebarM} onUbah={setLebarM} />
                : <Angka label="Jarak lensa ke layar" satuan="m" nilai={jarakM} onUbah={setJarakM} />}
              <Angka label="Gain layar" nilai={gain} onUbah={v => setGain(Math.max(0.1, v))} bantuan="Layar matte putih umumnya 1,0; layar ALR 0,6-1,2 (lihat brosur layar)." />
            </div>
            <div className="kisi-nilai">
              {mode === 'lebar'
                ? <Nilai label="Jarak lempar" nilai={zoom ? `${f(h.dekatM)} – ${f(h.jauhM)}` : f(h.dekatM)} satuan="m" ket={zoom ? 'wide – tele' : 'lensa tetap'} nada={h.dekatM > 0 ? undefined : 'awas'} />
                : <Nilai label="Ukuran gambar" nilai={zoom ? `${f(h.kecil.diagonalInci, 0)} – ${f(h.besar.diagonalInci, 0)}` : f(h.besar.diagonalInci, 0)} satuan="inci"
                    ket={zoom ? `${gambar(h.kecil)} s/d ${gambar(h.besar)}` : gambar(h.besar)} />}
              {mode === 'lebar' && <Nilai label="Ukuran gambar" nilai={f(h.besar.diagonalInci, 0)} satuan="inci" ket={gambar(h.besar)} />}
              <Nilai label="Kecerahan di layar" nilai={f(h.besar.nits, 0)} satuan="nits" ket={`${f(h.besar.fL, 1)} fL${mode === 'jarak' && zoom ? ' (gambar terbesar)' : ''}`}
                nada={h.besar.nits >= 150 ? 'baik' : h.besar.nits >= 50 ? undefined : 'awas'} />
              {(h.shiftAtasM > 0 || h.shiftBawahM > 0) && <Nilai label="Lens shift vertikal" nilai={`+${f(h.shiftAtasM)} / −${f(h.shiftBawahM)}`} satuan="m" ket="geser gambar tanpa keystone" />}
              {h.shiftHM > 0 && <Nilai label="Lens shift horizontal" nilai={`± ${f(h.shiftHM)}`} satuan="m" />}
            </div>
            <p className="text-[11.5px] text-slate-500">Acuan nyaman: ruang gelap ±50 nits (16 fL), ruang rapat berlampu 150+ nits. Hitung lengkap (tinggi lensa, kontras, blending) di Kalkulator AV › Proyektor. <Catatan>{ket}</Catatan></p>
          </div>
        </Modal>
      )}
    </>
  );
}
