'use client';
import { Modal, TombolModal } from '@/components';
import { Sakelar } from '../../../bersama/MenuBilah';
import { BAGIAN_CETAK, BAGIAN_LENGKAP, BAGIAN_RINGKAS, type IsiBagian, samaIsi } from '../../ekspor/isi-cetak';
import { FOTO_LENGKAP, ISI_FOTO_AWAL, type IsiFoto, PILIHAN_ISI_FOTO } from '../../ekspor/isi-foto';

const judulKolom = 'block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2';
const PRESET: [string, string, IsiBagian, IsiFoto][] = [
  ['Ringkas', 'Untuk klien: foto 3D, gambar 2D & daftar perangkat (tipe, lensa, jumlah)', BAGIAN_RINGKAS, ISI_FOTO_AWAL],
  ['Lengkap', 'Untuk tim teknis: semua tabel, ukuran & keterangan sinar', BAGIAN_LENGKAP, FOTO_LENGKAP],
];

export function ModalIsiCetak({ isiBagian, setIsiBagian, isiFoto, setIsiFoto, onCetak, onPng, onTutup }: {
  isiBagian: IsiBagian; setIsiBagian: (x: Partial<IsiBagian>) => void; isiFoto: IsiFoto; setIsiFoto: (x: Partial<IsiFoto>) => void;
  onCetak: () => void; onPng: () => void; onTutup: () => void;
}) {
  const kosong = !Object.values(isiBagian).some(Boolean);
  return (
    <Modal buka onTutup={onTutup} judul="Isi cetak" ukuran="md" keterangan="Pilih yang ikut di lembar cetak. Tampilan di kanvas tidak berubah."
      footer={<>
        <TombolModal onClick={onTutup}>Batal</TombolModal>
        <TombolModal onClick={onPng} disabled={kosong}>Unduh PNG</TombolModal>
        <TombolModal jenis="utama" onClick={onCetak} disabled={kosong}>Cetak</TombolModal>
      </>}>
      <div role="radiogroup" aria-label="Pilihan cepat" className="grid grid-cols-2 gap-2 mb-4">
        {PRESET.map(([nama, ket, b, f]) => {
          const aktif = samaIsi(isiBagian, b) && samaIsi(isiFoto, f);
          return (
            <button key={nama} type="button" role="radio" aria-checked={aktif} onClick={() => { setIsiBagian(b); setIsiFoto(f); }}
              className={`text-left rounded-xl border px-3 py-2 transition-colors ${aktif ? 'border-blue-600 bg-blue-50' : 'border-slate-200 hover:bg-slate-50'}`}>
              <span className={`block text-sm font-bold ${aktif ? 'text-blue-800' : 'text-slate-800'}`}>{nama}</span>
              <span className="block text-[11.5px] leading-snug text-slate-500">{ket}</span>
            </button>
          );
        })}
      </div>
      <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
        <section>
          <span className={judulKolom}>Bagian lembar</span>
          <div className="space-y-1.5">
            {BAGIAN_CETAK.map(([k, l, ket]) => <Sakelar key={k} label={l} judul={ket} nilai={isiBagian[k]} onUbah={v => setIsiBagian({ [k]: v })} />)}
          </div>
        </section>
        <section>
          <span className={judulKolom}>Isi foto 3D</span>
          <div className="space-y-1.5">
            {PILIHAN_ISI_FOTO.map(([k, l, ket]) => <Sakelar key={k} label={l} judul={ket} nilai={isiFoto[k]} onUbah={v => setIsiFoto({ [k]: v })} />)}
          </div>
          <p className="mt-2 text-[11.5px] leading-snug text-slate-500">Juga berlaku untuk Gambar PNG. Label yang bertumpuk tidak digambar supaya foto tetap terbaca.</p>
        </section>
      </div>
    </Modal>
  );
}
