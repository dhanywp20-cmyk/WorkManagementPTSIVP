'use client';

import { IkonTeks } from '@/components/ui/Ikon';
import { labelSkema, type VersiSkema } from '@/lib/incentive/scheme';
import { Seksi } from './SeksiSkema';

export function SeksiRiwayatSkema({ riwayat }: { riwayat: VersiSkema[] }) {
  return (
    <Seksi no="6" judul="Riwayat Skema" warna="#64748b"
      ket="Tiap penyimpanan membuat versi baru. Versi lama tidak ditimpa.">
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden h-full flex flex-col">
      <div className="px-4 sm:px-5 py-3 border-b border-gray-100">
        <h3 className="font-bold text-gray-800 text-sm"><IkonTeks nama="🕘" />Riwayat Skema</h3>
        <p className="text-[11px] text-gray-500 leading-relaxed">
          Tiap penyimpanan membuat versi baru. Versi lama tidak ditimpa. Proyek yang tahapannya
          sudah dibuat tetap dibayar memakai skema yang berlaku saat itu, jadi mengubah porsi di
          sini tidak pernah mengubah proyek yang sedang berjalan.
        </p>
      </div>
      <div className="p-4 sm:p-5">
        {riwayat.length === 0 ? (
          <p className="text-xs text-gray-500 italic">Belum ada versi tersimpan.</p>
        ) : (
          <div className="space-y-1.5">
            {riwayat.map((v, i) => (
              <div key={v.id} className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 px-3 py-2 flex-wrap">
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-gray-700">{labelSkema(v.scheme)}</span>
                  {i === 0 && (
                    <span className="ml-2 text-[10px] font-black px-1.5 py-0.5 rounded-sm bg-emerald-100 text-emerald-700">BERLAKU</span>
                  )}
                </div>
                <span className="text-[11px] text-gray-500 whitespace-nowrap">
                  {new Date(v.updated_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                  {v.updated_by ? ` · ${v.updated_by}` : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    </Seksi>
  );
}
