import type { HariLapor } from '@/lib/kpi/kinerja-tim';

const KATA_LAPOR: Record<HariLapor['status'], string> = {
  manual: 'Isi manual', otomatis: 'Otomatis dari tiket/jadwal', kosong: 'Kosong', libur: 'Hari libur', nanti: 'Belum berjalan',
};

export function KotakLapor({ hari }: { hari: HariLapor[] }) {
  return (
    <span className="bb-kotak-lapor" role="img" aria-label={hari.map(h => `${h.label}: ${KATA_LAPOR[h.status]}`).join(', ')}>
      {hari.map(h => <i key={h.tanggal} data-s={h.status} title={`${h.label} · ${KATA_LAPOR[h.status]}`} />)}
    </span>
  );
}
