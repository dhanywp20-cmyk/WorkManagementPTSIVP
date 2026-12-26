'use client';

import React from 'react';
import { AKSEN_UTAMA } from '../widgets/Primitives';
import { sisaHari, teksSisa } from '@/lib/tampilan/papan';
import { LABEL_STATUS_DESAIN, tahapDesain, type HasilDesain } from './desain';
import { inisial, warnaOrang } from './orang';

const BARIS_MAKS = 6;

function PitaTahap({ desain }: { desain: HasilDesain }) {
  const tahap = tahapDesain(desain.berjalan);
  if (!tahap.length) return null;
  return (
    <div className="bd-tahap" role="img" aria-label={`Request berjalan: ${tahap.map(t => `${t.label} ${t.jumlah}`).join(', ')}`}>
      <div>{tahap.map(t => <span key={t.status} data-status={t.status} style={{ flexGrow: t.jumlah }}>{t.jumlah}</span>)}</div>
      <p>{tahap.map(t => <span key={t.status}><i data-status={t.status} />{t.label}</span>)}</p>
    </div>
  );
}

export function IsiKartuDesain({ desain, loading, gagal, banding, onBuka, openUrl }: {
  desain: HasilDesain; loading: boolean; gagal: boolean; banding?: React.ReactNode; onBuka: () => void; openUrl: (url: string, title: string) => void;
}) {
  if (loading) return <span className="bb-kerangka w-full h-12" aria-hidden="true" />;
  if (gagal) return <p className="bb-catatan">Data request belum bisa dimuat</p>;
  const tampil = desain.berjalan.slice(0, BARIS_MAKS);
  const sisa = desain.berjalan.length - tampil.length;
  return (
    <>
      <PitaTahap desain={desain} />
      {banding && <p className="bb-catatan">{desain.selesai} dari {desain.total} request pada periode ini selesai, {banding}</p>}
      {tampil.length === 0 ? <p className="bb-catatan">Tidak ada request yang sedang berjalan</p> : (
        <ul className="bd-desain flex flex-col">
          {tampil.map(r => {
            const hari = sisaHari(r.tenggat);
            const status = LABEL_STATUS_DESAIN[r.status] ?? r.status;
            return (
              <li key={r.id} className="bb-jadwal">
                <button type="button" className="bb-jadwal-buka min-w-[48%] flex-1" title={`${r.nama} · ${status}`} onClick={() => openUrl(`/form-require-project?open=${r.id}`, r.nama)}><b>{r.nama}</b></button>
                <span className={`min-w-0 truncate text-[12px] font-semibold ${hari !== null && hari < 0 ? 'text-red-600' : 'text-slate-500'}`}>
                  {hari === null ? status : `${teksSisa(hari)} · ${status}`}
                </span>
                <span className="bb-orang" title={r.pic || 'Belum di-assign'} style={warnaOrang(r.pic)} aria-label={r.pic || 'Belum di-assign'}>{inisial(r.pic) || '?'}</span>
              </li>
            );
          })}
          {sisa > 0 && (
            <li><button type="button" onClick={onBuka} className="text-[12.5px] font-semibold hover:underline mt-1" style={{ color: AKSEN_UTAMA }}>+{sisa} request lainnya</button></li>
          )}
        </ul>
      )}
    </>
  );
}
