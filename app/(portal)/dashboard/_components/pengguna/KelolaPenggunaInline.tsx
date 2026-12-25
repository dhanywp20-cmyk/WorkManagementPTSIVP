'use client';

import { useState } from 'react';
import { User, JabatanType, JABATAN_CONFIG } from '../shared';
import { GRUP_INTERNAL } from '@/lib/pengguna/atasan';
import { useAtasanPerUser } from './useAtasanPerUser';
import { useDivisiSales } from '@/lib/merek/inti';
import { DivisiSalesInline } from '../admin/DivisiSalesInline';
import { LingkupManagerInline } from '../admin/LingkupManagerInline';
import { ConfirmDialog, type ConfirmState } from '@/components';
import { Ikon } from '@/components/ui/Ikon';
import { TabProdukInline } from './TabProdukInline';
import { TabIVPInline } from './TabIVPInline';
import { TabAtasanInline } from './TabAtasanInline';
import { TabStrukturOrganisasi } from './TabStrukturOrganisasi';
import { TabUserCC } from './TabUserCC';
import { PilihModeAtasan } from './PilihModeAtasan';
import { InlineSpinner } from '@/components/ui/LoadingScreen';
import { BilahTabPengguna } from './BilahTabPengguna';
import { useDataPengguna } from './useDataPengguna';
import { usePemetaanDivisi } from './usePemetaanDivisi';
import { useSetelanProduk } from './useSetelanProduk';
import { useStrukturOrganisasi } from './useStrukturOrganisasi';

export function UserManagementInline() {
  const [saving, setSaving] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info'; msg: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'org' | 'atasan' | 'ivp' | 'product' | 'user_cc' | 'divisi' | 'lingkup'>('org');
  const [searchQuery, setSearchQuery] = useState('');

  const notify = (type: 'success' | 'error' | 'info', msg: string) => { setNotification({ type, msg }); setTimeout(() => setNotification(null), 3500); };

  const {
    allUsers, setAllUsers, divSupMaps, divIvpMaps, userSupMaps, prodTeamMaps, managerUserId, setManagerUserId,
    loadingData, fetchAll,
  } = useDataPengguna();

  const getUserById = (id: string) => allUsers.find(u => u.id === id);
  const ATASAN_JABATAN: JabatanType[] = ['Supervisor', 'Manager', 'Deputy General Manager', 'General Manager', 'Direktur'];
  const supervisorCandidates = allUsers.filter(u => ['guest', 'team'].includes(u.role?.toLowerCase() ?? '') && u.jabatan && ATASAN_JABATAN.includes(u.jabatan as JabatanType));
  const ivpUsers = allUsers.filter(u => u.role?.toLowerCase() === 'guest' && ['IVP', 'MVI', 'MLDS'].includes(u.sales_division ?? ''));
  const mviUsers = allUsers.filter(u => u.role?.toLowerCase() === 'guest' && u.sales_division === 'MVI');
  const nonIvpDivisions = useDivisiSales().filter(d => d !== 'IVP' && d !== 'MVI');
  const perUser = useAtasanPerUser({ allUsers, divSupMaps, userSupMaps, notify, fetchAll });

  const {
    atasanDiv, setAtasanDiv, atasanSupId, setAtasanSupId, ivpDiv, setIvpDiv, ivpUserId, setIvpUserId, ivpBrand,
    setIvpBrand, handleAddAtasan, handleDeleteAtasan, handleAddIvp, handleDeleteIvp,
  } = usePemetaanDivisi({ notify, divSupMaps, setSaving, fetchAll, setConfirmState, divIvpMaps });

  const jabatanBadge = (u: User | undefined) => {
    if (!u?.jabatan) return null;
    const cfg = JABATAN_CONFIG[u.jabatan as JabatanType];
    if (!cfg) return null;
    return <span
      className="text-[10px] font-bold px-1.5 py-0.5 rounded-sm border"
      style={{ background: cfg.bg, color: cfg.color, borderColor: cfg.border }}
    ><Ikon nama={cfg.icon} ukuran="1.1em" className="inline-block align-[-0.18em]" /> {u.jabatan}</span>;
  };
  const {
    prodType, setProdType, prodTeamTypes, savingMgr, internalSearch, setInternalSearch, savingInternal,
    toggleProdTeamType, handleAddProdSup, handleDeleteProdSup, handleSaveManager, getSupervisorsForTeam,
    handleToggleInternalSales,
  } = useSetelanProduk({ notify, setSaving, fetchAll, setConfirmState, managerUserId, allUsers, setAllUsers });
  const {
    orgFilter, setOrgFilter, orgSelectedId, setOrgSelectedId, orgSearch, setOrgSearch, orgGroupOf, ORG_GROUP_STYLE,
    handleSetAtasan, orgTierOf, orgChildren, orgVisible,
  } = useStrukturOrganisasi({ allUsers, notify, setSaving, getUserById, fetchAll });

  const atasanByDiv: Record<string, typeof divSupMaps> = Object.fromEntries(GRUP_INTERNAL.filter(g => g !== 'PTS').map(g => [g, []]));
  divSupMaps.forEach(m => { if (!atasanByDiv[m.sales_division]) atasanByDiv[m.sales_division] = []; atasanByDiv[m.sales_division].push(m); });
  const ivpByDiv: Record<string, typeof divIvpMaps> = {};
  divIvpMaps.forEach(m => { if (!ivpByDiv[m.sales_division]) ivpByDiv[m.sales_division] = []; ivpByDiv[m.sales_division].push(m); });

  const ivpByUser: Record<string, { user: User | undefined; group: 'IVP' | 'MVI'; maps: typeof divIvpMaps }> = {};
  divIvpMaps.forEach(m => {
    if (!ivpByUser[m.ivp_id]) {
      const u = getUserById(m.ivp_id);
      const group: 'IVP' | 'MVI' = u?.sales_division === 'MVI' ? 'MVI' : 'IVP';
      ivpByUser[m.ivp_id] = { user: u, group, maps: [] };
    }
    ivpByUser[m.ivp_id].maps.push(m);
  });

  const filteredAtasanByDiv = Object.entries(atasanByDiv).filter(([div]) => !searchQuery || div.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredIvpByUser = Object.entries(ivpByUser).filter(([, { user }]) => !searchQuery || user?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="h-full flex flex-col overflow-hidden bg-slate-50">
      <ConfirmDialog state={confirmState} onCancel={() => setConfirmState(null)} />
      {notification && (
        <div className={`mx-5 mt-3 px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 shrink-0 ${
          notification.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            : notification.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200'
            : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
          {notification.type === 'success' ? '✅' : notification.type === 'error' ? '❌' : 'ℹ️'} {notification.msg}
        </div>
      )}

      <div className="flex-1 min-h-0 p-4">
        <div className="h-full flex flex-col bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <BilahTabPengguna
        setActiveTab={setActiveTab} activeTab={activeTab} ivpByUser={ivpByUser} prodTeamMaps={prodTeamMaps}
      />

      <div className="flex-1 overflow-y-auto flex flex-col min-h-0">
        {loadingData ? (
          <InlineSpinner className="py-16" />
        ) : (
          <>
            <TabStrukturOrganisasi
              ORG_GROUP_STYLE={ORG_GROUP_STYLE} activeTab={activeTab} allUsers={allUsers} handleSetAtasan={handleSetAtasan}
              jabatanBadge={jabatanBadge}
              orgChildren={orgChildren} orgFilter={orgFilter} orgGroupOf={orgGroupOf} orgSearch={orgSearch}
              orgSelectedId={orgSelectedId} orgTierOf={orgTierOf}
              orgVisible={orgVisible} saving={saving} setOrgFilter={setOrgFilter} setOrgSearch={setOrgSearch} setOrgSelectedId={setOrgSelectedId}
            />

            <PilihModeAtasan activeTab={activeTab} setActiveTab={setActiveTab} jumlahGrup={new Set(divSupMaps.map(m => m.sales_division)).size}
              jumlahUser={new Set(userSupMaps.map(m => m.user_id)).size} />

            {(activeTab === 'atasan' || activeTab === 'ivp') && (
              <div className="px-5 pt-4 shrink-0">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm"><Ikon nama="🔍" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
                  <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                    placeholder={activeTab === 'ivp' ? 'Cari nama sales (IVP / MVI)...' : 'Cari divisi / grup...'}
                    className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm outline-hidden focus:border-teal-400 focus:ring-2 focus:ring-teal-100 transition-all" />
                </div>
              </div>
            )}

            <TabAtasanInline
              INTERNAL_GROUPS={GRUP_INTERNAL} activeTab={activeTab} atasanDiv={atasanDiv} atasanSupId={atasanSupId}
              filteredAtasanByDiv={filteredAtasanByDiv}
              getUserById={getUserById} handleAddAtasan={handleAddAtasan} handleDeleteAtasan={handleDeleteAtasan} jabatanBadge={jabatanBadge}
              nonIvpDivisions={nonIvpDivisions} saving={saving} setAtasanDiv={setAtasanDiv} setAtasanSupId={setAtasanSupId}
              supervisorCandidates={supervisorCandidates} allUsers={allUsers} atasanPerUserUntuk={perUser.atasanPerUserUntuk}
              aturPerUser={(id: string) => { perUser.setSelectedCCUserId(id); setSearchQuery(''); setActiveTab('user_cc'); }}
            />

            <TabIVPInline
              activeTab={activeTab} filteredIvpByUser={filteredIvpByUser} handleAddIvp={handleAddIvp}
              handleDeleteIvp={handleDeleteIvp} ivpBrand={ivpBrand}
              ivpDiv={ivpDiv} ivpUserId={ivpUserId} ivpUsers={ivpUsers} mviUsers={mviUsers} nonIvpDivisions={nonIvpDivisions} saving={saving}
              setIvpBrand={setIvpBrand} setIvpDiv={setIvpDiv} setIvpUserId={setIvpUserId}
            />

            <TabProdukInline
              activeTab={activeTab} allUsers={allUsers} getSupervisorsForTeam={getSupervisorsForTeam} handleAddProdSup={handleAddProdSup}
              handleDeleteProdSup={handleDeleteProdSup} handleSaveManager={handleSaveManager} handleToggleInternalSales={handleToggleInternalSales}
              internalSearch={internalSearch} managerUserId={managerUserId} prodTeamMaps={prodTeamMaps}
              prodTeamTypes={prodTeamTypes} prodType={prodType}
              saving={saving} savingInternal={savingInternal} savingMgr={savingMgr} setInternalSearch={setInternalSearch}
              setManagerUserId={setManagerUserId}
              setProdType={setProdType} toggleProdTeamType={toggleProdTeamType}
            />

            <TabUserCC activeTab={activeTab} perUser={perUser} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

            {activeTab === 'divisi' && (
              <div className="p-5">
                <DivisiSalesInline />
              </div>
            )}

            {activeTab === 'lingkup' && (
              <div className="p-5">
                <LingkupManagerInline />
              </div>
            )}

          </>
        )}
      </div>
        </div>
      </div>
    </div>
  );
}
