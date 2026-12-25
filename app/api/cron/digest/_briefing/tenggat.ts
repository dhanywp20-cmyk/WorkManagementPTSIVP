import type { SupabaseClient } from '@supabase/supabase-js';
import { satuPerJadwal } from '@/lib/jadwal/sebatch';
import type { CatatanBriefing, ItemBriefing } from './catatan';

export async function catatChecklist(db: SupabaseClient, catatan: CatatanBriefing, hariIni: string, batas: string) {
  const { data: lokasi } = await db
    .from('checklist_daftar')
    .select('id, judul, target_date, proyek_id')
    .not('target_date', 'is', null)
    .lte('target_date', batas);
  const daftarLokasi = (lokasi ?? []) as { id: string; judul: string; target_date: string; proyek_id: string }[];
  const idLokasi = daftarLokasi.map(l => l.id);
  const [{ data: itemLokasi }, { data: anggotaLokasi }, { data: proyekLokasi }] = idLokasi.length
    ? await Promise.all([
        db.from('checklist_item').select('daftar_id, selesai, kendala').in('daftar_id', idLokasi).limit(20000),
        db.from('checklist_anggota').select('daftar_id, nama').in('daftar_id', idLokasi),
        db.from('checklist_proyek').select('id, nama, sales_name, status')
          .in('id', Array.from(new Set(daftarLokasi.map(l => l.proyek_id)))),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];
  const petaProyekLokasi = new Map(((proyekLokasi ?? []) as { id: string; nama: string; sales_name: string | null; status: string }[]).map(p => [p.id, p]));

  for (const l of daftarLokasi) {
    const p = petaProyekLokasi.get(l.proyek_id);
    if (!p || p.status === 'done') continue;
    const it = ((itemLokasi ?? []) as { daftar_id: string; selesai: boolean; kendala: boolean }[]).filter(i => i.daftar_id === l.id);
    const selesai = it.filter(i => i.selesai).length;
    if (it.length > 0 && selesai === it.length) continue;
    const kendala = it.filter(i => i.kendala && !i.selesai).length;
    const item: ItemBriefing = {
      label: `📊 ${p.nama} · ${l.judul} - ${selesai}/${it.length} item${kendala ? `, ${kendala} kendala` : ''}`,
      tanggal: l.target_date,
      terlambat: l.target_date < hariIni,
    };
    const anggota = ((anggotaLokasi ?? []) as { daftar_id: string; nama: string }[]).filter(a => a.daftar_id === l.id).map(a => a.nama);
    for (const n of anggota) catatan.catat(n, item);
    if (p.sales_name && !anggota.includes(p.sales_name)) catatan.catat(p.sales_name, item);
  }
}

export async function catatJadwal(db: SupabaseClient, catatan: CatatanBriefing, hariIni: string, batas: string) {
  const { data: reminders } = await db
    .from('reminders')
    .select('id, batch_id, project_name, address, assign_name, due_date, status, category')
    .lte('due_date', batas)
    .not('status', 'in', '("done","cancelled")');

  const barisJadwal = (reminders ?? []) as {
    id: string; batch_id: string | null; project_name: string | null; address: string | null;
    assign_name: string | null; due_date: string; category: string | null;
  }[];
  const jadwalPerOrang = new Map<string, typeof barisJadwal>();
  for (const r of barisJadwal) {
    const k = r.assign_name ?? '';
    jadwalPerOrang.set(k, [...(jadwalPerOrang.get(k) ?? []), r]);
  }
  for (const daftar of jadwalPerOrang.values()) {
    for (const r of satuPerJadwal(daftar)) {
      catatan.catat(r.assign_name, {
        label: `🗓️ ${r.project_name ?? '-'}${r.address ? ` · ${r.address}` : ''} (${r.category ?? '-'})${r.jumlah_hari > 1 ? ` · ${r.jumlah_hari} hari` : ''}`,
        tanggal: r.due_date,
        terlambat: (r.tanggal_akhir ?? r.due_date) < hariIni,
      });
    }
  }
}
