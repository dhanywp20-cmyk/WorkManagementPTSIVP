'use client';
import { usePathname } from 'next/navigation';
import { LoadingScreen } from '@/components/shared/LoadingScreen';
import { DAFTAR_MENU } from './daftar-menu';

/* Fallback route (app/(portal)/loading.tsx): begitu menu diklik, isi lama langsung diganti layar memuat
   bernama menu tujuan - bukan halaman lama yang diburamkan sampai menu baru siap (terlihat macet). */
export function LayarMemuatMenu() {
  const jalur = usePathname() ?? '';
  const menu = DAFTAR_MENU.find(m => m.items.some(it => {
    const u = it.url.split('?')[0];
    return u.startsWith('/') && (jalur === u || jalur.startsWith(u + '/'));
  }));
  return <LoadingScreen message={menu ? `Memuat ${menu.title}…` : 'Memuat…'} />;
}
