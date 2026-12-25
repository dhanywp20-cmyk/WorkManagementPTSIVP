'use client';
import { useIsi } from '../bersama/berkas/RuangBerkas';
import { Angka, Catatan, f, Kartu, Nilai, Segmen, TombolSalin } from '../bersama/Ui';
import { aksiLembar, lembarAV } from './lembar';
import { hitungMikrofon, type IsianMikrofon } from '@/lib/av/audio/mikrofon';

const AWAL: IsianMikrofon = { panjang: 8, lebar: 5, tinggiPlafon: 2.8, tinggiMulut: 1.2, cara: 'sudut', sudut: 120, sisiKotak: 6, peserta: 12, micTerbuka: 1 };
const CATATAN = 'Cara sudut: jari-jari cakupan = (tinggi mic - tinggi mulut) × tan(sudut tangkap ÷ 2). Sudut tangkap dari datasheet mikrofon (mis. pola polar atau "pickup angle"). '
  + 'Agar tidak ada celah, tiap mic diberi area bujur sangkar yang masuk dalam lingkaran cakupan (sisi = jari-jari × √2). '
  + 'Cara area: pakai luas cakupan per unit yang tertulis di datasheet (mis. mic array plafon). Tinggi mulut duduk ±1,2 m, berdiri ±1,6 m. '
  + 'Setiap jumlah mic terbuka (NOM) berlipat dua, gain sebelum feedback turun 3 dB (10·log NOM): pakai automixer / gating.';
const m = (v: number) => (v ? `${f(v, 2)} m` : '-');

function Denah({ isi, h }: { isi: IsianMikrofon; h: ReturnType<typeof hitungMikrofon> }) {
  if (!(isi.panjang > 0 && isi.lebar > 0)) return null;
  const skala = 300 / Math.max(isi.panjang, isi.lebar);
  const w = isi.panjang * skala, t = isi.lebar * skala, r = (h.radius || h.sisi / Math.SQRT2) * skala;
  const tampil = h.titik.length <= 120;
  return (
    <svg viewBox={`-10 -10 ${w + 20} ${t + 20}`} className="w-full max-h-64" role="img" aria-label={`Denah ${f(isi.panjang, 1)} × ${f(isi.lebar, 1)} m dengan ${h.jumlah} mikrofon`}>
      <defs><clipPath id="ruang-mik"><rect width={w} height={t} /></clipPath></defs>
      <rect width={w} height={t} rx={4} fill="#f8fafc" stroke="#94a3b8" strokeWidth={1.5} />
      {tampil && <g clipPath="url(#ruang-mik)">{h.titik.map((p, n) => <circle key={`c${n}`} cx={p.x * skala} cy={p.y * skala} r={r} fill="#2563eb" fillOpacity={0.1} stroke="#2563eb" strokeOpacity={0.35} />)}</g>}
      {tampil && h.titik.map((p, n) => <circle key={`t${n}`} cx={p.x * skala} cy={p.y * skala} r={4} fill="#1d4ed8" />)}
    </svg>
  );
}

export function KalkulatorMikrofon() {
  const [isi, setIsi] = useIsi<IsianMikrofon>('mikrofon.isian', AWAL);
  const ubah = (x: Partial<IsianMikrofon>) => setIsi(v => ({ ...v, ...x }));
  const h = hitungMikrofon(isi);
  const sudut = isi.cara === 'sudut';
  const caraTeks = sudut ? `sudut tangkap ${f(isi.sudut, 0)}°, mic ${m(isi.tinggiPlafon)}, mulut ${m(isi.tinggiMulut)}` : `area per unit ${f(isi.sisiKotak, 1)} × ${f(isi.sisiKotak, 1)} m`;
  const ringkas = () => [
    '*Cakupan Mikrofon Plafon / Meja*', `Ruang ${f(isi.panjang, 1)} × ${f(isi.lebar, 1)} m · ${caraTeks}`,
    ...(sudut ? [`Jari-jari cakupan ${m(h.radius)}, area per mic ${f(h.sisi, 2)} × ${f(h.sisi, 2)} m`] : []),
    `Butuh ${h.jumlah} mic (${h.kolom} × ${h.baris}), jarak antar mic ${m(h.jarakX)} × ${m(h.jarakY)}`,
    ...(isi.peserta > 0 && h.jumlah ? [`±${f(h.pesertaPerMic, 1)} peserta per mic`] : []),
    `NOM ${h.nom}: gain sebelum feedback turun ${f(h.turunGain, 1)} dB`,
  ].join('\n');
  const lembar = () => lembarAV('Cakupan Mikrofon',
    [['Ukuran ruang', `${f(isi.panjang, 2)} × ${f(isi.lebar, 2)} m`], ['Cara hitung', sudut ? 'Sudut tangkap' : 'Area datasheet'], ['Parameter', caraTeks], ['Peserta', f(isi.peserta, 0)], ['Mic terbuka bersamaan', f(h.nom, 0)]],
    [...(sudut ? [['Jari-jari cakupan', m(h.radius)] as [string, string]] : []), ['Area per mic', `${f(h.sisi, 2)} × ${f(h.sisi, 2)} m`],
      ['Jumlah mic', `${h.jumlah} (${h.kolom} × ${h.baris})`, true], ['Jarak antar mic', `${m(h.jarakX)} × ${m(h.jarakY)}`, true],
      ['Peserta per mic', h.jumlah ? f(h.pesertaPerMic, 1) : '-'], ['Turun gain (NOM)', `${f(h.turunGain, 1)} dB`]],
    CATATAN);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] items-start">
      <div className="space-y-4 min-w-0">
        <Kartu judul="Ruang & mikrofon">
          <div className="grid gap-3 sm:grid-cols-2">
            <Angka label="Panjang ruang" satuan="m" nilai={isi.panjang} onUbah={v => ubah({ panjang: v })} />
            <Angka label="Lebar ruang" satuan="m" nilai={isi.lebar} onUbah={v => ubah({ lebar: v })} />
            <div className="sm:col-span-2"><Segmen label="Cara hitung" nilai={isi.cara} onUbah={v => ubah({ cara: v })} opsi={[{ v: 'sudut', l: 'Sudut tangkap' }, { v: 'kotak', l: 'Area dari datasheet' }]} /></div>
            {sudut ? (
              <>
                <Angka label="Tinggi mic" satuan="m" nilai={isi.tinggiPlafon} onUbah={v => ubah({ tinggiPlafon: v })} bantuan="Plafon untuk mic gantung / plafon, tinggi meja untuk mic meja." />
                <Angka label="Tinggi mulut" satuan="m" nilai={isi.tinggiMulut} onUbah={v => ubah({ tinggiMulut: v })} bantuan="Duduk ±1,2 m, berdiri ±1,6 m." />
                <Angka label="Sudut tangkap" satuan="°" nilai={isi.sudut} onUbah={v => ubah({ sudut: v })} bantuan="Dari datasheet / pola polar mikrofon." />
              </>
            ) : (
              <Angka label="Sisi area per unit" satuan="m" nilai={isi.sisiKotak} onUbah={v => ubah({ sisiKotak: v })} bantuan="Mis. datasheet menulis cakupan 6 × 6 m per unit → isi 6." />
            )}
            <Angka label="Jumlah peserta" nilai={isi.peserta} onUbah={v => ubah({ peserta: v })} />
            <Angka label="Mic terbuka bersamaan" nilai={isi.micTerbuka} onUbah={v => ubah({ micTerbuka: v })} min={1} step={1} bantuan="NOM: jumlah mic yang aktif sekaligus tanpa automixer." />
          </div>
        </Kartu>
        <Kartu judul="Denah sebaran">
          <Denah isi={isi} h={h} />
          {h.titik.length > 120 && <p className="text-[12px] text-amber-700">Lebih dari 120 titik: denah tidak digambar.</p>}
        </Kartu>
      </div>
      <div className="lg:sticky lg:top-24">
        <Kartu judul="Hasil" aksi={<TombolSalin teks={ringkas} {...aksiLembar(lembar, 'Cakupan Mikrofon')} />}>
          <div className="kisi-nilai">
            <Nilai label="Jumlah mic" nilai={h.jumlah || '-'} ket={h.jumlah ? `${h.kolom} kolom × ${h.baris} baris` : 'tinggi mic harus di atas mulut'} nada={h.jumlah ? 'baik' : 'buruk'} />
            {sudut && <Nilai label="Jari-jari cakupan" nilai={f(h.radius, 2)} satuan="m" ket={`area ${f(h.sisi, 2)} × ${f(h.sisi, 2)} m per mic`} />}
            <Nilai label="Jarak antar mic" nilai={`${f(h.jarakX, 2)} × ${f(h.jarakY, 2)}`} satuan="m" ket="titik tengah tiap area" />
            {isi.peserta > 0 && h.jumlah > 0 && <Nilai label="Peserta per mic" nilai={f(h.pesertaPerMic, 1)} />}
            <Nilai label="Turun gain (NOM)" nilai={f(h.turunGain, 1)} satuan="dB" ket={h.nom > 1 ? 'pakai automixer / gating' : 'satu mic terbuka'} nada={h.turunGain > 6 ? 'awas' : undefined} />
          </div>
          <Catatan>{CATATAN}</Catatan>
        </Kartu>
      </div>
    </div>
  );
}
