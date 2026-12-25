'use client';

import type { Dispatch, SetStateAction } from 'react';
import { Username, Paginasi } from '@/components';
import { Ikon } from '@/components/ui/Ikon';
import { labelKelompokPTS } from '@/lib/kelompok/inti';
import type { HasilPaginasi } from '@/components/index';
import { LencanaKunci, TombolBukaKunci } from './KunciLogin';
import { labelRole } from './label-role';
import { User } from '../shared';

interface TabelAkunProps {
  filteredUsers: User[];
  hal: HasilPaginasi<User>;
  kunciSampai: (username: string | null | undefined) => string | null;
  setEditDivisi: Dispatch<SetStateAction<string>>;
  setEditPtsType: Dispatch<SetStateAction<string>>;
  setEditPtsDaerah: Dispatch<SetStateAction<string>>;
  setEditOrig: Dispatch<SetStateAction<{ username: string; full_name: string; } | null>>;
  setEditAccessLevel: Dispatch<SetStateAction<'full' | 'guest'>>;
  setEditBisaDitugaskan: Dispatch<SetStateAction<boolean>>;
  setEditPimpinanAwal: Dispatch<SetStateAction<boolean>>;
  setEditingUser: Dispatch<SetStateAction<User | null>>;
  membuka: string | null;
  bukaKunci: (user: { id: string; username: string; full_name: string; }) => Promise<void>;
  handleDeleteUser: (userId: string, name: string) => void;
}

export function TabelAkun({
  filteredUsers, hal, kunciSampai, setEditDivisi, setEditPtsType, setEditPtsDaerah, setEditOrig, setEditAccessLevel,
  setEditBisaDitugaskan, setEditPimpinanAwal, setEditingUser, membuka, bukaKunci, handleDeleteUser,
}: TabelAkunProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200 text-left">
            {['Nama', 'Username', 'Role', 'Divisi', 'No. Telepon'].map(h => (
              <th key={h} className="px-3 py-2.5 text-[11px] font-bold uppercase tracking-widest text-slate-500 whitespace-nowrap">{h}</th>
            ))}
            <th className="md:sticky md:right-0 bg-slate-50 md:shadow-[-8px_0_8px_-8px_rgba(15,23,42,0.18)] px-3 py-2.5 text-[11px] font-bold uppercase tracking-widest text-slate-500 text-right whitespace-nowrap">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {filteredUsers.length === 0 ? (
            <tr><td colSpan={6} className="text-center py-10 text-slate-500 text-sm">Tidak ada akun ditemukan</td></tr>
          ) : hal.potongan.map((user, idx) => {
            const divisi = (user.role === 'superadmin' || user.role === 'admin')
              ? 'Admin / Superadmin'
              : user.role === 'team'
                ? (user.team_type ?? '—')
                : (user.sales_division || (user.team_type === 'Marketing' ? 'Marketing' : '—'));
            const rowBg = idx % 2 === 0 ? 'white' : '#fafafa';
            return (
              <tr key={user.id} className="border-b border-slate-100 hover:bg-rose-50/30 transition-colors" style={{ background: rowBg }}>
                <td className="px-3 py-2.5 font-semibold text-slate-800 min-w-32">{user.full_name}</td>
                <td className="px-3 py-2.5 text-slate-600">
                  <div className="max-w-44 truncate" title={user.username}><Username value={user.username} /></div>
                  <LencanaKunci sampai={kunciSampai(user.username)} />
                </td>
                <td className="px-3 py-2.5"><span className="px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-widest bg-slate-200 text-slate-600">{user.pimpinan ? 'Viewer' : labelRole(user.role ?? '')}</span></td>
                <td className="px-3 py-2.5 text-slate-600 min-w-24">{divisi}</td>
                <td className="px-3 py-2.5 whitespace-nowrap">
                  {user.phone_number ? <span className="text-emerald-700"><Ikon nama="📱" ukuran="1em" className="inline-block align-[-0.12em]" /> {user.phone_number}</span> : <span className="text-slate-400">—</span>}
                </td>
                <td className="md:sticky md:right-0 md:shadow-[-8px_0_8px_-8px_rgba(15,23,42,0.18)] px-3 py-2.5" style={{ background: rowBg }}>
                  <div className="flex items-center justify-end gap-1.5">
                    <button onClick={() => {
                      let d = '', p = '';
                      if (user.role === 'team') { d = 'PTS'; p = labelKelompokPTS(user.team_type ?? ''); }
                      else if (user.team_type === 'Guest') { d = 'Sales'; }
                      else if (user.team_type === 'Marketing') { d = 'Marketing'; }
                      setEditDivisi(d);
                      setEditPtsType(p);
                      setEditPtsDaerah(user.pts_daerah ?? '');
                      setEditOrig({ username: user.username, full_name: user.full_name });
                      setEditAccessLevel(user.access_level === 'full' ? 'full' : 'guest');
                      setEditBisaDitugaskan(user.bisa_ditugaskan !== false);
                      setEditPimpinanAwal(user.pimpinan === true);
                      setEditingUser(user);
                    }} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition-all">Edit</button>
                    <TombolBukaKunci tampil={!!kunciSampai(user.username)} sibuk={membuka === user.id} onClick={() => void bukaKunci(user)} />
                    <button onClick={() => handleDeleteUser(user.id, user.full_name)} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition-all">Hapus</button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {filteredUsers.length > 0 && <Paginasi {...hal} satuan="akun" />}
    </div>
  );
}
