import type ExcelJS from 'exceljs';
import {
  dataFont, KOL, KOL_ORANG_AWAL,
} from './gaya-excel';

export function tulisTandaTangan(ws: ExcelJS.Worksheet, barisAwal: number, managerName: string, KOL_TERAKHIR: number) {
  let row = barisAwal;
  ws.getCell(row, KOL.no).value = `Jakarta, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`;
  ws.getCell(row, KOL.no).font = dataFont();
  row += 2;

  const ttdKolom = [KOL.no, KOL_ORANG_AWAL, Math.max(KOL_ORANG_AWAL + 6, Math.round(KOL_TERAKHIR * 0.7))];
  const ttdLabel = ['Di buat oleh,', 'Diperiksa Oleh,', 'Menyetujui,'];
  ttdKolom.forEach((c, i) => { ws.getCell(row, c).value = ttdLabel[i]; ws.getCell(row, c).font = dataFont(); });
  row += 4;
  const ttdNama: (string | null)[] = [managerName, null, null];
  const ttdJabatan = ['Manager PTS IVP', 'Finance', 'Director'];
  ttdKolom.forEach((c, i) => {
    if (ttdNama[i]) {
      ws.getCell(row, c).value = `( ${ttdNama[i]} )`;
      ws.getCell(row, c).font = { ...dataFont(), bold: true, underline: true };
    } else {
      ws.getCell(row, c).value = '(                    )';
      ws.getCell(row, c).font = dataFont();
    }
    ws.getCell(row + 1, c).value = ttdJabatan[i];
    ws.getCell(row + 1, c).font = { ...dataFont(), italic: true };
  });
}
