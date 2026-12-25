'use client';
import { useMemo } from 'react';
import { ChipPapan, KartuPapan, PapanKanban } from '@/components/ui/PapanKanban';
import { kelompokkanKolom, sisaHari, teksSisa, teksUmur, umurMs, type DefKolom } from '@/lib/tampilan/papan';
import { DaftarRequest } from './DaftarRequest';
import { useKonteksRequest } from '../KonteksRequest';
import type { ProjectRequest } from '../shared';

export const KOLOM_REQUEST: DefKolom[] = [
  { k: 'pending', judul: 'Menunggu approval', warna: '#f59e0b' },
  { k: 'approved', judul: 'Approved', warna: '#14b8a6' },
  { k: 'in_progress', judul: 'In Progress', warna: '#3b82f6' },
  { k: 'completed', judul: 'Completed', warna: '#10b981' },
  { k: 'rejected', judul: 'Rejected', warna: '#ef4444' },
];

const selesai = (r: ProjectRequest) => r.status === 'completed' || r.status === 'rejected';

export function urutRequest(a: ProjectRequest, b: ProjectRequest, kini = new Date()): number {
  if (selesai(a)) return (b.created_at ?? '').localeCompare(a.created_at ?? '');
  const da = sisaHari(a.due_date, kini), db = sisaHari(b.due_date, kini);
  if (da !== db) return da === null ? 1 : db === null ? -1 : da - db;
  return (a.created_at ?? '').localeCompare(b.created_at ?? '');
}

export function PapanRequest() {
  const k = useKonteksRequest();
  const { filteredRequests, handleOpenDetail, loading, unreadMsgMap } = k.daftar;
  const kolom = useMemo(() => {
    const kini = new Date();
    return kelompokkanKolom(filteredRequests, r => r.status, KOLOM_REQUEST).map(c => ({ ...c, isi: [...c.isi].sort((a, b) => urutRequest(a, b, kini)) }));
  }, [filteredRequests]);
  if (loading || !filteredRequests.length) return <DaftarRequest />;
  const kini = new Date();
  return (
    <PapanKanban label="Papan request per status" kolom={kolom} kunci={r => r.id} kartu={r => {
      const sisa = selesai(r) ? null : sisaHari(r.due_date, kini);
      const telat = sisa !== null && sisa < 0, dekat = sisa !== null && sisa >= 0 && sisa <= 2;
      const pesan = unreadMsgMap?.[r.id] ?? 0;
      return (
        <KartuPapan judul={r.project_name || 'Tanpa nama proyek'} sorot={telat} onClick={() => handleOpenDetail(r)}
          aksen={telat ? '#ef4444' : dekat ? '#f59e0b' : undefined}
          sub={[r.room_name, r.requester_name].filter(Boolean).join(' · ')}
          chip={<>
            {!selesai(r) && r.due_date && <ChipPapan warna={telat ? 'merah' : dekat ? 'kuning' : 'slate'}>Tenggat {teksSisa(sisa)}</ChipPapan>}
            {pesan > 0 && <ChipPapan warna="biru">{pesan} pesan baru</ChipPapan>}
            {(r.kebutuhan ?? []).slice(0, 2).map(x => <ChipPapan key={x} warna="ungu">{x}</ChipPapan>)}
          </>}
          kaki={<>
            <span className="truncate">{r.assign_name || 'Belum di-assign'}</span>
            <span className="shrink-0 tabular-nums" title="Umur sejak request dibuat">{teksUmur(umurMs(r.created_at, kini.getTime()))}</span>
          </>} />
      );
    }} />
  );
}
