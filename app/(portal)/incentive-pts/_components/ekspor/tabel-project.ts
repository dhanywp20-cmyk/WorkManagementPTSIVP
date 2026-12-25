import type ExcelJS from 'exceljs';
import type { Peran, Proyek } from './data-summary';
import {
  thinBorder, dataFont, sumCell, NAVY_HDR, SUB_HDR, TOTAL_FILL, RUPIAH_FMT, putih, fillWarna, KOL,
  KOL_ORANG_AWAL, hitungBarisTerbungkus, getColLetter,
} from './gaya-excel';

export interface KolomOrang { nama: string; posisi: number; pct: number; rp: number }
export interface KolomInstaller { nama: number; lokasi: number; pct: number; rp: number }
type PerananOrang = { peran: Peran; label: string };

interface TabelProject {
  ws: ExcelJS.Worksheet;
  row: number;
  daftarProyek: Proyek[];
  kolOrang: KolomOrang[];
  kolInst: KolomInstaller;
  KOL_TERAKHIR: number;
}

function tulisKepala({ ws, row: kepalaA, kolOrang, kolInst }: TabelProject) {
  const kepalaB = kepalaA + 1;
  const HDR_DASAR: [number, string][] = [
    [KOL.no, 'No'], [KOL.project, 'Project'], [KOL.mode, 'Mode'], [KOL.bast, 'BAST'], [KOL.nominal, 'Nominal (Rp)'],
  ];
  for (const [kolom, teks] of HDR_DASAR) {
    const c = ws.getCell(kepalaA, kolom);
    c.value = teks; c.font = putih(); c.fill = fillWarna(NAVY_HDR);
    c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    c.border = thinBorder();
    ws.mergeCells(kepalaA, kolom, kepalaB, kolom);
  }
  for (const ko of kolOrang) {
    const c = ws.getCell(kepalaA, ko.posisi);
    c.value = ko.nama; c.font = putih(); c.fill = fillWarna(NAVY_HDR);
    c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    c.border = thinBorder();
    ws.mergeCells(kepalaA, ko.posisi, kepalaA, ko.rp);
    for (const [off, sub] of [[0, 'Posisi'], [1, '%'], [2, 'Rp']] as [number, string][]) {
      const s = ws.getCell(kepalaB, ko.posisi + off);
      s.value = sub; s.font = putih(); s.fill = fillWarna(SUB_HDR);
      s.alignment = { horizontal: 'center', vertical: 'middle' }; s.border = thinBorder();
    }
  }
  const cInst = ws.getCell(kepalaA, kolInst.nama);
  cInst.value = 'PTS Daerah'; cInst.font = putih(); cInst.fill = fillWarna(NAVY_HDR);
  cInst.alignment = { horizontal: 'center', vertical: 'middle' }; cInst.border = thinBorder();
  ws.mergeCells(kepalaA, kolInst.nama, kepalaA, kolInst.rp);
  for (const [off, sub] of [[0, 'Nama'], [1, 'Lokasi'], [2, '%'], [3, 'Rp']] as [number, string][]) {
    const s = ws.getCell(kepalaB, kolInst.nama + off);
    s.value = sub; s.font = putih(); s.fill = fillWarna(SUB_HDR);
    s.alignment = { horizontal: 'center', vertical: 'middle' }; s.border = thinBorder();
  }
}

function perananOrang(pr: Proyek, nama: string): PerananOrang[] {
  const kelompok: [Peran[], string][] = [
    [pr.pic, 'PIC'], [pr.support, 'Support'], [pr.supervisor, 'Supervisor'], [pr.manager, 'Manager'],
  ];
  const hasil: PerananOrang[] = [];
  for (const [arr, label] of kelompok) for (const s of arr) if (s.user_name === nama) hasil.push({ peran: s, label });
  return hasil;
}

function tulisOrang(ws: ExcelJS.Worksheet, r: number, kolPosisi: number, hasil: PerananOrang[], baris: number, isEstimate: boolean) {
  const cPos = ws.getCell(r, kolPosisi);
  const cPct = ws.getCell(r, kolPosisi + 1);
  const cRp = ws.getCell(r, kolPosisi + 2);
  [cPos, cPct, cRp].forEach(c => { c.border = thinBorder(); c.font = dataFont(); });
  cPct.numFmt = '0.0%'; cPct.alignment = { horizontal: 'center', vertical: 'middle' };
  cRp.numFmt = RUPIAH_FMT; cRp.alignment = { horizontal: 'right', vertical: 'middle' };
  cPos.alignment = { vertical: 'middle', wrapText: true };

  if (hasil.length === 0) { cPos.value = '—'; return; }
  if (hasil.length === 1) {
    const { peran: o, label } = hasil[0];
    cPos.value = label;
    cPct.value = o.percentage / 100;
    const hurufPct = getColLetter(kolPosisi + 1), hurufPool = getColLetter(KOL.nominal);
    cRp.value = isEstimate ? null
      : sumCell(`IF($${hurufPct}${baris}="","",$${hurufPool}${baris}*$${hurufPct}${baris})`, o.amount);
    if (isEstimate) { cPos.font = { ...dataFont(), italic: true, color: { argb: 'AAAAAA' } }; cPct.value = null; }
    return;
  }
  cPos.value = hasil.map(h => h.label).join('\n');
  if (!isEstimate) {
    const total = hasil.reduce((n, h) => n + h.peran.amount, 0);
    cRp.value = sumCell(hasil.map(h => String(h.peran.amount)).join('+'), total);
  }
  if (isEstimate) cPos.font = { ...dataFont(), italic: true, color: { argb: 'AAAAAA' } };
}

function tulisInstaller(ws: ExcelJS.Worksheet, r: number, pr: Proyek, kolInst: KolomInstaller) {
  const cIN = ws.getCell(r, kolInst.nama), cIL = ws.getCell(r, kolInst.lokasi);
  const cIP = ws.getCell(r, kolInst.pct), cIR = ws.getCell(r, kolInst.rp);
  [cIN, cIL, cIP, cIR].forEach(c => { c.border = thinBorder(); c.font = dataFont(); });
  cIP.numFmt = '0.0%'; cIP.alignment = { horizontal: 'center', vertical: 'middle' };
  cIR.numFmt = RUPIAH_FMT; cIR.alignment = { horizontal: 'right', vertical: 'middle' };
  if (pr.installer.length === 0) { cIN.value = '—'; return; }
  const o = pr.installer[0];
  cIN.value = o.user_name; cIL.value = pr.p.installer_daerah || '—';
  cIP.value = pr.isEstimate ? null : o.percentage / 100;
  cIR.value = pr.isEstimate ? null : sumCell(
    `IF($${getColLetter(kolInst.pct)}${r}="","",$${getColLetter(KOL.nominal)}${r}*$${getColLetter(kolInst.pct)}${r})`, o.amount,
  );
}

function tulisDataProyek(ws: ExcelJS.Worksheet, r: number, nomor: number, pr: Proyek) {
  const kandidat: [string, number][] = [
    [pr.p.project_name, 30],
    [pr.installer[0]?.user_name ?? '—', 17],
  ];
  const barisTerbanyak = Math.max(1, ...kandidat.map(([teks, lebar]) => hitungBarisTerbungkus(teks, lebar)));
  ws.getRow(r).height = Math.max(22, barisTerbanyak * 14 + 8);

  const cNo = ws.getCell(r, KOL.no); cNo.value = nomor; cNo.border = thinBorder();
  cNo.alignment = { horizontal: 'center', vertical: 'middle' }; cNo.font = dataFont();

  const cProj = ws.getCell(r, KOL.project); cProj.value = pr.p.project_name; cProj.border = thinBorder();
  cProj.alignment = { vertical: 'middle', wrapText: true }; cProj.font = dataFont();

  const cMode = ws.getCell(r, KOL.mode); cMode.value = pr.mode === 'remote' ? 'Remote' : 'Onsite';
  cMode.border = thinBorder(); cMode.alignment = { vertical: 'middle' }; cMode.font = dataFont();

  const cBast = ws.getCell(r, KOL.bast);
  cBast.value = pr.p.bast_date
    ? new Date(pr.p.bast_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
    : 'belum input';
  cBast.border = thinBorder(); cBast.alignment = { vertical: 'middle' };
  cBast.font = pr.p.bast_date ? dataFont() : { ...dataFont(), italic: true, color: { argb: 'AAAAAA' } };

  const cNom = ws.getCell(r, KOL.nominal);
  cNom.value = pr.hasNominal ? pr.pool : null;
  cNom.numFmt = RUPIAH_FMT; cNom.border = thinBorder();
  cNom.alignment = { horizontal: 'right', vertical: 'middle' };
  cNom.font = pr.hasNominal ? { ...dataFont(), bold: true } : { ...dataFont(), italic: true, color: { argb: 'AAAAAA' } };
  if (!pr.hasNominal) cNom.value = 'belum input';
}

function tulisTotal({ ws, daftarProyek, kolOrang, KOL_TERAKHIR }: TabelProject, row: number, dataAwal: number, dataAkhir: number) {
  const cLabelTot = ws.getCell(row, KOL.no);
  cLabelTot.value = 'TOTAL'; cLabelTot.font = { ...dataFont(), bold: true }; cLabelTot.fill = fillWarna(TOTAL_FILL);
  cLabelTot.border = thinBorder(); cLabelTot.alignment = { vertical: 'middle' };
  ws.mergeCells(row, KOL.no, row, KOL.bast);
  for (let c = KOL.no + 1; c <= KOL.bast; c++) { const x = ws.getCell(row, c); x.fill = fillWarna(TOTAL_FILL); x.border = thinBorder(); }
  const totalNominal = daftarProyek.reduce((n, pr) => n + (pr.hasNominal ? pr.pool : 0), 0);
  const cTotNom = ws.getCell(row, KOL.nominal);
  cTotNom.value = sumCell(`SUM(${getColLetter(KOL.nominal)}${dataAwal}:${getColLetter(KOL.nominal)}${dataAkhir})`, totalNominal);
  cTotNom.numFmt = RUPIAH_FMT; cTotNom.font = { ...dataFont(), bold: true }; cTotNom.fill = fillWarna(TOTAL_FILL);
  cTotNom.border = thinBorder(); cTotNom.alignment = { horizontal: 'right', vertical: 'middle' };
  for (let c = KOL_ORANG_AWAL; c <= KOL_TERAKHIR; c++) { const x = ws.getCell(row, c); x.fill = fillWarna(TOTAL_FILL); x.border = thinBorder(); }
  for (const ko of kolOrang) {
    const huruf = getColLetter(ko.rp);
    let totalOrang = 0;
    for (let rr = dataAwal; rr <= dataAkhir; rr++) {
      const v = ws.getCell(rr, ko.rp).value;
      if (v && typeof v === 'object' && 'result' in (v as object)) totalOrang += (v as { result: number }).result;
      else if (typeof v === 'number') totalOrang += v;
    }
    const cRpTot = ws.getCell(row, ko.rp);
    cRpTot.value = (dataAkhir >= dataAwal) ? sumCell(`SUM(${huruf}${dataAwal}:${huruf}${dataAkhir})`, totalOrang) : 0;
    cRpTot.numFmt = RUPIAH_FMT; cRpTot.font = { ...dataFont(), bold: true }; cRpTot.fill = fillWarna(TOTAL_FILL);
    cRpTot.border = thinBorder(); cRpTot.alignment = { horizontal: 'right', vertical: 'middle' };
  }
}

function tulisCatatan(ws: ExcelJS.Worksheet, row: number, KOL_TERAKHIR: number) {
  const cFoot1 = ws.getCell(row, KOL.no);
  cFoot1.value = '* Kolom Posisi menunjukkan peran orang itu DI PROYEK BARIS INI (PIC/Support/Supervisor/Manager) - satu orang bisa berperan berbeda '
    + 'di proyek berbeda. Kolom % dan Rp dihitung otomatis dari Nominal (Rp) × %. Baris TOTAL menjumlah Rp tiap orang ke bawah. Baris "belum input" '
    + 'berarti nominal proyek belum diisi Admin - persen & rupiahnya tidak dihitung sampai diisi. Installer tercatat di sini tapi TIDAK termasuk '
    + 'Team PTS dan tidak ikut dijumlah di baris TOTAL - lihat Tabel 2 & 3.';
  cFoot1.font = { italic: true, size: 8, name: 'Arial', color: { argb: '808080' } };
  cFoot1.alignment = { wrapText: true, vertical: 'top' };
  ws.mergeCells(row, KOL.no, row, KOL_TERAKHIR);
  ws.getRow(row).height = 24;
}

export function tulisTabelProject(tabel: TabelProject) {
  const { ws, daftarProyek, kolOrang, kolInst, KOL_TERAKHIR } = tabel;
  tulisKepala(tabel);
  const barisKepala = tabel.row + 1, dataAwal = barisKepala + 1, dataAkhir = dataAwal + daftarProyek.length - 1;
  const selRpByNama = new Map<string, string[]>();

  daftarProyek.forEach((pr, idx) => {
    const r = dataAwal + idx;
    tulisDataProyek(ws, r, idx + 1, pr);
    for (const ko of kolOrang) {
      const hasil = perananOrang(pr, ko.nama);
      tulisOrang(ws, r, ko.posisi, hasil, r, pr.isEstimate);
      if (hasil.length > 0) {
        const arr = selRpByNama.get(ko.nama) ?? [];
        arr.push(`${getColLetter(ko.rp)}${r}`);
        selRpByNama.set(ko.nama, arr);
      }
    }
    tulisInstaller(ws, r, pr, kolInst);
  });

  tulisTotal(tabel, dataAkhir + 1, dataAwal, dataAkhir);
  tulisCatatan(ws, dataAkhir + 2, KOL_TERAKHIR);
  return { row: dataAkhir + 4, barisKepala, selRpByNama };
}
