'use client';

import { formatUsername } from '@/components';
import { Ikon } from '@/components/ui/Ikon';
import { User } from '../shared';

interface KepalaProfilProps {
  onClose: () => void;
  salam: string;
  userData: User;
  jabatanCfg: { icon: string; color: string; bg: string; border: string; tier: number; } | null;
  menuAktif: string[];
}

export function KepalaProfil({ onClose, salam, userData, jabatanCfg, menuAktif }: KepalaProfilProps) {
  return (
    <div className="kepala-profil shrink-0 px-6 py-5 relative overflow-hidden">
      <button aria-label="Tutup" onClick={onClose}
        className="absolute top-4 right-4 bg-white/15 hover:bg-white/25 text-white p-2 rounded-lg transition-all z-10">
        <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
      </button>
      <div className="flex flex-wrap items-end justify-between gap-4 pr-10">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/80 mb-1.5">
            {salam} · <span className="text-white/70 normal-case tracking-normal font-medium">{formatUsername(userData.username)}</span>
          </p>
          <h2 className="text-2xl sm:text-3xl sm:leading-9 font-black text-white tracking-tight leading-tight truncate">
            {userData.full_name}
          </h2>
          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
            {jabatanCfg && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white/15 text-white backdrop-blur-sm">
                <Ikon nama={jabatanCfg.icon} ukuran="1.1em" className="inline-block align-[-0.18em]" /> {userData.jabatan}
              </span>
            )}
            {jabatanCfg && (userData.team_type || userData.sales_division) && (
              <span className="text-white/40 text-xs">›</span>
            )}
            {(userData.team_type || userData.sales_division) && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white/15 text-white backdrop-blur-sm">
                {userData.team_type || userData.sales_division}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-2.5 shrink-0">
          <div className="rounded-xl px-4 py-2.5 text-center min-w-[76px] bg-white/15">
            <p className="text-lg sm:text-2xl sm:leading-8 font-black text-white leading-none">{menuAktif.length}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/75 mt-1">Modul</p>
          </div>
          <div className="kepala-profil-peran rounded-xl px-4 py-2.5 text-center min-w-[76px]">
            <p className="text-sm font-black leading-none pt-1.5 truncate">{userData.role}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-75 mt-1.5">Peran</p>
          </div>
        </div>
      </div>
    </div>
  );
}
