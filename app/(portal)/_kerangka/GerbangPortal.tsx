'use client';
import React, { createElement, useEffect, useState } from 'react';
import { setDbToken } from '@/lib/supabase/klien';
import { setSession } from '@/lib/auth/sesi';
import { useMerekSiap } from '@/lib/merek/inti';
import { WAJIB_LISENSI } from '@/lib/lisensi/mode';
import { LogoMerek } from '@/components/ui/LogoMerek';
import { PengalihSetup } from '@/components/fitur/Lisensi';
import { LayarMasuk } from './LayarMasuk';
import { useKerangkaPortal } from './useKerangkaPortal';

type Kerangka = typeof import('./KerangkaPortal').KerangkaPortal;
let kerangkaSiap: Kerangka | null = null;
let pemuatan: Promise<Kerangka> | null = null;

function muatKerangka(): Promise<Kerangka> {
  pemuatan ??= import('./KerangkaPortal').then(m => (kerangkaSiap = m.KerangkaPortal), (galat: unknown) => { pemuatan = null; throw galat; });
  return pemuatan;
}

function useKerangkaSiap(perlu: boolean): boolean {
  const [siap, setSiap] = useState(() => kerangkaSiap !== null);
  const [galat, setGalat] = useState<unknown>(null);
  useEffect(() => {
    if (!perlu || siap) return;
    let batal = false;
    muatKerangka().then(() => { if (!batal) setSiap(true); }, (g: unknown) => { if (!batal) setGalat(g); });
    return () => { batal = true; };
  }, [perlu, siap]);
  if (galat) throw galat;
  return siap || kerangkaSiap !== null;
}

const siapkanKerangka = () => { muatKerangka().catch(() => {}); };

export function GerbangPortal({ adaSesi, children }: { adaSesi: boolean; children: React.ReactNode }) {
  const p = useKerangkaPortal(adaSesi);
  const { loading, merek, isLoggedIn, setCurrentUser, autoNavigatedRef, masukKeDashboard, lisensi } = p;
  const merekSiap = useMerekSiap();
  const siap = useKerangkaSiap(adaSesi || isLoggedIn);

  if (loading || (!isLoggedIn && !merekSiap) || (isLoggedIn && !siap) || (WAJIB_LISENSI && isLoggedIn && !lisensi)) {
    return (
      <div className="flex items-center justify-center" style={{ background: 'var(--latar-halaman)', minHeight: '100dvh' }} aria-busy="true">
        <div className="flex flex-col items-center gap-5" style={{ animation: 'fadeIn 400ms ease 200ms both' }}>
          <LogoMerek ukuran="lg" />
          <div role="status" aria-label="Memuat" className="pemuat-bilah w-28" style={{ '--merek-utama': merek.warnaUtama } as React.CSSProperties} />
        </div>
      </div>
    );
  }

  if (!isLoggedIn || !kerangkaSiap) {
    return (
      <div className="contents" onFocusCapture={siapkanKerangka} onPointerDownCapture={siapkanKerangka}>
        <PengalihSetup />
        <LayarMasuk
          onMasuk={(data, token) => {
            siapkanKerangka();
            setCurrentUser(data);
            setSession(data);
            setDbToken(token);
            autoNavigatedRef.current = true;
          }}
          onSelesai={masukKeDashboard}
        />
      </div>
    );
  }

  return createElement(kerangkaSiap, { p }, children);
}
