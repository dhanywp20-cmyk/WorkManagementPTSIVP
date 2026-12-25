'use client';
import { useIsi } from '../bersama/berkas/RuangBerkas';
import { Angka, Catatan, f, Kartu, Nilai, TombolSalin } from '../bersama/Ui';
import { aksiLembar, lembarAV } from './lembar';
import { type Beban, hitungDaya } from '@/lib/av/hitung/inti';
import { bebanUPS, KAPASITAS_AKHIR_UMUR, kebutuhanBank, runtimeUPS } from '@/lib/av/perangkat/ups';
import { useMemo } from 'react';

const BEBAN_AWAL: Beban[] = [
  { nama: 'Display / TV 86"', watt: 400, jumlah: 1 },
  { nama: 'Video conference bar', watt: 60, jumlah: 1 },
  { nama: 'DSP / amplifier', watt: 150, jumlah: 1 },
  { nama: 'Switcher / matrix', watt: 50, jumlah: 1 },
];
const CATATAN = 'Gunakan daya maksimum dari datasheet. Kebutuhan AC ruangan juga dipengaruhi jumlah orang, kaca, dan luas ruang.';
const CATATAN_UPS = 'Runtime memakai model Peukert baterai VRLA (k 1,2, rating 20 jam) dengan efisiensi inverter 85% - perkiraan, cocokkan dengan tabel runtime pabrikan UPS. '
  + 'Kebutuhan baterai dihitung pada akhir umur (kapasitas 80%, ±3-5 tahun); beban UPS ideal ≤ 80%.';

const durasi = (m: number): [string, string | undefined] => (!Number.isFinite(m) ? ['-', undefined] : m >= 120 ? [f(m / 60, 1), 'jam'] : [f(m, 0), 'menit']);
const teksDurasi = (m: number) => { const [n, s] = durasi(m); return s ? `±${n} ${s}` : n; };

export function KalkulatorDaya() {
  const [beban, setBeban] = useIsi<Beban[]>('daya.beban', BEBAN_AWAL);
  const [tegangan, setTegangan] = useIsi('daya.tegangan', 220);
  const [pf, setPf] = useIsi('daya.pf', 0.9);
  const h = useMemo(() => hitungDaya(beban, tegangan, pf), [beban, tegangan, pf]);
  const [batV, setBatV] = useIsi('daya.batV', 12); const [batAh, setBatAh] = useIsi('daya.batAh', 9);
  const [batN, setBatN] = useIsi('daya.batN', 2); const [batP, setBatP] = useIsi('daya.batP', 1);
  const [upsVA, setUpsVA] = useIsi('daya.upsVA', 0); const [upsW, setUpsW] = useIsi('daya.upsW', 0);
  const [target, setTarget] = useIsi('daya.target', 15);
  const vaPakai = upsVA > 0 ? upsVA : h.upsVA, wPakai = upsW > 0 ? upsW : vaPakai * 0.9;
  const sumberUps = upsVA > 0 ? 'terpasang' : 'saran';
  const bank = { v: batV, ah: batAh, seri: batN, paralel: batP };
  const rt = runtimeUPS(h.totalW, bank), rtTua = runtimeUPS(h.totalW, bank, { kapasitas: KAPASITAS_AKHIR_UMUR });
  const perlu = kebutuhanBank(target, h.totalW, bank, { kapasitas: KAPASITAS_AKHIR_UMUR });
  const bu = bebanUPS(h.totalW, h.va, vaPakai, wPakai);
  const susunan = `${batN} seri × ${batP} paralel · ${batV} V ${batAh} Ah`;
  const teksPerlu = perlu.tambahBaterai
    ? `${perlu.paralel} string paralel (tambah ${perlu.tambahBaterai} baterai) atau ≥ ${f(perlu.ahPerString, 0)} Ah per string`
    : `bank sekarang cukup (butuh ≥ ${f(perlu.ahPerString, 1)} Ah per string)`;
  const ubah = (i: number, x: Partial<Beban>) => setBeban(b => b.map((v, j) => (j === i ? { ...v, ...x } : v)));
  const ringkas = () => [
    '*Beban daya perangkat AV*',
    ...beban.map(b => `- ${b.nama}: ${b.jumlah} × ${b.watt} W`),
    `Total ${f(h.totalW, 0)} W (${f(h.va, 0)} VA), arus ${f(h.arusA, 1)} A @${tegangan}V, MCB ${h.mcbA} A`,
    `UPS saran ${f(h.upsVA, 0)} VA; panas ±${f(h.btu, 0)} BTU/jam (±${f(h.pkAC, 1)} PK)`,
    `UPS ${f(vaPakai, 0)} VA / ${f(wPakai, 0)} W (${sumberUps}): beban ${f(bu.persen, 0)}%`,
    `Baterai ${susunan} → cadangan ${teksDurasi(rt.menit)} (akhir umur ${teksDurasi(rtTua.menit)})`,
    `Target ${target} menit: ${teksPerlu}`,
  ].join('\n');
  const lembar = () => lembarAV('Daya, UPS & Panas Perangkat AV',
    [['Tegangan', `${tegangan} V`], ['Power factor', f(pf)], ['Jumlah perangkat', String(beban.reduce((a, b) => a + b.jumlah, 0))],
      ['UPS', `${f(vaPakai, 0)} VA / ${f(wPakai, 0)} W (${sumberUps})`], ['Baterai', `${susunan} (bank ${rt.vBank} V ${f(rt.ahBank, 0)} Ah)`], ['Target cadangan', `${target} menit`]],
    [['Total daya', `${f(h.totalW, 0)} W · ${f(h.va, 0)} VA`, true], [`Arus @${tegangan} V`, `${f(h.arusA, 1)} A · MCB ${h.mcbA} A`], ['UPS saran', `${f(h.upsVA, 0)} VA (+25%)`, true],
      ['Beban UPS', `${f(bu.persen, 0)}%`], ['Cadangan baterai baru', teksDurasi(rt.menit), true], ['Cadangan akhir umur (80%)', teksDurasi(rtTua.menit)],
      [`Untuk ${target} menit`, teksPerlu], ['Panas', `±${f(h.btu, 0)} BTU/jam (±${f(h.pkAC, 1)} PK)`]],
    `${CATATAN} ${CATATAN_UPS}`,
    [{ judul: 'Daftar perangkat', jenis: 'tabel', kepala: ['Perangkat', 'Watt', 'Jumlah', 'Subtotal'], rataKanan: [1, 2, 3],
      isi: beban.map(b => [b.nama, `${b.watt} W`, String(b.jumlah), `${f(b.watt * b.jumlah, 0)} W`]) }]);
  const [nBaru, sBaru] = durasi(rt.menit), [nTua, sTua] = durasi(rtTua.menit);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] items-start">
      <div className="space-y-4 min-w-0">
        <Kartu judul="Daftar perangkat">
          <div className="space-y-2">
            {beban.map((b, i) => (
              <div key={i} className="grid grid-cols-[minmax(0,1fr)_80px_64px_32px] gap-2 items-end">
                <label className="block min-w-0">
                  {i === 0 && <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">Perangkat</span>}
                  <input value={b.nama} onChange={e => ubah(i, { nama: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-base sm:text-sm" />
                </label>
                <Angka label={i === 0 ? 'Watt' : ''} nilai={b.watt} onUbah={v => ubah(i, { watt: v })} />
                <Angka label={i === 0 ? 'Jml' : ''} nilai={b.jumlah} onUbah={v => ubah(i, { jumlah: Math.round(v) })} step={1} />
                <button type="button" aria-label={`Hapus ${b.nama}`} onClick={() => setBeban(x => x.filter((_, j) => j !== i))}
                  className="h-[38px] rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700">✕</button>
              </div>
            ))}
            <button type="button" onClick={() => setBeban(b => [...b, { nama: 'Perangkat baru', watt: 100, jumlah: 1 }])}
              className="w-full py-2 rounded-xl border border-dashed border-slate-300 text-sm font-semibold text-slate-600 hover:bg-slate-50">+ Tambah perangkat</button>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <Angka label="Tegangan" nilai={tegangan} onUbah={v => v > 0 && setTegangan(v)} satuan="V" />
              <Angka label="Power factor" nilai={pf} onUbah={v => v > 0.3 && v <= 1 && setPf(v)} />
            </div>
          </div>
        </Kartu>
        <Kartu judul="UPS & baterai">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Angka label="Kapasitas UPS" nilai={upsVA || NaN} satuan="VA" placeholder={`saran ${h.upsVA}`} bantuan="Rating VA UPS terpasang. Kosongkan untuk memakai saran."
                onUbah={v => v >= 0 && setUpsVA(v)} onKosong={() => setUpsVA(0)} />
              <Angka label="Daya UPS" nilai={upsW || NaN} satuan="W" placeholder={`±${f(vaPakai * 0.9, 0)}`} bantuan="Rating watt UPS (datasheet). Kosong = 0,9 × VA."
                onUbah={v => v >= 0 && setUpsW(v)} onKosong={() => setUpsW(0)} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Angka label="Baterai" nilai={batV} onUbah={v => v > 0 && setBatV(v)} satuan="V" />
              <Angka label="Kapasitas" nilai={batAh} onUbah={v => v > 0 && setBatAh(v)} satuan="Ah" />
              <Angka label="Seri" nilai={batN} onUbah={v => v >= 1 && setBatN(Math.round(v))} step={1} bantuan="Jumlah baterai seri per string (2 × 12 V = bank 24 V)." />
              <Angka label="Paralel" nilai={batP} onUbah={v => v >= 1 && setBatP(Math.round(v))} step={1} bantuan="Jumlah string paralel, termasuk battery pack eksternal." />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Angka label="Target cadangan" nilai={target} onUbah={v => v > 0 && setTarget(v)} satuan="menit" bantuan="Lama perangkat harus tetap menyala saat listrik padam." />
            </div>
          </div>
        </Kartu>
      </div>
      <div className="lg:sticky lg:top-24">
      <Kartu judul="Hasil" aksi={<TombolSalin teks={ringkas} {...aksiLembar(lembar, 'Daya AV')} />}>
        <div className="kisi-nilai">
          <Nilai label="Total daya" nilai={f(h.totalW, 0)} satuan="W" ket={`${f(h.va, 0)} VA`} />
          <Nilai label={`Arus @${tegangan}V`} nilai={f(h.arusA, 1)} satuan="A" ket={`MCB ${h.mcbA} A`} />
          <Nilai label="UPS saran" nilai={f(h.upsVA, 0)} satuan="VA" ket="+25% cadangan" />
          <Nilai label="Panas" nilai={f(h.btu, 0)} satuan="BTU/h" ket={`±${f(h.pkAC, 1)} PK AC (perangkat saja)`} />
        </div>
        <p className="mt-4 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-600">UPS & baterai</p>
        <div className="kisi-nilai">
          <Nilai label="Beban UPS" nilai={f(bu.persen, 0)} satuan="%" nada={bu.nada} ket={`${f(vaPakai, 0)} VA / ${f(wPakai, 0)} W ${sumberUps}`} />
          <Nilai label="Cadangan baterai baru" nilai={nBaru} satuan={sBaru} nada={rt.menit >= target ? 'baik' : 'awas'}
            ket={`bank ${rt.vBank} V ${f(rt.ahBank, 0)} Ah · ${rt.baterai} baterai · ${f(rt.cRate, 1)}C`} />
          <Nilai label="Akhir umur baterai" nilai={nTua} satuan={sTua} nada={rtTua.menit >= target ? 'baik' : 'awas'} ket="kapasitas tinggal 80%" />
          <Nilai label={`Untuk ${target} menit`} nilai={`${perlu.paralel}`} satuan="string" nada={perlu.tambahBaterai ? 'awas' : 'baik'}
            ket={perlu.tambahBaterai ? `tambah ${perlu.tambahBaterai} baterai, atau baterai ≥ ${f(perlu.ahPerString, 0)} Ah` : teksPerlu} />
        </div>
        <Catatan>{CATATAN} {CATATAN_UPS}</Catatan>
      </Kartu>
      </div>
    </div>
  );
}
