'use client';

import { persenInstaller, hitungManagerSebagaiPic, SkemaInsentif } from '@/lib/incentive/scheme';
import type { HasilBagi } from '@/lib/incentive/scheme-hitung';
import { Seksi, rp, CONTOH } from './SeksiSkema';

interface SeksiPratinjauProps {
  pratinjau: (remote: boolean, adaSupport: boolean, spvJadiPic: boolean) => HasilBagi[];
  sk: SkemaInsentif;
}

export function SeksiPratinjau({ pratinjau, sk }: SeksiPratinjauProps) {
  return (
    <Seksi no="5" judul="Pratinjau" warna="#0891b2"
      ket="Dihitung dengan mesin yang sama seperti proses pencairan sesungguhnya.">
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
      <div className="px-4 sm:px-5 py-3 border-b border-gray-100">
        <h3 className="font-bold text-gray-800 text-sm">Pratinjau - pool {rp(CONTOH)}</h3>
        <p className="text-[11px] text-gray-500">Dihitung dengan mesin yang sama seperti proses pencairan sesungguhnya.</p>
      </div>
      <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-3 gap-4">
        {([
          ['Ada support (2 orang)', pratinjau(false, true, false)],
          ['Tanpa support aktif',   pratinjau(false, false, false)],
          ['Supervisor jadi PIC',   pratinjau(false, true, true)],
        ] as const).map(([judul, hasil]) => {
          const total = hasil.reduce((n, h) => n + h.amount, 0);
          const totalPct = hasil.reduce((n, h) => n + h.percentage, 0);
          const pas = Math.abs(total - CONTOH) <= 2;
          return (
            <div key={judul} className="rounded-xl border border-gray-100 overflow-hidden">
              <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-widest text-gray-500 bg-gray-50">{judul}</p>
              <div className="divide-y divide-gray-50">
                {hasil.map((h, i) => (
                  <div key={i} className="flex items-center justify-between px-3 py-1.5 text-xs">
                    <span className="text-gray-600 truncate">{h.user_name}</span>
                    <span className="text-gray-800 font-semibold whitespace-nowrap">
                      {h.percentage.toFixed(2).replace(/\.00$/, '')}% · {rp(h.amount)}
                    </span>
                  </div>
                ))}
                {!hasil.length && <p className="px-3 py-3 text-xs text-gray-500 italic">Belum ada porsi.</p>}
              </div>
              <p className={`px-3 py-2 text-xs font-bold ${pas ? 'text-emerald-700 bg-emerald-50' : 'text-rose-600 bg-rose-50'}`}>
                Total {totalPct.toFixed(2).replace(/\.00$/, '')}% · {rp(total)}
              </p>
            </div>
          );
        })}
      </div>
      {persenInstaller(sk, true) > 0 && (
        <div className="px-4 sm:px-5 pb-5">
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3">
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-700 mb-1.5">
              {sk.installerHanyaRemote ? 'Mode Remote (ada porsi PTS Daerah)' : 'Dengan porsi PTS Daerah'}
            </p>
            {pratinjau(true, true, false).map((h, i) => (
              <div key={i} className="flex items-center justify-between text-xs py-0.5">
                <span className="text-amber-900/80">{h.user_name}</span>
                <span className="font-semibold text-amber-900">{h.percentage.toFixed(2).replace(/\.00$/, '')}% · {rp(h.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="px-4 sm:px-5 pb-5">
        <div className="rounded-xl border border-gray-100 bg-gray-50 p-3">
          <p className="text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-1.5">Manager sebagai PIC</p>
          {hitungManagerSebagaiPic(sk, CONTOH, false, 'm', 'Manager (PIC)', null, [{ peran: 'support', user_id: 's1', user_name: 'Support A' }]).map((h, i) => (
            <div key={i} className="flex items-center justify-between text-xs py-0.5">
              <span className="text-gray-600">{h.user_name}</span>
              <span className="font-semibold text-gray-800">{h.percentage.toFixed(2).replace(/\.00$/, '')}% · {rp(h.amount)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
    </Seksi>
  );
}
