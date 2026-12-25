'use client';

import type { Dispatch, SetStateAction } from 'react';
import type { StatusInstallPWA } from '@/lib/sistem/pwa-install';
import { Kartu } from '../akun/BantuAkun';
import { UnduhApk } from '../mobile/UnduhApk';

interface KartuAplikasiProps {
  statusInstall: StatusInstallPWA;
  handlePasangAplikasi: () => Promise<void>;
  memasang: boolean;
  setShowInstallGuide: Dispatch<SetStateAction<boolean>>;
}

export function KartuAplikasi({ statusInstall, handlePasangAplikasi, memasang, setShowInstallGuide }: KartuAplikasiProps) {
  return (
    <Kartu icon="📲" judul="Aplikasi di HP">
      <div className="p-4 space-y-3">
        {statusInstall === 'terpasang' ? (
          <p className="text-sm font-semibold text-emerald-700 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Sudah terpasang di perangkat ini.
          </p>
        ) : statusInstall === 'siap' ? (
          <>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Akses lebih cepat + notifikasi langsung ke HP, seperti aplikasi biasa - tanpa file .apk.
            </p>
            <button onClick={handlePasangAplikasi} disabled={memasang}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2">
              {memasang ? 'Memasang…' : '⬇️ Install Aplikasi'}
            </button>
          </>
        ) : statusInstall === 'ios' ? (
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Tap ikon <strong>Share</strong> di Safari, lalu pilih <strong>&quot;Tambah ke Layar Utama&quot;</strong>.
          </p>
        ) : (
          <>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Peramban ini belum menawarkan prompt install otomatis.
            </p>
            <button onClick={() => setShowInstallGuide(true)}
              className="w-full py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all">
              Lihat cara pasang manual
            </button>
          </>
        )}
        <UnduhApk />
      </div>
    </Kartu>
  );
}
