'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/klien';

import { User, JabatanType, JABATAN_CONFIG } from '../shared';
import { useDivisiSales } from '@/lib/merek/inti';
import { ConfirmDialog, type ConfirmState, ModalPortal } from '@/components';

import { Ikon, IkonTeks } from '@/components/ui/Ikon';
import { TabIVP } from '../pengguna/TabIVP';
import { TabAtasan } from '../pengguna/TabAtasan';
import { usePasanganAtasan } from './usePasanganAtasan';
import { useAturanCC } from './useAturanCC';
import { TabAturanCC } from './TabAturanCC';

interface UserManagementModalProps {
  onClose: () => void;
}

export function UserManagementModal({ onClose }: UserManagementModalProps) {
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [divSupMaps, setDivSupMaps] = useState<{ id: string; sales_division: string; supervisor_id: string }[]>([]);
  const [divIvpMaps, setDivIvpMaps] = useState<{ id: string; sales_division: string; ivp_id: string; brand_type?: string | null }[]>([]);
  const [userSupMaps, setUserSupMaps] = useState<{ id: string; user_id: string; supervisor_id: string }[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info'; msg: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'atasan' | 'ivp' | 'user_cc'>('atasan');

  const notify = (type: 'success' | 'error' | 'info', msg: string) => {
    setNotification({ type, msg });
    setTimeout(() => setNotification(null), 3500);
  };

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoadingData(true);
    const [usersRes, divSupRes, divIvpRes, userSupRes] = await Promise.all([
      supabase.from('users').select('id, username, full_name, role, team_type, sales_division, phone_number, jabatan').order('full_name'),
      supabase.from('division_supervisor_mappings').select('id,sales_division,supervisor_id').order('sales_division'),
      supabase.from('division_ivp_mappings').select('id,sales_division,ivp_id,brand_type').order('sales_division'),
      supabase.from('user_supervisor_mappings').select('id,user_id,supervisor_id'),
    ]);
    if (usersRes.data) setAllUsers(usersRes.data);
    if (divSupRes.data) setDivSupMaps(divSupRes.data);
    if (divIvpRes.data) setDivIvpMaps(divIvpRes.data);
    if (userSupRes.data) setUserSupMaps(userSupRes.data);
    setLoadingData(false);
  };

  const getUserById = (id: string) => allUsers.find(u => u.id === id);

  const ATASAN_JABATAN: JabatanType[] = ['Supervisor', 'Manager', 'Deputy General Manager', 'General Manager', 'Direktur'];
  const supervisorCandidates = allUsers.filter(u =>
    u.role?.toLowerCase() === 'guest' && u.jabatan && ATASAN_JABATAN.includes(u.jabatan as JabatanType)
  );
  const ivpUsers = allUsers.filter(u => u.role?.toLowerCase() === 'guest' && ['IVP', 'MVI', 'MLDS'].includes(u.sales_division ?? ''));
  const nonIvpDivisions = useDivisiSales().filter(d => d !== 'IVP');

  const {
    atasanDiv, setAtasanDiv, atasanSupId, setAtasanSupId, ivpDiv, setIvpDiv, ivpUserId, setIvpUserId, ivpBrand,
    setIvpBrand, handleAddAtasan, handleDeleteAtasan, handleAddIvp, handleDeleteIvp,
  } = usePasanganAtasan({ notify, divSupMaps, setSaving, fetchAll, setConfirmState, divIvpMaps });

  const jabatanBadge = (u: User | undefined) => {
    if (!u?.jabatan) return null;
    const cfg = JABATAN_CONFIG[u.jabatan as JabatanType];
    if (!cfg) return null;
    return <span
      className="text-[10px] font-bold px-1.5 py-0.5 rounded-sm border"
      style={{ background: cfg.bg, color: cfg.color, borderColor: cfg.border }}
    ><Ikon nama={cfg.icon} ukuran="1.1em" className="inline-block align-[-0.18em]" /> {u.jabatan}</span>;
  };

  const atasanByDiv: Record<string, typeof divSupMaps> = {};
  divSupMaps.forEach(m => { if (!atasanByDiv[m.sales_division]) atasanByDiv[m.sales_division] = []; atasanByDiv[m.sales_division].push(m); });

  const ivpByDiv: Record<string, typeof divIvpMaps> = {};
  divIvpMaps.forEach(m => { if (!ivpByDiv[m.sales_division]) ivpByDiv[m.sales_division] = []; ivpByDiv[m.sales_division].push(m); });

  const {
    selectedCCUserId, setSelectedCCUserId, ccChecked, setCcChecked, ccSaving, ccEligibleUsers, handleSaveUserCC,
    selectedUserObj, selectedJabatan, autoSuggested, potentialCCTargets,
  } = useAturanCC({ allUsers, userSupMaps, getUserById, divSupMaps, notify, fetchAll });

  return (
  <ModalPortal>
    <div role="dialog" aria-modal="true" style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }} className="fixed inset-0 z-1000 flex items-center justify-center p-4">
      <ConfirmDialog state={confirmState} onCancel={() => setConfirmState(null)} />
      <div className="bg-white rounded-kartu shadow-modal w-full max-w-3xl max-h-full flex flex-col border border-slate-200">

        <div className="bg-white border-b border-slate-100 px-6 py-5 flex items-center justify-between shrink-0 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
              <svg aria-hidden="true" focusable="false" className="w-5 h-5 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800 tracking-tight">User Management</h2>
              <p className="text-slate-500 text-xs">Mapping Atasan, IVP & MVI Account &amp; CC per User</p>
            </div>
          </div>
          <button aria-label="Tutup" onClick={onClose} className="w-8 h-8 rounded-kecil flex items-center justify-center text-slate-500 hover:text-rose-600 bg-black/5 font-bold shrink-0">
            <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {notification && (
          <div className={`mx-5 mt-3 px-4 py-3 rounded-lg text-sm font-semibold flex items-center gap-2 shrink-0 ${notification.type === 'success'
            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            : notification.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
            {notification.type === 'success' ? '✅' : notification.type === 'error' ? '❌' : 'ℹ️'} {notification.msg}
          </div>
        )}

        <div className="flex border-b border-slate-100 px-5 pt-3 gap-1 shrink-0 flex-wrap bg-slate-50/60">
          <button onClick={() => setActiveTab('atasan')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${activeTab === 'atasan' ? 'border-amber-500 text-amber-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            👨‍💼 Mapping Atasan ({Object.keys(atasanByDiv).length} divisi)
          </button>
          <button onClick={() => setActiveTab('ivp')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${activeTab === 'ivp' ? 'border-violet-500 text-violet-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            <IkonTeks nama="🔗" />IVP & MVI Account ({Object.keys(ivpByDiv).length} divisi)
          </button>
          <button onClick={() => setActiveTab('user_cc')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${activeTab === 'user_cc' ? 'border-teal-500 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            <IkonTeks nama="🏷" />CC per User ({userSupMaps.length})
          </button>
        </div>

        <div className="flex-1 overflow-y-auto flex flex-col min-h-0">

          <TabAtasan
            ATASAN_JABATAN={ATASAN_JABATAN} activeTab={activeTab} allUsers={allUsers} atasanByDiv={atasanByDiv}
            atasanDiv={atasanDiv} atasanSupId={atasanSupId} getUserById={getUserById} handleAddAtasan={handleAddAtasan}
            handleDeleteAtasan={handleDeleteAtasan} jabatanBadge={jabatanBadge} loadingData={loadingData}
            nonIvpDivisions={nonIvpDivisions} saving={saving} setAtasanDiv={setAtasanDiv} setAtasanSupId={setAtasanSupId}
            supervisorCandidates={supervisorCandidates}
          />

          <TabIVP
            activeTab={activeTab} getUserById={getUserById} handleAddIvp={handleAddIvp} handleDeleteIvp={handleDeleteIvp}
            ivpBrand={ivpBrand} ivpByDiv={ivpByDiv} ivpDiv={ivpDiv} ivpUserId={ivpUserId} ivpUsers={ivpUsers}
            loadingData={loadingData} nonIvpDivisions={nonIvpDivisions} saving={saving} setIvpBrand={setIvpBrand}
            setIvpDiv={setIvpDiv} setIvpUserId={setIvpUserId}
          />

          {activeTab === 'user_cc' && (
            <TabAturanCC
              ccEligibleUsers={ccEligibleUsers} userSupMaps={userSupMaps} selectedCCUserId={selectedCCUserId}
              setSelectedCCUserId={setSelectedCCUserId} selectedUserObj={selectedUserObj}
              selectedJabatan={selectedJabatan} autoSuggested={autoSuggested} setCcChecked={setCcChecked}
              potentialCCTargets={potentialCCTargets} ccChecked={ccChecked} handleSaveUserCC={handleSaveUserCC}
              ccSaving={ccSaving}
            />
          )}

        </div>
      </div>
    </div>
  </ModalPortal>
  );
}

