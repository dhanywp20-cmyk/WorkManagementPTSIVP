import { CATEGORY_COLORS, STATUS_COLORS } from './BantuDasbor';
import { tanggalLokal } from '@/lib/umum/tanggal-lokal';
import { satuPerJadwal, jumlahJadwal } from '@/lib/jadwal/sebatch';
import { susunPiketMinggu, type BarisPiketMinggu } from '@/lib/piket/minggu';
import { hitungWaktuTiket } from '@/lib/kpi/waktu-tiket';
import { msSelesai, msStempel, tenggatTiket, tiketDihitung, tiketLewatTenggat, tiketTerbuka, type SetelanTenggat, type TiketTenggat } from '@/lib/tiket/tenggat';
import type { DeretKPI, KPIData, Scope } from './TipeDasbor';

export interface DataMentahKpi {
  scope: Scope;
  tiket: (TiketTenggat & {
    project_name: string | null; assign_name: string | null; sales_division: string | null; date: string | null; product: string | null;
    overdue_settings?: SetelanTenggat[] | null;
  })[];
  jadwal: {
    id: string; project_name: string | null; assign_name: string | null; assigned_to: string | null; status: string | null; category: string | null;
    due_date: string | null; due_time: string | null; product: string | null; batch_id: string | null;
  }[];
  libur: { date: string | null }[];
  piketMinggu: BarisPiketMinggu[];
  unit: { status_barang: string | null; nama_pts: string | null }[];
  pengguna: { role: string | null }[];
  quiz: { user_id: string | null; score: number | null; passed: boolean | null }[];
}

const HARI_MS = 86_400_000;

function barisTiket(t: DataMentahKpi['tiket'][number], kini: Date): DeretKPI['tiket'][number] {
  const status = t.status ?? '';
  const setelan = t.overdue_settings ?? [];
  const dibuat = t.created_at ? msStempel(t.created_at) : NaN;
  const baris: DeretKPI['tiket'][number] = {
    t: Number.isFinite(dibuat) ? tanggalLokal(new Date(dibuat)) : '', s: status, h: t.assign_name || undefined, id: t.id, proyek: t.project_name || 'Tanpa nama proyek',
  };
  if (tiketTerbuka(status) && tiketLewatTenggat(t, setelan, kini.getTime())) {
    const tenggat = tenggatTiket(t, setelan)?.getTime() ?? kini.getTime();
    baris.telat = Math.floor((kini.getTime() - tenggat) / HARI_MS);
  }
  const selesai = status === 'Solved' ? msSelesai(t) : null;
  if (selesai !== null && Number.isFinite(dibuat)) {
    baris.beres = tanggalLokal(new Date(selesai));
    baris.jam = Math.max(0, selesai - dibuat) / 3_600_000;
    baris.tepat = !tiketLewatTenggat(t, setelan, kini.getTime());
  }
  return baris;
}

export function susunKpi(d: DataMentahKpi, kini = new Date()): KPIData {
  const today = tanggalLokal(kini);
  const inOneWeek = new Date(kini); inOneWeek.setDate(inOneWeek.getDate() + 7);
  const batasPekan = tanggalLokal(inOneWeek);

  const tickets   = d.tiket.map(t => ({ ...t, status: t.status ?? '', assign_name: t.assign_name ?? '', date: t.date ?? '', created_at: t.created_at ?? '' }));
  const reminders = d.jadwal.map(r => ({ ...r, status: r.status ?? '', category: r.category ?? '', due_date: r.due_date ?? '' }));
  let movements = d.unit;
  const deretTiket = d.tiket.map(t => barisTiket(t, kini));
  const users      = d.pengguna;
  const lcAttempts = d.quiz;

  if (d.scope.kind === 'pts_sup') {
    movements = movements.filter((m) => d.scope.ptsMemberNames?.includes(m.nama_pts ?? ''));
  }

  const open           = tickets.filter((t) =>tiketTerbuka(t.status)).length;
  const solved         = tickets.filter((t) =>t.status==='Solved').length;
  const waitingApproval= tickets.filter((t) =>t.status==='Waiting Approval').length;

  const waktu = hitungWaktuTiket({ tiket: deretTiket, jadwal: [] }, '', today, today);

  const handlerMap: Record<string,number> = {};
  tickets.filter((t) =>t.assign_name && tiketTerbuka(t.status))
    .forEach((t) =>{ handlerMap[t.assign_name]=(handlerMap[t.assign_name]||0)+1; });
  const byHandler = Object.entries(handlerMap).map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count);

  const statusMap: Record<string,number> = {};
  tickets.forEach((t) =>{ statusMap[t.status]=(statusMap[t.status]||0)+1; });
  const byStatus = Object.entries(statusMap).map(([status,count])=>({ status,count,color:STATUS_COLORS[status]??'#94a3b8' })).sort((a,b)=>b.count-a.count);

  const divMap: Record<string,number> = {};
  tickets.forEach((t) =>{ if(t.sales_division) divMap[t.sales_division]=(divMap[t.sales_division]||0)+1; });
  const byDivision = Object.entries(divMap).map(([div,count])=>({div,count})).sort((a,b)=>b.count-a.count);
  const productTicketMap: Record<string,number> = {};
  tickets.forEach((t) =>{ if(t.product) productTicketMap[t.product]=(productTicketMap[t.product]||0)+1; });
  const byProduct = Object.entries(productTicketMap).map(([product,count])=>({product,count})).sort((a,b)=>b.count-a.count);

  const avgResolutionDays = waktu.rata === null ? 0 : Math.round((waktu.rata / 24) * 10) / 10;

  const monthlyTickets = Array.from({length: 12}, (_, mi) => {
    const bulan = `${kini.getFullYear()}-${String(mi + 1).padStart(2, '0')}`;
    return deretTiket.filter((t) => tiketDihitung(t.s) && t.t.startsWith(bulan)).length;
  });

  const catMap: Record<string,number> = {};
  const jadwalUnik = satuPerJadwal(reminders);
  jadwalUnik.forEach((r) =>{ catMap[r.category]=(catMap[r.category]||0)+1; });
  const byCategory = Object.entries(catMap).map(([cat,count])=>({ cat,count,color:CATEGORY_COLORS[cat]??'#94a3b8' })).sort((a,b)=>b.count-a.count);
  const dueSoon     = jumlahJadwal(reminders.filter((r) =>r.status==='pending'&&r.due_date>=today&&r.due_date<=batasPekan));
  const overdueCount= jadwalUnik.filter((r) =>r.status==='pending'&&(r.tanggal_akhir??r.due_date)<today).length;
  const reminderProdMap: Record<string, Record<string,number>> = {};
  jadwalUnik.forEach((r) =>{ 
    if(r.product) {
      if(!reminderProdMap[r.product]) reminderProdMap[r.product]={};
      reminderProdMap[r.product][r.category||'Lainnya']=(reminderProdMap[r.product][r.category||'Lainnya']||0)+1;
    }
  });
  const remindersByProduct = Object.entries(reminderProdMap).map(([product,catMap])=>({
    product,
    byCategory: Object.entries(catMap).map(([cat,count])=>({cat,count})).sort((a,b)=>b.count-a.count),
  })).sort((a,b)=>b.byCategory.reduce((s,c)=>s+c.count,0)-a.byCategory.reduce((s,c)=>s+c.count,0));

  const roleMap: Record<string,number> = {};
  users.forEach((u)=>{ const r = typeof u.role === 'string' && u.role.trim() ? u.role.trim() : 'belum diatur'; roleMap[r]=(roleMap[r]||0)+1; });

  const lcSubmitted = lcAttempts.length;
  const lcPassed = lcAttempts.filter((a) => a.passed === true).length;
  const lcParticipants = new Set(lcAttempts.map((a) => a.user_id as string).filter(Boolean)).size;
  const lcScores = lcAttempts.filter((a) => a.score != null).map((a) => a.score as number);
  const lcAvgScore = lcScores.length ? Math.round(lcScores.reduce((a:number,b:number)=>a+b,0)/lcScores.length) : 0;
  const skorPer: Record<string, number[]> = {};
  lcAttempts.forEach((a) => { if (a.user_id && a.score != null) (skorPer[a.user_id as string] ??= []).push(a.score as number); });
  const quizPerAnggota = Object.fromEntries(Object.entries(skorPer).map(([id, s]) => [id, { rata: Math.round(s.reduce((x, y) => x + y, 0) / s.length), n: s.length }]));

  const kiniLokal = today;
  const jadwalAktif = reminders.filter((r) =>r.status!=='cancelled' && r.due_date>=kiniLokal && (r.due_date===kiniLokal || r.status!=='done'));
  const tglDekat = jadwalAktif.reduce((m:string,r)=>(!m||r.due_date<m?r.due_date:m),'');
  const jadwalTgl = jadwalAktif.filter((r) =>r.due_date===tglDekat).sort((a, b) =>Number(a.status==='done')-Number(b.status==='done')||String(a.due_time??'').localeCompare(String(b.due_time??'')));
  const jadwalDekat = !tglDekat ? null : {
    hariIni: tglDekat===kiniLokal,
    label: new Date(`${tglDekat}T00:00:00`).toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'short'}),
    total: jadwalTgl.length,
    selesai: jadwalTgl.filter((r) =>r.status==='done').length,
    daftar: jadwalTgl.slice(0,6).map((r) =>({
      id:r.id as string,
      proyek:(r.project_name as string)||'—',
      kategori:(r.category as string)||'—',
      pic:(r.assign_name as string)||'Belum di-assign',
      jam:String(r.due_time??'').slice(0,5),
      selesai:r.status==='done',
    })),
  };
  const bebanHari = Array.from({length:5},(_,i)=>{
    const d = new Date(kini); d.setDate(d.getDate()+i+1);
    const kunci = tanggalLokal(d);
    return { kunci, label:d.toLocaleDateString('id-ID',{weekday:'short'}), jumlah:reminders.filter((r) =>r.due_date===kunci&&!['cancelled','done'].includes(r.status)).length };
  });
  const tiketTua = tickets.filter((t) =>tiketTerbuka(t.status)&&t.created_at)
    .sort((a, b) =>String(a.created_at).localeCompare(String(b.created_at))).slice(0,4)
    .map((t) =>({
      id:t.id as string,
      proyek:(t.project_name as string)||'—',
      handler:(t.assign_name as string)||'Belum di-assign',
      status:t.status as string,
      hari:Math.max(0,Math.floor((kini.getTime()-msStempel(t.created_at))/HARI_MS)),
    }));

  return {
    jadwalDekat,
    bebanHari,
    tiketTua,
    deret:{
      tiket:deretTiket,
      jadwal:reminders.map((r) =>({ t:r.due_date as string, s:r.status as string, h:(r.assigned_to as string) || undefined, b:(r.batch_id as string) || undefined,
        id:r.id, proyek:r.project_name || 'Tanpa nama proyek', pic:r.assign_name || undefined })),
    },
    quizPerAnggota,
    tickets:{ total:tickets.length,open,solved,waitingApproval,byHandler,byStatus,byDivision,byProduct,resolvedToday:waktu.hariIni,avgResolutionDays,monthlyTickets },
    reminders:{ total:jadwalUnik.length,pending:jadwalUnik.filter((r) =>r.status==='pending').length,done:jadwalUnik.filter((r) =>r.status==='done').length,dueSoon,byCategory,byProduct:remindersByProduct,overdueCount },
    piket:susunPiketMinggu(d.piketMinggu, d.libur.map((h) => h.date ?? ''), kini),
    units:{ totalLogs:movements.length,keluarThisMonth:movements.filter((m)=>m.status_barang==='Keluar').length,masukThisMonth:movements.filter((m)=>m.status_barang==='Masuk').length },
    users:{ total:users.length,byRole:Object.entries(roleMap).map(([role,count])=>({role,count})) },
    learning:{ totalSessions:lcSubmitted, completedSessions:lcPassed, totalParticipants:lcParticipants, avgScore:lcAvgScore },
  };
}
