'use client';

import { IkonTeks } from '@/components/ui/Ikon';
import type { Kelompok } from '@/lib/kelompok/dasar';
import { TEAM_LABEL, UserRow } from '../shared';
import type { KFEntry } from '../FillDetailModal';

interface FieldKegiatanLainProps {
  entry: KFEntry;
  upd: (i: number, p: Partial<KFEntry>) => void;
  idx: number;
  kelompokPTSList: Kelompok[];
  ptUsers: (UserRow & { id: string; full_name: string; })[];
  getPTSTeamLabel: (name: string) => string;
}

export function FieldKegiatanLain({ entry, upd, idx, kelompokPTSList, ptUsers, getPTSTeamLabel }: FieldKegiatanLainProps) {
  return (
    <div className="space-y-3">
      {entry.jenis_kegiatan==='RnD'&&(
        <div>
          <label className="block text-[11px] font-bold mb-1.5 tracking-widest uppercase text-slate-500"><IkonTeks nama="👥" />Team yang RnD</label>
          <div className="flex items-center gap-2">
            <select aria-label="Pilih Team" value={entry.team_rnd} onChange={e=>upd(idx,{team_rnd:e.target.value})}
              className="flex-1 rounded-xl px-3 py-2.5 text-sm outline-hidden bg-white" style={{border:'1px solid rgba(0,0,0,0.12)'}}>
              <option value="">Pilih Team</option>
              {kelompokPTSList.map(k=>{
                const anggota=ptUsers.filter(u=>u.team_type===k.nama);
                if(anggota.length===0) return null;
                return (
                  <optgroup key={k.nama} label={k.nama}>
                    {anggota.map(u=><option key={u.id} value={u.full_name}>{u.full_name}</option>)}
                  </optgroup>
                );
              })}
            </select>
            {entry.team_rnd&&(()=>{
              const teamLabel=getPTSTeamLabel(entry.team_rnd);
              const tc=teamLabel?TEAM_LABEL[teamLabel]:null;
              return tc?(
                <span className="text-[11px] font-black px-2 py-1.5 rounded-lg text-white shrink-0" style={{background:tc.dot}}>
                  {teamLabel}
                </span>
              ):null;
            })()}
          </div>
        </div>
      )}
      <div>
        <label className="block text-[11px] font-bold mb-1.5 tracking-widest uppercase text-slate-500"><IkonTeks nama="📝" />Keterangan</label>
        <textarea value={entry.keterangan} onChange={e=>upd(idx,{keterangan:e.target.value})} rows={3}
          className="w-full rounded-xl px-3 py-2.5 text-sm outline-hidden resize-none"
          style={{background:'rgba(255,255,255,0.95)',border:'1px solid rgba(0,0,0,0.12)'}} placeholder={`Keterangan ${entry.jenis_kegiatan}...`}/>
      </div>
    </div>
  );
}
