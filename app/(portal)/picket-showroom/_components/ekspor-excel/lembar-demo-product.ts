import { bacaPicPiket, type PiketRow } from '../shared';
import { altStyle, cell, cellStyle, ctr, hdrBlue, row0, subTitleStyle, titleStyle, type Sel } from './gaya-excel';
import type { PenulisLembar } from './tipe';

export const tulisLembarDemoProduct: PenulisLembar = (XLSX, wb, { piket: sorted, kegiatan: kegiatanList, tanggalEkspor: exportDate }) => {
  const demoKg=kegiatanList.filter(k=>k.jenis_kegiatan==='Demo Product'&&k.tamu_instansi);
  const headers=['No.','Tanggal','Hari','PIC','Tamu Instansi','Nama Sales','Division','Produk','Kebutuhan'];
  const COLS=headers.length;
  const data: Sel[][]=[
    [cell('🏢 DATA DEMO PRODUCT - PIKET SHOWROOM',{...titleStyle,font:{name:'Arial',bold:true,sz:14,color:{rgb:'1E40AF'}}}),...row0(COLS-1)],
    [cell(`Total Demo: ${demoKg.length} · Export: ${exportDate}`,subTitleStyle),...row0(COLS-1)],
    row0(COLS),
    headers.map(h=>ctr(h,hdrBlue)),
  ];
  const piketMap:Record<string,PiketRow>={};
  sorted.forEach(r=>{piketMap[r.id]=r;});
  demoKg.forEach((kg,i)=>{
    const piket=piketMap[kg.piket_id];
    if(!piket)return;
    const rs=i%2===0?cellStyle:altStyle;
    const ctrStyle={...rs,alignment:{horizontal:'center',vertical:'center'}};
    const dateStr=new Date(piket.day_date+'T00:00:00').toLocaleDateString('id-ID',{day:'2-digit',month:'long',year:'numeric'});
    const picNames=bacaPicPiket(piket)?.name||'-';
    data.push([
      ctr(i+1,ctrStyle),
      cell(dateStr,rs),
      cell(piket.day_of_week,{...rs,font:{name:'Arial',sz:10,bold:true,color:{rgb:'991B1B'}}}),
      cell(picNames,rs),
      cell(kg.tamu_instansi||'-',{...rs,font:{name:'Arial',sz:10,bold:true}}),
      cell(kg.nama_sales||'-',rs),
      cell(kg.sales_division||'-',{...rs,alignment:{horizontal:'center',vertical:'center'}}),
      cell(kg.produk?.join(', ')||'-',rs),
      cell(kg.kebutuhan?.join(', ')||'-',rs),
    ]);
  });
  const ws=XLSX.utils.aoa_to_sheet(data);
  ws['!merges']=[{s:{r:0,c:0},e:{r:0,c:COLS-1}},{s:{r:1,c:0},e:{r:1,c:COLS-1}}];
  ws['!cols']=[{wch:5},{wch:24},{wch:10},{wch:22},{wch:28},{wch:20},{wch:14},{wch:26},{wch:36}];
  ws['!rows']=[{hpt:28},{hpt:18},{hpt:8},{hpt:32}];
  XLSX.utils.book_append_sheet(wb,ws,'🏢 Demo Product');
};
