'use client';

import { Ikon, IkonTeks } from '@/components/ui/Ikon';
import { PriorityBadge, StatusBadge, CategoryBadge } from '../daftar/Badges';
import { REPEAT_OPTIONS, Reminder } from '../shared';
import { useKonteksJadwal } from '../KonteksJadwal';
import { useRouter } from 'next/navigation';

export function KepalaDetailJadwal({ detailReminder }: { detailReminder: Reminder }) {
  const k = useKonteksJadwal();
  const { setDetailReminder } = k.aksi;
  const { setPendingStatus, setStatusPhoto, setStatusPhotoPreview, showRiwayat, setShowRiwayat } = k.detail;
  const router = useRouter();
  return (
    <div className="px-6 py-5 shrink-0 sticky top-0 z-30 relative bg-white border-b border-slate-100">
      <button onClick={() => setShowRiwayat(v => !v)}
        title={showRiwayat ? 'Sembunyikan riwayat perubahan' : 'Tampilkan riwayat perubahan'}
        className="tombol-kedua absolute top-3 right-14 h-8 px-2.5 rounded-kecil flex items-center gap-1 text-[11px] font-bold">
        <Ikon nama="🕘" ukuran="1em" className="inline-block align-[-0.12em]" /> <span className="hidden sm:inline">Riwayat</span>
      </button>
      <div className="flex flex-wrap gap-2 mb-3 pr-24 sm:pr-40">
        <PriorityBadge priority={detailReminder.priority} />
        <StatusBadge status={detailReminder.status} />
        <CategoryBadge category={detailReminder.category} />
        {detailReminder.repeat !== 'none' && (
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
            🔁 {REPEAT_OPTIONS.find(r => r.value === detailReminder.repeat)?.label}
          </span>
        )}
        {detailReminder.wa_sent_h1 && (
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800"><IkonTeks nama="✅" />WA H-1 Terkirim</span>
        )}
      </div>
      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mt-1 mb-0.5">Nama Project</p>
      <h2 className="text-lg sm:text-xl sm:leading-7 font-bold text-slate-800 leading-tight">{(detailReminder.project_name || '').trim() || ((detailReminder).title || '').trim() || '—'}</h2>
      {detailReminder.address && (
        <>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mt-2 mb-0.5">Lokasi</p>
          <p className="text-slate-700 text-sm flex items-center gap-1.5"><span><Ikon nama="📍" ukuran="1em" className="inline-block align-[-0.12em]" /></span>{detailReminder.address}</p>
        </>
      )}
      {detailReminder.description && (
        <>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mt-2 mb-0.5">Deskripsi</p>
          <p className="text-slate-600 text-xs">{detailReminder.description}</p>
        </>
      )}
      {detailReminder.category === 'Troubleshooting' && (
        <button
          onClick={e => { e.stopPropagation(); setDetailReminder(null); router.push('/ticketing'); }}
          className="tombol-kedua mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-kontrol text-xs font-bold">
          <IkonTeks nama="🎫" />Buka Platform Ticketing
        </button>
      )}
      <button aria-label="Tutup" onClick={() => { setDetailReminder(null); setPendingStatus(null); setStatusPhoto(null); setStatusPhotoPreview(null); }}
        className="absolute top-3 right-3 w-8 h-8 rounded-kecil flex items-center justify-center text-slate-500 hover:text-rose-600 bg-black/5 font-bold text-sm">✕</button>
    </div>
  );
}
