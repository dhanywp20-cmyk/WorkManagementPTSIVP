'use client';

import { useEffect } from 'react';
import type { PrefetchKind } from 'next/dist/client/components/router-reducer/router-reducer-types';
import type { useRouter } from 'next/navigation';
import type { User, MenuItem } from '../dashboard/_components/shared';

export interface PramuatMenuParams {
  visibleMenuItems: MenuItem[];
  currentUser: User | null;
  router: ReturnType<typeof useRouter>;
}

export function usePramuatMenu({ visibleMenuItems, currentUser, router }: PramuatMenuParams) {
  const daftarPrefetch = visibleMenuItems.flatMap(m => m.items)
    .filter(it => it.internal || (it.embed && !it.external)).map(it => it.url.split('?')[0]);
  const kunciPrefetch = [...new Set(daftarPrefetch)].join('|');
  useEffect(() => {
    if (!currentUser || !kunciPrefetch) return;
    const hemat = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (hemat) return;
    const KUNCI = 'prefetch-menu-terakhir';
    try {
      const terakhir = Number(sessionStorage.getItem(KUNCI) || 0);
      if (Date.now() - terakhir < 30 * 60 * 1000) return;
      sessionStorage.setItem(KUNCI, String(Date.now()));
    } catch {  }
    const urls = ['/dashboard', ...kunciPrefetch.split('|')];
    let batal = false, i = 0;
    const tunda = (fn: () => void) => ('requestIdleCallback' in window
      ? window.requestIdleCallback(fn, { timeout: 3000 })
      : setTimeout(fn, 300));
    const lanjut = () => {
      if (batal || i >= urls.length) return;
      try { router.prefetch(urls[i], { kind: 'full' as PrefetchKind }); } catch {  }
      i++;
      tunda(lanjut);
    };
    const awal = setTimeout(() => tunda(lanjut), 2000);
    return () => { batal = true; clearTimeout(awal); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id, kunciPrefetch]);
}
