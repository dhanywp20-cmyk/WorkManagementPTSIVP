'use client';

import { IkonTeks, Ikon } from '@/components/ui/Ikon';
import type { HasilPeringkat, BarisPapan } from '@/lib/kuis/peringkat';
import { SectionHeader } from './SectionHeader';
import { User } from '../shared';

interface PapanPeringkatProps {
  user: User;
  pakaiDivisi: boolean;
  myRank: number;
  rankTotal: number;
  peringkat: HasilPeringkat | null;
  papan: BarisPapan[];
}

export function PapanPeringkat({ user, pakaiDivisi, myRank, rankTotal, peringkat, papan }: PapanPeringkatProps) {
  return (
    <div>
      <SectionHeader><IkonTeks nama="🏆" />Peringkat - {user.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Semua'}</SectionHeader>
      <p className="text-[11px] text-slate-600 mb-3 -mt-1 leading-relaxed bg-white/90 border border-slate-200 rounded-xl px-3 py-2 shadow-xs backdrop-blur-xs">
        Urutan: <b className="text-slate-700">skor rata-rata</b> tertinggi terlebih dahulu → bila seri,{' '}
        <b className="text-slate-700">waktu pengerjaan</b> tercepat menang → bila keduanya sama persis,
        peringkatnya <b className="text-slate-700">kembar</b> (nomor yang sama, bukan diacak).
        Peringkat dihitung ulang tiap halaman dibuka dan hasilnya selalu sama untuk data yang sama.
      </p>

      <div className={`grid grid-cols-1 ${pakaiDivisi ? 'sm:grid-cols-2' : ''} gap-3 mb-3`}>
        <div className="bg-white/90 rounded-2xl border border-slate-200 shadow-xs p-4 text-center">
          <div className="text-xl mb-0.5"><Ikon nama="🏆" ukuran="1em" className="inline-block align-[-0.12em]" /></div>
          <div className="text-lg sm:text-2xl font-black text-indigo-700">{myRank > 0 ? `#${myRank}` : '—'}</div>
          <p className="text-xs text-slate-500 mt-1">
            {rankTotal ? `dari ${rankTotal} peserta ${user.role}` : 'Belum ada data'}
          </p>
        </div>
        {pakaiDivisi && (
        <div className="bg-white/90 rounded-2xl border border-slate-200 shadow-xs p-4 text-center">
          <div className="text-xl mb-0.5"><Ikon nama="🏢" ukuran="1em" className="inline-block align-[-0.12em]" /></div>
          <div className="text-lg sm:text-2xl font-black text-indigo-700">
            {peringkat?.divisiRank ? `#${peringkat.divisiRank}` : '—'}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {peringkat?.divisi
              ? (peringkat.divisiTotal ? `dari ${peringkat.divisiTotal} peserta divisi ${peringkat.divisi}` : `Belum ada peserta lain di divisi ${peringkat.divisi}`)
              : 'Divisi belum diset di profil Anda'}
          </p>
        </div>
        )}
      </div>

      <div className="bg-white/90 rounded-2xl border border-slate-200 shadow-xs overflow-hidden overflow-x-auto">
        <table className="w-full text-sm table-zebra" style={{ minWidth: '340px' }}>
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="px-3 py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-widest w-10">#</th>
              <th className="px-3 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-widest">Nama</th>
              <th className="px-3 py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-widest">Quiz</th>
              <th className="px-3 py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-widest">Score</th>
              <th className="px-3 py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-widest" title="Rata-rata waktu pengerjaan - penentu urutan saat skor sama">Waktu</th>
              <th className="px-3 py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-widest">Lulus</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {papan.map((r, iBaris) => (
              <tr key={r.aku ? 'aku' : `b${iBaris}`}
                className={`stagger-item ${r.aku ? 'bg-indigo-50 border-l-[3px] border-indigo-400' : 'hover:bg-slate-50'} ${
                  r.disisipkan ? 'border-t-2 border-dashed border-indigo-300' : ''
                }`}>
                <td className={`px-3 py-3 text-center font-black text-sm ${r.aku ? 'text-indigo-600' : 'text-slate-500'}`}>
                  {r.belumDinilai ? '—' : r.rank === 1 ? '🥇' : r.rank === 2 ? '🥈' : r.rank === 3 ? '🥉' : r.rank}
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2">
                    {r.aku ? (
                      <>
                        <span className="font-semibold text-sm text-indigo-700">{r.nama}</span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 bg-indigo-100 text-indigo-600 rounded-full border border-indigo-200">ANDA</span>
                        {r.belumDinilai && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 bg-amber-100 text-amber-700 rounded-full border border-amber-200">BELUM DINILAI</span>
                        )}
                      </>
                    ) : (
                      <span className="font-semibold text-sm text-slate-500 select-none" style={{ filter: 'blur(4px)', userSelect: 'none' }}>
                        {r.nama}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-3 py-3 text-center text-xs font-bold text-slate-500">{r.quiz}</td>
                <td className="px-3 py-3 text-center">
                  <span className={`text-xs font-bold ${r.avg >= 80 ? 'text-emerald-700' : r.avg >= 60 ? 'text-amber-700' : 'text-rose-600'}`}>
                    {r.avg.toFixed(1)}
                  </span>
                </td>
                <td className="px-3 py-3 text-center text-xs font-semibold text-slate-500 whitespace-nowrap">
                  {r.belumDinilai || !r.avgWaktu
                    ? '—'
                    : `${Math.floor(r.avgWaktu / 60)}m ${String(r.avgWaktu % 60).padStart(2, '0')}s`}
                </td>
                <td className="px-3 py-3 text-center">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${r.lulus > 0 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                    {r.lulus}
                  </span>
                </td>
              </tr>
            ))}
            {papan.length === 0 && (
              <tr><td colSpan={5} className="text-center py-8 text-slate-500 text-sm">Belum ada data</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
