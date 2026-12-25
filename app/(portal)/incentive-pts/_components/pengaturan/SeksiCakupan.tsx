'use client';

import { SkemaInsentif } from '@/lib/incentive/scheme';
import { Seksi, inputKecil } from './SeksiSkema';

interface SeksiCakupanProps {
  sk: SkemaInsentif;
  ubah: (patch: Partial<SkemaInsentif>) => void;
}

export function SeksiCakupan({ sk, ubah }: SeksiCakupanProps) {
  return (
    <Seksi no="1" judul="Cakupan Proyek" warna="#0d9488"
      ket="Kategori Request Schedule mana yang dihitung sebagai proyek insentif. Namanya harus PERSIS sama dengan pilihan kategori di Request Schedule.">
      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="px-4 sm:px-5 py-3 border-b border-gray-100">
          <h3 className="font-bold text-gray-800 text-sm">Kategori yang Masuk Incentive</h3>
          <p className="text-[11px] text-gray-500">
            Hanya jadwal berstatus <strong>Done</strong> pada kategori di bawah ini yang muncul di daftar Incentive PTS.
          </p>
        </div>
        <div className="p-4 sm:p-5 space-y-2">
          {sk.kategoriProyek.map((k, i) => (
            <div key={i} className="flex items-center gap-2">
              <input value={k}
                onChange={e => {
                  const baru = [...sk.kategoriProyek];
                  baru[i] = e.target.value;
                  ubah({ kategoriProyek: baru });
                }}
                placeholder="mis. Konfigurasi" aria-label={`Kategori ${i + 1}`}
                className={inputKecil} />
              <button type="button" aria-label={`Hapus kategori ${k || i + 1}`}
                onClick={() => ubah({ kategoriProyek: sk.kategoriProyek.filter((_, j) => j !== i) })}
                className="text-rose-600 hover:text-rose-700 text-lg leading-none px-1">×</button>
            </div>
          ))}
          <button type="button"
            onClick={() => ubah({ kategoriProyek: [...sk.kategoriProyek, ''] })}
            className="text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 rounded-lg px-3 py-1.5 hover:bg-teal-100">
            + Tambah kategori
          </button>
          <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 mt-2">
            <p className="text-[11px] text-amber-800 leading-relaxed">
              <strong>Perhatian.</strong> Menghapus sebuah kategori membuat proyek berkategori itu
              hilang dari daftar Incentive. Tahapan &amp; pembagian yang sudah terlanjur dibuat
              <strong> tidak</strong> ikut terhapus. Datanya tetap ada, hanya tidak lagi tampil di daftar.
              Kembalikan kategorinya untuk memunculkannya lagi.
            </p>
          </div>
        </div>
      </div>
    </Seksi>
  );
}
