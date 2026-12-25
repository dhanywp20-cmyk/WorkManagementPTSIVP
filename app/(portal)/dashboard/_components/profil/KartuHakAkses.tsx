'use client';

import type { Dispatch, SetStateAction } from 'react';
import { Ikon } from '@/components/ui/Ikon';
import { Kartu } from '../akun/BantuAkun';
import { ALL_MENU_LABELS, labelMenu } from '../shared';

interface KartuHakAksesProps {
  menuAktif: string[];
  cariIzin: string;
  setCariIzin: Dispatch<SetStateAction<string>>;
  menuTersaring: string[];
}

export function KartuHakAkses({ menuAktif, cariIzin, setCariIzin, menuTersaring }: KartuHakAksesProps) {
  return (
    <Kartu icon="🔐" judul="Hak Akses Modul" hitung={String(menuAktif.length)}>
      <div className="p-4 space-y-2.5">
        <input aria-label="Cari modul..." value={cariIzin} onChange={e => setCariIzin(e.target.value)}
          placeholder="Cari modul..."
          className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs outline-hidden focus:ring-2 focus:ring-blue-200" />
        <div className="flex flex-wrap gap-1.5">
          {menuTersaring.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">Tidak ada modul yang cocok.</p>
          ) : menuTersaring.map(k => {
            const cfg = ALL_MENU_LABELS[k];
            return (
              <span key={k}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                <Ikon nama={cfg?.icon} ukuran="1.1em" className="inline-block align-[-0.18em]" /> {labelMenu(k)}
              </span>
            );
          })}
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed pt-1">
          Daftar ini ditentukan admin lewat Admin Panel. Untuk menambah akses modul,
          hubungi admin.
        </p>
      </div>
    </Kartu>
  );
}
