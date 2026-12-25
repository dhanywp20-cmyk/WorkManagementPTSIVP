'use client';

import type { Dispatch, SetStateAction } from 'react';
import { IkonTeks } from '@/components/ui/Ikon';
import { User } from '../shared';

interface BilahTabPenggunaProps {
  setActiveTab: Dispatch<SetStateAction<'org' | 'atasan' | 'ivp' | 'product' | 'user_cc' | 'divisi' | 'lingkup'>>;
  activeTab: 'org' | 'atasan' | 'ivp' | 'product' | 'user_cc' | 'divisi' | 'lingkup';
  ivpByUser: Record<string, {
    user: User | undefined;
    group: 'IVP' | 'MVI';
    maps: {
      id: string;
      sales_division: string;
      ivp_id: string;
      brand_type?: string | null;
    }[];
  }>;
  prodTeamMaps: { id: string; product_type: string; team_types: string[]; }[];
}

export function BilahTabPengguna({ setActiveTab, activeTab, ivpByUser, prodTeamMaps }: BilahTabPenggunaProps) {
  return (
    <div className="flex border-b border-slate-100 px-5 pt-3 gap-1 shrink-0 flex-wrap bg-slate-50/60">
      <button onClick={() => setActiveTab('org')} className={`px-4 py-2 text-xs font-bold border-b-2 transition-all ${activeTab === 'org' ? 'border-emerald-500 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
        <IkonTeks nama="🏛" />Struktur Organisasi
      </button>
      <button
        onClick={() => setActiveTab('atasan')}
        className={`px-4 py-2 text-xs font-bold border-b-2 transition-all ${activeTab === 'atasan' || activeTab === 'user_cc' ? 'border-amber-500 text-amber-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
      >
        👨‍💼 Atasan & CC
      </button>
      <button onClick={() => setActiveTab('ivp')} className={`px-4 py-2 text-xs font-bold border-b-2 transition-all ${activeTab === 'ivp' ? 'border-violet-500 text-violet-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
        <IkonTeks nama="🔗" />IVP & MVI Account ({Object.keys(ivpByUser).length} orang)
      </button>
      <button
        onClick={() => setActiveTab('product')}
        className={`px-4 py-2 text-xs font-bold border-b-2 transition-all ${activeTab === 'product' ? 'border-rose-500 text-rose-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
      >
        <IkonTeks nama="🎯" />Routing Tipe ({prodTeamMaps.length})
      </button>
      <button onClick={() => setActiveTab('divisi')} className={`px-4 py-2 text-xs font-bold border-b-2 transition-all ${activeTab === 'divisi' ? 'border-teal-500 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
        <IkonTeks nama="🏷" />Divisi Sales
      </button>
      <button
        onClick={() => setActiveTab('lingkup')}
        className={`px-4 py-2 text-xs font-bold border-b-2 transition-all ${activeTab === 'lingkup' ? 'border-teal-500 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
      >
        <IkonTeks nama="🧭" />Lingkup Manager
      </button>
    </div>
  );
}
