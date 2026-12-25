'use client';

import type { Dispatch, SetStateAction } from 'react';
import { IkonTeks, Ikon } from '@/components/ui/Ikon';
import { User } from '../shared';

interface PilihTargetSesiProps {
  setForm: Dispatch<SetStateAction<{
    session_name: string;
    material_id: string;
    batch_filter: string;
    question_count: number;
    timer_minutes: number;
    passing_grade: number;
    allow_retake: boolean;
    acak_soal: boolean;
    target_mode: 'all' | 'role' | 'user' | 'division';
    target_roles: string[];
    target_user_ids: string[];
    target_divisions: string[];
    open_at: string;
    close_at: string;
    session_type: 'abcd' | 'essay';
  }>>;
  form: {
    session_name: string;
    material_id: string;
    batch_filter: string;
    question_count: number;
    timer_minutes: number;
    passing_grade: number;
    allow_retake: boolean;
    acak_soal: boolean;
    target_mode: 'all' | 'role' | 'user' | 'division';
    target_roles: string[];
    target_user_ids: string[];
    target_divisions: string[];
    open_at: string;
    close_at: string;
    session_type: 'abcd' | 'essay';
  };
  uniqueRoles: string[];
  teamUsers: User[];
  toggleTargetRole: (role: string) => void;
  roleLabel: Record<string, string>;
  cariDivisi: string;
  setCariDivisi: Dispatch<SetStateAction<string>>;
  uniqueDivisions: any[];
  toggleTargetDivision: (div: string) => void;
  cariAnggota: string;
  setCariAnggota: Dispatch<SetStateAction<string>>;
  toggleTargetUser: (uid: string) => void;
}

export function PilihTargetSesi({
  setForm, form, uniqueRoles, teamUsers, toggleTargetRole, roleLabel, cariDivisi, setCariDivisi, uniqueDivisions,
  toggleTargetDivision, cariAnggota, setCariAnggota, toggleTargetUser,
}: PilihTargetSesiProps) {
  return (
    <div className="col-span-2">
      <label className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-2"><IkonTeks nama="👥" />Target Penerima Quiz</label>
      <div className="flex gap-2 mb-3 flex-wrap">
        <button type="button"
          onClick={() => setForm(p => ({ ...p, target_mode: 'all', target_roles: [], target_user_ids: [], target_divisions: [] }))}
          className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${form.target_mode === 'all'
            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
            : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'}`}>
          <IkonTeks nama="🌐" />Semua
        </button>
        <button type="button"
          onClick={() => setForm(p => ({ ...p, target_mode: 'role', target_user_ids: [], target_divisions: [] }))}
          className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${form.target_mode === 'role'
            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
            : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'}`}>
          <IkonTeks nama="🏷" />Per Role
        </button>
        <button type="button"
          onClick={() => setForm(p => ({ ...p, target_mode: 'division', target_roles: [], target_user_ids: [] }))}
          className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${form.target_mode === 'division'
            ? 'bg-orange-500 text-white border-orange-500 shadow-sm'
            : 'bg-white text-slate-600 border-slate-200 hover:border-orange-300'}`}>
          <IkonTeks nama="🏢" />Per Sales Division
        </button>
        <button type="button"
          onClick={() => setForm(p => ({ ...p, target_mode: 'user', target_roles: [], target_divisions: [] }))}
          className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${form.target_mode === 'user'
            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
            : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'}`}>
          <IkonTeks nama="👤" />Per Anggota
        </button>
      </div>

      {form.target_mode === 'all' && (
        <p className="text-xs text-slate-500 bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5 font-medium">
          <IkonTeks nama="🌐" />Quiz akan dikirim ke <strong>semua user</strong> (team, marketing, guest, dll.)
        </p>
      )}

      {form.target_mode === 'role' && (
        <div>
          <p className="text-xs text-slate-500 mb-2">Pilih role yang akan menerima quiz ini:</p>
          <div className="border border-slate-200 rounded-xl p-3 space-y-1">
            {uniqueRoles.length === 0 && <p className="text-xs text-slate-500 text-center py-3">Tidak ada role ditemukan</p>}
            {uniqueRoles.map(role => {
              const checked = form.target_roles.includes(role);
              const count = teamUsers.filter(u => (u.role ?? '').toLowerCase() === role).length;
              return (
                <label key={role} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all ${checked ? 'bg-indigo-50 border border-indigo-200' : 'hover:bg-slate-50 border border-transparent'}`}>
                  <input type="checkbox" checked={checked} onChange={() => toggleTargetRole(role)}
                    className="w-4 h-4 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-400 shrink-0" />
                  <span className="text-sm font-semibold text-slate-800 flex-1">
                    {roleLabel[role] ?? `📌 ${role.charAt(0).toUpperCase() + role.slice(1)}`}
                  </span>
                  <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full font-semibold">{count} user</span>
                </label>
              );
            })}
          </div>
          {form.target_roles.length > 0 && (
            <p className="text-xs text-indigo-600 font-semibold mt-1.5">
              ✓ {form.target_roles.length} role dipilih · {teamUsers.filter(u => form.target_roles.includes((u.role ?? '').toLowerCase())).length} user
            </p>
          )}
        </div>
      )}

      {form.target_mode === 'division' && (
        <div>
          <p className="text-xs text-slate-500 mb-2">Pilih Sales Division yang akan menerima quiz ini:</p>
          <input aria-label="Cari divisi..." value={cariDivisi} onChange={e => setCariDivisi(e.target.value)}
            placeholder="Cari divisi..."
            className="w-full mb-2 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-orange-200 focus:border-orange-400" />
          <div className="border border-slate-200 rounded-xl p-3 max-h-52 overflow-y-auto space-y-1">
            {uniqueDivisions.length === 0 && (
              <p className="text-xs text-slate-500 text-center py-3">Tidak ada sales division ditemukan. Pastikan field <code>sales_division</code> diisi di data user.</p>
            )}
            {uniqueDivisions
              .filter(div => !cariDivisi.trim()
                || form.target_divisions.includes(div)
                || div.toLowerCase().includes(cariDivisi.trim().toLowerCase()))
              .map(div => {
              const checked = form.target_divisions.includes(div);
              const count = teamUsers.filter(u => (u).sales_division === div).length;
              return (
                <label key={div} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all ${checked ? 'bg-orange-50 border border-orange-200' : 'hover:bg-slate-50 border border-transparent'}`}>
                  <input type="checkbox" checked={checked} onChange={() => toggleTargetDivision(div)}
                    className="w-4 h-4 rounded-sm border-slate-300 text-orange-700 focus:ring-orange-400 shrink-0" />
                  <div className="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center text-orange-700 text-xs font-bold shrink-0">
                    <Ikon nama="🏢" ukuran="1em" className="inline-block align-[-0.12em]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-800">{div}</p>
                  </div>
                  <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full font-semibold">{count} user</span>
                </label>
              );
            })}
          </div>
          {form.target_divisions.length > 0 && (
            <p className="text-xs text-orange-600 font-semibold mt-1.5">
              ✓ {form.target_divisions.length} divisi dipilih · {teamUsers.filter(u => form.target_divisions.includes((u).sales_division ?? '')).length} user
            </p>
          )}
        </div>
      )}

      {form.target_mode === 'user' && (
        <div>
          <p className="text-xs text-slate-500 mb-2">Pilih anggota secara individual:</p>
          <input aria-label="Cari nama, role, atau jabatan..." value={cariAnggota} onChange={e => setCariAnggota(e.target.value)}
            placeholder="Cari nama, role, atau jabatan..."
            className="w-full mb-2 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400" />
          <div className="border border-slate-200 rounded-xl p-3 max-h-52 overflow-y-auto space-y-1">
            {teamUsers.length === 0 && <p className="text-xs text-slate-500 text-center py-4">Tidak ada user ditemukan</p>}
            {(() => {
              const q = cariAnggota.trim().toLowerCase();
              const tampil = q
                ? teamUsers.filter(u =>
                    form.target_user_ids.includes(u.id) ||
                    `${u.full_name ?? ''} ${u.role ?? ''} ${u.jabatan ?? ''}`.toLowerCase().includes(q))
                : teamUsers;
              if (tampil.length === 0) {
                return <p className="text-xs text-slate-500 text-center py-4">Tidak ada yang cocok dengan &quot;{cariAnggota}&quot;</p>;
              }
              return tampil.map(u => {
              const checked = form.target_user_ids.includes(u.id);
              return (
                <label key={u.id} className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all ${checked ? 'bg-indigo-50 border border-indigo-200' : 'hover:bg-slate-50 border border-transparent'}`}>
                  <input type="checkbox" checked={checked} onChange={() => toggleTargetUser(u.id)}
                    className="w-4 h-4 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-400 shrink-0" />
                  <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-xs font-bold shrink-0">
                    {u.full_name?.[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-800 truncate">{u.full_name}</p>
                    <p className="text-[11px] text-slate-500">{u.role}{u.jabatan ? ` · ${u.jabatan}` : ''}</p>
                  </div>
                </label>
              );
              });
            })()}
          </div>
          {form.target_user_ids.length > 0 && (
            <p className="text-xs text-indigo-600 font-semibold mt-1.5">✓ {form.target_user_ids.length} anggota dipilih</p>
          )}
        </div>
      )}
    </div>
  );
}
