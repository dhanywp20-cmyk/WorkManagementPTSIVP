'use client';
import { f, fTetap } from '../../../bersama/ui';
import { type Benda, efekRasio, hasilPanasonic, type Ruang } from '../../inti';

const KELAS_CATATAN = 'text-[12px] leading-snug text-slate-600';

export function PenjelasanRasio({ b, semua, ruang }: { b: Benda; semua: Benda[]; ruang: Ruang | null }) {
  const e = efekRasio(b);
  if (e.jenis === 'ikut') {
    return <p className={KELAS_CATATAN}>Resolusi panel belum diisi, jadi panel dianggap ikut berbentuk {e.sinyal}: lebar gambar tetap, tingginya yang berubah.</p>;
  }
  if (e.jenis === 'penuh') {
    return <p className={KELAS_CATATAN}>Sinyal {e.sinyal} memenuhi panel {e.namaPanel}. Rasio lain tampil di dalam panel ini dengan bar hitam, jadi lebar atau tinggi gambar berkurang, tidak bertambah.</p>;
  }
  const h = hasilPanasonic(b, semua, ruang), pillar = e.jenis === 'pillarbox', m = (v: number) => fTetap(v, 2);
  const persen = f((pillar ? e.bagian.lebar : e.bagian.tinggi) * 100, 1);
  return (
    <div role="note" className="space-y-1 rounded-lg border border-blue-200 bg-blue-50/70 px-2.5 py-2 text-[12px] leading-snug text-slate-700">
      <p className="font-semibold text-blue-900">{pillar ? `Tinggi tetap, lebar gambar jadi ${persen}%` : `Lebar tetap, tinggi gambar jadi ${persen}%`}</p>
      <p>
        Panel {e.namaPanel} tetap {e.panel}. Sinyal {e.sinyal} lebih {pillar ? 'tinggi' : 'lebar'} dari panel, jadi gambar dibuat
        {pillar ? ' setinggi panel dengan bar hitam kiri-kanan (pillarbox).' : ' selebar panel dengan bar hitam atas-bawah (letterbox).'}
      </p>
      {h.lebar > 0 && (
        <p className="tabular-nums">
          Gambar {m(h.lebar)} × {m(h.tinggi)} m (sinyal {e.panel}: {m(h.lebar / e.bagian.lebar)} × {m(h.tinggi / e.bagian.tinggi)} m),
          lumen gambar {Math.round(h.lumenGambar).toLocaleString('id-ID')} dari {h.lumen.toLocaleString('id-ID')} lm.
        </p>
      )}
      {(pillar || e.saran) && (
        <p className="text-slate-600">
          {pillar && 'Lebar bisa ditambah dengan zoom out (−) atau memundurkan proyektor. '}
          {e.saran && `Proyektor ber-panel ${e.sinyal} (mis. ${e.saran}) menampilkan ${e.sinyal} tanpa bar hitam.`}
        </p>
      )}
    </div>
  );
}
