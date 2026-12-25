import { daftarPilihan, denganNilai, produkSpesifik } from '@/lib/pengaturan/daftar-pilihan';
import { bacaPicPiket, type KegiatanEntry } from '../shared';
import {
  barisSeling, boldBorder, cell, ctr, empty, hdrBlue, hdrStyle, kgColorMap, rataTengah, row0, secHdr, secHdrBlue2, secHdrGreen, secHdrPurple,
  subTitleStyle, titleStyle, type Gaya, type Sel,
} from './gaya-excel';
import type { PenulisLembar } from './tipe';

const COLS = 6;
const secHdrTeal = {...secHdr,fill:{fgColor:{rgb:'0F766E'},patternType:'solid'}};

type Peringkat = [string, number][];

const persen = (n:number,total:number) => total>0?((n/total)*100).toFixed(1)+'%':'0%';
const urutTerbanyak = (peta:Record<string,number>): Peringkat => Object.entries(peta).sort(([,a],[,b])=>b-a);

function hitungPer(daftar:(string|null|undefined)[]): Peringkat {
  const peta:Record<string,number>={};
  daftar.forEach(x=>{ if(x) peta[x]=(peta[x]||0)+1; });
  return urutTerbanyak(peta);
}

function hitungProduk(kegiatan:KegiatanEntry[]): Peringkat {
  const spesifik=produkSpesifik(daftarPilihan('piket-produk'));
  const peta:Record<string,number>={};
  kegiatan.forEach(k=>{
    const produk=k.produk||[];
    (produk.includes('All Product')?spesifik:produk).forEach(p=>{peta[p]=(peta[p]||0)+1;});
  });
  return urutTerbanyak(peta);
}

interface TabelPeringkat {
  judul: string;
  gayaJudul: Gaya;
  gayaKepala: Gaya;
  kolom: [string, string];
  isi: Peringkat;
  total: number;
  jarakBawah?: boolean;
}

function tulisTabelPeringkat(data:Sel[][], { judul, gayaJudul, gayaKepala, kolom, isi, total, jarakBawah=true }: TabelPeringkat) {
  if(isi.length===0) return;
  data.push([ctr(judul,gayaJudul),...row0(COLS-1,gayaJudul)]);
  data.push([...kolom,'Persentase','','',''].map(k=>ctr(k,gayaKepala)));
  isi.forEach(([nama,jumlah],i)=>{
    const rs=barisSeling(i);
    data.push([cell(nama,rs),ctr(jumlah,rataTengah(rs)),ctr(persen(jumlah,total),rataTengah(rs)),empty(),empty(),empty()]);
  });
  if(jarakBawah) data.push(row0(COLS));
}

export const tulisLembarDashboard: PenulisLembar = (XLSX, wb, { piket, kegiatan, tanggalEkspor, periode }) => {
  const totalHari = piket.length;
  const totalKegiatan = kegiatan.length;
  const totalDemo = kegiatan.filter(k=>k.jenis_kegiatan==='Demo Product'&&k.tamu_instansi).length;
  const hariAktif = new Set(kegiatan.map(k=>piket.find(r=>r.id===k.piket_id)?.day_date).filter(Boolean)).size;

  const jenisKegiatan = denganNilai(daftarPilihan('piket-kegiatan'), kegiatan.map(k=>k.jenis_kegiatan));
  const jumlahJenis = (j:string) => j==='Demo Product' ? totalDemo : kegiatan.filter(k=>k.jenis_kegiatan===j).length;
  const jenisTerbanyak = urutTerbanyak(Object.fromEntries(jenisKegiatan.map(j=>[j,jumlahJenis(j)])))[0]?.[0]||'-';

  const perDivisi = hitungPer(kegiatan.map(k=>k.sales_division));
  const perProduk = hitungProduk(kegiatan);
  const [divisiTeratas='-',jumlahDivisiTeratas=0] = perDivisi[0]??[];
  const [produkTeratas='-',jumlahProdukTeratas=0] = perProduk[0]??[];

  const data: Sel[][] = [
    [cell(`📊 PIKET SHOWROOM - DASHBOARD REPORT${periode?' · '+periode:''}`,titleStyle),...row0(COLS-1,titleStyle)],
    [cell(`Tanggal Export: ${tanggalEkspor}${periode?' · Periode: '+periode:''}`,subTitleStyle),...row0(COLS-1)],
    row0(COLS),
    [ctr('RINGKASAN STATISTIK',secHdr),...row0(COLS-1,secHdr)],
    ['Kategori','Jumlah','Persentase / Keterangan','','',''].map(k=>ctr(k,hdrStyle)),
  ];
  const ringkasan = [
    {label:'Hari Aktif (ada kegiatan)', val:hariAktif,        note:`dari ${totalHari} hari piket`,       fg:'1E3A5F'},
    {label:'Total Kegiatan',            val:totalKegiatan,    note:'semua jenis',                        fg:'DC2626'},
    ...jenisKegiatan.map(j=>({label:j, val:jumlahJenis(j), note:persen(jumlahJenis(j),totalKegiatan), fg:kgColorMap[j]?.fg??'334155'})),
    {label:'Top Jenis Kegiatan',        val:jenisTerbanyak,   note:'terbanyak',                          fg:'7C3AED', isText:true},
    {label:'Top Divisi Sales',          val:divisiTeratas,    note:`${jumlahDivisiTeratas}x kegiatan`,   fg:'0891B2', isText:true},
    {label:'Top Produk Demo',           val:produkTeratas,    note:`${jumlahProdukTeratas}x digunakan`,  fg:'059669', isText:true},
  ];
  ringkasan.forEach((s,i)=>{
    const rs = barisSeling(i);
    const tebal = {...rs,font:{name:'Arial',sz:10,bold:true,color:{rgb:s.fg}}};
    data.push([
      cell(s.label,tebal),
      'isText' in s ? cell(s.val,tebal) : ctr(s.val,rataTengah(rs)),
      cell(s.note,{...rs,font:{name:'Arial',sz:9,color:{rgb:'6B7280'}}}),
      empty(),empty(),empty(),
    ]);
  });
  data.push(row0(COLS));

  tulisTabelPeringkat(data,{judul:'PENGGUNAAN PRODUK',gayaJudul:secHdrTeal,gayaKepala:hdrBlue,kolom:['Produk','Jumlah Digunakan'],isi:perProduk,total:perProduk.reduce((s,[,v])=>s+v,0)});
  tulisTabelPeringkat(data,{judul:'TAMU INSTANSI',gayaJudul:secHdrBlue2,gayaKepala:hdrBlue,kolom:['Instansi','Jumlah Demo'],isi:hitungPer(kegiatan.map(k=>k.tamu_instansi)),total:totalDemo});
  tulisTabelPeringkat(data,{judul:'DIVISION SALES AKTIF',gayaJudul:secHdrPurple,gayaKepala:hdrStyle,kolom:['Division','Jumlah Kegiatan'],isi:perDivisi,total:totalKegiatan});
  tulisTabelPeringkat(data,{judul:'STATISTIK PIC PIKET',gayaJudul:secHdrGreen,gayaKepala:hdrStyle,kolom:['Nama PIC','Total Hari Piket'],isi:hitungPer(piket.map(r=>bacaPicPiket(r)?.name)),total:totalHari});
  tulisTabelPeringkat(data,{judul:'KEBUTUHAN TERBANYAK',gayaJudul:secHdrPurple,gayaKepala:hdrStyle,kolom:['Kebutuhan','Jumlah'],isi:hitungPer(kegiatan.flatMap(k=>k.kebutuhan||[])).slice(0,10),total:totalDemo,jarakBawah:false});

  const ws = XLSX.utils.aoa_to_sheet(data);
  ws['!merges']=[0,1,3].map(r=>({s:{r,c:0},e:{r,c:COLS-1}}));
  ws['!cols']=[{wch:32},{wch:16},{wch:24},{wch:16},{wch:16},{wch:16}];
  ws['!rows']=[{hpt:34},{hpt:18},{hpt:8},{hpt:24}];
  XLSX.utils.book_append_sheet(wb,ws,'📊 Dashboard');
};
