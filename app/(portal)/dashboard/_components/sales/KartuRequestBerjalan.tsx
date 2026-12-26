'use client';

import React, { useMemo, useState } from 'react';
import { hariIni } from '@/lib/checklist/inti';
import { requestBerjalan, TAHAP_REQUEST, type JenisRequest, type RequestBerjalan } from '@/lib/sales/berjalan';
import { Ikon } from '@/components/ui/Ikon';
import { hasMenu } from '../widgets/permissions';
import { BAYANG_UBIN, BelumTermuat, EmptyState, LABEL_UBIN, Loading, UBIN, type WidgetProps } from '../widgets/Primitives';
import { useDataSales } from './useDataSales';

const BARIS_AWAL = 5;

const JENIS: Record<JenisRequest, { nama: string; ikon: string; menu: string }> = {
  jadwal: { nama: 'Jadwal', ikon: '🗓️', menu: 'reminder-schedule' },
  desain: { nama: 'Design', ikon: '🏗️', menu: 'request-design-project' },
  tiket: { nama: 'Tiket', ikon: '🎫', menu: 'ticket-troubleshooting' },
};
const URUTAN: JenisRequest[] = ['jadwal', 'desain', 'tiket'];
const TAUTAN_BUAT: Record<JenisRequest, string> = { jadwal: '/reminder-schedule?buat=1', desain: '/form-require-project?buat=1', tiket: '/ticketing?buat=1' };

export const punyaRequestBerjalan = (user: WidgetProps['user']) => URUTAN.some(j => hasMenu(user, JENIS[j].menu));

function Tahap({ r }: { r: RequestBerjalan }) {
  return (
    <span className="bb-tahap" data-jenis={r.jenis} role="img" aria-label={`Tahap ${r.tahap} dari ${TAHAP_REQUEST.length}: ${TAHAP_REQUEST[r.tahap - 1]}`}>
      {TAHAP_REQUEST.map((t, i) => <i key={t} data-isi={i < r.tahap ? 'ya' : undefined} />)}
    </span>
  );
}

function Baris({ r, onBuka }: { r: RequestBerjalan; onBuka: () => void }) {
  return (
    <li>
      <button type="button" className="bb-jalan-baris" onClick={onBuka} title={`${JENIS[r.jenis].nama} · ${r.proyek}`}>
        <span className="bb-jalan-ikon" data-jenis={r.jenis} aria-hidden="true"><Ikon nama={JENIS[r.jenis].ikon} ukuran={15} /></span>
        <span className="bb-jalan-nama"><b>{r.proyek}</b><small>{r.rincian}</small></span>
        <span className="bb-jalan-tahap"><Tahap r={r} /><small>{r.status}</small></span>
        <span className="bb-jalan-petugas" data-kosong={r.petugas ? undefined : 'ya'}>{r.petugas ?? 'Belum ada petugas'}</span>
        <time className="bb-jalan-waktu" data-telat={r.terlambat ? 'ya' : undefined}>{r.waktu}</time>
      </button>
    </li>
  );
}

export const KartuRequestBerjalan: React.FC<WidgetProps> = ({ user, openUrl }) => {
  const { data, muatUlang } = useDataSales(user);
  const [pilihan, setPilihan] = useState<JenisRequest | null>(null);
  const [semua, setSemua] = useState(false);
  const daftar = useMemo(() => (data ? requestBerjalan(data, hariIni()) : []), [data]);
  const jenisAda = URUTAN.filter(j => hasMenu(user, JENIS[j].menu));
  const tampil = pilihan ? daftar.filter(r => r.jenis === pilihan) : daftar;
  const terlambat = daftar.filter(r => r.terlambat).length;
  const gagal = !!data && jenisAda.some(j => data.gagal.includes(j));
  const buat = jenisAda[0];

  return (
    <section className={UBIN} style={{ boxShadow: BAYANG_UBIN }} aria-label="Request berjalan">
      <div className="flex items-center gap-x-4 gap-y-2 flex-wrap mb-2">
        <div className="flex-1 min-w-[180px]">
          <h3 className={LABEL_UBIN}>Request berjalan</h3>
          {data && daftar.length > 0 && (
            <p className="text-[12px] text-slate-500 mt-0.5">
              {daftar.length} permintaan belum selesai{terlambat > 0 && <> · <b className="font-bold text-red-600">{terlambat} lewat tenggat</b></>}
            </p>
          )}
        </div>
        {daftar.length > 0 && jenisAda.length > 1 && (
          <div className="bb-jalan-saring" role="group" aria-label="Saring jenis request">
            <button type="button" aria-pressed={!pilihan} onClick={() => setPilihan(null)}>Semua <b>{daftar.length}</b></button>
            {jenisAda.map(j => (
              <button key={j} type="button" aria-pressed={pilihan === j} data-jenis={j} onClick={() => setPilihan(pilihan === j ? null : j)}>
                {JENIS[j].nama} <b>{daftar.filter(r => r.jenis === j).length}</b>
              </button>
            ))}
          </div>
        )}
      </div>
      {gagal && <div className="mb-2"><BelumTermuat onUlang={muatUlang} text="Daftar ini belum lengkap karena sebagian data belum termuat." /></div>}
      {!data ? <Loading /> : tampil.length === 0 ? (!gagal && (
        <EmptyState judul={pilihan ? `Tidak ada ${JENIS[pilihan].nama.toLowerCase()} yang berjalan` : 'Belum ada request berjalan'}
          text="Permintaan yang Anda ajukan tampil di sini beserta tahap dan petugasnya."
          aksi={!pilihan && buat ? { label: `Ajukan ${JENIS[buat].nama}`, onClick: () => openUrl(TAUTAN_BUAT[buat], JENIS[buat].nama) } : undefined} />
      )) : (
        <>
          <ul className="bb-jalan" data-semua={semua ? 'ya' : undefined}>
            {(semua ? tampil : tampil.slice(0, BARIS_AWAL)).map(r => <Baris key={r.kunci} r={r} onBuka={() => openUrl(r.url, r.proyek)} />)}
          </ul>
          {tampil.length > BARIS_AWAL && (
            <button type="button" className="bb-jalan-lagi" aria-expanded={semua} onClick={() => setSemua(!semua)}>
              {semua ? 'Ringkas' : `Tampilkan ${tampil.length - BARIS_AWAL} lainnya`}
            </button>
          )}
        </>
      )}
    </section>
  );
};
