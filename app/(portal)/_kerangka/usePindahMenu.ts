'use client';

import { useState, useTransition, useRef, useCallback, useEffect } from 'react';
import type { useRouter } from 'next/navigation';

export interface PindahMenuParams {
  pathname: string;
  router: ReturnType<typeof useRouter>;
}

export function usePindahMenu({ pathname, router }: PindahMenuParams) {
  const [tujuanMenu, setTujuanMenu] = useState<string | null>(null);
  const [jalurPindah, setJalurPindah] = useState<string | null>(null);
  const [sedangPindah, mulaiPindah] = useTransition();
  const urlTujuan = useRef<string | null>(null);
  const jalurSorot = tujuanMenu ?? pathname;
  const aktifUrl = (url: string) => jalurSorot === url || jalurSorot.startsWith(url + '/');
  const berandaTersorot = jalurSorot === '/dashboard';
  const pindahKe = useCallback((url: string) => {
    const jalur = url.split('?')[0];
    setJalurPindah(jalur);
    if (jalur !== pathname) { setTujuanMenu(jalur); urlTujuan.current = url; }
    mulaiPindah(() => router.push(url));
  }, [pathname, router]);
  useEffect(() => { setTujuanMenu(null); urlTujuan.current = null; }, [pathname]);
  useEffect(() => {
    if (!tujuanMenu) return;
    const t = setTimeout(() => {
      const url = urlTujuan.current;
      setTujuanMenu(null);
      if (url && navigator.onLine !== false) window.location.assign(url);
    }, 12_000);
    return () => clearTimeout(t);
  }, [tujuanMenu]);

  return { setTujuanMenu, jalurPindah, sedangPindah, urlTujuan, aktifUrl, berandaTersorot, pindahKe };
}
