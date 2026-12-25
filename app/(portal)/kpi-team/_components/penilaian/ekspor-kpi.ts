'use client';

import * as XLSX from 'xlsx-js-style';

import { hitungSkorKPI, KPIMember, KPISettings, fmt, MONTHS_ID, totalBobotKpi } from '../shared';
import { REKAP_LC_KOSONG } from '@/lib/kuis/kpi-lc-tahunan';

const COL_COUNT = 18;

export function barisFormulirKPI(member: KPIMember, settings: KPISettings, periodLabel: string): (string | number | null)[][] {
    const { tickScore, bastScore, lcScore, rndScore, kpiDasar, finalKPI } = hitungSkorKPI(member, settings);
    const techPct  = Math.round(tickScore * 100);
    const lcPct    = Math.round(lcScore * 100);
    const bastPct  = Math.round(bastScore * 100);
    const rndPct   = Math.round(rndScore * 100);
    const nilai    = (bobot: number, skor: number) => Math.round(bobot * skor * 1000) / 1000;
    const lc       = member.lcTahunan ?? REKAP_LC_KOSONG;

    return [
      ['INDOVISUAL GROUP', ...Array(COL_COUNT - 1).fill(null)],
      Array(COL_COUNT).fill(null),
      ['FORMULIR MONITORING KEY PERFORMANCE INDICATOR', ...Array(COL_COUNT - 1).fill(null)],
      Array(COL_COUNT).fill(null),
      ['Nama', ':', member.name, null, null, null, null, null, null, 'No. Karyawan', ':', '-', ...Array(COL_COUNT - 12).fill(null)],
      ['Divisi / Department', ':', member.team_type, null, null, null, null, null, null, 'Level / Posisi', ':', member.jabatan ?? '-', ...Array(COL_COUNT - 12).fill(null)],
      ['Periode Penilaian', ':', periodLabel, ...Array(COL_COUNT - 3).fill(null)],
      Array(COL_COUNT).fill(null),
      ['No', 'Sasaran / KPI Item', 'Uraian', ...MONTHS_ID, 'Rata2 / Total', 'BOBOT', 'Nilai Akhir'],
      [null, 'CUSTOMER PERSPECTIVE', ...Array(COL_COUNT - 2).fill(null)],
      ['I', 'Technical Knowledge\n(Troubleshooting)', null, ...Array(14).fill(null)],
      [null, null, 'Target', ...Array(12).fill('0 Overdue'), 100, settings.ticketOverdueWeight, null],
      [null, null, 'Aktual', ...member.monthlyTickets, `${member.ticketsOverdue} overdue / ${member.ticketsHandled} ticket`, null, null],
      [null, null, '% Pencapaian', ...Array(12).fill(null), techPct + '%', null, nilai(settings.ticketOverdueWeight, tickScore)],
      ['II', 'Kecepatan Respon\n(Response Ticket)', null, ...Array(14).fill(null)],
      [null, null, 'Target', ...Array(12).fill('< 2 Jam'), '< 2 Jam Rata2', 'Info', null],
      [null, null, 'Aktual', ...Array(12).fill(null), member.ticketAvgResponseHours > 0 ? member.ticketAvgResponseHours.toFixed(1) + ' Jam' : '—', null, null],
      [null, null, '% Pencapaian', ...Array(12).fill(null), 'Tidak dinilai', null, null],
      [null, 'INTERNAL PROCESS PERSPECTIVE', ...Array(COL_COUNT - 2).fill(null)],
      ['III', 'Learning Center Platform', null, ...Array(14).fill(null)],
      [null, null, 'Target', ...Array(12).fill('Lulus ≥' + settings.lcMinScore + '%'), '100%', settings.lcWeight, null],
      [null, null, 'Aktual', ...Array(12).fill(null),
        member.lcAttempts > 0 ? `${member.lcPassed}/${member.lcAttempts} lulus` : '—', null, null],
      [null, null, '% Pencapaian', ...Array(12).fill(null), lcPct + '%', null, nilai(settings.lcWeight, lcScore)],
      ['IV', 'BAST & Demo Product', null, ...Array(14).fill(null)],
      [null, null, 'Target', ...Array(12).fill('0 Komplain'), '0 Komplain', settings.bastWeight, null],
      [null, null, 'Aktual', ...Array(12).fill(null),
        member.formReviewTotal > 0 ? `${member.formReviewLowRating} komplain / ${member.formReviewTotal} review` : '—', null, null],
      [null, null, '% Pencapaian', ...Array(12).fill(null), bastPct + '%', null, nilai(settings.bastWeight, bastScore)],
      ['V', 'R&D Tech Note', null, ...Array(14).fill(null)],
      [null, null, 'Target', ...Array(12).fill(null), settings.rndTarget + ' Tech Note', settings.rndWeight, null],
      [null, null, 'Aktual', ...Array(12).fill(null), member.techNotesApproved + ' approved', null, null],
      [null, null, '% Pencapaian', ...Array(12).fill(null), rndPct + '%', null, nilai(settings.rndWeight, rndScore)],
      ['VI', 'Pelaporan Report Bulanan', null, ...Array(14).fill(null)],
      [null, null, 'Target', ...Array(12).fill('1 Laporan'), '12 Laporan', 'Info', null],
      [null, null, 'Aktual', ...Array(12).fill(null), member.piketFilled > 0 ? member.piketFilled + ' hari piket' : '—', null, null],
      [null, null, '% Pencapaian', ...Array(12).fill(null), 'Tidak dinilai', null, null],
      Array(COL_COUNT).fill(null),
      [null, 'TOTAL NILAI', null, ...Array(13).fill(null), (totalBobotKpi(settings) / 100).toFixed(2), finalKPI + '%'],
      lc.wajib > 0
        ? [null, `Faktor Learning Center: lulus ${lc.lulus}/${lc.wajib} sesi` +
            (lc.gagal ? `, ${lc.gagal} tidak lulus` : '') + (lc.tidakIkut ? `, ${lc.tidakIkut} tidak dikerjakan` : '') +
            ` → nilai dasar ${kpiDasar}% × ${Math.round(lc.faktor * 100)}%`, ...Array(COL_COUNT - 2).fill(null)]
        : Array(COL_COUNT).fill(null),
      ['Catatan Insiden Penting:', ...Array(COL_COUNT - 1).fill(null)],
      Array(COL_COUNT).fill(null),
      Array(COL_COUNT).fill(null),
      ['Dibuat oleh,', null, null, null, null, 'Diperiksa oleh,', null, null, null, null, 'Disetujui oleh,', ...Array(COL_COUNT - 11).fill(null)],
      Array(COL_COUNT).fill(null),
      Array(COL_COUNT).fill(null),
      Array(COL_COUNT).fill(null),
      [member.name, null, null, null, null, 'Dhany Wahyu Perdana', null, null, null, null, 'Jonny', ...Array(COL_COUNT - 11).fill(null)],
      ['Karyawan', null, null, null, null, 'Manager / Atasan Langsung', null, null, null, null, 'Direktur / Atasan Berikutnya', ...Array(COL_COUNT - 11).fill(null)],
    ];
}

export function exportKPIExcel(
  members: KPIMember[],
  settings: KPISettings,
  periodLabel: string,
) {
  const wb = XLSX.utils.book_new();

  members.forEach(member => {
    const rows = barisFormulirKPI(member, settings, periodLabel);

    const ws = XLSX.utils.aoa_to_sheet(rows);

    const thin = { style: 'thin' as const, color: { rgb: 'FFD1D5DB' } };
    const med  = { style: 'medium' as const, color: { rgb: 'FF6B7280' } };
    const bThin = { top: thin, bottom: thin, left: thin, right: thin };
    const bMed  = { top: med,  bottom: med,  left: med,  right: med  };
    const F = (bold = false, sz = 10, rgb = 'FF1F2937') =>
      ({ name: 'Calibri', sz, bold, color: { rgb } });
    const BG = (rgb: string) => ({ patternType: 'solid' as const, fgColor: { rgb } });

    const sc = (R: number, C: number, s: object) => {
      const a = XLSX.utils.encode_cell({ r: R, c: C });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if (!(ws)[a]) (ws)[a] = { t: 's', v: '' };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (ws)[a].s = s;
    };
    const fr = (R: number, s: object) => { for (let C = 0; C < COL_COUNT; C++) sc(R, C, s); };
    const rng = (r1: number, r2: number, s: object) => { for (let R = r1; R <= r2; R++) fr(R, s); };

    rng(8, 36, { font: F(), border: bThin, alignment: { vertical: 'center' } });

    fr(8, {
      font: F(true, 10, 'FFFFFFFF'), fill: BG('FF1E3A5F'), border: bMed,
      alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
    });

    fr(9, {
      font: F(true, 10, 'FF1D4ED8'), fill: BG('FFDBEAFE'), border: bThin,
      alignment: { vertical: 'center' },
    });

    fr(18, {
      font: F(true, 10, 'FF065F46'), fill: BG('FFD1FAE5'), border: bThin,
      alignment: { vertical: 'center' },
    });

    [10, 14, 19, 23, 27, 31].forEach(R => fr(R, {
      font: F(true, 10, 'FF374151'), fill: BG('FFF1F5F9'), border: bThin,
      alignment: { vertical: 'center', wrapText: true },
    }));

    [11, 15, 20, 24, 28, 32].forEach(R => fr(R, {
      font: F(false, 9, 'FF1D4ED8'), fill: BG('FFF0F9FF'), border: bThin,
      alignment: { horizontal: 'center', vertical: 'center' },
    }));

    [12, 16, 21, 25, 29, 33].forEach(R => fr(R, {
      font: F(false, 10, 'FF111827'), fill: BG('FFFFFFFF'), border: bThin,
      alignment: { vertical: 'center' },
    }));

    [13, 17, 22, 26, 30, 34].forEach(R => fr(R, {
      font: F(true, 10, 'FF059669'), fill: BG('FFF0FDF4'), border: bThin,
      alignment: { horizontal: 'right', vertical: 'center' },
    }));

    fr(36, {
      font: F(true, 11, 'FF78350F'), fill: BG('FFFEF3C7'), border: bMed,
      alignment: { vertical: 'center' },
    });

    sc(0, 0, { font: F(true, 14), alignment: { horizontal: 'left', vertical: 'center' } });

    sc(2, 0, { font: F(true, 12), alignment: { horizontal: 'left', vertical: 'center' } });

    [[4,0],[4,9],[5,0],[5,9],[6,0]].forEach(([R,C]) =>
      sc(R, C, { font: F(true, 10), alignment: { horizontal: 'left', vertical: 'center' } }));

    for (let R = 8; R <= 34; R++) sc(R, 2, {
      font: F(false, 10), border: bThin,
      alignment: { horizontal: 'left', vertical: 'center' },
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (ws)['!rows'] = rows.map((_, i) => {
      if (i === 0)  return { hpx: 28 };
      if (i === 2)  return { hpx: 22 };
      if (i === 8)  return { hpx: 30 };
      if (i === 9 || i === 18) return { hpx: 20 };
      if ([10,14,19,23,27,31].includes(i)) return { hpx: 22 };
      if (i === 36) return { hpx: 24 };
      return { hpx: 18 };
    });

    ws['!cols'] = [
      { wch: 5 },
      { wch: 30 },
      { wch: 18 },
      ...Array(12).fill({ wch: 9 }),
      { wch: 18 },
      { wch: 8 },
      { wch: 12 },
    ];

    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: COL_COUNT - 1 } },
      { s: { r: 2, c: 0 }, e: { r: 2, c: COL_COUNT - 1 } },
      { s: { r: 9, c: 1 }, e: { r: 9, c: COL_COUNT - 1 } },
      { s: { r: 10, c: 1 }, e: { r: 12, c: 1 } },
      { s: { r: 14, c: 1 }, e: { r: 16, c: 1 } },
      { s: { r: 18, c: 1 }, e: { r: 18, c: COL_COUNT - 1 } },
      { s: { r: 19, c: 1 }, e: { r: 21, c: 1 } },
      { s: { r: 23, c: 1 }, e: { r: 25, c: 1 } },
      { s: { r: 27, c: 1 }, e: { r: 29, c: 1 } },
      { s: { r: 31, c: 1 }, e: { r: 33, c: 1 } },
    ];

    const sheetName = member.name.replace(/[:\\/?*[\]]/g, '').slice(0, 31);
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  });

  const today = fmt(new Date());
  const filename = `KPI-IVP-${periodLabel.replace(/[\s–]/g, '-')}-${today}.xlsx`;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  XLSX.writeFile(wb, filename, { bookType: 'xlsx', cellStyles: true });
}
