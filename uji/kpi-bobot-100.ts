import { DEFAULT_KPI_SETTINGS, pesanBobotKpi, totalBobotKpi, type KPISettings } from '../app/(portal)/kpi-team/_components/shared';

let lulus = 0, gagal = 0;
function ok(nama: string, syarat: boolean) {
  if (syarat) { lulus++; console.log(`  ok    ${nama}`); }
  else { gagal++; console.log(`  GAGAL ${nama}`); }
}

const kurang: KPISettings = { ...DEFAULT_KPI_SETTINGS, rndWeight: 0 };
const lebih: KPISettings = { ...DEFAULT_KPI_SETTINGS, rndWeight: 0.25 };
const tersimpanLama = { ...DEFAULT_KPI_SETTINGS, ...{ lcMinScore: 70, rndTarget: 2, ticketOverdueWeight: 0.2, bastWeight: 0.25, lcWeight: 0.3, rndWeight: 0.15 } };

ok('bawaan: wajib total 100% aktif', DEFAULT_KPI_SETTINGS.wajibTotal100 === true);
ok('bawaan: total 100 dan boleh disimpan', totalBobotKpi(DEFAULT_KPI_SETTINGS) === 100 && pesanBobotKpi(DEFAULT_KPI_SETTINGS) === null);
ok('0.1+0.2 dst. tidak meleset karena pembulatan', totalBobotKpi({ ...DEFAULT_KPI_SETTINGS, ticketOverdueWeight: 0.1, bastWeight: 0.2, lcWeight: 0.3, rndWeight: 0.4 }) === 100);
ok('wajib + total 90 ditolak', pesanBobotKpi(kurang) !== null);
ok('wajib + total 115 ditolak', pesanBobotKpi(lebih) !== null);
ok('tidak wajib + total 90 boleh', pesanBobotKpi({ ...kurang, wajibTotal100: false }) === null);
ok('setelan lama tanpa kolom wajibTotal100 dianggap wajib', tersimpanLama.wajibTotal100 === true && pesanBobotKpi(tersimpanLama) !== null);

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
