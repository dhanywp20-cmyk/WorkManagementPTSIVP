import { loadXLSX } from '@/lib/dokumen/xlsx-loader';
import { tanggalLokal } from '@/lib/umum/tanggal-lokal';
import type { KegiatanEntry, PiketRow } from '../shared';
import { tulisLembarBebanDaya } from './lembar-beban-daya';
import { tulisLembarDashboard } from './lembar-dashboard';
import { tulisLembarDemoProduct } from './lembar-demo-product';
import { tulisLembarJadwal } from './lembar-jadwal';
import { tulisLembarKegiatanLain } from './lembar-kegiatan-lain';
import type { DataEksporPiket } from './tipe';

const LEMBAR = [tulisLembarDashboard, tulisLembarJadwal, tulisLembarDemoProduct, tulisLembarKegiatanLain, tulisLembarBebanDaya];

export function exportToExcel(piket: PiketRow[], kegiatan: KegiatanEntry[], periode?: string) {
  loadXLSX(XLSX => {
    const data: DataEksporPiket = {
      piket: [...piket].sort((a, b) => a.day_date.localeCompare(b.day_date)),
      kegiatan,
      tanggalEkspor: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }),
      periode,
    };
    const wb = XLSX.utils.book_new();
    for (const tulis of LEMBAR) tulis(XLSX, wb, data);
    XLSX.writeFile(wb, `Piket_Showroom_${periode ? periode.replace(/[^\w]+/g, '_') : tanggalLokal()}.xlsx`, { bookType: 'xlsx', type: 'binary', cellStyles: true });
  });
}
