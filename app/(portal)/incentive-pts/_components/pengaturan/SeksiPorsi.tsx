'use client';

import { SkemaInsentif, PorsiPeran } from '@/lib/incentive/scheme';
import { Seksi, TotalPersen, inputKecil } from './SeksiSkema';

interface SeksiPorsiProps {
  totalPorsi: number;
  tambahPeran: () => void;
  sk: SkemaInsentif;
  ubahPorsi: (i: number, patch: Partial<PorsiPeran>) => void;
  hapusPeran: (i: number) => void;
  totalTanpaSupport: number;
  ubah: (patch: Partial<SkemaInsentif>) => void;
}

export function SeksiPorsi({ totalPorsi, tambahPeran, sk, ubahPorsi, hapusPeran, totalTanpaSupport, ubah }: SeksiPorsiProps) {
  return (
    <Seksi no="2" judul="Pembagian Porsi" warna="#e11d48"
      ket="Dasar seluruh perhitungan. Dua sisi dari satu keputusan: ada Support yang membantu, atau tidak ada.">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-stretch">
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden h-full flex flex-col">
      <div className="px-4 sm:px-5 py-3 border-b border-gray-100 flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h3 className="font-bold text-gray-800 text-sm">Porsi Normal</h3>
          <p className="text-[11px] text-gray-500">Dipakai bila ada anggota support yang tercatat membantu.</p>
        </div>
        <TotalPersen nilai={totalPorsi} />
        <button type="button" onClick={tambahPeran}
          className="px-3 py-1.5 rounded-lg text-xs font-bold border-2 border-rose-200 text-rose-600 hover:bg-rose-50 transition-all">
          + Tambah Peran
        </button>
      </div>
      <div className="p-4 sm:p-5 space-y-2">
        {sk.porsi.map((p, i) => (
          <div key={i} className="grid grid-cols-12 gap-2 items-center">
            <input value={p.label} onChange={e => ubahPorsi(i, { label: e.target.value })}
              aria-label={`Nama peran baris ${i + 1}`} placeholder="Nama peran"
              className={`${inputKecil} col-span-12 sm:col-span-4`} />
            <input value={p.peran} onChange={e => ubahPorsi(i, { peran: e.target.value.trim().toLowerCase() })}
              aria-label={`Kunci peran baris ${i + 1}`} placeholder="kunci (pic/support/…)"
              className={`${inputKecil} col-span-5 sm:col-span-3 font-mono text-xs`} />
            <div className="col-span-4 sm:col-span-2 relative">
              <input type="number" min={0} max={100} step="0.01" value={p.persen}
                onChange={e => ubahPorsi(i, { persen: parseFloat(e.target.value) || 0 })}
                aria-label={`Persentase ${p.label}`} className={`${inputKecil} pr-6`} />
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-500" aria-hidden="true">%</span>
            </div>
            <label className="col-span-2 flex items-center gap-1.5 text-[11px] text-gray-600 cursor-pointer">
              <input type="checkbox" checked={p.bagiRata} onChange={e => ubahPorsi(i, { bagiRata: e.target.checked })} />
              bagi rata
            </label>
            <button type="button" onClick={() => hapusPeran(i)} aria-label={`Hapus peran ${p.label}`}
              className="col-span-1 text-rose-600 hover:text-rose-700 text-lg leading-none">×</button>
          </div>
        ))}
        <p className="text-[11px] text-gray-500 pt-1">
          <strong>bagi rata</strong> = porsi dibagi rata ke semua orang yang memegang peran itu
          (mis. beberapa anggota support). Tanpa centang, porsi jatuh ke satu orang.
        </p>
      </div>
    </div>
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden h-full flex flex-col">
      <div className="px-4 sm:px-5 py-3 border-b border-gray-100 flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h3 className="font-bold text-gray-800 text-sm">Bila Tidak Ada Support yang Membantu</h3>
          <p className="text-[11px] text-gray-500">
            Porsi pengganti saat tidak ada anggota support tercatat dalam jendela penilaian.
          </p>
        </div>
        <TotalPersen nilai={totalTanpaSupport} />
      </div>
      <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        {sk.porsi.map(p => (
          <div key={p.peran}>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1">{p.label}</label>
            <input type="number" min={0} max={100} step="0.01"
              value={sk.tanpaSupport[p.peran] ?? 0}
              onChange={e => ubah({ tanpaSupport: { ...sk.tanpaSupport, [p.peran]: parseFloat(e.target.value) || 0 } })}
              aria-label={`Porsi ${p.label} tanpa support`} className={inputKecil} />
          </div>
        ))}
        <div className="sm:col-span-3 rounded-lg bg-sky-50 border border-sky-200 px-3 py-2">
          <p className="text-[11px] text-sky-800 leading-relaxed">
            <strong>Support dinilai per tahun pencairan.</strong> Yang menangani ticket
            Troubleshooting pada tahun berjalan ikut dibagi pada pencairan tahun itu. Tahun
            berikutnya dinilai ulang, dan yang menangani boleh orang yang sama atau berbeda.
            Bila suatu tahun tidak ada Troubleshooting sama sekali, porsi Support tahun itu
            memakai angka <strong>tanpa support</strong> di atas. Rentang tiap tahun mengikuti
            Tahapan Pencairan di bawah.
          </p>
        </div>
      </div>
    </div>
      </div>
    </Seksi>
  );
}
