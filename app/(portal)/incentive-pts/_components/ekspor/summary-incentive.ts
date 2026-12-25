'use client';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { IncentiveProjectRow, OrgUser, ambilSkema, type SkemaInsentif } from '../perhitungan';
import { siapkanDataSummary } from './data-summary';
import {
  KOL, KOL_ORANG_AWAL, aturLebarKolom, KOL_REKAP,
} from './gaya-excel';
import { roleLabel, tulisTabelAnggota } from './tabel-anggota';
import { tulisTabelPengajuanTahunan } from './tabel-pengajuan-tahunan';
import { tulisTabelProject } from './tabel-project';
import { tulisTandaTangan } from './tanda-tangan';
import { tanggalLokal } from '@/lib/umum/tanggal-lokal';
import { type BrandEkspor, akhiranBrandBerkas, judulBrandEkspor } from './pilihan';

export interface DataSummary {
  projects: IncentiveProjectRow[];
  allUsers: { id?: string; full_name?: string; jabatan?: string; atasan_id?: string | null }[];
  supportsMap: Map<string, { user_id: string; user_name: string }[]>;
  managerName: string;
  managerUserId: string;
  year?: number | null;
  projectIds?: string[] | null;
  batchYearLabel?: number | null;
  brand?: BrandEkspor;
}

export async function bangunWorkbookSummary(data: DataSummary, sk: SkemaInsentif) {
  const { allUsers, supportsMap, managerName, managerUserId, year: tahunFilter, projectIds, batchYearLabel } = data;
  const projects = (tahunFilter == null
    ? data.projects
    : data.projects.filter(p => p.bast_date && new Date(p.bast_date).getFullYear() === tahunFilter))
    .filter(p => projectIds == null || projectIds.includes(p.id));
  const orgList = allUsers as unknown as OrgUser[];
  const tahapUrut = [...sk.tranche].sort((a, b) => a.nomor - b.nomor);
  const totalPersenTahap = tahapUrut.reduce((n, t) => n + (t.persen || 0), 0) || 100;

  const wb = new ExcelJS.Workbook();
  wb.creator = 'Work Management PTS IVP';
  wb.created = new Date();
  const ws = wb.addWorksheet('Summary Incentive PTS', {
    pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1 },
  });

  let row = 2;

  const { daftarProyek, namaBelumFinal, orangUrut, perOrangTahun, installerList, redistribusiList, tahunUrut, sufiksTahun, urutPeran } = siapkanDataSummary({
    projects, supportsMap, orgList, managerUserId, managerName, sk, tahapUrut, totalPersenTahap,
  });

  const kolOrang = orangUrut.map((o, i) => ({
    nama: o.nama,
    posisi: KOL_ORANG_AWAL + i * 3,
    pct: KOL_ORANG_AWAL + i * 3 + 1,
    rp: KOL_ORANG_AWAL + i * 3 + 2,
  }));
  const kolInst = {
    nama: KOL_ORANG_AWAL + orangUrut.length * 3,
    lokasi: KOL_ORANG_AWAL + orangUrut.length * 3 + 1,
    pct: KOL_ORANG_AWAL + orangUrut.length * 3 + 2,
    rp: KOL_ORANG_AWAL + orangUrut.length * 3 + 3,
  };
  const kolTerakhirTabel1 = kolInst.rp;
  const KOL_TAHUN_AWAL = KOL_REKAP.peran[1] + 1;
  const kolTotal3 = KOL_TAHUN_AWAL + tahunUrut.length * 2;
  const KOL_TERAKHIR = Math.max(kolTerakhirTabel1, kolTotal3);
  aturLebarKolom(ws, kolOrang, kolInst);

  const cTitle = ws.getCell(row, KOL.no);
  const judulProyek = batchYearLabel != null ? `Project Batch Tahun Bayar ${batchYearLabel}`
    : tahunFilter != null ? `Project BAST ${tahunFilter}` : 'Semua Project';
  cTitle.value = `Summary Incentive PTS IVP - ${judulProyek}${judulBrandEkspor(data.brand)}${sufiksTahun}`;
  cTitle.font = { bold: true, size: 14, name: 'Arial' };
  cTitle.alignment = { horizontal: 'center', vertical: 'middle' };
  ws.mergeCells(row, KOL.no, row, KOL_TERAKHIR);
  ws.getRow(row).height = 22;
  row += 1;

  const cGen = ws.getCell(row, KOL.no);
  cGen.value = `Generated: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} · Dibuat oleh: ${managerName}`;
  cGen.font = { italic: true, size: 9, name: 'Arial', color: { argb: '666666' } };
  ws.mergeCells(row, KOL.no, row, KOL_TERAKHIR);
  row += 2;

  const cJudul1 = ws.getCell(row, KOL.no);
  cJudul1.value = '1. List Project';
  cJudul1.font = { bold: true, size: 12, name: 'Arial' };
  ws.mergeCells(row, KOL.no, row, KOL_TERAKHIR);
  row += 1;

  const tabelProject = tulisTabelProject({ ws, row, daftarProyek, kolOrang, kolInst, KOL_TERAKHIR });
  row = tulisTabelAnggota({
    ws, row: tabelProject.row, KOL_TERAKHIR, selRpByNama: tabelProject.selRpByNama, orangUrut, namaBelumFinal, urutPeran,
  });

  row = tulisTabelPengajuanTahunan({
    ws, row, KOL_TERAKHIR, KOL_TAHUN_AWAL, tahunUrut, kolTotal3, orangUrut, namaBelumFinal,
    urutPeran, roleLabel, perOrangTahun, installerList, redistribusiList,
  }).row;
  tulisTandaTangan(ws, row + 2, managerName, KOL_TERAKHIR);

  ws.views = [{ state: 'frozen', ySplit: tabelProject.barisKepala, xSplit: 0 }];

  return wb;
}

export async function exportSummaryIncentive(data: DataSummary) {
  const sk = await ambilSkema();
  const wb = await bangunWorkbookSummary(data, sk);
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const labelTahun = data.batchYearLabel != null ? `Batch${data.batchYearLabel}`
    : data.year != null ? String(data.year) : 'SemuaTahun';
  saveAs(blob, `Summary_Incentive_PTS_IVP_${labelTahun}${akhiranBrandBerkas(data.brand)}_${tanggalLokal()}.xlsx`);
}

export * from './gaya-excel';
