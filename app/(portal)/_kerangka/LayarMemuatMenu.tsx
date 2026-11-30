'use client';
import { usePathname } from 'next/navigation';
import { LoadingScreen } from '@/components/shared/LoadingScreen';
import { DAFTAR_MENU } from './daftar-menu';

export function LayarMemuatMenu() {
  const jalur = usePathname() ?? '';
  const menu = DAFTAR_MENU.find(m => m.items.some(it => {
    const u = it.url.split('?')[0];
    return u.startsWith('/') && (jalur === u || jalur.startsWith(u + '/'));
  }));
  return <LoadingScreen message={menu ? `Memuat ${menu.title}…` : 'Memuat…'} />;
}
