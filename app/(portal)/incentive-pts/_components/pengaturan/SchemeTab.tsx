'use client';

import { useState, useEffect } from 'react';
import {
  SkemaInsentif, PorsiPeran, SKEMA_BAWAAN, periksaSkema, simpanSkema, ambilSkema,
  hitungPembagian, riwayatSkema, type VersiSkema
} from '@/lib/incentive/scheme';
import { IkonTeks } from '@/components/ui/Ikon';
import { CONTOH, SeksiDaerahRemote, SeksiAturanPencairan } from './SeksiSkema';
import { InlineSpinner } from '@/components/ui/LoadingScreen';
import { SeksiCakupan } from './SeksiCakupan';
import { SeksiPorsi } from './SeksiPorsi';
import { SeksiPratinjau } from './SeksiPratinjau';
import { SeksiRiwayatSkema } from './SeksiRiwayatSkema';

export function SchemeTab({ olehNama, notify }: {
  olehNama: string;
  notify: (type: 'success' | 'error', msg: string) => void;
}) {
  const [sk, setSk] = useState<SkemaInsentif | null>(null);
  const [awal, setAwal] = useState<string>('');
  const [menyimpan, setMenyimpan] = useState(false);
  const [riwayat, setRiwayat] = useState<VersiSkema[]>([]);

  const muatRiwayat = () => riwayatSkema(10).then(setRiwayat);
  useEffect(() => { ambilSkema().then(x => { setSk(x); setAwal(JSON.stringify(x)); }); muatRiwayat(); }, []);

  if (!sk) return <InlineSpinner label="Memuat skema…" />;

  const ubah = (patch: Partial<SkemaInsentif>) => setSk({ ...sk, ...patch });
  const semuaMasalah = periksaSkema(sk);
  const masalah = semuaMasalah.filter(m => !m.peringatan);
  const peringatan = semuaMasalah.filter(m => m.peringatan);
  const berubah = JSON.stringify(sk) !== awal;

  const totalPorsi = sk.porsi.reduce((t, p) => t + (p.persen || 0), 0);
  const totalTanpaSupport = Object.values(sk.tanpaSupport).reduce((t, n) => t + (n || 0), 0);
  const totalTranche = sk.tranche.reduce((t, x) => t + (x.persen || 0), 0);

  const ubahPorsi = (i: number, patch: Partial<PorsiPeran>) =>
    ubah({ porsi: sk.porsi.map((p, j) => (j === i ? { ...p, ...patch } : p)) });

  const tambahPeran = () =>
    ubah({ porsi: [...sk.porsi, { peran: '', label: 'Peran Baru', persen: 0, bagiRata: true }] });

  const hapusPeran = (i: number) => {
    const dibuang = sk.porsi[i].peran;
    const sisaTanpa = { ...sk.tanpaSupport };
    delete sisaTanpa[dibuang];
    ubah({ porsi: sk.porsi.filter((_, j) => j !== i), tanpaSupport: sisaTanpa });
  };

  const simpan = async () => {
    setMenyimpan(true);
    const { error } = await simpanSkema(sk, olehNama);
    setMenyimpan(false);
    if (error) { notify('error', error); return; }
    setAwal(JSON.stringify(sk));
    await muatRiwayat();
    notify('success', 'Skema tersimpan sebagai versi baru. Proyek yang tahapannya sudah dibuat tetap memakai skema lamanya.');
  };

  const contohPenerima = [
    { peran: 'pic', user_id: '1', user_name: 'PIC' },
    ...sk.porsi.filter(p => p.peran === 'support').flatMap(() => [
      { peran: 'support', user_id: '2', user_name: 'Support A' },
      { peran: 'support', user_id: '3', user_name: 'Support B' },
    ]),
    ...sk.porsi.filter(p => !['pic', 'support', 'installer'].includes(p.peran))
      .map((p, i) => ({ peran: p.peran, user_id: `x${i}`, user_name: p.label })),
  ];
  const pratinjau = (remote: boolean, adaSupport: boolean, spvJadiPic: boolean) =>
    hitungPembagian(sk, CONTOH, remote, contohPenerima, adaSupport, spvJadiPic, 'PTS Daerah');

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
        <h2 className="font-bold text-gray-800 text-base"><IkonTeks nama="🧮" />Skema Pembagian Insentif</h2>
        <p className="text-xs text-gray-500 mt-1 leading-relaxed">
          Seluruh angka pembagian diambil dari halaman ini, bukan dari kode. Mengubah porsi,
          menambah peran baru, atau menghidupkan kembali porsi PTS Daerah cukup dilakukan
          di sini; perhitungan berikutnya langsung mengikuti.
        </p>
        <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-3 leading-relaxed">
          Perubahan berlaku untuk perhitungan <strong>selanjutnya</strong>. Tranche yang sudah
          diproses tidak dihitung ulang. Angkanya sudah menjadi catatan pembayaran.
        </p>
      </div>

      <SeksiCakupan sk={sk} ubah={ubah} />

      <SeksiPorsi
        totalPorsi={totalPorsi} tambahPeran={tambahPeran} sk={sk} ubahPorsi={ubahPorsi} hapusPeran={hapusPeran}
        totalTanpaSupport={totalTanpaSupport} ubah={ubah}
      />

      <SeksiDaerahRemote sk={sk} ubah={ubah} pratinjau={pratinjau} />

      <SeksiAturanPencairan sk={sk} ubah={ubah} totalTranche={totalTranche} />

      <SeksiPratinjau pratinjau={pratinjau} sk={sk} />

      <SeksiRiwayatSkema riwayat={riwayat} />

      {masalah.length > 0 && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4">
          <p className="text-xs font-bold text-rose-700 mb-1.5">
            <IkonTeks nama="⚠" />Skema belum seimbang - belum bisa disimpan:
          </p>
          <ul className="text-xs text-rose-600 space-y-0.5 list-disc pl-4">
            {masalah.map((m, i) => <li key={i}>{m.pesan}</li>)}
          </ul>
        </div>
      )}
      {peringatan.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-xs font-bold text-amber-800 mb-1.5">
            Boleh disimpan, tapi perlu Anda ketahui:
          </p>
          <ul className="text-xs text-amber-700 space-y-1 list-disc pl-4 leading-relaxed">
            {peringatan.map((m, i) => <li key={i}>{m.pesan}</li>)}
          </ul>
        </div>
      )}
      <div className="flex flex-wrap gap-2 justify-end pb-6">
        <button type="button" onClick={() => setSk(SKEMA_BAWAAN)}
          className="px-4 py-2 rounded-lg text-xs font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all">
          Kembalikan ke bawaan
        </button>
        <button type="button" onClick={simpan} disabled={menyimpan || !!masalah.length || !berubah}
          className="tombol-utama px-5 py-2 rounded-kontrol text-xs font-bold transition-all disabled:opacity-40">
          {menyimpan ? 'Menyimpan…' : berubah ? 'Simpan Skema' : 'Tersimpan'}
        </button>
      </div>
    </div>
  );
}
