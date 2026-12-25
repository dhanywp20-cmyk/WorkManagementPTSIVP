import { bacaPicPiket, type PiketRow } from '../shared';
import { altStyle, cell, cellStyle, ctr, hdrStyle, kgStyle, row0, subTitleStyle, titleStyle, type Sel } from './gaya-excel';
import type { PenulisLembar } from './tipe';

export const tulisLembarKegiatanLain: PenulisLembar = (XLSX, wb, { piket: sorted, kegiatan: kegiatanList, tanggalEkspor: exportDate }) => {
  const lainKg=kegiatanList.filter(k=>k.jenis_kegiatan!=='Demo Product');
  const headers=['No.','Tanggal','Hari','PIC','Jenis Kegiatan','Jam Mulai','Jam Selesai','Produk','Keterangan'];
  const COLS=headers.length;
  const data: Sel[][]=[
    [cell('🔧 KEGIATAN LAIN - RnD / MAINTENANCE / SHOOTING MARKOM',{...titleStyle,font:{name:'Arial',bold:true,sz:14,color:{rgb:'7C3AED'}}}),...row0(COLS-1)],
    [cell(`Total: ${lainKg.length} kegiatan · Export: ${exportDate}`,subTitleStyle),...row0(COLS-1)],
    row0(COLS),
    headers.map(h=>ctr(h,{...hdrStyle,fill:{fgColor:{rgb:'7C3AED'},patternType:'solid'}})),
  ];
  const piketMap:Record<string,PiketRow>={};
  sorted.forEach(r=>{piketMap[r.id]=r;});
  lainKg.forEach((kg,i)=>{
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
      cell(kg.jenis_kegiatan,kgStyle(kg.jenis_kegiatan)),
      kg.jam_mulai?ctr(kg.jam_mulai,ctrStyle):cell('-',rs),
      kg.jam_selesai?ctr(kg.jam_selesai,ctrStyle):cell('-',rs),
      cell(kg.produk?.join(', ')||'-',rs),
      cell(kg.keterangan||'-',{...rs,alignment:{horizontal:'left',vertical:'center',wrapText:true}}),
    ]);
  });
  const ws=XLSX.utils.aoa_to_sheet(data);
  ws['!merges']=[{s:{r:0,c:0},e:{r:0,c:COLS-1}},{s:{r:1,c:0},e:{r:1,c:COLS-1}}];
  ws['!cols']=[{wch:5},{wch:24},{wch:10},{wch:22},{wch:18},{wch:10},{wch:10},{wch:26},{wch:44}];
  ws['!rows']=[{hpt:28},{hpt:18},{hpt:8},{hpt:32}];
  XLSX.utils.book_append_sheet(wb,ws,'🔧 Kegiatan Lain');
};
