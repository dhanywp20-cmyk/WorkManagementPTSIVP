'use client';

import { useState, useEffect, useMemo } from 'react';
import type { ReadonlyURLSearchParams } from 'next/navigation';
import { DayOfWeek, PiketRow, KegiatanEntry } from '../shared';

export interface SaringPiketParams {
  searchParams: ReadonlyURLSearchParams;
  holidays: string[];
  effectiveRows: PiketRow[];
  kegiatanList: KegiatanEntry[];
}

export function useSaringPiket({ searchParams, holidays, effectiveRows, kegiatanList }: SaringPiketParams) {
  const [search,setSearch]=useState('');
  const [filterDay,setFilterDay]=useState<DayOfWeek|''>('');

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) setSearch(q);
  }, [searchParams]);
  const [filterTamu,setFilterTamu]=useState(false);
  const [filterKebutuhan,setFilterKebutuhan]=useState<string[]>([]);
  const [filterInstansi,setFilterInstansi]=useState<string[]>([]);
  const [filterDivision,setFilterDivision]=useState<string[]>([]);
  const [filterKegiatan,setFilterKegiatan]=useState<string[]>([]);

  const cascadedRows = useMemo(() => {
    if (holidays.length === 0) return effectiveRows;
    const holidaySet = new Set(holidays);
    const savedSorted = [...effectiveRows]
      .filter(r => !r.id.startsWith('virtual-'))
      .sort((a, b) => a.day_date.localeCompare(b.day_date));
    if (savedSorted.length === 0) return effectiveRows;
    const picPool = savedSorted.map(r => ({
      pic_ivp_id: r.pic_ivp_id, pic_ivp_name: r.pic_ivp_name,
      pic_ump_id: r.pic_ump_id, pic_ump_name: r.pic_ump_name,
      pic_mvi_id: r.pic_mvi_id, pic_mvi_name: r.pic_mvi_name,
    }));
    let poolIdx = 0;
    const remapped = new Map(savedSorted.map(row => {
      if (holidaySet.has(row.day_date)) {
        return [row.id, { ...row, pic_ivp_id: null, pic_ivp_name: null, pic_ump_id: null, pic_ump_name: null, pic_mvi_id: null, pic_mvi_name: null }];
      }
      const pic = picPool[Math.min(poolIdx++, picPool.length - 1)];
      return [row.id, { ...row, ...pic }];
    }));
    return effectiveRows.map(r => remapped.get(r.id) ?? r);
  }, [effectiveRows, holidays]);

  const displayRows = cascadedRows.filter(row=>{
    const d=new Date(row.day_date+'T00:00:00');
    if(d.getDay()===0||d.getDay()===6)return false;
    if(filterDay&&row.day_of_week!==filterDay)return false;
    const rowKg=kegiatanList.filter(k=>k.piket_id===row.id);
    if(filterTamu&&!rowKg.some(k=>k.tamu_instansi))return false;
    if(filterKebutuhan.length&&!rowKg.some(k=>k.kebutuhan?.some(x=>filterKebutuhan.includes(x))))return false;
    if(filterInstansi.length&&!rowKg.some(k=>filterInstansi.includes(k.tamu_instansi??'')))return false;
    if(filterDivision.length&&!rowKg.some(k=>filterDivision.includes(k.sales_division??'')))return false;
    if(filterKegiatan.length&&!rowKg.some(k=>filterKegiatan.includes(k.jenis_kegiatan??'')))return false;
    if(search){
      const q=search.toLowerCase();
      const mp=!!(row.pic_ivp_name?.toLowerCase().includes(q)||row.pic_ump_name?.toLowerCase().includes(q)||row.pic_mvi_name?.toLowerCase().includes(q)||row.day_of_week.toLowerCase().includes(q));
      const mk=rowKg.some(k=>k.tamu_instansi?.toLowerCase().includes(q)||k.nama_sales?.toLowerCase().includes(q)||k.kebutuhan?.some(x=>x.toLowerCase().includes(q))||k.keterangan?.toLowerCase().includes(q)
        ||k.jenis_kegiatan?.toLowerCase().includes(q));
      return mp||mk;
    }
    return true;
  });

  return {
    search, setSearch, filterDay, setFilterDay, filterTamu, setFilterTamu, filterKebutuhan, setFilterKebutuhan,
    filterInstansi, setFilterInstansi, filterDivision, setFilterDivision, filterKegiatan, setFilterKegiatan,
    displayRows,
  };
}
