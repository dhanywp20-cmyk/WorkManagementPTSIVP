'use client';
import { useMemo, useState } from 'react';
import { AlertTriangle, CalendarPlus, ChevronLeft, ChevronRight } from 'lucide-react';
import { tanggalLokal } from '@/lib/umum/tanggal-lokal';
import { cariBentrok, selBulan, urutJam } from '@/lib/jadwal/kalender';
import { CATEGORY_CONFIG, STATUS_CONFIG, type Reminder } from '../shared';
import { useKonteksJadwal } from '../KonteksJadwal';
import { ReminderListBody } from './ReminderListBody';
import { unduhIcsJadwal } from '../data/ics-jadwal';

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const MAKS_SEL = 3;

function Acara({ r, bentrok, onBuka }: { r: Reminder; bentrok: boolean; onBuka: () => void }) {
  const warna = CATEGORY_CONFIG[r.category]?.accent ?? '#64748b';
  const batal = r.status === 'cancelled', selesai = r.status === 'done';
  return (
    <button type="button" onClick={onBuka} title={`${r.due_time || ''} ${r.project_name} · ${r.category} · ${r.assign_name || '-'} · ${STATUS_CONFIG[r.status]?.label ?? r.status}`}
      className={`flex w-full items-center gap-1 rounded-md px-1.5 py-0.5 text-left text-[11px] leading-tight transition-colors hover:brightness-95 ${
        bentrok ? 'ring-1 ring-red-400' : ''} ${batal ? 'line-through opacity-60' : ''}`}
      style={{ background: `${warna}1f`, color: '#1e293b', borderLeft: `3px solid ${warna}` }}>
      {bentrok && <AlertTriangle size={11} className="shrink-0 text-red-600" aria-label="bentrok" />}
      {r.due_time && <span className="shrink-0 font-bold tabular-nums">{r.due_time.slice(0, 5)}</span>}
      <span className={`truncate ${selesai ? 'text-slate-500' : 'font-semibold'}`}>{r.project_name}</span>
    </button>
  );
}

export function KalenderJadwal() {
  const k = useKonteksJadwal();
  const { filteredReminders, listLoading, fetchError } = k.data;
  const { calendarMonth, setCalendarMonth } = k.tampilan;
  const { setDetailReminder } = k.aksi;
  const [buka, setBuka] = useState<string | null>(null);
  const y = calendarMonth.getFullYear(), m = calendarMonth.getMonth();
  const sel = useMemo(() => selBulan(y, m), [y, m]);
  const perHari = useMemo(() => {
    const peta = new Map<string, Reminder[]>();
    for (const r of filteredReminders) peta.set(r.due_date, [...(peta.get(r.due_date) ?? []), r]);
    for (const isi of peta.values()) isi.sort(urutJam);
    return peta;
  }, [filteredReminders]);
  const bentrok = useMemo(() => cariBentrok(filteredReminders), [filteredReminders]);
  if (fetchError || listLoading) return <ReminderListBody />;
  const hariIni = tanggalLokal();
  const bulanIni = sel.filter(s => s.bulanIni);
  const jumlah = bulanIni.reduce((n, s) => n + (perHari.get(s.ds)?.length ?? 0), 0);
  const bentrokBulan = filteredReminders.filter(r => bentrok.has(r.id) && r.due_date.startsWith(`${y}-${String(m + 1).padStart(2, '0')}`));
  const aktifBulan = bulanIni.flatMap(s => perHari.get(s.ds) ?? []).filter(r => r.status === 'pending');
  const ke = (d: number) => { setBuka(null); setCalendarMonth(new Date(y, m + d, 1)); };
  return (
    <div className="p-2 sm:p-4 space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => ke(-1)} aria-label="Bulan sebelumnya" className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"><ChevronLeft size={16} /></button>
        <button type="button" onClick={() => ke(1)} aria-label="Bulan berikutnya" className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"><ChevronRight size={16} /></button>
        <h3 className="text-[15px] font-bold text-slate-800">{BULAN[m]} {y}</h3>
        <span className="text-xs font-semibold text-slate-500">{jumlah} jadwal</span>
        <button type="button" disabled={!aktifBulan.length} onClick={() => unduhIcsJadwal(aktifBulan, `Jadwal ${BULAN[m]} ${y}`)}
          title="Unduh jadwal pending bulan ini (sesuai filter) untuk Google Calendar / Outlook / kalender HP"
          className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">
          <CalendarPlus size={14} aria-hidden="true" /> .ics ({aktifBulan.length})
        </button>
        <button type="button" onClick={() => { setBuka(null); setCalendarMonth(new Date()); }} className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50">Hari ini</button>
      </div>
      {bentrokBulan.length > 0 && (
        <p className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-800">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span><b>{bentrokBulan.length} jadwal bentrok</b> bulan ini - orang yang sama punya jadwal pending di hari yang sama dengan jam berdekatan (&lt; 90 menit). Ditandai garis merah.</span>
        </p>
      )}
      <div className="grid grid-cols-7 overflow-hidden rounded-xl border border-slate-200 bg-slate-200 gap-px" role="grid" aria-label={`Kalender ${BULAN[m]} ${y}`}>
        {HARI.map(h => <div key={h} role="columnheader" className="bg-slate-50 py-1.5 text-center text-[11px] font-bold uppercase tracking-wide text-slate-500">{h}</div>)}
        {sel.map(s => {
          const isi = perHari.get(s.ds) ?? [];
          const semua = buka === s.ds, tampil = semua ? isi : isi.slice(0, MAKS_SEL);
          return (
            <div key={s.ds} role="gridcell" className={`min-h-[64px] sm:min-h-[104px] p-1 ${s.bulanIni ? 'bg-white' : 'bg-slate-50/80'}`}>
              <p className={`mb-0.5 text-right text-[11px] font-bold tabular-nums ${s.ds === hariIni ? 'text-white' : s.bulanIni ? 'text-slate-600' : 'text-slate-400'}`}>
                <span className={s.ds === hariIni ? 'inline-grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1' : ''}>{s.hari}</span>
              </p>
              <div className="hidden sm:flex flex-col gap-0.5">
                {tampil.map(r => <Acara key={r.id} r={r} bentrok={bentrok.has(r.id)} onBuka={() => setDetailReminder(r)} />)}
                {isi.length > tampil.length && (
                  <button type="button" onClick={() => setBuka(s.ds)} className="rounded px-1 text-left text-[11px] font-semibold text-slate-500 hover:bg-slate-100">+{isi.length - tampil.length} lagi</button>
                )}
              </div>
              {isi.length > 0 && (
                <button type="button" onClick={() => setBuka(semua ? null : s.ds)} aria-label={`${isi.length} jadwal tanggal ${s.hari}`}
                  className={`sm:hidden mx-auto mt-1 grid h-6 min-w-6 place-items-center rounded-full px-1 text-[11px] font-bold ${
                    isi.some(r => bentrok.has(r.id)) ? 'bg-red-600 text-white' : 'bg-indigo-100 text-indigo-700'}`}>{isi.length}</button>
              )}
            </div>
          );
        })}
      </div>
      {buka && (
        <div className="sm:hidden rounded-xl border border-slate-200 bg-white p-2 space-y-1">
          <p className="px-1 text-xs font-bold text-slate-600">{buka.split('-').reverse().join('/')}</p>
          {(perHari.get(buka) ?? []).map(r => <Acara key={r.id} r={r} bentrok={bentrok.has(r.id)} onBuka={() => setDetailReminder(r)} />)}
        </div>
      )}
    </div>
  );
}
