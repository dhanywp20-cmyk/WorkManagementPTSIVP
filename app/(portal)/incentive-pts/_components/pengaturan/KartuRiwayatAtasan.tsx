'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { IkonTeks } from '@/components/ui/Ikon';
import { useKonteksInsentif } from '../KonteksInsentif';

interface Periode {
  id: string;
  user_id: string;
  atasan_id: string | null;
  berlaku_dari: string | null;
  berlaku_sampai: string | null;
  catatan: string | null;
}

const TABEL = 'riwayat_atasan' as never;

function kemarin(tgl: string): string {
  const d = new Date(`${tgl}T00:00:00`);
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function bertumpuk(a: { berlaku_dari: string | null; berlaku_sampai: string | null }, b: { berlaku_dari: string | null; berlaku_sampai: string | null }): boolean {
  const awalA = a.berlaku_dari ?? '0000-01-01', akhirA = a.berlaku_sampai ?? '9999-12-31';
  const awalB = b.berlaku_dari ?? '0000-01-01', akhirB = b.berlaku_sampai ?? '9999-12-31';
  return awalA <= akhirB && awalB <= akhirA;
}

function fmt(t: string | null, kosong: string): string {
  if (!t) return kosong;
  return new Date(`${t}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function KartuRiwayatAtasan() {
  const k = useKonteksInsentif();
  const { allUsers, notify } = k.sesi;
  const { muatUlang } = k.akses;
  const [periode, setPeriode] = useState<Periode[] | null>(null);
  const [tabelAda, setTabelAda] = useState(true);
  const [staffId, setStaffId] = useState('');
  const [atasanLama, setAtasanLama] = useState('');
  const [tglPindah, setTglPindah] = useState('');
  const [menyimpan, setMenyimpan] = useState(false);

  const nama = useMemo(() => new Map(allUsers.map(u => [u.id as string, (u.full_name as string) || (u.username as string) || '-'])), [allUsers]);
  const staffPilihan = useMemo(() => allUsers
    .filter(u => u.role === 'team' && ((u.team_type as string) || '').toLowerCase().includes('pts') && u.jabatan !== 'Manager')
    .sort((a, b) => String(a.full_name).localeCompare(String(b.full_name))), [allUsers]);
  const atasanPilihan = useMemo(() => allUsers
    .filter(u => u.jabatan === 'Supervisor' || u.jabatan === 'Manager')
    .sort((a, b) => String(a.full_name).localeCompare(String(b.full_name))), [allUsers]);

  const muat = async () => {
    const { data, error } = await supabase.from(TABEL).select('id, user_id, atasan_id, berlaku_dari, berlaku_sampai, catatan');
    if (error) { setTabelAda(!/does not exist|schema cache/i.test(error.message)); setPeriode([]); return; }
    setPeriode((data ?? []) as unknown as Periode[]);
  };
  useEffect(() => { void muat(); }, []);

  const milikStaff = (periode ?? [])
    .filter(p => p.user_id === staffId)
    .sort((a, b) => (a.berlaku_dari ?? '').localeCompare(b.berlaku_dari ?? ''));
  const atasanSekarang = allUsers.find(u => u.id === staffId)?.atasan_id as string | null | undefined;

  const selesai = async (pesan: string) => {
    await muat();
    await muatUlang();
    notify('success', pesan);
  };

  const catatPindah = async () => {
    if (!staffId || !atasanLama || !tglPindah) { notify('error', 'Pilih staff, atasan lama, dan tanggal pindah.'); return; }
    const sampai = kemarin(tglPindah);
    const lamaBaru = { berlaku_dari: null, berlaku_sampai: sampai };
    const diGeser = milikStaff.filter(p => (!p.berlaku_dari || p.berlaku_dari < tglPindah) && (!p.berlaku_sampai || p.berlaku_sampai >= tglPindah));
    const sisa = milikStaff.filter(p => !diGeser.includes(p));
    const bentrok = sisa.find(p => bertumpuk(p, lamaBaru));
    if (bentrok) {
      notify('error', `Bertumpuk dengan periode ${nama.get(bentrok.atasan_id ?? '') ?? '-'} (${fmt(bentrok.berlaku_dari, 'sejak awal')} - ${fmt(bentrok.berlaku_sampai, 'sekarang')}). Hapus periode itu terlebih dahulu.`);
      return;
    }
    setMenyimpan(true);
    for (const p of diGeser) {
      const { error } = await supabase.from(TABEL).update({ berlaku_dari: tglPindah } as never).eq('id', p.id);
      if (error) { notify('error', 'Gagal menggeser periode: ' + error.message); setMenyimpan(false); return; }
    }
    const { error } = await supabase.from(TABEL).insert({
      user_id: staffId, atasan_id: atasanLama, berlaku_dari: null, berlaku_sampai: sampai,
      catatan: `pindah tim mulai ${tglPindah}`, dicatat_oleh: (k.sesi.currentUser?.full_name as string) || null,
    } as never);
    setMenyimpan(false);
    if (error) { notify('error', 'Gagal mencatat: ' + error.message); return; }
    setAtasanLama(''); setTglPindah('');
    await selesai('Riwayat pindah tim tercatat. Proyek sebelum tanggal pindah tetap milik atasan lama.');
  };

  const hapus = async (p: Periode) => {
    setMenyimpan(true);
    const { error } = await supabase.from(TABEL).delete().eq('id', p.id);
    setMenyimpan(false);
    if (error) { notify('error', 'Gagal menghapus: ' + error.message); return; }
    await selesai('Periode dihapus.');
  };

  const pilihCls = 'text-xs px-2.5 py-2 rounded-lg border border-gray-200 bg-white outline-hidden focus:ring-2 focus:ring-indigo-300';

  return (
    <details className="px-5 py-3 border-b border-gray-100 group">
      <summary className="cursor-pointer text-xs font-bold text-gray-600 select-none">
        <IkonTeks nama="🔁" />Riwayat tim (atasan) untuk pembagian insentif
      </summary>
      <p className="text-[11px] text-gray-500 leading-relaxed mt-2">
        Supervisor &amp; Manager sebuah proyek diambil dari atasan staff <b>pada tanggal proyek berjalan</b> (tanggal BAST,
        atau jadwal bila BAST kosong), bukan atasan sekarang. Setiap perubahan atasan di Struktur Organisasi tercatat
        otomatis mulai hari itu. Untuk staff yang <b>sudah dipindah sebelumnya</b>, catat tanggal pindahnya di sini.
      </p>
      {!tabelAda ? (
        <p className="mt-2 text-[11px] text-amber-700">Tabel riwayat belum ada - jalankan migrasi <code>088_riwayat_atasan.sql</code>.</p>
      ) : (
        <div className="mt-3 space-y-3">
          <select aria-label="Pilih staff" value={staffId} onChange={e => setStaffId(e.target.value)} className={pilihCls}>
            <option value="">Pilih staff…</option>
            {staffPilihan.map(u => <option key={u.id as string} value={u.id as string}>{u.full_name as string} · {u.team_type as string}</option>)}
          </select>

          {staffId && (<>
            <p className="text-[11px] text-gray-600">Atasan sekarang: <b>{atasanSekarang ? nama.get(atasanSekarang) : 'belum diatur'}</b></p>
            <div className="rounded-lg border border-gray-200 overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-gray-50 text-gray-500">
                  <tr><th className="text-left px-3 py-1.5">Atasan</th><th className="text-left px-3 py-1.5">Dari</th><th className="text-left px-3 py-1.5">Sampai</th><th className="text-left px-3 py-1.5">Catatan</th><th /></tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {periode === null ? (
                    <tr><td colSpan={5} className="px-3 py-2 text-gray-400">Memuat…</td></tr>
                  ) : milikStaff.length === 0 ? (
                    <tr><td colSpan={5} className="px-3 py-2 text-gray-400">Belum ada riwayat. Semua proyek memakai atasan sekarang.</td></tr>
                  ) : milikStaff.map(p => (
                    <tr key={p.id}>
                      <td className="px-3 py-1.5 font-semibold text-gray-700">{p.atasan_id ? nama.get(p.atasan_id) ?? '-' : 'tanpa atasan'}</td>
                      <td className="px-3 py-1.5">{fmt(p.berlaku_dari, 'sejak awal')}</td>
                      <td className="px-3 py-1.5">{fmt(p.berlaku_sampai, 'sekarang')}</td>
                      <td className="px-3 py-1.5 text-gray-500">{p.catatan ?? ''}</td>
                      <td className="px-3 py-1.5 text-right">
                        <button type="button" disabled={menyimpan} onClick={() => hapus(p)}
                          className="text-[11px] font-semibold text-red-600 hover:underline disabled:opacity-50">Hapus</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-lg border border-indigo-100 bg-indigo-50/40 p-3 flex flex-wrap items-end gap-2">
              <label className="text-[11px] text-gray-600 flex flex-col gap-1">Atasan sebelum pindah
                <select aria-label="Atasan lama" value={atasanLama} onChange={e => setAtasanLama(e.target.value)} className={pilihCls}>
                  <option value="">Pilih…</option>
                  {atasanPilihan.filter(u => u.id !== staffId).map(u => <option key={u.id as string} value={u.id as string}>{u.full_name as string} ({u.jabatan as string})</option>)}
                </select>
              </label>
              <label className="text-[11px] text-gray-600 flex flex-col gap-1">Mulai pindah tanggal
                <input type="date" aria-label="Tanggal pindah" value={tglPindah} onChange={e => setTglPindah(e.target.value)} className={pilihCls} />
              </label>
              <button type="button" disabled={menyimpan} onClick={catatPindah}
                className="px-3 py-2 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50">
                Catat pindah tim
              </button>
            </div>
          </>)}
        </div>
      )}
    </details>
  );
}
