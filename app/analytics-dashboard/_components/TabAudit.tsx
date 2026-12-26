'use client';

import { InlineSpinner } from '@/components/ui/LoadingScreen';
import { Ikon } from '@/components/ui/Ikon';
import { PesanGagal } from '@/components/ui/PesanGagal';
import { AKSI_AUDIT, MODUL_AUDIT, STATUS_AUDIT, labelAksiAudit, modulAudit } from './daftar-audit';
import { ACTION_STYLE } from './PanelAnalitik';
import type { AuditLog } from './useAuditLog';

const PER_HALAMAN = 30;
const TOMBOL = 'px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40';
const KOLOM = ['Waktu', 'Pengguna', 'Aksi', 'Modul', 'Target', 'Perubahan', 'Catatan'];

function fmtWaktu(d: string) {
  const w = new Date(d);
  return Number.isNaN(w.getTime()) ? '—' : w.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function TabAudit({ audit }: { audit: AuditLog }) {
  const { baris, halaman, memuat, gagal, adaLagi } = audit;
  const totalHalaman = Math.max(1, Math.ceil(baris.length / PER_HALAMAN));
  const tampil = baris.slice(halaman * PER_HALAMAN, (halaman + 1) * PER_HALAMAN);
  const disaring = audit.modul !== 'All' || audit.aksi !== 'All' || audit.cari.trim() !== '';
  return (
    <>
    <PesanGagal bagian={gagal ? ['Audit Log'] : []} adaData={false} onMuatUlang={audit.muatUlang} />
    <div className="rounded-2xl overflow-hidden"
      style={{background:'rgba(255,255,255,0.97)',border:'1px solid rgba(0,0,0,0.07)',boxShadow:'0 2px 12px rgba(0,0,0,0.06)'}}>
      <div className="flex flex-wrap items-center gap-2 px-5 py-4 border-b border-gray-100">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-widest mr-1">Audit Trail</span>
        <input className="px-3 py-1.5 rounded-lg text-base sm:text-xs border border-gray-200 bg-gray-50 outline-hidden focus:border-amber-400 focus:bg-white w-44"
          aria-label="Cari audit log" placeholder="Pengguna, target, catatan" value={audit.cari} onChange={e => audit.setCari(e.target.value)} />
        <select aria-label="Filter modul" className="px-2.5 py-1.5 rounded-lg text-base sm:text-xs border border-gray-200 bg-gray-50 outline-hidden focus:border-amber-400 cursor-pointer"
          value={audit.modul} onChange={e => audit.pilihModul(e.target.value)}>
          <option value="All">Semua modul</option>
          {MODUL_AUDIT.map(m => <option key={m.kunci} value={m.kunci}>{m.label}</option>)}
        </select>
        <select aria-label="Filter aksi" className="px-2.5 py-1.5 rounded-lg text-base sm:text-xs border border-gray-200 bg-gray-50 outline-hidden focus:border-amber-400 cursor-pointer"
          value={audit.aksi} onChange={e => audit.pilihAksi(e.target.value)}>
          <option value="All">Semua aksi</option>
          <optgroup label="Aksi">{AKSI_AUDIT.map(a => <option key={a.nilai} value={a.nilai}>{a.label}</option>)}</optgroup>
          <optgroup label="Status tiket">{STATUS_AUDIT.map(a => <option key={a} value={a}>{a}</option>)}</optgroup>
        </select>
        <button type="button" onClick={audit.muatUlang} disabled={memuat}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-60 bg-white">
          <svg aria-hidden="true" focusable="false" className={`w-3.5 h-3.5 ${memuat ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
          </svg>
          Muat ulang
        </button>
        <p className="ml-auto text-[11.5px] text-gray-500" aria-live="polite">
          {adaLagi ? `Menampilkan ${baris.length} catatan terbaru` : `${baris.length} catatan`}
        </p>
      </div>

      {memuat && !baris.length
        ? <InlineSpinner />
        : gagal ? null : tampil.length === 0
        ? <div className="flex flex-col items-center py-16 gap-2">
            <span className="text-4xl"><Ikon nama="📋" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
            <p className="text-sm text-gray-500 font-medium">{disaring ? 'Tidak ada catatan yang sesuai saringan' : 'Belum ada catatan audit'}</p>
            <p className="text-xs text-gray-500">{modulAudit('incentive')?.kunci === audit.modul ? 'Catatan modul Incentive hanya tampil untuk petugas Incentive.'
              : disaring ? 'Ubah kata pencarian, modul, atau aksi.' : 'Catatan tersimpan setiap kali data diubah di platform.'}</p>
          </div>
        : <div className="overflow-x-auto">
            <table className="w-full text-sm" style={{minWidth:750}}>
              <thead>
                <tr style={{background:'#f8fafc',borderBottom:'1px solid #e2e8f0'}}>
                  {KOLOM.map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-gray-500 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tampil.map((a, idx) => {
                  const as = ACTION_STYLE[a.action] ?? { bg:'#f1f5f9', color:'#475569', border:'#cbd5e1' };
                  const modul = modulAudit(a.module);
                  return (
                    <tr key={`${a.source}-${a.id}`} className="hover:bg-amber-50/30 transition-colors"
                      style={{borderBottom:'1px solid #f1f5f9',background:idx%2===0?'white':'#fafafa'}}>
                      <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap tabular-nums">{fmtWaktu(a.created_at)}</td>
                      <td className="px-4 py-2.5">
                        <span className="text-xs font-semibold text-gray-800">{a.user_name || '—'}</span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="inline-block max-w-[140px] truncate align-middle text-[11px] font-black px-2 py-0.5 rounded-sm whitespace-nowrap"
                          title={a.action}
                          style={{background:as.bg,color:as.color,border:`1px solid ${as.border}`}}>
                          {labelAksiAudit(a.action) || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="text-xs text-gray-600 flex items-center gap-1">
                          <Ikon nama={modul?.ikon ?? '📁'} ukuran={13} />
                          <span className="whitespace-nowrap">{modul?.label ?? a.module}</span>
                        </span>
                      </td>
                      <td className="px-4 py-2.5 max-w-[160px]">
                        <span className="text-xs text-gray-700 truncate block" title={a.target_name ?? ''}>{a.target_name || '—'}</span>
                      </td>
                      <td className="px-4 py-2.5 max-w-[180px]">
                        {(a.old_value || a.new_value)
                          ? <div className="flex items-center gap-1 flex-wrap">
                              {a.old_value && <span className="text-[11px] px-1.5 py-0.5 rounded-sm bg-red-50 text-red-600 border border-red-100 line-through">{a.old_value}</span>}
                              {a.old_value && a.new_value && <span className="text-[11px] text-gray-400">→</span>}
                              {a.new_value && <span className="text-[11px] px-1.5 py-0.5 rounded-sm bg-green-50 text-green-700 border border-green-100">{a.new_value}</span>}
                            </div>
                          : <span className="text-[11px] text-gray-400">—</span>}
                      </td>
                      <td className="px-4 py-2.5 min-w-[200px] max-w-[320px]">
                        <span className="text-[11px] text-gray-500 line-clamp-2 wrap-break-word" title={a.notes ?? ''}>{a.notes || '—'}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
      }

      {(totalHalaman > 1 || adaLagi) && !gagal && (
        <div className="flex items-center justify-between gap-3 flex-wrap px-5 py-3 border-t border-gray-100">
          <button type="button" onClick={() => audit.setHalaman(p => Math.max(0, p - 1))} disabled={halaman === 0} className={TOMBOL}>Sebelumnya</button>
          <span className="text-xs text-gray-500">
            Halaman {halaman + 1} dari {totalHalaman}
            {adaLagi && <button type="button" onClick={audit.muatLagi} disabled={memuat} className="ml-3 font-semibold text-blue-700 hover:underline disabled:opacity-50">Muat catatan yang lebih lama</button>}
          </span>
          <button type="button" onClick={() => audit.setHalaman(p => Math.min(totalHalaman - 1, p + 1))} disabled={halaman >= totalHalaman - 1} className={TOMBOL}>Berikutnya</button>
        </div>
      )}
    </div>
    </>
  );
}
