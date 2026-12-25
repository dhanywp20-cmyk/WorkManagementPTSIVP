import { labelKelompokPTS } from '@/lib/kelompok/inti';
import { bacaPicPiket } from '../shared';
import { altStyle, cell, cellStyle, ctr, hdrStyle, kgStyle, picStyle, row0, subTitleStyle, titleStyle, type Sel } from './gaya-excel';
import type { PenulisLembar } from './tipe';

export const tulisLembarJadwal: PenulisLembar = (XLSX, wb, { piket: sorted, kegiatan: kegiatanList, tanggalEkspor: exportDate }) => {
  const headers=['No.','Tanggal','Hari','PIC','Team PIC','Jenis Kegiatan','Jam Mulai','Jam Selesai','Produk','Tamu Instansi','Nama Sales','Division Sales','Kebutuhan','Keterangan','Diedit Oleh'];
  const COLS=headers.length;
  const data: Sel[][]=[
    [cell('📋 DATA JADWAL PIKET SHOWROOM',{...titleStyle,font:{name:'Arial',bold:true,sz:14,color:{rgb:'991B1B'}}}),...row0(COLS-1)],
    [cell(`Total: ${sorted.length} hari piket · ${kegiatanList.length} kegiatan · Export: ${exportDate}`,subTitleStyle),...row0(COLS-1)],
    row0(COLS),
    headers.map(h=>ctr(h,hdrStyle)),
  ];
  let rowIdx=0;
  sorted.forEach(piket=>{
    const kgs=kegiatanList.filter(k=>k.piket_id===piket.id);
    const toR=kgs.length>0?kgs:[null];
    const dateObj=new Date(piket.day_date+'T00:00:00');
    const dateStr=dateObj.toLocaleDateString('id-ID',{day:'2-digit',month:'long',year:'numeric'});
    const picInfoRow=bacaPicPiket(piket);
    const picNames=picInfoRow?.name||'-';
    const teamKey=picInfoRow?(labelKelompokPTS(picInfoRow.team_type)||picInfoRow.team_type):'';
    const picTeams=teamKey||'-';
    toR.forEach((kg,_ki)=>{
      const rs = rowIdx%2===0?cellStyle:altStyle;
      const ctrStyle = {...rs,alignment:{horizontal:'center',vertical:'center'}};
      data.push([
        ctr(rowIdx+1,ctrStyle),
        cell(dateStr,rs),
        cell(piket.day_of_week,{...rs,font:{name:'Arial',sz:10,bold:true,color:{rgb:'991B1B'}}}),
        cell(picNames,picStyle(teamKey,rs)),
        cell(picTeams,{...rs,font:{name:'Arial',sz:9,color:{rgb:'6B7280'}}}),
        kg ? cell(kg.jenis_kegiatan,kgStyle(kg.jenis_kegiatan)) : cell('-',rs),
        kg?.jam_mulai ? ctr(kg.jam_mulai,ctrStyle) : cell('-',rs),
        kg?.jam_selesai ? ctr(kg.jam_selesai,ctrStyle) : cell('-',rs),
        cell(kg?.produk?.join(', ')||'-',rs),
        cell(kg?.tamu_instansi||'-',rs),
        cell(kg?.nama_sales||'-',rs),
        cell(kg?.sales_division||'-',rs),
        cell(kg?.kebutuhan?.join(', ')||'-',rs),
        cell(kg?.keterangan||'-',{...rs,alignment:{horizontal:'left',vertical:'center',wrapText:true}}),
        cell((kg)?.edited_by_name||'-',{...rs,font:{name:'Arial',sz:9,color:{rgb:'6B7280'}}}),
      ]);
      rowIdx++;
    });
  });
  const ws=XLSX.utils.aoa_to_sheet(data);
  ws['!merges']=[{s:{r:0,c:0},e:{r:0,c:COLS-1}},{s:{r:1,c:0},e:{r:1,c:COLS-1}}];
  ws['!cols']=[{wch:5},{wch:24},{wch:10},{wch:22},{wch:14},{wch:18},{wch:10},{wch:10},{wch:26},{wch:26},{wch:20},{wch:14},{wch:32},{wch:36},{wch:20}];
  ws['!rows']=[{hpt:28},{hpt:18},{hpt:8},{hpt:32}];
  XLSX.utils.book_append_sheet(wb,ws,'📋 Jadwal Piket');
};
