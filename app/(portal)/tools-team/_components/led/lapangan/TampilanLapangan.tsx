'use client';
import { useState } from 'react';
import { useDrafLokal } from '../../bersama/penjagaKerja';
import { Angka, Catatan, f, Kartu, Nilai, Segmen, TombolSalin } from '../../bersama/ui';
import { biayaEnergi, hitungLengkung, kepadatanPiksel, SUDUT_LENGKUNG_UMUM, sudutStandarTerdekat, sudutUntukRadius } from '@/lib/av/led-lapangan';
import { rupiah } from '../data';
import { BarSub } from '../panel/BarSub';
import { KartuLayar } from '../panel/KartuLayar';
import { ModalBersama } from '../panel/ModalBersama';
import type { AlatLED } from '../panel/alat';
import { GambarLengkung } from './GambarLengkung';

const KUNCI = 'wm_led_lapangan';
interface Atur { dari: 'sudut' | 'radius'; sudut: number; radius: number; arah: 'cekung' | 'cembung'; jam: number; hari: number; tarif: number }
const AWAL: Atur = { dari: 'sudut', sudut: 5, radius: 8, arah: 'cekung', jam: 12, hari: 30, tarif: 1444.7 };

function useAtur() {
  const [atur, setAtur] = useState<Atur>(AWAL);
  useDrafLokal<Atur>(KUNCI, atur, d => setAtur(a => ({ ...a, ...d })));
  const ubah = (x: Partial<Atur>) => setAtur(a => ({ ...a, ...x }));
  return [atur, ubah] as const;
}

export function TampilanLapangan({ a }: { a: AlatLED }) {
  const { h, hTotal, kolom, labelLED, multi, n, namaUnit, project, u } = a.K;
  const [o, ubah] = useAtur();
  const wUnit = u.w / 1000;
  const sudutRadius = sudutUntukRadius(wUnit, o.radius);
  const sudut = o.dari === 'sudut' ? o.sudut : sudutRadius ?? 0;
  const L = hitungLengkung(kolom, wUnit, sudut);
  const standar = sudutStandarTerdekat(sudut);
  const dayaRata = multi ? hTotal.dayaRataW : h.dayaRataW * n;
  const E = biayaEnergi({ dayaRataW: dayaRata, jamPerHari: o.jam, hariPerBulan: o.hari, tarifPerKWh: o.tarif });
  const P = kepadatanPiksel(h.lebarM, h.resX, h.totalPx, h.luasM2);
  const m = (v: number, d = 2) => (Number.isFinite(v) ? `${f(v, d)} m` : '—');

  const teks = () => [
    `*Alat lapangan LED* ${labelLED}${project ? ` - ${project}` : ''}`,
    `*Lengkung (${o.arah})*: ${kolom} ${namaUnit} × ${f(sudut, 2)}° = ${f(L.sudutTotal, 1)}° · radius ${m(L.radiusM)} · lebar tali ${m(L.taliM)} · kedalaman ${m(L.kedalamanM)}`,
    `*Energi*: rata-rata ${f(dayaRata / 1000, 2)} kW × ${o.jam} jam × ${o.hari} hari = ${f(E.kWhBulan, 0)} kWh/bulan · ${rupiah(E.biayaBulan)}/bulan · ${rupiah(E.biayaTahun)}/tahun (tarif ${rupiah(o.tarif)}/kWh)`,
    `*Kepadatan*: pitch ${f(P.pitchMm, 2)} mm · ${f(P.pxPerM2, 0)} px/m² · jarak "retina" ±${f(P.jarakRetinaM, 1)} m`,
  ].join('\n');

  return (
    <div className="space-y-4">
      <BarSub a={a} />
      <KartuLayar a={a} judul="Alat Lapangan"><TombolSalin key="salin" teks={teks} /></KartuLayar>
      <div className="grid gap-4 lg:grid-cols-2 items-start">
        <Kartu judul="LED lengkung (curved)">
          <div className="flex flex-wrap items-end gap-3">
            <Segmen label="Hitung dari" nilai={o.dari} onUbah={v => ubah({ dari: v })} opsi={[{ v: 'sudut', l: 'Sudut per unit' }, { v: 'radius', l: 'Radius target' }]} />
            <Segmen label="Arah" nilai={o.arah} onUbah={v => ubah({ arah: v })} opsi={[{ v: 'cekung', l: 'Cekung (ke penonton)' }, { v: 'cembung', l: 'Cembung' }]} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {o.dari === 'sudut'
              ? <Angka label={`Sudut antar ${namaUnit}`} nilai={o.sudut} satuan="°" step={0.5} onUbah={v => v >= 0 && v <= 45 && ubah({ sudut: v })} />
              : <Angka label="Radius target" nilai={o.radius} satuan="m" onUbah={v => v > 0 && ubah({ radius: v })} />}
            <div className="flex flex-wrap items-end gap-1">
              {SUDUT_LENGKUNG_UMUM.map(s => (
                <button key={s} type="button" onClick={() => ubah({ dari: 'sudut', sudut: s })}
                  className={`rounded-md border px-2 py-1 text-[11.5px] font-bold ${o.dari === 'sudut' && o.sudut === s ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 text-slate-700 hover:bg-slate-50'}`}>{s}°</button>
              ))}
            </div>
          </div>
          <GambarLengkung kolom={kolom} lebarUnitM={wUnit} sudut={sudut} arah={o.arah} />
          <div className="kisi-nilai mt-3">
            <Nilai label="Sudut total" nilai={f(L.sudutTotal, 1)} satuan="°" ket={`${kolom} ${namaUnit} × ${f(sudut, 2)}°`} nada={L.penuh ? 'awas' : undefined} />
            <Nilai label="Radius" nilai={Number.isFinite(L.radiusM) ? f(L.radiusM, 2) : 'datar'} satuan={Number.isFinite(L.radiusM) ? 'm' : undefined} ket={o.arah === 'cekung' ? 'posisi pandang paling rata' : 'dari pusat lengkung'} />
            <Nilai label="Lebar tali (lurus)" nilai={f(L.taliM, 2)} satuan="m" ket={`permukaan ${f(L.permukaanM, 2)} m`} />
            <Nilai label="Kedalaman" nilai={f(L.kedalamanM, 2)} satuan="m" ket="ruang yang dimakan lengkung" />
          </div>
          {o.dari === 'radius' && sudutRadius === null && <p className="mt-2 text-[12.5px] rounded-lg px-2.5 py-1.5 bg-rose-50 border border-rose-200 text-rose-800">Radius terlalu kecil untuk lebar {namaUnit} {u.w} mm.</p>}
          {o.dari === 'radius' && sudutRadius !== null && Math.abs(standar - sudut) > 0.05 && (
            <p className="mt-2 text-[12.5px] rounded-lg px-2.5 py-1.5 bg-amber-50 border border-amber-200 text-amber-900">
              Butuh {f(sudut, 2)}° per {namaUnit}; kunci lengkung umum terdekat {standar}° (radius {m(hitungLengkung(kolom, wUnit, standar).radiusM)}). Cek langkah sudut di datasheet cabinet.
            </p>
          )}
          {L.penuh && <p className="mt-2 text-[12.5px] rounded-lg px-2.5 py-1.5 bg-amber-50 border border-amber-200 text-amber-900">Sudut total ≥ 360°: susunan menjadi silinder penuh, kolom berlebih saling menumpuk.</p>}
          <Catatan>Dihitung untuk lengkung horizontal dengan sudut yang sama di tiap sambungan. Sudut per {namaUnit} dibatasi kunci lengkung cabinet (umumnya 2,5°-15°); untuk modul tanpa cabinet lengkung, pakai modul fleksibel.</Catatan>
        </Kartu>
        <div className="space-y-4">
          <Kartu judul="Biaya energi operasional">
            <div className="grid grid-cols-3 gap-3">
              <Angka label="Jam / hari" nilai={o.jam} satuan="jam" onUbah={v => v >= 0 && v <= 24 && ubah({ jam: v })} />
              <Angka label="Hari / bulan" nilai={o.hari} satuan="hari" step={1} onUbah={v => v >= 0 && v <= 31 && ubah({ hari: Math.round(v) })} />
              <Angka label="Tarif" nilai={o.tarif} satuan="Rp/kWh" onUbah={v => v >= 0 && ubah({ tarif: v })} />
            </div>
            <div className="kisi-nilai mt-3">
              <Nilai label="Daya rata-rata" nilai={f(dayaRata / 1000, 2)} satuan="kW" ket={multi ? `${hTotal.screen} screen` : n > 1 ? `${n} screen` : 'per screen'} />
              <Nilai label="Energi / bulan" nilai={f(E.kWhBulan, 0)} satuan="kWh" ket={`${f(E.kWhHari, 1)} kWh/hari`} />
              <Nilai label="Biaya / bulan" nilai={rupiah(E.biayaBulan)} ket={`${f(E.kWhTahun, 0)} kWh/tahun`} />
              <Nilai label="Biaya / tahun" nilai={rupiah(E.biayaTahun)} />
            </div>
            <Catatan>Memakai daya rata-rata (persentase pemakaian di Spesifikasi), bukan daya maksimum. Belum termasuk AC untuk membuang panas layar. Ubah tarif sesuai golongan PLN pelanggan.</Catatan>
          </Kartu>
          <Kartu judul="Kepadatan piksel">
            <div className="kisi-nilai">
              <Nilai label="Pitch efektif" nilai={f(P.pitchMm, 2)} satuan="mm" />
              <Nilai label="Kepadatan" nilai={f(P.pxPerM2, 0)} satuan="px/m²" />
              <Nilai label="Jarak retina" nilai={`±${f(P.jarakRetinaM, 1)}`} satuan="m" ket="piksel tak lagi terlihat" />
              <Nilai label="Jarak pandang min" nilai={f(h.jarakMinM, 1)} satuan="m" ket={`ideal ±${f(h.jarakIdealM, 1)} m`} />
            </div>
            <Catatan>Jarak retina = jarak saat satu piksel memenuhi 1 menit busur (batas ketajaman mata normal). Lebih dekat dari itu struktur piksel mulai terlihat.</Catatan>
          </Kartu>
        </div>
      </div>
      <ModalBersama a={a} />
    </div>
  );
}
