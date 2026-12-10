'use client';
import { useState } from 'react';
import { hitungLogistik, isiCaseAwal, kolomPerBarAwal, type ModePasang } from '@/lib/av/logistik-led';
import { Angka, Catatan, f, Kartu, Nilai, Segmen, TombolSalin } from '../../bersama/ui';
import type { AlatLED } from './alat';

interface SetelanLogistik {
  mode: ModePasang; sparePersen: number; isiCase: number | null; beratCaseKg: number;
  kolomPerBar: number | null; beratBarKg: number; barPerTitik: number; faktorAman: number;
}
const KUNCI = 'wm_led_logistik';
const AWAL: SetelanLogistik = { mode: 'gantung', sparePersen: 3, isiCase: null, beratCaseKg: 40, kolomPerBar: null, beratBarKg: 8, barPerTitik: 1, faktorAman: 1.5 };
const CATATAN = 'Estimasi awal untuk penawaran & persiapan kirim. Isi per flight case, berat case & hanging bar berbeda tiap vendor - sesuaikan dengan brosur kabinet. '
  + 'Saran hoist memakai ukuran chain hoist umum (250 / 500 / 1.000 / 2.000 kg) setelah beban rata per titik dikali faktor aman (titik tepi & beban kejut menanggung lebih). '
  + 'Batas tinggi gantung per kolom wajib dicek ke vendor, dan perhitungan rigging final wajib diverifikasi rigger / struktur venue.';

const baca = (): SetelanLogistik => { try { return { ...AWAL, ...JSON.parse(localStorage.getItem(KUNCI) ?? '{}') }; } catch { return AWAL; } };

export function KartuLogistik({ a }: { a: AlatLED }) {
  const { h, hTotal, kolom, baris, multi, n, namaUnit } = a.K;
  const [s, setS] = useState<SetelanLogistik>(baca);
  const atur = (x: Partial<SetelanLogistik>) => setS(v => { const b = { ...v, ...x }; try { localStorage.setItem(KUNCI, JSON.stringify(b)); } catch { return b; } return b; });
  if (!h.jumlahCab) return null;
  const lebarCabM = h.lebarM / Math.max(1, kolom), tinggiCabM = h.tinggiM / Math.max(1, baris);
  const beratCab = h.beratKg / h.jumlahCab;
  const isiCase = s.isiCase ?? isiCaseAwal(lebarCabM, tinggiCabM), kolomPerBar = s.kolomPerBar ?? kolomPerBarAwal(lebarCabM);
  const dasar = { ...s, isiCase, kolomPerBar, kolom, baris, beratCab, lebarCabM };
  const rig = hitungLogistik({ ...dasar, jumlahCab: h.jumlahCab });
  const totalCab = multi ? hTotal.jumlahCab : h.jumlahCab * Math.max(1, n);
  const kirim = totalCab === h.jumlahCab ? rig : hitungLogistik({ ...dasar, jumlahCab: totalCab, beratCab: multi ? hTotal.beratKg / Math.max(1, hTotal.jumlahCab) : beratCab });
  const gantung = s.mode === 'gantung';
  const ringkas = () => [
    '*Logistik & rigging LED*',
    `${namaUnit}: ${totalCab} + spare ${kirim.spare} = ${kirim.cabKirim} unit · ${kirim.jumlahCase} flight case (isi ${isiCase})`,
    `Berat kirim ±${f(kirim.beratKirimKg, 0)} kg`,
    gantung ? `Gantung: ${rig.bar} hanging bar, ${rig.titik} titik, beban ±${f(rig.bebanPerTitikKg, 0)} kg/titik → hoist ${rig.hoistKg ? `${rig.hoistKg} kg` : '> 2.000 kg'}`
      : `Tumpuk (ground stack): ${rig.bar} base / ground support`,
    `Beban per kolom ±${f(rig.bebanKolomKg, 0)} kg (${baris} ${namaUnit} tinggi)`,
  ].join('\n');
  return (
    <Kartu judul="Logistik & rigging" samping={<Catatan>{CATATAN}</Catatan>} aksi={<TombolSalin teks={ringkas} />}>
      <div className="space-y-3">
        <Segmen<ModePasang> label="Pemasangan" nilai={s.mode} onUbah={mode => atur({ mode })}
          opsi={[{ v: 'gantung', l: 'Gantung (flown / hoist)' }, { v: 'tumpuk', l: 'Tumpuk (ground stack)' }]} />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <Angka label="Spare" satuan="%" nilai={s.sparePersen} onUbah={v => atur({ sparePersen: v })} bantuan="Cadangan unit untuk penggantian di lokasi (rental umumnya 2-5%)." />
          <Angka label={`${namaUnit} per case`} nilai={isiCase} step={1} onUbah={v => atur({ isiCase: Math.max(1, Math.round(v)) })} onKosong={() => atur({ isiCase: null })}
            bantuan="Kosongkan untuk tebakan awal (6 untuk ±500×500 mm, 4 untuk yang lebih besar). Ikuti brosur flight case vendor." />
          <Angka label="Berat case kosong" satuan="kg" nilai={s.beratCaseKg} onUbah={v => atur({ beratCaseKg: v })} />
          <Angka label={gantung ? 'Kolom per bar' : 'Kolom per base'} nilai={kolomPerBar} step={1} onUbah={v => atur({ kolomPerBar: Math.max(1, Math.round(v)) })}
            onKosong={() => atur({ kolomPerBar: null })} bantuan="Berapa kolom kabinet yang dipikul satu hanging bar / ground base. Bar 1 m = 2 kolom kabinet 500 mm." />
          <Angka label={gantung ? 'Berat hanging bar' : 'Berat base'} satuan="kg" nilai={s.beratBarKg} onUbah={v => atur({ beratBarKg: v })} />
          {gantung && <Angka label="Bar per titik" nilai={s.barPerTitik} step={1} onUbah={v => atur({ barPerTitik: Math.max(1, Math.round(v)) })} bantuan="1 = tiap hanging bar punya hoist / titik sendiri." />}
          {gantung && <Angka label="Faktor aman" satuan="×" nilai={s.faktorAman} onUbah={v => atur({ faktorAman: Math.max(1, v) })} bantuan="Pengali beban rata per titik untuk memilih kapasitas hoist." />}
        </div>
        <div className="kisi-nilai">
          <Nilai label={`${namaUnit} dikirim`} nilai={kirim.cabKirim} ket={`${totalCab} terpasang + ${kirim.spare} spare`} />
          <Nilai label="Flight case" nilai={kirim.jumlahCase} ket={`isi ${isiCase} per case`} />
          <Nilai label="Berat kirim" nilai={f(kirim.beratKirimKg, 0)} satuan="kg" ket="kabinet + case + bar" />
          <Nilai label={gantung ? 'Hanging bar' : 'Ground base'} nilai={rig.bar} ket={`${kolomPerBar} kolom per ${gantung ? 'bar' : 'base'}`} />
          {gantung && <Nilai label="Titik gantung" nilai={rig.titik} ket={`beban total ${f(rig.bebanGantungKg, 0)} kg`} />}
          {gantung && <Nilai label="Beban per titik" nilai={f(rig.bebanPerTitikKg, 0)} satuan="kg" ket={`× ${f(s.faktorAman, 2)} = ${f(rig.bebanPerTitikKg * s.faktorAman, 0)} kg`} />}
          {gantung && <Nilai label="Saran hoist" nilai={rig.hoistKg ? f(rig.hoistKg, 0) : '> 2.000'} satuan="kg" nada={rig.hoistKg ? 'baik' : 'awas'} ket={rig.hoistKg ? 'chain hoist per titik' : 'tambah titik gantung'} />}
          <Nilai label="Beban per kolom" nilai={f(rig.bebanKolomKg, 0)} satuan="kg" ket={`${baris} ${namaUnit} tinggi - cek batas vendor`} />
        </div>
        {(multi || n > 1) && <p className="text-[11.5px] text-slate-500">Unit, case & berat kirim = total semua screen. Bar, titik & beban = per screen ({multi ? 'screen utama' : 'tiap screen sama'}).</p>}
      </div>
    </Kartu>
  );
}
