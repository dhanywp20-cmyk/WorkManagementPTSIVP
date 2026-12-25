'use client';
import { useState } from 'react';
import { FlipHorizontal2, FlipVertical2, RotateCw } from 'lucide-react';
import {
  type Benda, cermin, dindingAcuan, idDenganSasaran, keDinding, larikMelingkar, MAKS_MELINGKAR, ruangDari, SISI_DINDING, type SisiDinding, type SumbuCermin,
} from '../../inti';
import { GarisMenu, JudulMenu, Sakelar } from '../../../bersama/MenuBilah';
import type { AlatDesain } from './daftar-alat';

const isian = 'w-full h-7 rounded-md border border-slate-200 px-2 text-base sm:text-[12.5px] tabular-nums focus:border-blue-400 focus:outline-hidden';
const tombolKecil = 'rounded-md py-1 text-[12px] font-bold capitalize text-slate-600 hover:bg-white hover:text-blue-700 hover:shadow-sm disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:shadow-none';

export function MenuTransformasi({ a }: { a: AlatDesain }) {
  const { benda, kotakRuang, pilihLain, ruang, setBenda, setPesan, setPilihan, terpilih } = a.K;
  const salinGambarIds = a.aksi.salinGambar;
  const [pindah, setPindah] = useState(false);
  const [ikutLayar, setIkutLayar] = useState(true);
  const [lingkar, setLingkar] = useState({ jumlah: '8', busur: '360', pusat: 'ruang' as 'ruang' | 'kedua', hadap: true });
  if (!terpilih) return null;
  const ids = [terpilih.id, ...pilihLain];
  const k = kotakRuang[ruangDari(ruang, terpilih.x)] ?? kotakRuang[0];
  const asal = dindingAcuan(terpilih, k);
  const adaProyektor = benda.some(b => ids.includes(b.id) && b.jenis === 'proyektor');
  const kunciSemua = benda.filter(b => ids.includes(b.id)).every(b => b.terkunci);

  const selesai = (hasil: { benda: Benda[]; baru: Benda[]; dijepit: number }, pesan: string, asli: string[]) => {
    if (!pindah) asli.forEach((id, i) => { const c = hasil.baru[i]; if (c) salinGambarIds(id, c.id); });
    setBenda(hasil.benda);
    if (hasil.baru.length) setPilihan(hasil.baru[0].id, hasil.baru.slice(1).map(b => b.id));
    setPesan(pesan + (hasil.dijepit ? ` ${hasil.dijepit} benda digeser agar tetap di dalam ruang (dinding tujuan lebih pendek) - periksa jarak lempar.` : ''));
  };

  const keSisi = (tujuan: SisiDinding[]) => {
    const asli = idDenganSasaran(benda, ids, ruang, ikutLayar);
    let semua = benda, baru: Benda[] = [], dijepit = 0;
    for (const t of tujuan) {
      const h = keDinding(semua, asli, k, asal, t, !pindah);
      semua = h.benda; baru = [...baru, ...h.baru]; dijepit += h.dijepit;
      if (!pindah) asli.forEach((id, i) => { const c = h.baru[i]; if (c) salinGambarIds(id, c.id); });
    }
    setBenda(semua);
    if (baru.length) setPilihan(baru[0].id, baru.slice(1).map(b => b.id));
    const n = asli.length;
    setPesan(`${pindah ? 'Dipindah' : `${n} benda disalin`} dari dinding ${asal} ke ${tujuan.join(', ')} - jarak ke dinding, tinggi, tilt & lens shift sama persis.`
      + (dijepit ? ` ${dijepit} benda digeser agar tetap di dalam ruang - periksa jarak lempar.` : ''));
  };

  const balik = (sumbu: SumbuCermin) => {
    const asli = idDenganSasaran(benda, ids, ruang, ikutLayar);
    selesai(cermin(benda, asli, k, sumbu, !pindah), `${asli.length} benda ${pindah ? 'dicerminkan' : 'disalin cermin'} ${sumbu === 'x' ? 'kiri ↔ kanan' : 'depan ↔ belakang'} terhadap garis tengah ruang.`, asli);
  };

  const buatLingkar = () => {
    const kedua = pilihLain.length ? benda.find(b => b.id === pilihLain[0]) : null;
    const pusat: [number, number] = lingkar.pusat === 'kedua' && kedua ? [kedua.x, kedua.z] : [k.x0 + k.p / 2, k.l / 2];
    const salinan = larikMelingkar(terpilih, pusat, Number(lingkar.jumlah) || 2, Number(lingkar.busur.replace(',', '.')) || 360, lingkar.hadap);
    if (!salinan.length) { setPesan('Benda tepat di titik pusat - geser terlebih dahulu agar ada jari-jari lingkaran.'); return; }
    salinan.forEach(c => salinGambarIds(terpilih.id, c.id));
    setBenda(bs => [...bs, ...salinan]);
    setPilihan(terpilih.id, salinan.map(b => b.id));
    setPesan(`${salinan.length} salinan "${terpilih.nama}" dibuat melingkar (jari-jari ${Math.hypot(terpilih.x - pusat[0], terpilih.z - pusat[1]).toFixed(2)} m).`);
  };

  return (<>
    <GarisMenu />
    <JudulMenu><RotateCw size={12} /> Salin ke dinding lain</JudulMenu>
    <p className="px-2.5 pb-1 text-[11.5px] text-slate-500">
      Acuan: dinding <b className="text-slate-700">{asal}</b>{adaProyektor ? ' (yang disinari proyektor)' : ''}. Jarak ke dinding, tinggi, tilt & lens shift tetap sama.
    </p>
    <div className="grid grid-cols-4 gap-0.5 rounded-lg bg-slate-100 p-0.5 mx-2.5 mb-1">
      {SISI_DINDING.map(s => (
        <button key={s} type="button" disabled={s === asal || (pindah && kunciSemua)} onClick={() => keSisi([s])} title={`${pindah ? 'Pindahkan' : 'Salin'} ke dinding ${s}`} className={tombolKecil}>{s}</button>
      ))}
    </div>
    {!pindah && (
      <button type="button" onClick={() => keSisi(SISI_DINDING.filter(s => s !== asal))}
        className="mx-2.5 mb-1.5 w-[calc(100%-20px)] h-7 rounded-lg text-[12px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100">Salin ke 3 dinding lainnya sekaligus</button>
    )}
    <JudulMenu><FlipHorizontal2 size={12} /> Cermin (simetri)</JudulMenu>
    <div className="grid grid-cols-2 gap-0.5 rounded-lg bg-slate-100 p-0.5 mx-2.5 mb-1.5">
      <button
        type="button"
        className={`${tombolKecil} inline-flex items-center justify-center gap-1 normal-case`}
        onClick={() => balik('x')}
        title="Cerminkan terhadap garis tengah kiri-kanan ruang"
      ><FlipHorizontal2 size={13} /> Kiri ↔ Kanan</button>
      <button
        type="button"
        className={`${tombolKecil} inline-flex items-center justify-center gap-1 normal-case`}
        onClick={() => balik('z')}
        title="Cerminkan terhadap garis tengah depan-belakang ruang"
      ><FlipVertical2 size={13} /> Depan ↔ Belakang</button>
    </div>
    <div className="mx-2.5 mb-1.5 space-y-1.5 rounded-lg bg-slate-50 p-2">
      <Sakelar label="Pindahkan (bukan salin)" nilai={pindah} onUbah={setPindah} judul="Mati = membuat salinan, asli tetap. Hidup = benda asli dipindah." />
      {adaProyektor && <Sakelar
        label={pindah ? 'Layar tujuan ikut dipindah' : 'Ikut salin layar tujuan'}
        nilai={ikutLayar}
        onUbah={setIkutLayar}
        judul="Layar yang disinari proyektor ikut disalin agar pasangan proyektor-layar langsung jadi"
      />}
    </div>
    {!pilihLain.length || pilihLain.length === 1 ? (<>
      <JudulMenu><RotateCw size={12} /> Larik melingkar</JudulMenu>
      <div className="mx-2.5 mb-1.5 space-y-2 rounded-lg bg-slate-50 p-2">
        <div className="grid grid-cols-2 gap-1.5 text-[11px] font-semibold text-slate-600">
          <label>Jumlah total<input inputMode="numeric" value={lingkar.jumlah} onChange={e => setLingkar({ ...lingkar, jumlah: e.target.value })} className={isian} /></label>
          <label>Busur (°)<input inputMode="decimal" value={lingkar.busur} onChange={e => setLingkar({ ...lingkar, busur: e.target.value })} className={isian} /></label>
        </div>
        <select value={lingkar.pusat} onChange={e => setLingkar({ ...lingkar, pusat: e.target.value as 'ruang' | 'kedua' })} className={isian} aria-label="Titik pusat lingkaran">
          <option value="ruang">Pusat: tengah ruang</option>
          <option value="kedua" disabled={!pilihLain.length}>Pusat: benda kedua yang dipilih (mis. meja bulat)</option>
        </select>
        <Sakelar label="Ikut berputar menghadap pusat" nilai={lingkar.hadap} onUbah={v => setLingkar({ ...lingkar, hadap: v })} />
        <button type="button" onClick={buatLingkar} className="w-full h-8 rounded-lg text-[12.5px] font-bold text-white bg-blue-700 hover:bg-blue-800">
          Buat {Math.max(1, Math.min(MAKS_MELINGKAR, Number(lingkar.jumlah) || 2) - 1)} salinan melingkar
        </button>
      </div>
    </>) : null}
  </>);
}
