import type ExcelJS from 'exceljs';
import type { siapkanDataSummary } from './data-summary';
import {
  dataFont, sumCell, TOTAL_FILL, RUPIAH_FMT, KOL, tulisKepalaPerOrang, KOL_REKAP, selGabung, getColLetter,
} from './gaya-excel';

type DataAnggota = Pick<Awaited<ReturnType<typeof siapkanDataSummary>>, 'orangUrut' | 'namaBelumFinal' | 'urutPeran'>;

interface TabelAnggota extends DataAnggota {
  ws: ExcelJS.Worksheet;
  row: number;
  KOL_TERAKHIR: number;
  selRpByNama: Map<string, string[]>;
}

export const roleLabel = (r: string) => r === 'pic' ? 'PIC' : r === 'support' ? 'Support' : r === 'supervisor' ? 'Supervisor' : 'Manager';

export function tulisTabelAnggota({ ws, row: barisAwal, KOL_TERAKHIR, selRpByNama, orangUrut, namaBelumFinal, urutPeran }: TabelAnggota): number {
  let row = barisAwal;
  const cJudul2 = ws.getCell(row, KOL.no);
  cJudul2.value = '2. Summary Total per Anggota Team PTS (PIC / Support / Supervisor / Manager)';
  cJudul2.font = { bold: true, size: 12, name: 'Arial' };
  ws.mergeCells(row, KOL.no, row, KOL_TERAKHIR);
  row += 1;

  tulisKepalaPerOrang(ws, row, [
    ['Nama', ...KOL_REKAP.nama], ['Role', ...KOL_REKAP.peran],
    ['Jumlah Project', ...KOL_REKAP.jumlah], ['Total Nominal (Rp)', ...KOL_REKAP.total],
  ] as [string, number, number][]);
  row += 1;
  const t2Awal = row;
  orangUrut.forEach(o => {
    const belumFinal = namaBelumFinal.has(o.nama);
    const fontNama = belumFinal ? { ...dataFont(), italic: true, color: { argb: '999999' } } : dataFont();
    selGabung(ws, row, KOL_REKAP.nama, o.nama, { font: fontNama });
    selGabung(ws, row, KOL_REKAP.peran,
      [...o.peran].sort((a, b) => (urutPeran[a] ?? 9) - (urutPeran[b] ?? 9)).map(roleLabel).join(', '));
    selGabung(ws, row, KOL_REKAP.jumlah, o.jumlah, {
      rata: 'center',
      font: belumFinal ? { ...dataFont(), color: { argb: '999999' } } : dataFont(),
    });
    const selRp = selRpByNama.get(o.nama) ?? [];
    const nilaiTotal = selRp.length ? sumCell(selRp.join('+'), o.total) : o.total;
    const cT = selGabung(ws, row, KOL_REKAP.total, nilaiTotal, {
      rata: 'right',
      font: belumFinal ? { ...dataFont(), bold: true, color: { argb: '999999' } } : { ...dataFont(), bold: true },
    });
    cT.numFmt = RUPIAH_FMT;
    row += 1;
  });
  const t2Akhir = row - 1;
  if (orangUrut.length === 0) {
    selGabung(ws, row, [KOL_REKAP.nama[0], KOL_REKAP.total[1]], '(Belum ada project)',
      { font: { ...dataFont(), italic: true, color: { argb: '999999' } } });
    row += 1;
  }
  selGabung(ws, row, [KOL_REKAP.nama[0], KOL_REKAP.jumlah[1]], 'GRAND TOTAL',
    { font: { ...dataFont(), bold: true }, isi: TOTAL_FILL, rata: 'right' });
  const cGT2v = selGabung(ws, row, KOL_REKAP.total,
    orangUrut.length
      ? sumCell(`SUM(${getColLetter(KOL_REKAP.total[0])}${t2Awal}:${getColLetter(KOL_REKAP.total[0])}${t2Akhir})`,
        orangUrut.reduce((n, o) => n + o.total, 0))
      : 0,
    { font: { ...dataFont(), bold: true }, isi: TOTAL_FILL, rata: 'right' });
  cGT2v.numFmt = RUPIAH_FMT;
  return row + 2;
}
