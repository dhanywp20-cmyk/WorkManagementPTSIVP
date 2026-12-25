'use client';
import type { TablesUpdate } from '@/types/database';
import { useDaftarPilihan } from '@/lib/pengaturan/daftar-pilihan';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { useDivisiSales } from '@/lib/merek/inti';
import { ModalPortal, ConfirmDialog, type ConfirmState } from '@/components';
import { PiketRow, KegiatanEntry, JenisKegiatan, UserRow, ProdukLain, DAY_COLOR } from './shared';
import { useKelompokPTS, namaKelompokPTS, labelKelompokPTS } from '@/lib/kelompok/inti';
import { IkonTeks } from '@/components/ui/Ikon';
import { InlineSpinner } from '@/components/ui/LoadingScreen';
import { KartuKegiatan } from './isian/KartuKegiatan';

export interface KFEntry {
  id?:string; jenis_kegiatan:JenisKegiatan; jam_mulai:string; jam_selesai:string; produk:string[];
  produk_lain:ProdukLain[];
  tamu_instansi:string; nama_sales:string; sales_division:string; kebutuhan:string[]; keterangan:string;
  team_rnd:string;
}
const emptyKF=():KFEntry=>({jenis_kegiatan:'Demo Product',jam_mulai:'09:00',jam_selesai:'10:00',produk:[],produk_lain:[],tamu_instansi:'',nama_sales:'',sales_division:'',kebutuhan:[],keterangan:'',team_rnd:''});

export function FillDetailModal({row,onClose,onSaved,currentUser}:{row:PiketRow;onClose:()=>void;onSaved:()=>void;currentUser?:any}) {
  const daftarKegiatan = useDaftarPilihan('piket-kegiatan');
  const daftarProduk = useDaftarPilihan('piket-produk');
  const daftarKebutuhan = useDaftarPilihan('piket-kebutuhan');
  const kelompokPTSList = useKelompokPTS();
  const daftarDivisi = useDivisiSales();
  const [entries,setEntries]=useState<KFEntry[]>([emptyKF()]);
  const [loadingE,setLoadingE]=useState(true);
  const [ptUsers,setPtUsers]=useState<(UserRow&{id:string;full_name:string})[]>([]);
  const [saving,setSaving]=useState(false);
  const [toast,setToast]=useState<{type:'success'|'error';msg:string}|null>(null);
  const [dirty,setDirty]=useState(false);
  const [confirmState,setConfirmState]=useState<ConfirmState|null>(null);
  const requestClose=()=>{
    if(!dirty){onClose();return;}
    setConfirmState({message:'Ada isian yang belum disimpan.',description:'Yakin mau menutup tanpa menyimpan?',danger:true,confirmLabel:'Tutup',onConfirm:onClose});
  };
  const dc=DAY_COLOR[row.day_of_week];
  const notify=(type:'success'|'error',msg:string)=>{setToast({type,msg});setTimeout(()=>setToast(null),3500);};

  useEffect(()=>{
    (async()=>{
      setLoadingE(true);
      const[detailRes,usersRes,plRes]=await Promise.all([
        supabase.from('piket_tamu_detail').select('*').eq('piket_id',row.id).order('created_at'),
        supabase.from('users').select('id,full_name,team_type,role').in('team_type',namaKelompokPTS()).order('full_name'),
        supabase.from('piket_produk_lain').select('kegiatan_id,nama,watt').eq('piket_id',row.id),
      ]);
      const plByKg:Record<string,ProdukLain[]>={};
      (plRes.data||[]).forEach((pl)=>{if(!pl.kegiatan_id)return;(plByKg[pl.kegiatan_id]=plByKg[pl.kegiatan_id]||[]).push({nama:pl.nama||'',watt:pl.watt||0});});
      if(detailRes.data&&detailRes.data.length>0){
        setEntries((detailRes.data as KegiatanEntry[]).map(d=>({
          id:d.id,jenis_kegiatan:d.jenis_kegiatan||'Demo Product',
          jam_mulai:d.jam_mulai||'09:00',jam_selesai:d.jam_selesai||'10:00',produk:d.produk||[],
          produk_lain:plByKg[d.id||'']||[],
          tamu_instansi:d.tamu_instansi||'',nama_sales:d.nama_sales||'',sales_division:d.sales_division||'',
          kebutuhan:d.kebutuhan||[],keterangan:d.keterangan||'',
          team_rnd:(d as any).team_rnd||'',
        })));
      }
      if(usersRes.data)setPtUsers(usersRes.data.filter((u)=>u.role!=='admin'&&u.role!=='superadmin') as any[]);
      setLoadingE(false);
    })();
  },[row.id]);

  const upd=(i:number,p:Partial<KFEntry>)=>{setDirty(true);setEntries(prev=>prev.map((e,x)=>x===i?{...e,...p}:e));};
  const toggleK=(i:number,k:string)=>{setDirty(true);setEntries(prev=>prev.map((e,x)=>x===i?{...e,kebutuhan:e.kebutuhan.includes(k)?e.kebutuhan.filter(v=>v!==k):[...e.kebutuhan,k]}:e));};
  const toggleP=(i:number,p:string)=>{
    setDirty(true);
    if(p==='All Product') setEntries(prev=>prev.map((e,x)=>x===i?{...e,produk:e.produk.includes('All Product')?[]:['All Product']}:e));
    else setEntries(prev=>prev.map((e,x)=>{if(x!==i)return e;const wo=e.produk.filter(v=>v!=='All Product');return{...e,produk:wo.includes(p)?wo.filter(v=>v!==p):[...wo,p]};}));
  };
  const addProdukLain=(i:number)=>{setDirty(true);setEntries(prev=>prev.map((e,x)=>x===i?{...e,produk_lain:[...e.produk_lain,{nama:'',watt:0}]}:e));};
  const updProdukLain=(i:number,j:number,p:Partial<ProdukLain>)=>{setDirty(true);setEntries(prev=>prev.map((e,x)=>x===i?{...e,produk_lain:e.produk_lain.map((pl,y)=>y===j?{...pl,...p}:pl)}:e));};
  const rmProdukLain=(i:number,j:number)=>{setDirty(true);setEntries(prev=>prev.map((e,x)=>x===i?{...e,produk_lain:e.produk_lain.filter((_,y)=>y!==j)}:e));};

  const getPTSTeamLabel=(name:string)=>{
    const u=ptUsers.find(x=>x.full_name===name);
    const tt=u?.team_type||'';
    return tt?labelKelompokPTS(tt):'';
  };

  const handleSave=async()=>{
    setSaving(true);
    try{
      const{count:jumlahSebelum}=await supabase.from('piket_tamu_detail')
        .select('id',{count:'exact',head:true}).eq('piket_id',row.id);
      const{data:terhapus,error:delErr}=await supabase.from('piket_tamu_detail').delete().eq('piket_id',row.id).select('id');
      if(delErr) throw delErr;
      if((jumlahSebelum??0)>0&&(terhapus?.length??0)<(jumlahSebelum??0)){
        throw new Error('Data lama gagal dibersihkan sepenuhnya (kemungkinan ditolak akses). Tidak disimpan ulang supaya tidak dobel - coba lagi atau hubungi admin.');
      }
      const editedByName=currentUser?.full_name||null;
      const now=new Date().toISOString();
      const newId=()=>(typeof crypto!=='undefined'&&crypto.randomUUID)?crypto.randomUUID():`kg-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const withId=entries.filter(e=>e.jenis_kegiatan).map(e=>({kgId:newId(),e}));
      const ins=withId.map(({kgId,e})=>({
        id:kgId,piket_id:row.id,jenis_kegiatan:e.jenis_kegiatan,
        jam_mulai:e.jam_mulai||null,jam_selesai:e.jam_selesai||null,produk:e.produk,
        tamu_instansi:e.jenis_kegiatan==='Demo Product'?(e.tamu_instansi||null):null,
        nama_sales:e.jenis_kegiatan==='Demo Product'?(e.nama_sales||null):null,
        sales_division:e.jenis_kegiatan==='Demo Product'?(e.sales_division||null):null,
        kebutuhan:e.jenis_kegiatan==='Demo Product'?e.kebutuhan:[],
        keterangan:e.jenis_kegiatan!=='Demo Product'?(e.keterangan||null):null,
        team_rnd:e.jenis_kegiatan==='RnD'?(e.team_rnd||null):null,
        created_at:now,
        updated_at:now,
        edited_by_name:editedByName,
      }));
      if(ins.length>0){const{error}=await supabase.from('piket_tamu_detail').insert(ins);if(error)throw error;}
      const plRows=withId.flatMap(({kgId,e})=>
        (e.produk_lain||[]).filter(x=>x.nama.trim()!==''||(x.watt||0)>0)
          .map(pl=>({kegiatan_id:kgId,piket_id:row.id,nama:pl.nama.trim(),watt:pl.watt||0}))
      );
      if(plRows.length>0){const{error:plErr}=await supabase.from('piket_produk_lain').insert(plRows);if(plErr)console.warn('Gagal simpan produk_lain:',plErr.message);}
      const fd=ins.find(e=>e.jenis_kegiatan==='Demo Product');

      const updatePayload: TablesUpdate<'piket_schedules'> = {
        tamu_instansi:fd?.tamu_instansi||null,
        kebutuhan:fd?.kebutuhan||[],
        updated_at:now,
      };
      if(editedByName) updatePayload.edited_by_name=editedByName;

      const{error:upErr}=await supabase.from('piket_schedules').update(updatePayload).eq('id',row.id);
      if(upErr) console.warn('Gagal update piket_schedules:',upErr.message);

      notify('success','Data tersimpan.');
      setTimeout(()=>{onSaved();onClose();},700);
    }catch(e:any){notify('error','Gagal: '+e.message);}
    setSaving(false);
  };

  return(
  <ModalPortal>
    <div
      role="dialog"
      aria-modal="true"
      style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
      className="fixed inset-0 flex items-center justify-center z-1100 p-4"
      onClick={e=>{if(e.target===e.currentTarget)requestClose();}}
    >
      <div className="bg-white rounded-kartu shadow-modal w-full max-w-2xl my-4 flex flex-col" style={{animation:'scale-in 0.25s ease-out',border:`1.5px solid ${dc.accent}40`,maxHeight:'96dvh'}}>
        <div className="px-6 py-5 bg-white border-b border-slate-100 text-slate-800 rounded-t-2xl shrink-0 relative">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-0.5">Hari Piket</p>
            <h2 className="text-lg font-bold text-slate-800"><IkonTeks nama="✍" />Detail Piket - {row.day_of_week}</h2>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mt-1.5 mb-0.5">Tanggal · PIC</p>
            <p className="text-slate-600 text-xs">{new Date(row.day_date+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})} · {[row.pic_ivp_name,row.pic_ump_name,row.pic_mvi_name].filter(Boolean).join(' / ')||'Belum ada PIC'}</p>
          </div>
          <button aria-label="Tutup" onClick={requestClose} className="absolute top-3 right-3 w-8 h-8 rounded-kecil bg-black/5 text-slate-500 hover:text-rose-600 flex items-center justify-center font-bold text-sm">✕</button>
        </div>
        {toast&&<div className={`mx-5 mt-4 px-4 py-3 rounded-xl text-sm font-semibold flex gap-2 shrink-0 ${toast.type==='success'?'bg-emerald-50 text-emerald-700 border border-emerald-200':'bg-red-50 text-red-700 border border-red-200'}`}>
          <span>{toast.type==='success'?'✅':'❌'}</span>
          <span>{toast.msg}</span>
        </div>}
        <div className="p-6 space-y-5 overflow-y-auto flex-1 min-h-0">
          {loadingE?<InlineSpinner className="py-10" />
          :entries.map((entry,idx)=>(
            <KartuKegiatan key={idx}
              idx={idx} dc={dc} entries={entries} setDirty={setDirty} setEntries={setEntries} entry={entry} upd={upd}
              daftarKegiatan={daftarKegiatan} daftarProduk={daftarProduk} toggleP={toggleP}
              updProdukLain={updProdukLain} rmProdukLain={rmProdukLain} addProdukLain={addProdukLain}
              daftarDivisi={daftarDivisi} daftarKebutuhan={daftarKebutuhan} toggleK={toggleK}
              kelompokPTSList={kelompokPTSList} ptUsers={ptUsers} getPTSTeamLabel={getPTSTeamLabel}
            />
          ))}
          {!loadingE&&(
            <button onClick={()=>{setDirty(true);setEntries(p=>[...p,emptyKF()]);}}
              className="w-full py-3 rounded-2xl border-2 border-dashed text-sm font-bold flex items-center justify-center gap-2"
              style={{borderColor:`${dc.accent}60`,color:dc.accent,background:`${dc.accent}08`}}>
              <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
              Tambah Kegiatan Lain
            </button>
          )}
        </div>
        <div className="px-6 pb-6 pt-3 flex gap-3 shrink-0 border-t border-gray-100">
          <button onClick={requestClose} className="flex-1 py-3 rounded-xl font-semibold text-sm" style={{background:'rgba(255,255,255,0.95)',color:'#64748b',border:'1px solid rgba(0,0,0,0.12)'}}>Batal</button>
          <button onClick={handleSave} disabled={saving||loadingE}
            className="flex-1 text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:scale-[1.02] disabled:opacity-60"
            style={{background:dc.grad,boxShadow:`0 4px 14px ${dc.accent}35`}}>
            {saving&&<div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>}<IkonTeks nama="💾" />Simpan Detail
          </button>
        </div>
      </div>
    </div>
    <ConfirmDialog state={confirmState} onCancel={()=>setConfirmState(null)}/>
  </ModalPortal>
  );
}
