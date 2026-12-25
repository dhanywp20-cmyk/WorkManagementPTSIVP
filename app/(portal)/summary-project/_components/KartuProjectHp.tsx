'use client';

import { MobileListCard, MobileCardBadge } from '@/components';
import type { RingkasanProject } from '@/lib/proyek/ringkasan';
import type { HasilPaginasi } from '@/components/index';
import { STATUS_PROJECT_WARNA, fontMono, fmtTgl, THEME, STATUS_PROJECT } from './tampilan';
import { diMasaDepan } from './linimasa';

interface KartuProjectHpProps {
  hal: HasilPaginasi<RingkasanProject>;
  bukaProject: (id: string | null) => void;
}

export function KartuProjectHp({ hal, bukaProject }: KartuProjectHpProps) {
  return (
    <div className="md:hidden bg-gray-50/70 p-1.5 space-y-1.5">
      {hal.potongan.map(p => {
        const st = STATUS_PROJECT_WARNA[p.status];
        return (
          <MobileListCard key={p.project_id}
            title={p.name}
            meta={<span style={fontMono}>{p.code} · {fmtTgl(p.last_activity)}{diMasaDepan(p.last_activity) ? ' (akan datang)' : ''}</span>}
            accent={THEME.color}
            onClick={() => bukaProject(p.project_id)}
            badges={<MobileCardBadge style={{ background: st.bg, color: st.color }}>{STATUS_PROJECT[p.status]}</MobileCardBadge>}
            fields={[
              { label: 'Sales', value: p.sales_name || '—' },
              { label: 'Customer', value: p.customer || '—', hide: !p.customer },
              { label: 'Aktivitas', value: `${p.schedule_count} schedule · ${p.ticket_count} ticket · ${p.design_count} design · ${p.review_count} review`, span2: true },
              { label: 'Lokasi', value: p.location || '—', span2: true, hide: !p.location },
            ]}
          />
        );
      })}
    </div>
  );
}
