'use client';

import { useEffect, useMemo, useState } from 'react';
import { hariIni } from '@/lib/checklist/inti';
import { modulBoleh } from '@/lib/lisensi/klien';
import { useSegarBerkala } from '@/lib/umum/useSegarBerkala';
import type { User } from '../shared';
import { isAdminRole, isTeamMember } from '../widgets/permissions';
import { kelompokkanAgenda } from './susun-agenda';
import type { ActionItem, HasilTugas } from './tipe-agenda';
import { muatTugasSales } from './tugas-sales';
import { muatTugasTim } from './tugas-tim';

export interface WorkQueueResult {
  loading: boolean;
  error: boolean;
  gagal: string[];
  myAction: ActionItem[];
  today: ActionItem[];
  upcoming: ActionItem[];
  muatUlang: () => void;
}

const KOSONG: HasilTugas = { item: [], gagal: [], semuaGagal: false };

export function useWorkQueue(user: User): WorkQueueResult {
  const [loading, setLoading] = useState(true);
  const [hasil, setHasil] = useState<HasilTugas>(KOSONG);
  const { putaran, segarkan } = useSegarBerkala();

  useEffect(() => {
    let alive = true;
    const muat = isTeamMember(user) || isAdminRole(user) ? muatTugasTim : muatTugasSales;
    muat(user, hariIni())
      .then(h => { if (alive) setHasil({ ...h, item: h.item.filter(i => modulBoleh(i.menuKey)) }); })
      .catch(() => { if (alive) setHasil(h => ({ ...h, gagal: ['Agenda'], semuaGagal: true })); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id, user.username, user.full_name, user.role, user.team_type, putaran]);

  const { aksi, hariIni: agendaHariIni, nanti } = useMemo(() => kelompokkanAgenda(hasil.item), [hasil.item]);
  return { loading, error: hasil.semuaGagal, gagal: hasil.gagal, myAction: aksi, today: agendaHariIni, upcoming: nanti, muatUlang: segarkan };
}
