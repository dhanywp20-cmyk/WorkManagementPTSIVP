'use client';

import React, { useMemo, useState } from 'react';
import type { KPIData, Scope } from '@/lib/kpi/dasbor';
import { BATAS_GESER_MINGGU, BATAS_LULUS_QUIZ, BATAS_TERLAMBAT, hitungKinerja, labelMinggu, type HariLapor } from '@/lib/kpi/kinerja-tim';
import type { DaftarTim } from '../widgets/daftar-tim';
import { useMingguTim } from '../widgets/minggu-tim';
import { AKSEN_UTAMA } from '../widgets/Primitives';
import { Kartu, Kosong } from './Kartu';
import { useTungguData } from './kesiapan';

const KATA_LAPOR: Record<HariLapor['status'], string> = {
  manual: 'Isi manual', otomatis: 'Otomatis dari tiket/jadwal', kosong: 'Kosong', libur: 'Akhir pekan', nanti: 'Belum berjalan',
};
const fmtTgl = (s: string) => new Date(`${s}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

function KotakLapor({ hari }: { hari: HariLapor[] }) {
  return (
    <span className="bb-kotak-lapor" role="img" aria-label={hari.map(h => `${h.label}: ${KATA_LAPOR[h.status]}`).join(', ')}>
      {hari.map(h => <i key={h.tanggal} data-s={h.status} title={`${h.label} · ${KATA_LAPOR[h.status]}`} />)}
    </span>
  );
}

function IkonJam() {
  return (
    <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <circle cx="8" cy="8" r="6.5" />
      <path d="M8 4.5V8l2.2 1.6" />
    </svg>
  );
}

function PilihMinggu({ geser, mulai, akhir, onGeser }: { geser: number; mulai: string; akhir: string; onGeser: (g: number) => void }) {
  const kata = labelMinggu(geser);
  return (
    <div className="bb-pilih-minggu" role="group" aria-label="Pilih minggu">
      <button type="button" onClick={() => onGeser(geser - 1)} disabled={geser <= -BATAS_GESER_MINGGU} aria-label="Minggu sebelumnya" title="Minggu sebelumnya">‹</button>
      <button type="button" className="bb-pilih-minggu-label" onClick={() => onGeser(0)} disabled={geser === 0}
        title={geser === 0 ? 'Minggu ini' : 'Kembali ke minggu ini'} aria-live="polite">
        <b>{kata.charAt(0).toUpperCase() + kata.slice(1)}</b> {fmtTgl(mulai)}–{fmtTgl(akhir)}
      </button>
      <button type="button" onClick={() => onGeser(geser + 1)} disabled={geser >= BATAS_GESER_MINGGU} aria-label="Minggu berikutnya" title="Minggu berikutnya">›</button>
    </div>
  );
}

export function KartuKinerjaTim({ d, kpi, tim, scope, mulai, akhir, hariIni, kataPeriode, onBuka }: {
  d: number; kpi: KPIData | null; tim: DaftarTim; scope: Scope; mulai: string; akhir: string; hariIni: string; kataPeriode: string; onBuka: () => void;
}) {
  const [geser, setGeser] = useState(0);
  const minggu = useMingguTim(geser);
  useTungguData(minggu.loading);
  const mingguIni = geser === 0;
  const hasil = useMemo(() => hitungKinerja({
    anggota: tim.rows, minggu, mingguIni, deret: kpi?.deret, mulai, akhir, hariIni, quiz: kpi?.quizPerAnggota,
    saring: scope.kind === 'pts_sup' ? scope.ptsMemberNames : undefined,
  }), [tim, minggu, mingguIni, kpi, mulai, akhir, hariIni, scope]);
  const adaQuiz = Object.keys(kpi?.quizPerAnggota ?? {}).length > 0;
  const maks = Math.max(1, ...hasil.baris.map(b => b.jadwalMinggu));
  const kataMinggu = labelMinggu(geser);
  const { total } = hasil;

  return (
    <Kartu judul={`Kinerja anggota tim · ${kataPeriode}`} d={d} onBuka={onBuka} kelas="bb-kinerja"
      sisi={<PilihMinggu geser={geser} mulai={minggu.mulai} akhir={minggu.akhir} onGeser={setGeser} />}>
      <div className="bb-kinerja-ket">
        <p>Jadwal, Daily Report & kolom terakhir ikut minggu terpilih · tiket & terlambat ikut periode di atas.</p>
        <span className="bb-kinerja-legenda" aria-hidden="true">
          <span><i className="bb-kotak-lapor-i" data-s="manual" />Isi manual</span>
          <span><i className="bb-kotak-lapor-i" data-s="otomatis" />Otomatis</span>
          <span><i className="bb-kotak-lapor-i" data-s="kosong" />Kosong</span>
        </span>
      </div>
      {tim.loading ? <span className="bb-kerangka w-full h-40" aria-hidden="true" />
        : !hasil.baris.length ? <Kosong teks="Belum ada anggota Team PTS terdaftar." />
          : (
            <div className={`bb-kinerja-gulir ${minggu.loading ? 'bb-kinerja-muat' : ''}`} aria-busy={minggu.loading}>
              <table>
                <caption className="sr-only">Kinerja anggota tim {kataMinggu} ({fmtTgl(minggu.mulai)}–{fmtTgl(minggu.akhir)}), tiket {kataPeriode}</caption>
                <thead>
                  <tr>
                    <th scope="col">Anggota</th>
                    <th scope="col">Jadwal {kataMinggu}</th>
                    <th scope="col" className="angka">Tiket ditangani</th>
                    <th scope="col" className="angka">Terlambat</th>
                    <th scope="col">Daily report Sen–Min</th>
                    {adaQuiz && <th scope="col" className="angka">Skor quiz</th>}
                    <th scope="col">{mingguIni ? 'Hari ini' : 'Proyek minggu itu'}</th>
                  </tr>
                </thead>
                <tbody>
                  {hasil.baris.map(b => (
                    <tr key={b.id}>
                      <th scope="row">
                        <span className="bb-kinerja-nama">
                          <span className="bb-kinerja-avatar" aria-hidden="true">{b.inisial}</span>
                          <span className="truncate" title={b.nama}>{b.nama}</span>
                        </span>
                      </th>
                      <td>
                        <span className="bb-kinerja-jadwal">
                          <span className="bb-kinerja-bilah" aria-hidden="true"><i style={{ width: `${(b.jadwalMinggu / maks) * 100}%`, background: AKSEN_UTAMA }} /></span>
                          <b>{b.jadwalMinggu}</b>
                        </span>
                      </td>
                      <td className="angka" title={`${b.tiketSelesai} selesai`}>{b.tiket}</td>
                      <td className={`angka ${b.terlambat >= BATAS_TERLAMBAT ? 'bb-kinerja-merah' : ''}`} title={`${b.terlambatTiket} tiket · ${b.terlambatJadwal} jadwal`}>{b.terlambat}</td>
                      <td><KotakLapor hari={b.lapor} /></td>
                      {adaQuiz && (
                        <td className="angka" title={b.quiz ? `${b.quiz.n} quiz dikerjakan` : 'Belum ada quiz'}>
                          {b.quiz ? (
                            <span className="bb-kinerja-skor">
                              {b.quiz.rata}
                              {b.quiz.rata < BATAS_LULUS_QUIZ && <em>&lt; {BATAS_LULUS_QUIZ}</em>}
                            </span>
                          ) : <span className="text-slate-500">—</span>}
                        </td>
                      )}
                      <td>
                        <span className="bb-kinerja-chip" data-jenis={b.tugas.jenis} title={b.tugas.rinci}>
                          {b.tugas.jenis === 'kosong' && <IkonJam />}
                          <span className="truncate">{b.tugas.teks}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">Tim ({total.anggota})</th>
                    <td>{total.jadwalMinggu} jadwal</td>
                    <td className="angka">{total.tiket}</td>
                    <td className={`angka ${total.terlambat > 0 ? 'bb-kinerja-merah' : ''}`}>{total.terlambat}</td>
                    <td>{mingguIni ? `${total.laporHariIni}/${total.anggota} hari ini` : total.hariWajib ? `${total.terisi}/${total.hariWajib} hari terisi` : '—'}</td>
                    {adaQuiz && <td className="angka">{total.quizRata ?? '—'}</td>}
                    <td>{total.bertugas} {mingguIni ? 'bertugas' : 'punya jadwal'}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
    </Kartu>
  );
}
