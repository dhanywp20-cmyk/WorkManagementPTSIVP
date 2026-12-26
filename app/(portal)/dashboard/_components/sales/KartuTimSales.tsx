'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { hariIni } from '@/lib/checklist/inti';
import { NAMA_SUMBER } from '@/lib/sales/data';
import { ringkasTimSales, type BarisTimSales } from '@/lib/sales/tim';
import { useSegarBerkala } from '@/lib/umum/useSegarBerkala';
import { useTungguData } from '../beranda/kesiapan';
import { BAYANG_UBIN, BelumTermuat, LABEL_UBIN, UBIN, type WidgetProps } from '../widgets/Primitives';
import { hasMenu } from '../widgets/permissions';
import { tambahHari } from '../workcenter/susun-agenda';
import { ambilTimSales, type HasilTimSales } from './data-sales';

const HARI_SELESAI = 30;

const KOLOM = [
  { kunci: 'jadwal', judul: 'Jadwal aktif', menu: 'reminder-schedule' },
  { kunci: 'desain', judul: 'Design berjalan', menu: 'request-design-project' },
  { kunci: 'tiket', judul: 'Tiket terbuka', menu: 'ticket-troubleshooting' },
] as const;

const jumlah = (baris: BarisTimSales[], k: 'jadwal' | 'desain' | 'tiket' | 'terlambat' | 'selesai') => baris.reduce((n, b) => n + b[k], 0);

export const KartuTimSales: React.FC<WidgetProps> = ({ user, openMenu }) => {
  const [hasil, setHasil] = useState<HasilTimSales | null | undefined>(undefined);
  const [putus, setPutus] = useState(false);
  const { putaran, segarkan } = useSegarBerkala();
  const hari = hariIni();
  const sejak = tambahHari(hari, -HARI_SELESAI);
  useTungguData(hasil === undefined && !putus);

  useEffect(() => {
    let hidup = true;
    ambilTimSales(user, sejak).then(h => { if (hidup) { setHasil(h); setPutus(false); } }, () => { if (hidup) setPutus(true); });
    return () => { hidup = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id, sejak, putaran]);

  const baris = useMemo(() => (hasil ? ringkasTimSales(hasil.tim, hasil.data, hari, sejak) : []), [hasil, hari, sejak]);
  if (!hasil) return null;

  const kolom = KOLOM.filter(k => hasMenu(user, k.menu));
  const telat = jumlah(baris, 'terlambat');
  const belum = hasil.gagal.map(s => NAMA_SUMBER[s]);

  return (
    <section className={`${UBIN} bb-kinerja`} style={{ boxShadow: BAYANG_UBIN }} aria-label="Tim saya">
      <div className="flex items-center gap-x-4 gap-y-1 flex-wrap mb-3">
        <h3 className={`${LABEL_UBIN} flex-1`}>Tim saya</h3>
        <p className="text-[12px] text-slate-500">
          {baris.length} orang{telat > 0 && <> · <b className="font-bold text-red-600">{telat} permintaan lewat tenggat</b></>}
        </p>
      </div>
      {(belum.length > 0 || putus) && (
        <div className="mb-2"><BelumTermuat onUlang={segarkan} text={belum.length > 0 ? `Belum termuat: ${belum.join(', ')}.` : 'Data tim belum diperbarui.'} /></div>
      )}
      <div className="bb-kinerja-gulir">
        <table className="bb-tim-sales">
          <thead>
            <tr>
              <th scope="col">Nama</th>
              {kolom.map(k => <th key={k.kunci} scope="col" className="angka"><button type="button" onClick={() => openMenu(k.menu)}>{k.judul}</button></th>)}
              <th scope="col" className="angka">Lewat tenggat</th>
              <th scope="col" className="angka">Selesai {HARI_SELESAI} hari</th>
            </tr>
          </thead>
          <tbody>
            {baris.map(b => (
              <tr key={b.id}>
                <th scope="row"><span className="bb-kinerja-nama"><span className="bb-kinerja-avatar" aria-hidden="true">{b.nama.charAt(0).toUpperCase()}</span><span className="truncate">{b.nama}</span></span></th>
                {kolom.map(k => <td key={k.kunci} className="angka">{b[k.kunci] || '—'}</td>)}
                <td className={`angka ${b.terlambat ? 'bb-kinerja-merah' : ''}`}>{b.terlambat || '—'}</td>
                <td className="angka">{b.selesai || '—'}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total</th>
              {kolom.map(k => <td key={k.kunci} className="angka">{jumlah(baris, k.kunci)}</td>)}
              <td className="angka">{telat}</td>
              <td className="angka">{jumlah(baris, 'selesai')}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
};
