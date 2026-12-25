'use client';
import { useEffect, useState } from 'react';
import { HardDriveUpload, History } from 'lucide-react';
import { Ikon } from '@/components/ui/Ikon';
import { Modal } from '@/components/dialog/Modal';
import { type RingkasanDesain, urlGambarDesain } from '@/lib/tools/desain-ruang';
import { type Ruang, warnaSah } from '../../inti';

interface BarisDesain {
  id: string; nama: string; versi: number; jumlah_benda: number; dibuat_oleh_nama: string; diubah_oleh_nama: string;
  updated_at: string; ruang: Ruang | null; ringkasan: RingkasanDesain | null;
}

const MAKS_PERANGKAT = 10;
const angka = (n: number) => n.toLocaleString('id-ID', { maximumFractionDigits: 2 });

function ukuranRuang(d: BarisDesain) {
  const r = d.ringkasan?.ruang.filter(x => x.p > 0 && x.l > 0) ?? [];
  if (r.length) return r.map(x => `${angka(x.p)} × ${angka(x.l)}${x.t > 0 ? ` × ${angka(x.t)}` : ''} m`).join(' + ');
  return d.ruang ? `${angka(d.ruang.p)} × ${angka(d.ruang.l)} × ${angka(d.ruang.t)} m` : '';
}

function pembuat(d: BarisDesain) {
  const buat = d.dibuat_oleh_nama || '', ubah = d.diubah_oleh_nama || '';
  if (buat && ubah && buat !== ubah) return `Dibuat ${buat} · diubah ${ubah}`;
  return buat || ubah ? `Oleh ${ubah || buat}` : '';
}

export function GambarVersi({ id, versi, className }: { id: string; versi: number; className: string }) {
  const [gagal, setGagal] = useState(false);
  if (gagal) return <div className={`${className} rounded-lg bg-slate-100 grid place-items-center shrink-0 text-slate-400`}><Ikon nama="🧊" ukuran={18} /></div>;
  return <img src={urlGambarDesain(id, versi)} alt="" loading="lazy" decoding="async" onError={() => setGagal(true)}
    className={`${className} object-cover rounded-lg border border-slate-100 shrink-0 bg-slate-50`} />;
}

export const JUDUL_SISI: Record<'kategori' | 'tambah' | 'ruang', { judul: string; ikon: string; ket?: string }> = {
  kategori: { judul: 'Kategori ruangan', ikon: '🏛', ket: 'Mulai dari tata letak siap pakai - semua isi tetap bisa diubah. Isi kanvas sekarang diganti (bisa dikembalikan dengan Undo).' },
  tambah: { judul: 'Tambah benda', ikon: '➕', ket: 'Klik produk untuk menambahkannya; panel tetap terbuka supaya bisa menambah beberapa sekaligus.' },
  ruang: { judul: 'Ruangan', ikon: '🏠', ket: 'Maks 4 ruang berderet ke kanan; sekat terbuka + lebar berbeda = ruang bentuk L. Saat ukuran diubah, isi ruang ikut menyesuaikan.' },
};

export function ModalBukaDesain({ buka, onTutup, aktifId, onBuka, onLaptop }: {
  buka: boolean; onTutup: () => void; aktifId: string | null; onBuka: (id: string, versi?: number) => void; onLaptop: () => void;
}) {
  const [q, setQ] = useState('');
  const [daftar, setDaftar] = useState<BarisDesain[] | null>(null);
  const [galat, setGalat] = useState('');
  const [riwayatId, setRiwayatId] = useState<string | null>(null);
  const [versi, setVersi] = useState<{ versi: number; created_at: string; dibuat_oleh_nama: string }[] | null>(null);

  useEffect(() => {
    if (!buka) return;
    let hidup = true;
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/tools-team/desain${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`, { credentials: 'include', cache: 'no-store' });
        const j = await r.json().catch(() => null);
        if (!hidup) return;
        if (r.ok && j?.ok) { setDaftar(j.daftar); setGalat(''); } else { setDaftar([]); setGalat(j?.alasan ?? 'Daftar tidak bisa dimuat.'); }
      } catch { if (hidup) { setDaftar([]); setGalat('Tidak terhubung ke server.'); } }
    }, q ? 300 : 0);
    return () => { hidup = false; clearTimeout(t); };
  }, [buka, q]);

  const lihatRiwayat = async (id: string) => {
    if (riwayatId === id) { setRiwayatId(null); return; }
    setRiwayatId(id); setVersi(null);
    try {
      const r = await fetch(`/api/tools-team/desain?id=${encodeURIComponent(id)}&riwayat=1`, { credentials: 'include', cache: 'no-store' });
      const j = await r.json().catch(() => null);
      setVersi(r.ok && j?.ok ? j.versi : []);
    } catch { setVersi([]); }
  };
  const tgl = (x: string) => new Date(x).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <Modal buka={buka} onTutup={onTutup} judul="Buka desain tersimpan" ukuran="penuh" ikon={<Ikon nama="📁" ukuran={18} />}
      keterangan="Dari laptop, atau dari desain yang disimpan anggota tim di server (versi lama bisa dibuka dari riwayat).">
      <button type="button" onClick={onLaptop}
        className="w-full sm:w-auto mb-3 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-left hover:bg-emerald-100">
        <HardDriveUpload size={20} className="text-emerald-700 shrink-0" />
        <span className="min-w-0">
          <span className="block text-[13px] font-bold text-emerald-900">Buka dari laptop (.glb)</span>
          <span className="block text-[11.5px] text-emerald-800">File yang disimpan lewat "Simpan .glb" - tanpa storage server</span>
        </span>
      </button>
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">Desain tim di server</p>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Cari nama desain atau pembuat" aria-label="Cari desain"
        className="w-full max-w-xl rounded-xl border border-slate-200 px-3 py-2 text-base sm:text-sm mb-3" />
      {galat && <p className="text-[12.5px] text-rose-700 mb-2">{galat}</p>}
      {daftar === null ? <p className="text-sm text-slate-500">Memuat...</p> : daftar.length === 0 ? (
        <p className="text-sm text-slate-500">{q ? 'Tidak ada desain yang cocok.' : 'Belum ada desain tersimpan. Simpan desain lewat tombol Simpan.'}</p>
      ) : (
        <ul className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 items-start max-h-[62vh] overflow-y-auto p-0.5">
          {daftar.map(d => {
            const ukuran = ukuranRuang(d), oleh = pembuat(d), perangkat = d.ringkasan?.perangkat ?? [];
            return (
            <li key={d.id} className={`rounded-xl border p-2.5 ${aktifId === d.id ? 'border-blue-400 bg-blue-50/40' : 'border-slate-200'}`}>
              <div className="flex gap-3">
                <GambarVersi id={d.id} versi={d.versi} className="w-32 h-20 sm:w-36 sm:h-24" />
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-bold leading-snug text-slate-900 break-words" title={d.nama}>
                    {d.nama}{aktifId === d.id && <span className="ml-1 text-[11px] font-bold text-emerald-700">· terbuka</span>}
                  </p>
                  <p className="mt-0.5 text-[12px] text-slate-700">v{d.versi}{ukuran ? ` · ${ukuran}` : ''} · {d.jumlah_benda} benda</p>
                  <p className="text-[11.5px] text-slate-500">{oleh ? `${oleh} · ` : ''}{tgl(d.updated_at)}</p>
                </div>
              </div>
              {perangkat.length > 0 && (
                <ul className="mt-2 flex flex-wrap gap-1" aria-label="Isi desain">
                  {perangkat.slice(0, MAKS_PERANGKAT).map(p => (
                    <li key={`${p.kategori}|${p.nama}`} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11.5px] leading-snug text-slate-700">
                      {p.jumlah > 1 && <b className="font-bold text-slate-900">{p.jumlah} × </b>}{p.nama}
                    </li>
                  ))}
                  {perangkat.length > MAKS_PERANGKAT && (
                    <li className="rounded-md px-1.5 py-0.5 text-[11.5px] text-slate-500">+{perangkat.length - MAKS_PERANGKAT} lainnya</li>
                  )}
                </ul>
              )}
              <div className="mt-2 flex items-center justify-end gap-1.5">
                {d.versi > 1 && (
                  <button type="button" onClick={() => void lihatRiwayat(d.id)} aria-expanded={riwayatId === d.id}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[12px] font-bold border border-slate-200 text-slate-700 hover:bg-slate-50">
                    <History size={13} /> Riwayat ({d.versi})
                  </button>
                )}
                <button type="button" onClick={() => onBuka(d.id)} className="px-5 py-1.5 rounded-lg text-[12px] font-bold text-white bg-blue-700 hover:bg-blue-800">Buka</button>
              </div>
              {riwayatId === d.id && (
                <ul className="mt-2 border-t border-slate-100 pt-1.5 space-y-0.5 max-h-48 overflow-y-auto">
                  {versi === null ? <li className="text-[12px] text-slate-500">Memuat...</li> : versi.map(v => (
                    <li key={v.versi} className="flex items-center justify-between gap-2 text-[12px]">
                      <span className="text-slate-700"><b>v{v.versi}</b> · {v.dibuat_oleh_nama || '—'} · {tgl(v.created_at)}</span>
                      <button type="button" onClick={() => onBuka(d.id, v.versi)} className="text-blue-700 font-bold hover:underline">Buka</button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
            );
          })}
        </ul>
      )}
    </Modal>
  );
}

export function PilihWarna({ label, nilai, awal, onUbah }: { label: string; nilai?: string; awal: string; onUbah: (w: string | undefined) => void }) {
  const sah = warnaSah(nilai);
  return (
    <div className="mt-2">
      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">{label}</span>
      <div className="flex items-center gap-2">
        <input type="color" aria-label={label} value={sah ?? awal} onChange={e => onUbah(e.target.value)}
          className="h-9 w-12 rounded-lg border border-slate-200 bg-white p-0.5 cursor-pointer" />
        <span className="text-[12px] font-mono text-slate-700">{sah ?? 'bawaan'}</span>
        {sah && (
          <button type="button" onClick={() => onUbah(undefined)}
            className="ml-auto px-2 py-1 rounded-lg text-[11.5px] font-bold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50">Bawaan</button>
        )}
      </div>
    </div>
  );
}
