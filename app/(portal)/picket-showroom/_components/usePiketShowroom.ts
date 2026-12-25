'use client';

import { useDaftarPilihan } from '@/lib/pengaturan/daftar-pilihan';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase/klien';
import { getSession } from '@/lib/auth/sesi';
import { logAudit } from '@/lib/audit/catat';
import { hasFullAccess } from '@/lib/pengguna/wewenang';
import { bisaIsiKegiatan } from '@/lib/piket/akses';
import { PiketRow, UserRow, DAYS_OF_WEEK, getMonday, addDays, toKey, getDayDate, getRollingNameForDate, tulisPicPiket } from './shared';
import { type ConfirmState, type Notif } from '@/components';
import { exportToExcel } from './ekspor-excel';
import { useDataPiket } from './hooks/useDataPiket';
import { useSaringPiket } from './hooks/useSaringPiket';
import { useStatistikPiket } from './hooks/useStatistikPiket';

export function usePiketShowroom() {
  const daftarKegiatan = useDaftarPilihan('piket-kegiatan');
  const daftarProduk = useDaftarPilihan('piket-produk');
  const searchParams = useSearchParams();
  const [currentUser,setCurrentUser]=useState<any>(null);
  const [weekStart,setWeekStart]=useState<Date>(()=>getMonday(new Date()));
  const [showSchedule,setShowSchedule]=useState(false);
  const [showCalendar,setShowCalendar]=useState(false);
  const [fillDetail,setFillDetail]=useState<PiketRow|null>(null);
  const [viewDetail,setViewDetail]=useState<PiketRow|null>(null);
  const [summaryYear,setSummaryYear]=useState<number>(new Date().getFullYear());
  const [summaryMonth,setSummaryMonth]=useState<number|null>(null);
  const [confirmState,setConfirmState]=useState<ConfirmState|null>(null);
  const [toast,setToast]=useState<Notif|null>(null);
  const beritahu=(type:'success'|'error',msg:string)=>{ setToast({type,msg}); setTimeout(()=>setToast(null),3200); };
  const wk=toKey(weekStart);

  const [profilSiap,setProfilSiap]=useState(false);
  useEffect(()=>{
    const u=getSession<{username?:string}>();
    if(!u){ setProfilSiap(true); return; }
    setCurrentUser(u as unknown as UserRow);
    if(!u.username){ setProfilSiap(true); return; }
    supabase.from('users').select('piket_akses,piket_ubah,access_level,role,team_type').eq('username',u.username).single()
      .then(({data}:{data:{piket_akses:string|null;piket_ubah:boolean|null;access_level:string|null;role:string|null;team_type:string|null}|null})=>{
        if(data) setCurrentUser((prev: any) =>prev?{...prev,...data}:prev);
        setProfilSiap(true);
      }, ()=>setProfilSiap(true));
  },[]);
  const isAdmin=hasFullAccess(currentUser);
  const bolehIsi=bisaIsiKegiatan(currentUser);

  const { rows, allRows, kegiatanList, ptUsers, loading, fetchError, setFetchError, holidays, setHolidays, fetchData } = useDataPiket({ currentUser, profilSiap, weekStart });

  const currMondayKey=toKey(getMonday(new Date()));
  const isCurrWeek=wk===currMondayKey||toKey(addDays(weekStart,7))===currMondayKey;
  const fmtW=(ws:Date)=>`${ws.toLocaleDateString('id-ID',{day:'2-digit',month:'short'})} – ${addDays(ws,4).toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'})}`;
  const wLabel=fmtW(weekStart);
  const wLabel2=fmtW(addDays(weekStart,7));

  const effectiveRows = useMemo(()=>{
    const todayKey = toKey(new Date());
    const existingKeys = new Set(rows.map(r=>`${r.week_start}__${r.day_of_week}`));
    const virtual: PiketRow[] = [];
    [weekStart, addDays(weekStart,7)].forEach(ws=>{
      const wkKey = toKey(ws);
      DAYS_OF_WEEK.forEach((day)=>{
        if(existingKeys.has(`${wkKey}__${day}`)) return;
        const date = getDayDate(ws, day);
        const dateKey = toKey(date);
        const isPast = dateKey < todayKey;
        const name = isPast ? null : getRollingNameForDate(date, allRows, holidays);
        const u = name ? ptUsers.find(x=>x.full_name===name) : undefined;
        virtual.push({
          id: `virtual-${wkKey}-${day}`,
          week_start: wkKey,
          day_of_week: day,
          day_date: dateKey,
          ...tulisPicPiket(u ? { id: u.id, full_name: name, team_type: u.team_type } : null),
          tamu_instansi: null, kebutuhan: [],
          created_at: '', updated_at: '',
        } as PiketRow);
      });
    });
    return [...rows, ...virtual];
  }, [rows, allRows, weekStart, ptUsers, holidays]);

  const handleFillVirtual = useCallback(async(row: PiketRow)=>{
    const{error}=await supabase.from('piket_schedules').upsert({
      week_start: row.week_start,
      day_of_week: row.day_of_week,
      day_date: row.day_date,
      pic_ivp_id: row.pic_ivp_id,
      pic_ivp_name: row.pic_ivp_name,
      pic_ump_id: row.pic_ump_id,
      pic_ump_name: row.pic_ump_name,
      pic_mvi_id: row.pic_mvi_id,
      pic_mvi_name: row.pic_mvi_name,
      tamu_instansi: null, kebutuhan: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },{onConflict:'week_start,day_of_week',ignoreDuplicates:false});
    if(error){console.error('Failed to save virtual row:',error.message);return;}
    const{data}=await supabase.from('piket_schedules').select('*').eq('week_start',row.week_start).eq('day_of_week',row.day_of_week).single();
    if(data){setFillDetail(data as PiketRow);fetchData();}
  },[fetchData]);

  const handleDeleteRow = useCallback((row: PiketRow)=>{
    setConfirmState({
      message: `Hapus semua kegiatan ${row.day_of_week}?`,
      description: 'Jadwal piket tetap ada.',
      danger: true,
      confirmLabel: 'Hapus',
      onConfirm: async () => {
        const { data, error } = await supabase.from('piket_tamu_detail').delete().eq('piket_id',row.id).select('id');
        if (error || !data || data.length === 0) beritahu('error','Gagal menghapus kegiatan. Coba lagi.');
        else void logAudit({
          user_id: currentUser?.id ?? '',
          user_name: currentUser?.full_name ?? currentUser?.username ?? '',
          action: 'delete',
          module: 'picket-showroom',
          target_id: row.id,
          notes: `Hapus kegiatan ${row.day_of_week} ${row.day_date}`,
        });
        fetchData();
      },
    });
  },[fetchData, currentUser, setConfirmState]);

  const toggleHoliday = useCallback(async (date: string) => {
    if (holidays.includes(date)) {
      const { data, error } = await supabase.from('picket_holidays').delete().eq('date', date).select('date');
      if (error || !data || data.length === 0) { beritahu('error','Gagal membatalkan libur. Coba lagi.'); return; }
      setHolidays(prev => prev.filter(d => d !== date));
    } else {
      const { data, error } = await supabase.from('picket_holidays')
        .insert({ date, label: 'Libur', created_by: currentUser?.full_name ?? '' }).select('date');
      if (error || !data || data.length === 0) { beritahu('error','Gagal menandai libur. Coba lagi.'); return; }
      setHolidays(prev => [...prev, date]);
    }
  }, [holidays, currentUser]);

  const formatTime = (timeStr:string) => {
    if(!timeStr) return '';
    const [h,m] = timeStr.split(':');
    return `${h}:${m}`;
  };

  const {
    search, setSearch, filterDay, setFilterDay, filterTamu, setFilterTamu, filterKebutuhan, setFilterKebutuhan,
    filterInstansi, setFilterInstansi, filterDivision, setFilterDivision, filterKegiatan, setFilterKegiatan,
    displayRows,
  } = useSaringPiket({ searchParams, holidays, effectiveRows, kegiatanList });
  const { kPieAll, divPieAll, kgTypePie, instansiPie, produkPie } = useStatistikPiket({ allRows, kegiatanList, summaryYear, summaryMonth, daftarKegiatan, daftarProduk });

  const MONTH_NAMES=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const exportMonth=()=>{
    if(summaryMonth===null)return;
    const monthRows=allRows.filter(r=>{const d=r.day_date||'';return !!d&&parseInt(d.slice(0,4),10)===summaryYear&&parseInt(d.slice(5,7),10)===summaryMonth;});
    const ids=new Set(monthRows.map(r=>r.id));
    const monthKg=kegiatanList.filter(k=>ids.has(k.piket_id));
    exportToExcel(monthRows,monthKg,`${MONTH_NAMES[summaryMonth-1]}_${summaryYear}`);
  };
  return {
    confirmState, setConfirmState, toast, loading, rows, allRows, kegiatanList, summaryMonth,
    exportMonth, MONTH_NAMES, isAdmin, setShowSchedule, currentUser, bolehIsi, summaryYear, setSummaryYear,
    setSummaryMonth, instansiPie, filterInstansi, setFilterInstansi, kgTypePie, filterKegiatan, setFilterKegiatan, produkPie,
    kPieAll, filterKebutuhan, setFilterKebutuhan, divPieAll, filterDivision, setFilterDivision, displayRows, wLabel,
    wLabel2, isCurrWeek, setWeekStart, setShowCalendar, search, filterDay, filterTamu, setSearch,
    setFilterDay, setFilterTamu, daftarKegiatan, fetchError, setFetchError, fetchData, holidays, setViewDetail,
    setFillDetail, handleFillVirtual, handleDeleteRow, toggleHoliday, ptUsers, formatTime, showSchedule, weekStart,
    fillDetail, viewDetail, showCalendar,
  };
}
