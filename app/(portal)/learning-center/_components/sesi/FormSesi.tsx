'use client';

import type { Dispatch, SetStateAction } from 'react';
import { IkonTeks } from '@/components/ui/Ikon';
import { User, Material, Question } from '../shared';
import { PilihTargetSesi } from './PilihTargetSesi';

export interface FormSesiProps {
  cariAnggota: string;
  cariDivisi: string;
  form: {
    session_name: string;
    material_id: string;
    batch_filter: string;
    question_count: number;
    timer_minutes: number;
    passing_grade: number;
    allow_retake: boolean;
    acak_soal: boolean;
    target_mode: "all" | "role" | "user" | "division";
    target_roles: string[];
    target_user_ids: string[];
    target_divisions: string[];
    open_at: string;
    close_at: string;
    session_type: "abcd" | "essay";
  };
  handleCreate: () => Promise<void>;
  materials: Material[];
  questions: Question[];
  roleLabel: Record<string, string>;
  saving: boolean;
  setCariAnggota: Dispatch<SetStateAction<string>>;
  setCariDivisi: Dispatch<SetStateAction<string>>;
  setForm: Dispatch<SetStateAction<{
    session_name: string;
    material_id: string;
    batch_filter: string;
    question_count: number;
    timer_minutes: number;
    passing_grade: number;
    allow_retake: boolean;
    acak_soal: boolean;
    target_mode: "all" | "role" | "user" | "division";
    target_roles: string[];
    target_user_ids: string[];
    target_divisions: string[];
    open_at: string;
    close_at: string;
    session_type: "abcd" | "essay";
  }>>;
  setShowForm: Dispatch<SetStateAction<boolean>>;
  showForm: boolean;
  teamUsers: User[];
  toggleTargetDivision: (div: string) => void;
  toggleTargetRole: (role: string) => void;
  toggleTargetUser: (uid: string) => void;
  uniqueDivisions: any[];
  uniqueRoles: string[];
}

export function FormSesi({
  cariAnggota, cariDivisi, form, handleCreate, materials, questions, roleLabel, saving, setCariAnggota, setCariDivisi, setForm,
  setShowForm, showForm, teamUsers, toggleTargetDivision, toggleTargetRole, toggleTargetUser, uniqueDivisions, uniqueRoles,
}: FormSesiProps) {
  return (
    <>
      {showForm && (
        <div className="rounded-2xl border border-emerald-100 shadow-lg p-6" style={{ background: '#ffffff' }}>
          <h3 className="font-bold text-slate-800 mb-5"><IkonTeks nama="📋" />Form Sesi Quiz Baru</h3>
          <div className="flex items-center gap-2 mb-5">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-widest mr-1">Tipe Sesi</span>
            {(['abcd', 'essay'] as const).map(t => (
              <button key={t} type="button"
                onClick={() => setForm(p => ({ ...p, session_type: t, material_id: '', batch_filter: '' }))}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg border transition-all ${form.session_type === t ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-500 border-slate-200 hover:bg-emerald-50'}`}>
                {t === 'abcd' ? '🔤 Pilihan Ganda (ABCD)' : '📝 Essay'}
              </button>
            ))}
            <span className="text-[11px] text-slate-500 ml-1">Sesi essay hanya bisa berisi soal essay, tidak dicampur ABCD.</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label htmlFor="belajar-nama-sesi" className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-1.5">Nama Sesi *</label>
              <input id="belajar-nama-sesi" value={form.session_name} onChange={e => setForm(p => ({ ...p, session_name: e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-hidden focus:border-emerald-400"
                placeholder="contoh: Quiz Microvision - Batch 1 - Mei 2026" />
            </div>
            <div>
              <label htmlFor="belajar-materi" className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-1.5">Materi *</label>
              <select id="belajar-materi" value={form.material_id}
                onChange={e => setForm(p => ({ ...p, material_id: e.target.value, batch_filter: '' }))}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-hidden focus:border-emerald-400 bg-white">
                <option value="">-- Pilih Materi --</option>
                {materials.map(m => {
                  const total = questions.filter(q => q.material_id === m.id && ((q).question_type ?? 'abcd') === form.session_type).length;
                  const batches = [...new Set(questions.filter(q => q.material_id === m.id && (q).batch_name && ((q).question_type ?? 'abcd') === form.session_type).map(q => (q).batch_name))];
                  return (
                    <option key={m.id} value={m.id} disabled={total === 0}>
                      {m.materi_name} ({total} soal {form.session_type === 'essay' ? 'essay' : 'ABCD'}{batches.length > 0 ? `, ${batches.length} grup` : ''})
                    </option>
                  );
                })}
              </select>
            </div>
            {(() => {
              if (!form.material_id) return null;
              const batches = [...new Set(
                questions.filter(q => q.material_id === form.material_id && (q).batch_name && ((q).question_type ?? 'abcd') === form.session_type)
                  .map(q => (q).batch_name as string)
              )].sort();
              if (batches.length === 0) return null;
              return (
                <div>
                  <label htmlFor="belajar-grup-batch-soal" className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-1.5">
                    Grup / Batch Soal
                    <span className="ml-1.5 text-[11px] font-normal text-slate-500 normal-case tracking-normal">Optional</span>
                  </label>
                  <select id="belajar-grup-batch-soal"
                    value={form.batch_filter}
                    onChange={e => setForm(p => ({ ...p, batch_filter: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-hidden focus:border-emerald-400 bg-white"
                  >
                    <option value="">-- Semua Grup ({questions.filter(q => q.material_id === form.material_id && ((q).question_type ?? 'abcd') === form.session_type).length} soal dicampur) --</option>
                    {batches.map(b => {
                      const count = questions.filter(q => q.material_id === form.material_id && (q).batch_name === b && ((q).question_type ?? 'abcd') === form.session_type).length;
                      return <option key={b} value={b}>📌 {b} ({count} soal)</option>;
                    })}
                  </select>
                  {form.batch_filter && (
                    <p className="text-[11px] text-emerald-700 font-semibold mt-1.5">
                      ✓ Hanya soal dari grup <strong>"{form.batch_filter}"</strong> yang akan dipakai
                    </p>
                  )}
                </div>
              );
            })()}
            <div>
              <label htmlFor="belajar-jumlah-soal" className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-1.5">Jumlah Soal</label>
              <input id="belajar-jumlah-soal" type="number" min={1} max={100} value={form.question_count}
                onChange={e => setForm(p => ({ ...p, question_count: +e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-hidden focus:border-emerald-400" />
            </div>
            <div>
              <label htmlFor="belajar-timer-menit-0-tanpa" className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-1.5">Timer (menit, 0 = tanpa timer)</label>
              <input id="belajar-timer-menit-0-tanpa" type="number" min={0} value={form.timer_minutes}
                onChange={e => setForm(p => ({ ...p, timer_minutes: +e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-hidden focus:border-emerald-400" />
            </div>
            <div>
              <label htmlFor="belajar-passing-grade" className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-1.5">Passing Grade (%)</label>
              <input id="belajar-passing-grade" type="number" min={0} max={100} value={form.passing_grade}
                onChange={e => setForm(p => ({ ...p, passing_grade: +e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-hidden focus:border-emerald-400" />
            </div>
            <div>
              <label htmlFor="belajar-waktu-dibuka" className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-1.5"><IkonTeks nama="⏰" />Waktu Dibuka</label>
              <input id="belajar-waktu-dibuka" type="datetime-local" value={form.open_at} onChange={e => setForm(p => ({ ...p, open_at: e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-hidden focus:border-emerald-400" />
              <p className="text-[11px] text-slate-500 mt-1">Kosongkan = langsung aktif sekarang</p>
            </div>
            <div>
              <label htmlFor="belajar-waktu-ditutup" className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-1.5"><IkonTeks nama="🔒" />Waktu Ditutup</label>
              <input id="belajar-waktu-ditutup" type="datetime-local" value={form.close_at} onChange={e => setForm(p => ({ ...p, close_at: e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-hidden focus:border-emerald-400" />
              <p className="text-[11px] text-slate-500 mt-1">Kosongkan = tidak ada batas waktu</p>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.allow_retake} onChange={e => setForm(p => ({ ...p, allow_retake: e.target.checked }))}
                  className="w-4 h-4 rounded-sm border-slate-300 text-emerald-700 focus:ring-emerald-400" />
                <span className="text-sm font-medium text-slate-700">Boleh Retake</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.acak_soal} onChange={e => setForm(p => ({ ...p, acak_soal: e.target.checked }))}
                  className="w-4 h-4 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-400" />
                <span className="text-sm font-medium text-slate-700"><IkonTeks nama="🔀" />Acak Urutan Soal</span>
                <span className="text-[11px] text-slate-500">(beda tiap peserta)</span>
              </label>
            </div>
            <PilihTargetSesi
              setForm={setForm} form={form} uniqueRoles={uniqueRoles} teamUsers={teamUsers}
              toggleTargetRole={toggleTargetRole} roleLabel={roleLabel} cariDivisi={cariDivisi}
              setCariDivisi={setCariDivisi} uniqueDivisions={uniqueDivisions}
              toggleTargetDivision={toggleTargetDivision} cariAnggota={cariAnggota} setCariAnggota={setCariAnggota}
              toggleTargetUser={toggleTargetUser}
            />
          </div>
          <div className="flex gap-3 mt-5">
            <button onClick={handleCreate} disabled={saving}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl shadow-sm transition-all disabled:opacity-60">
              {saving ? 'Membuat...' : '🎯 Buat Sesi Quiz'}
            </button>
            <button onClick={() => setShowForm(false)}
              className="px-5 py-2.5 bg-slate-100 text-slate-600 text-sm font-semibold rounded-xl hover:bg-slate-200 transition-all">Batal</button>
          </div>
        </div>
      )}
    </>
  );
}
