'use client';
import { useIsi } from '../bersama/berkas/RuangBerkas';
import { Angka, Catatan, f, Kartu, Nilai, Pilih, TombolSalin } from '../bersama/Ui';
import { aksiLembar, lembarAV } from './lembar';
import { DORI, hitungKamera, type IsianKamera, RESOLUSI_KAMERA } from '@/lib/av/perangkat/kamera';

const AWAL: IsianKamera = { resolusi: '1920x1080', hfov: 80, hfovTele: 0, jarak: 6, lebarPerlu: 4 };
const CATATAN = 'HFOV = sudut pandang horizontal dari datasheet kamera (wide = zoom terluas, tele = zoom terdekat). Kerapatan piksel = lebar piksel stream ÷ lebar tangkapan. '
  + 'Tingkat DORI menurut IEC 62676-4: deteksi 25, observasi 62,5, rekognisi 125, identifikasi 250 piksel per meter di bidang objek. '
  + 'Rumus lensa rectilinear; kamera sudut sangat lebar (> 100°) dengan koreksi distorsi bisa sedikit berbeda.';
const m = (v: number) => (v ? `${f(v, 2)} m` : '-');

export function KalkulatorKamera() {
  const [isi, setIsi] = useIsi<IsianKamera>('kamera.isian', AWAL);
  const ubah = (x: Partial<IsianKamera>) => setIsi(v => ({ ...v, ...x }));
  const h = hitungKamera(isi), w = h.lebar, t = h.tele;
  const ringkas = () => [
    '*Kamera: FOV & kerapatan piksel*', `${h.r.l}, HFOV ${f(isi.hfov, 1)}°${t ? ` (tele ${f(t.hfov, 1)}°, zoom ±${f(h.zoomOptik, 1)}×)` : ''}`,
    `Jarak ${f(isi.jarak, 2)} m → tangkapan ${m(w.lebar)} × ${m(w.tinggi)}, ${f(w.ppm, 0)} px/m (${w.level?.l ?? 'di bawah deteksi'})`,
    ...(t ? [`Tele: ${m(t.lebar)} lebar, ${f(t.ppm, 0)} px/m (${t.level?.l ?? 'di bawah deteksi'})`] : []),
    ...(isi.lebarPerlu > 0 ? [`Lebar ${f(isi.lebarPerlu, 2)} m masuk mulai jarak ${m(h.jarakMinPas)}${h.muat ? '' : ' - BELUM masuk di jarak ini'}`] : []),
    ...DORI.map((d, i) => `- ${d.l} (${f(d.ppm, 1)} px/m): maks ${m(w.jarakMaks[i])}${t ? ` · tele ${m(t.jarakMaks[i])}` : ''}`),
  ].join('\n');
  const lembar = () => lembarAV('Kamera: FOV & DORI',
    [['Resolusi', h.r.l], ['HFOV wide', `${f(isi.hfov, 1)}°`], ['HFOV tele', t ? `${f(t.hfov, 1)}°` : '-'], ['Jarak ke objek', m(isi.jarak)], ['Lebar yang harus masuk', isi.lebarPerlu > 0 ? m(isi.lebarPerlu) : '-']],
    [['Tangkapan (wide)', `${m(w.lebar)} × ${m(w.tinggi)}`, true], ['Kerapatan (wide)', `${f(w.ppm, 0)} px/m · ${w.level?.l ?? 'di bawah deteksi'}`, true],
      ...(t ? [['Kerapatan (tele)', `${f(t.ppm, 0)} px/m · ${t.level?.l ?? 'di bawah deteksi'}`] as [string, string]] : []),
      ...(isi.lebarPerlu > 0 ? [['Jarak minimal agar lebar masuk', m(h.jarakMinPas)] as [string, string]] : [])],
    CATATAN,
    [{ judul: 'Jarak maksimum per tingkat DORI', jenis: 'tabel', kepala: ['Tingkat', 'px/m', 'Wide', ...(t ? ['Tele'] : [])], rataKanan: [1, 2, 3],
      isi: DORI.map((d, i) => [d.l, f(d.ppm, 1), m(w.jarakMaks[i]), ...(t ? [m(t.jarakMaks[i])] : [])]) }]);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] items-start">
      <Kartu judul="Kamera & objek">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2"><Pilih label="Resolusi stream" nilai={isi.resolusi} onUbah={v => ubah({ resolusi: v })} opsi={RESOLUSI_KAMERA.map(r => ({ v: r.v as string, l: r.l }))} /></div>
          <Angka label="HFOV wide" satuan="°" nilai={isi.hfov} onUbah={v => ubah({ hfov: v })} bantuan="Sudut pandang horizontal terluas dari datasheet." />
          <Angka label="HFOV tele (0 = lensa tetap)" satuan="°" nilai={isi.hfovTele} onUbah={v => ubah({ hfovTele: v })} bantuan="Sudut pandang horizontal pada zoom optik maksimum." />
          <Angka label="Jarak ke objek terjauh" satuan="m" nilai={isi.jarak} onUbah={v => ubah({ jarak: v })} />
          <Angka label="Lebar yang harus masuk" satuan="m" nilai={isi.lebarPerlu} onUbah={v => ubah({ lebarPerlu: v })} bantuan="Mis. lebar meja rapat atau barisan kursi. 0 = tidak dicek." />
        </div>
      </Kartu>
      <div className="lg:sticky lg:top-24">
        <Kartu judul="Hasil" aksi={<TombolSalin teks={ringkas} {...aksiLembar(lembar, 'Kamera FOV & DORI')} />}>
          <div className="kisi-nilai">
            <Nilai label="Lebar tangkapan" nilai={f(w.lebar, 2)} satuan="m" ket={`tinggi ${m(w.tinggi)} · VFOV ${f(w.vfov, 1)}°`} />
            <Nilai label="Kerapatan" nilai={f(w.ppm, 0)} satuan="px/m" ket={w.level?.l ?? 'di bawah deteksi'} nada={w.level ? (w.level.ppm >= 125 ? 'baik' : 'awas') : 'buruk'} />
            {t && <Nilai label="Tele" nilai={f(t.ppm, 0)} satuan="px/m" ket={`${m(t.lebar)} · zoom ±${f(h.zoomOptik, 1)}×`} nada={t.level ? 'baik' : 'buruk'} />}
            {isi.lebarPerlu > 0 && <Nilai label="Lebar masuk mulai" nilai={f(h.jarakMinPas, 2)} satuan="m" ket={h.muat ? 'masuk di jarak ini' : 'belum masuk - mundurkan / lensa lebih lebar'} nada={h.muat ? 'baik' : 'buruk'} />}
          </div>
          <table className="mt-3 w-full text-[12.5px] tabular-nums">
            <thead className="text-slate-600">
              <tr><th className="py-1 text-left">DORI</th><th className="py-1 text-right">px/m</th><th className="py-1 text-right">Wide maks</th>{t && <th className="py-1 text-right">Tele maks</th>}</tr>
            </thead>
            <tbody>{DORI.map((d, i) => (
              <tr key={d.k} className={`border-t border-slate-100 ${w.level?.k === d.k ? 'bg-blue-50 font-semibold text-blue-900' : ''}`} title={d.ket}>
                <td className="py-1">{d.l}</td><td className="py-1 text-right">{f(d.ppm, 1)}</td><td className="py-1 text-right">{m(w.jarakMaks[i])}</td>{t && <td className="py-1 text-right">{m(t.jarakMaks[i])}</td>}
              </tr>
            ))}</tbody>
          </table>
          <Catatan>{CATATAN}</Catatan>
        </Kartu>
      </div>
    </div>
  );
}
