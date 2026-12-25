'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { bisaLihatSemuaTamu } from '@/lib/piket/akses';
import { hitungLingkupProject, filterLingkup } from '@/lib/proyek/lingkup';
import { namaKelompokPTS } from '@/lib/kelompok/inti';
import { pesanGalat } from '@/lib/galat/pesan';
import { PiketRow, KegiatanEntry, UserRow, toKey, addDays } from '../shared';

export interface DataPiketParams {
  currentUser: any;
  profilSiap: boolean;
  weekStart: Date;
}

export function useDataPiket({ currentUser, profilSiap, weekStart }: DataPiketParams) {
  const [rows,setRows]=useState<PiketRow[]>([]);
  const [allRows,setAllRows]=useState<PiketRow[]>([]);
  const [kegiatanList,setKegiatanList]=useState<KegiatanEntry[]>([]);
  const [ptUsers,setPtUsers]=useState<UserRow[]>([]);
  const [loading,setLoading]=useState(true);
  const [fetchError,setFetchError]=useState<string|null>(null);
  const [holidays,setHolidays]=useState<string[]>([]);

  const penggunaRef=useRef<any>(null);
  penggunaRef.current=currentUser;
  const kunciPengguna=profilSiap
    ? JSON.stringify([currentUser?.id,currentUser?.username,currentUser?.role,currentUser?.access_level,currentUser?.team_type,currentUser?.piket_akses,currentUser?.sales_division,currentUser?.is_internal_sales])
    : '';
  const mingguRef=useRef(weekStart);
  mingguRef.current=weekStart;

  const muatMinggu=useCallback(async()=>{
    const ws=mingguRef.current;
    const r=await supabase.from('piket_schedules').select('*').in('week_start',[toKey(ws),toKey(addDays(ws,7))]).order('day_date');
    if(r.error) throw r.error;
    if(toKey(mingguRef.current)===toKey(ws)) setRows((r.data||[]) as PiketRow[]);
  },[]);

  const muatRiwayat=useCallback(async()=>{
    const[aRes,hRes]=await Promise.all([
      supabase.from('piket_schedules').select('id,day_date,week_start,day_of_week,pic,pic_ivp_name,pic_ump_name,pic_mvi_name,pic_ivp_id,pic_ump_id,pic_mvi_id'),
      supabase.from('picket_holidays').select('date'),
    ]);
    if(aRes.error) throw aRes.error;
    setAllRows((aRes.data||[]) as PiketRow[]);
    if(hRes.data) setHolidays(hRes.data.map((h)=>h.date));
  },[]);

  const muatTamu=useCallback(async()=>{
    const u=penggunaRef.current;
    let kgQ = supabase.from('piket_tamu_detail').select('*').order('created_at');
    if (!bisaLihatSemuaTamu(u)) {
      const lingkup = await hitungLingkupProject(u as never);
      const batas = filterLingkup(lingkup, 'nama_sales', 'sales_division', { sertakanTanpaPemilik: true });
      if (batas) kgQ = kgQ.or(batas);
    }
    const[kgRes,plRes]=await Promise.all([kgQ, supabase.from('piket_produk_lain').select('kegiatan_id,nama,watt')]);
    if(kgRes.error) throw kgRes.error;
    const plByKg:Record<string,{nama:string;watt:number}[]>={};
    (plRes.data||[]).forEach((pl)=>{if(!pl.kegiatan_id)return;(plByKg[pl.kegiatan_id]=plByKg[pl.kegiatan_id]||[]).push({nama:pl.nama||'',watt:pl.watt||0});});
    setKegiatanList((kgRes.data as KegiatanEntry[]).map(k=>({...k,produk_lain:plByKg[k.id||'']||[]})));
  },[]);

  const muatPengguna=useCallback(async()=>{
    const uRes=await supabase.from('users').select('id,full_name,username,team_type,role').in('team_type',namaKelompokPTS()).order('full_name');
    if(uRes.error) throw uRes.error;
    setPtUsers((uRes.data||[]).filter((u)=>u.role!=='admin'&&u.role!=='superadmin') as UserRow[]);
  },[]);

  const jalankan=useCallback(async(tugas:(()=>Promise<void>)[],tampilMemuat:boolean)=>{
    if(tampilMemuat) setLoading(true);
    setFetchError(null);
    try { await Promise.all(tugas.map(t=>t())); }
    catch (err) { setFetchError(pesanGalat(err) ?? 'Gagal memuat data'); }
    if(tampilMemuat) setLoading(false);
  },[]);

  const fetchData=useCallback(()=>jalankan([muatMinggu,muatRiwayat,muatTamu,muatPengguna],false),[jalankan,muatMinggu,muatRiwayat,muatTamu,muatPengguna]);

  const sudahMuatRef=useRef('');
  useEffect(()=>{
    if(!kunciPengguna) return;
    if(sudahMuatRef.current===kunciPengguna){ void jalankan([muatMinggu],false); return; }
    sudahMuatRef.current=kunciPengguna;
    void jalankan([muatMinggu,muatRiwayat,muatTamu,muatPengguna],true);
  },[kunciPengguna,weekStart,jalankan,muatMinggu,muatRiwayat,muatTamu,muatPengguna]);

  useEffect(()=>{
    if(!kunciPengguna) return;
    const tunda:Record<string,ReturnType<typeof setTimeout>|undefined>={};
    const nanti=(k:string,tugas:(()=>Promise<void>)[])=>{ clearTimeout(tunda[k]); tunda[k]=setTimeout(()=>{ void jalankan(tugas,false); },600); };
    const ch=supabase.channel('piket-rt')
      .on('postgres_changes',{event:'*',schema:'public',table:'piket_schedules'},()=>nanti('jadwal',[muatMinggu,muatRiwayat]))
      .on('postgres_changes',{event:'*',schema:'public',table:'piket_tamu_detail'},()=>nanti('tamu',[muatTamu]))
      .subscribe();
    return()=>{ Object.values(tunda).forEach(t=>clearTimeout(t)); supabase.removeChannel(ch); };
  },[kunciPengguna,jalankan,muatMinggu,muatRiwayat,muatTamu]);

  return { rows, allRows, kegiatanList, ptUsers, loading, fetchError, setFetchError, holidays, setHolidays, fetchData };
}
