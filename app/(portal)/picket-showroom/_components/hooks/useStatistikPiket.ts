'use client';

import { denganNilai, produkSpesifik } from '@/lib/pengaturan/daftar-pilihan';
import { PIE_COLORS, KEGIATAN_COLORS, PiketRow, KegiatanEntry } from '../shared';

export interface StatistikPiketParams {
  allRows: PiketRow[];
  kegiatanList: KegiatanEntry[];
  summaryYear: number;
  summaryMonth: number | null;
  daftarKegiatan: string[];
  daftarProduk: string[];
}

export function useStatistikPiket({ allRows, kegiatanList, summaryYear, summaryMonth, daftarKegiatan, daftarProduk }: StatistikPiketParams) {
  const piketDateMapPie:Record<string,string>={};
  allRows.forEach(r=>{piketDateMapPie[r.id]=r.day_date;});
  const filteredKgPie=kegiatanList.filter(k=>{
    const d=piketDateMapPie[k.piket_id];
    if(!d)return false;
    if(d.slice(0,4)!==String(summaryYear))return false;
    if(summaryMonth!==null&&parseInt(d.slice(5,7),10)!==summaryMonth)return false;
    return true;
  });
  const kPieAll=Object.entries(filteredKgPie.reduce((acc,k)=>{(k.kebutuhan||[]).forEach(x=>{acc[x]=(acc[x]||0)+1;});
  return acc;},{}as Record<string,number>)).sort(([,a],[,b])=>b-a).map(([label,value],i)=>({label,value,color:PIE_COLORS[i%PIE_COLORS.length]}));
  const divPieAll=Object.entries(filteredKgPie.reduce((acc,k)=>{if(k.sales_division)acc[k.sales_division]=(acc[k.sales_division]||0)+1;
  return acc;},{}as Record<string,number>)).sort(([,a],[,b])=>b-a).map(([label,value],i)=>({label,value,color:PIE_COLORS[i%PIE_COLORS.length]}));
  const kgTypePie=denganNilai(daftarKegiatan, filteredKgPie.map(k=>k.jenis_kegiatan)).map((j,i)=>({
    label:j,
    value:filteredKgPie.filter(k=>k.jenis_kegiatan===j).length,
    color:KEGIATAN_COLORS[j]||PIE_COLORS[i%PIE_COLORS.length],
  })).filter(d=>d.value>0);
  const instansiPie=Object.entries(filteredKgPie.filter(k=>k.tamu_instansi).reduce((acc,k)=>{const key=k.tamu_instansi!;
  acc[key]=(acc[key]||0)+1;
  return acc;},{}as Record<string,number>)).sort(([,a],[,b])=>b-a).map(([label,value],i)=>({label,value,color:PIE_COLORS[i%PIE_COLORS.length]}));
  const PRODUK_SPESIFIK=produkSpesifik(daftarProduk);
  const produkPie=Object.entries(filteredKgPie.reduce((acc,k)=>{
    const produk=k.produk||[];
    if(produk.includes('All Product')){
      PRODUK_SPESIFIK.forEach(p=>{acc[p]=(acc[p]||0)+1;});
    } else {
      produk.forEach(p=>{acc[p]=(acc[p]||0)+1;});
    }
    return acc;
  },{}as Record<string,number>)).sort(([,a],[,b])=>b-a).map(([label,value],i)=>({label,value,color:PIE_COLORS[i%PIE_COLORS.length]}));

  return { kPieAll, divPieAll, kgTypePie, instansiPie, produkPie };
}
