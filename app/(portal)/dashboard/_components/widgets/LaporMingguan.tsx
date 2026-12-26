import type { LaporHarian } from '@/lib/kpi/kinerja-tim';
import { WARNA_STATUS } from './RingkasanTim';

const KATA_KEADAAN = { libur: 'Libur', nanti: '—' };

export function LaporMingguan({ hari }: { hari: LaporHarian[] }) {
  return (
    <ul className="bb-lapor-minggu" aria-label="Kelengkapan Daily Report minggu ini">
      {hari.map(h => {
        const total = h.manual + h.otomatis + h.kosong, sudah = h.manual + h.otomatis;
        const lebar = (n: number) => `${total ? (n / total) * 100 : 0}%`;
        return (
          <li key={h.tanggal} title={h.keadaan === 'berjalan' ? `${h.label}: ${h.manual} isi manual, ${h.otomatis} otomatis, ${h.kosong} kosong` : undefined}>
            <span>{h.label}</span>
            <i aria-hidden="true">
              <b style={{ width: lebar(h.manual), background: WARNA_STATUS.manual }} />
              <b style={{ width: lebar(h.otomatis), background: '#5eead4' }} />
            </i>
            <em>{h.keadaan === 'berjalan' ? `${sudah}/${total}` : KATA_KEADAAN[h.keadaan]}</em>
          </li>
        );
      })}
    </ul>
  );
}
