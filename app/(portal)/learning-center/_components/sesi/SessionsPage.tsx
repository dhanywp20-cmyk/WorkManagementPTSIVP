'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase, User, Material, Question, QuizSession, SearchInput, AppDialog, DialogState } from '../shared';
import { IkonTeks } from '@/components/ui/Ikon';
import { ModalAlihkanSesi } from './ModalAlihkanSesi';
import { DaftarSesi } from './DaftarSesi';
import { FormSesi } from './FormSesi';
import { useBuatSesi } from './useBuatSesi';
import { useAlihkanSesi } from './useAlihkanSesi';
import { useAksiSesi } from './useAksiSesi';

export function SessionsPage({ user, onViewResults }: { user: User; onViewResults?: (sessionId: string) => void }) {
  const [sessions, setSessions] = useState<QuizSession[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [teamUsers, setTeamUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [dialog, setDialog] = useState<DialogState>(null);

  const [progresSesi, setProgresSesi] = useState<Record<string, { mulai: number; submit: number }>>({});

  const load = useCallback(async () => {
    const [{ data: s }, { data: m }, { data: q }, { data: u }, { data: att }] = await Promise.all([
      supabase.from('lc_quiz_sessions').select('*').order('created_at', { ascending: false }),
      supabase.from('lc_materials').select('*').order('materi_name'),
      supabase.from('lc_questions').select('id, material_id, difficulty, batch_name, question_type'),
      supabase.from('users').select('id, full_name, username, role, jabatan, sales_division').order('full_name'),
      supabase.from('lc_quiz_attempts').select('quiz_session_id, user_id, is_submitted'),
    ]);
    setSessions((s as QuizSession[]) ?? []);
    setMaterials((m ?? []) as Material[]);
    setQuestions((q ?? []) as unknown as Question[]);
    setTeamUsers((u ?? []) as User[]);

    type BarisAtt = { quiz_session_id: string; user_id: string; is_submitted: boolean };
    const mulai: Record<string, Set<string>> = {};
    const submit: Record<string, Set<string>> = {};
    for (const a of ((att ?? []) as BarisAtt[])) {
      (mulai[a.quiz_session_id] ??= new Set()).add(a.user_id);
      if (a.is_submitted) (submit[a.quiz_session_id] ??= new Set()).add(a.user_id);
    }
    const rekap: Record<string, { mulai: number; submit: number }> = {};
    for (const id of Object.keys(mulai)) {
      rekap[id] = { mulai: mulai[id].size, submit: submit[id]?.size ?? 0 };
    }
    setProgresSesi(rekap);
  }, []);
  useEffect(() => { load(); }, [load]);

  const uniqueRoles = [...new Set(teamUsers.map(u => (u.role ?? '').toLowerCase()).filter(Boolean))].sort();

  const roleLabel: Record<string, string> = {
    admin: '🔑 Admin', superadmin: '👑 Super Admin',
    team: '👥 Team', marketing: '📣 Marketing', guest: '👤 Guest',
  };

  const uniqueDivisions = [...new Set(teamUsers.map(u => (u).sales_division).filter(Boolean))].sort();

  const {
    showForm, setShowForm, form, setForm, saving, cariAnggota, setCariAnggota, cariDivisi, setCariDivisi,
    toggleTargetUser, toggleTargetRole, toggleTargetDivision, handleCreate,
  } = useBuatSesi({ setDialog, materials, questions, teamUsers, user, load });

  const {
    cariAnggotaUlang, setCariAnggotaUlang, cariDivisiUlang, setCariDivisiUlang, showReassign, setShowReassign,
    reassignSource, reassignForm, setReassignForm, reassigning, openReassign, handleReassign,
  } = useAlihkanSesi({ setDialog, teamUsers, user, load });

  const { toggleActive, handleResend, handleDelete } = useAksiSesi({ setDialog, load, user });

  const getSessionStatus = (s: QuizSession) => {
    const now = new Date();
    if (!s.is_active) return { label: '⭕ Non-aktif', cls: 'bg-slate-100 text-slate-500 border-slate-200' };
    if (s.open_at && new Date(s.open_at) > now) return { label: '⏳ Belum Dibuka', cls: 'bg-amber-100 text-amber-700 border-amber-200' };
    if (s.close_at && new Date(s.close_at) < now) return { label: '🔒 Ditutup', cls: 'bg-rose-100 text-rose-600 border-rose-200' };
    return { label: '🟢 Aktif', cls: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
  };

  const fmtDT = (d: string) =>
    new Date(d).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const filtered = search
    ? sessions.filter(s =>
        s.session_name.toLowerCase().includes(search.toLowerCase()) ||
        s.materi_name.toLowerCase().includes(search.toLowerCase())
      )
    : sessions;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-8 py-3 sm:py-5 border-b border-slate-200 sticky top-0 z-10"
        style={{ background: '#ffffff' }}>
        <div>
          <h1 className="text-base sm:text-xl font-bold text-slate-800 tracking-tight"><IkonTeks nama="🎯" />Sesi Quiz</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Buat & kelola sesi quiz untuk team</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <SearchInput value={search} onChange={setSearch} placeholder="Cari sesi..." />
          <button data-tulis onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-all flex items-center gap-2">
            + Buat Sesi Quiz
          </button>
        </div>
      </div>
      <div className="p-4 sm:p-8 space-y-6">
        <FormSesi
          cariAnggota={cariAnggota} cariDivisi={cariDivisi} form={form} handleCreate={handleCreate} materials={materials}
          questions={questions} roleLabel={roleLabel} saving={saving} setCariAnggota={setCariAnggota}
          setCariDivisi={setCariDivisi} setForm={setForm} setShowForm={setShowForm} showForm={showForm} teamUsers={teamUsers}
          toggleTargetDivision={toggleTargetDivision} toggleTargetRole={toggleTargetRole} toggleTargetUser={toggleTargetUser}
          uniqueDivisions={uniqueDivisions} uniqueRoles={uniqueRoles}
        />

        <DaftarSesi
          filtered={filtered} fmtDT={fmtDT} getSessionStatus={getSessionStatus} handleDelete={handleDelete}
          handleResend={handleResend} onViewResults={onViewResults} openReassign={openReassign} progresSesi={progresSesi}
          search={search} showForm={showForm} teamUsers={teamUsers} toggleActive={toggleActive}
        />
      </div>
      <ModalAlihkanSesi
        cariAnggotaUlang={cariAnggotaUlang} cariDivisiUlang={cariDivisiUlang} handleReassign={handleReassign}
        reassignForm={reassignForm} reassignSource={reassignSource} reassigning={reassigning} roleLabel={roleLabel}
        setCariAnggotaUlang={setCariAnggotaUlang} setCariDivisiUlang={setCariDivisiUlang} setReassignForm={setReassignForm}
        setShowReassign={setShowReassign} showReassign={showReassign} teamUsers={teamUsers} uniqueDivisions={uniqueDivisions}
        uniqueRoles={uniqueRoles}
      />

      {dialog && <AppDialog dialog={dialog} onClose={() => setDialog(null)} />}
    </div>
  );
}
