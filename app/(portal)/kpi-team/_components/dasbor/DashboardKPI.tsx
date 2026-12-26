'use client';
import type { PenggunaPortal as User } from '@/lib/pengguna/tipe';
import { hasFullAccess } from '@/lib/pengguna/wewenang';
import { muatKelompok, namaKelompokPTS } from '@/lib/kelompok/inti';
import { isPimpinan } from '@/lib/pengguna/pimpinan';
import { supabase } from '@/lib/supabase/klien';
import { useSegarBerkala } from '@/lib/umum/useSegarBerkala';
import React, { useEffect, useMemo, useState } from 'react';
import type { KPIData, Scope } from './TipeDasbor';
import { useMuatKPI } from '../hooks/useMuatKPI';
import { IsiDashboardKPI } from './IsiDashboardKPI';
import { InlineSpinner } from '@/components/ui/LoadingScreen';
import { PesanGagal } from '@/components/ui/PesanGagal';

interface DashboardKPIProps {
  currentUser: User;
  renderIsi?: (p: { kpi: KPIData | null; loading: boolean; scope: Scope; gagal: string[]; muatUlang: () => void }) => React.ReactNode;
}

async function lingkupDasbor(user: User): Promise<Scope> {
  await muatKelompok();
  const role = user.role?.toLowerCase() ?? '';
  if (['admin', 'superadmin'].includes(role) || hasFullAccess(user) || isPimpinan(user)) return { kind: 'admin' };
  if (role === 'team' && namaKelompokPTS().includes(user.team_type ?? '') && user.jabatan === 'Supervisor') {
    const { data } = await supabase.from('users').select('full_name').eq('role', 'team').eq('team_type', user.team_type ?? '');
    const anggota = (data ?? []).map(u => u.full_name);
    return { kind: 'pts_sup', ptsTeamType: user.team_type ?? '', ptsMemberNames: anggota.length ? anggota : [user.full_name] };
  }
  const bolehTim = ['team', 'team_pts'].includes(role) && (user.allowed_menus ?? []).includes('dashboard');
  return { kind: bolehTim ? 'team' : 'none' };
}

export default function DashboardKPI({ currentUser: userProp, renderIsi }: DashboardKPIProps) {
  const userKey = JSON.stringify(userProp);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const currentUser = useMemo(() => userProp, [userKey]);
  const [scope, setScope] = useState<Scope>({ kind: 'none' });
  const [scopeReady, setScopeReady] = useState(false);
  const { putaran, segarkan } = useSegarBerkala();

  useEffect(() => {
    let batal = false;
    lingkupDasbor(currentUser).then(s => { if (!batal) { setScope(s); setScopeReady(true); } });
    return () => { batal = true; };
  }, [currentUser]);

  const { kpi, loading, gagal, fetchKPI } = useMuatKPI({ currentUser, scope, scopeReady });

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (scopeReady) fetchKPI(); }, [scopeReady, fetchKPI, putaran]);

  if (!scopeReady) return <InlineSpinner />;

  return (
    <div className="w-full">
      {renderIsi ? renderIsi({ kpi, loading, scope, gagal, muatUlang: segarkan }) : (
        <>
          <PesanGagal bagian={gagal} onMuatUlang={segarkan} />
          <IsiDashboardKPI kpi={kpi} loading={loading && !kpi} scope={scope} />
        </>
      )}
    </div>
  );
}
export * from './BantuDasbor';
export * from './PitaRingkas';
export * from './TipeDasbor';
export * from './UbinDasbor';
