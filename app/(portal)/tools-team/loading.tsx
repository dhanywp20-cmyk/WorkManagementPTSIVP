import { LoadingScreen } from '@/components/shared/LoadingScreen';

/* Menu terberat (Desain 3D, kalkulator, SLD): tampilkan layar memuat langsung saat dibuka, jangan menahan
   halaman sebelumnya dalam keadaan buram sampai seluruh bundel siap. */
export default function Memuat() {
  return <LoadingScreen message="Memuat AV Solution Tools…" />;
}
