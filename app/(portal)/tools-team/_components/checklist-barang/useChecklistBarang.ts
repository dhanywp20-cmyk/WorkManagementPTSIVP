'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  type DokChecklist, dokBaru, bacaDraf, type ItemBarang, itemBaru, MAKS_ITEM, ringkas, snGanda, selisihTerima,
  type Penanda,
} from '@/lib/checklist/barang';
import type { ConfirmState } from '@/components/dialog/ConfirmDialog';
import { isPimpinan } from '@/lib/pengguna/pimpinan';
import { getSession } from '@/lib/auth/sesi';
import { muatDraf, hariIni, KUNCI, type Saring, adapterCek } from './draf';
import type { Impor } from '../cekbarang/PratinjauImpor';
import { useBerkas } from '../bersama/berkas/useBerkas';
import { useFotoCek } from '../cekbarang/useFotoCek';
import { useTitipan } from '../bersama/antar-alat';
import { imporBerkas, unduhPdfChecklist } from '../cekbarang/berkas';

export function useChecklistBarang() {
  const [d, setD] = useState<DokChecklist>(() => muatDraf() ?? dokBaru(hariIni()));
  useEffect(() => {
    const t = setTimeout(() => { try { localStorage.setItem(KUNCI, JSON.stringify(d)); } catch {  } }, 400);
    return () => clearTimeout(t);
  }, [d]);

  const [ubah, setUbah] = useState(false);
  const [cari, setCari] = useState('');
  const [saring, setSaring] = useState<Saring>('semua');
  const [impor, setImpor] = useState<Impor | null>(null);
  const [sibuk, setSibuk] = useState<'' | 'baca' | 'pdf' | 'template' | 'excel'>('');
  const [pesan, setPesan] = useState<{ t: string; galat?: boolean } | null>(null);
  const [seret, setSeret] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState<ConfirmState | null>(null);
  const inputBerkas = useRef<HTMLInputElement>(null);
  const [hanyaLihat] = useState(() => isPimpinan(getSession()));
  const berkas = useBerkas({
    adapter: adapterCek, data: d, hanyaLihat, namaAwal: () => d.judul.trim() || `Checklist ${d.tanggal}`,
    terapkan: x => { const v = bacaDraf(x); if (!v) return false; setD(v); setImpor(null); setUbah(false); return true; },
  });

  const galatFoto = useCallback((t: string) => setPesan({ t, galat: true }), []);
  const idItem = useMemo(() => d.items.map(it => it.id), [d.items]);
  const foto = useFotoCek(idItem, galatFoto);
  useTitipan('cekbarang', t => {
    const items: ItemBarang[] = [];
    let grup = '';
    for (const b of t.barang) {
      if (b.kategori && b.kategori !== grup) { grup = b.kategori; items.push(itemBaru({ nama: grup, grup: true })); }
      items.push(itemBaru({ nama: b.nama.slice(0, 500), spek: (b.spek ?? '').slice(0, 500), qty: String(b.qty), satuan: b.satuan ?? '', ket: (b.ket ?? '').slice(0, 500) }));
    }
    setImpor({ nama: t.sumber, items: items.slice(0, MAKS_ITEM), buang: new Set(), project: t.project });
    setUbah(false); setCari(''); setSaring('semua'); setPesan(null);
  });
  const r = useMemo(() => ringkas(d.items), [d.items]);
  const ganda = useMemo(() => snGanda(d.items), [d.items]);
  const nomor = useMemo(() => {
    const m = new Map<string, number>();
    let n = 0;
    for (const it of d.items) if (!it.grup) m.set(it.id, ++n);
    return m;
  }, [d.items]);
  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q && saring === 'semua') return d.items;
    return d.items.filter(it => !it.grup
      && (saring === 'semua' || (saring === 'belum' ? !it.status : saring === 'kurang' ? (selisihTerima(it)?.kurang ?? 0) > 0 : it.status === saring))
      && (!q || `${it.nama} ${it.spek} ${it.ket} ${it.sn ?? ''}`.toLowerCase().includes(q)));
  }, [d.items, cari, saring]);

  const ubahDok = (p: Partial<DokChecklist>) => setD(x => ({ ...x, ...p }));
  const ubahItem = useCallback((id: string, p: Partial<ItemBarang>) =>
    setD(x => ({ ...x, items: x.items.map(it => (it.id === id ? { ...it, ...p } : it)) })), [setD]);
  const hapusItem = useCallback((id: string) => setD(x => ({ ...x, items: x.items.filter(it => it.id !== id) })), [setD]);
  const ubahPenanda = (i: number, p: Partial<Penanda>) => setD(x => ({ ...x, penanda: x.penanda.map((v, j) => (j === i ? { ...v, ...p } : v)) }));

  const tambahItem = (isi: Pick<ItemBarang, 'nama' | 'spek' | 'qty' | 'satuan'>) => {
    setD(x => (x.items.length >= MAKS_ITEM ? x : { ...x, items: [...x.items, itemBaru(isi)] }));
    setCari(''); setSaring('semua'); setPesan(null);
  };

  const bacaBerkas = async (f?: File | null) => {
    if (!f || sibuk) return;
    setSibuk('baca'); setPesan(null);
    try { setImpor({ nama: f.name, items: await imporBerkas(f), buang: new Set() }); } catch (e) {
      setPesan({ t: e instanceof Error ? e.message : 'Berkas gagal dibaca.', galat: true });
    } finally {
      setSibuk('');
      if (inputBerkas.current) inputBerkas.current.value = '';
    }
  };
  const pakaiImpor = (cara: 'ganti' | 'tambah') => {
    if (!impor) return;
    const baru = impor.items.filter(it => !impor.buang.has(it.id));
    setD(x => ({ ...x, project: x.project || impor.project || '', items: (cara === 'ganti' ? baru : [...x.items, ...baru]).slice(0, MAKS_ITEM) }));
    setPesan({ t: `${baru.filter(it => !it.grup).length} barang dari ${impor.nama} ${cara === 'ganti' ? 'dipakai' : 'ditambahkan'}.` });
    setImpor(null); setUbah(false); setCari(''); setSaring('semua');
  };

  const unduhPdf = async () => {
    setSibuk('pdf'); setPesan(null);
    try {
      const u = getSession<{ full_name?: string; username?: string }>();
      const oleh = u?.full_name || u?.username;
      const waktu = new Date().toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      await unduhPdfChecklist(d, `Dicetak ${waktu}${oleh ? ` oleh ${oleh}` : ''}`, foto.foto);
    } catch (e) {
      setPesan({ t: e instanceof Error ? e.message : 'PDF gagal dibuat.', galat: true });
    } finally { setSibuk(''); }
  };

  const sisaKeSesuai = () => {
    if (!r.belum) return;
    setKonfirmasi({
      message: `Tandai ${r.belum} barang yang belum dicek sebagai sesuai / ada?`, confirmLabel: 'Tandai sesuai',
      onConfirm: () => setD(x => ({ ...x, items: x.items.map(it => (it.grup || it.status ? it : { ...it, status: 'ok' })) })),
    });
  };
  const kosongkanCek = () => setKonfirmasi({
    message: 'Kosongkan semua hasil cek?', description: 'Status cek, keterangan, qty diterima, serial number, foto bukti & tanda tangan dikosongkan. Daftar barang tetap.', danger: true, confirmLabel: 'Kosongkan',
    onConfirm: () => {
      setD(x => ({ ...x, items: x.items.map(it => ({ ...it, status: '', ket: '', diterima: undefined, sn: undefined })), penanda: x.penanda.map(p => ({ ...p, ttd: '' })) }));
      foto.kosongkan();
    },
  });
  const mulaiBaru = () => setKonfirmasi({
    message: 'Mulai checklist baru?', description: 'Daftar, hasil cek & tanda tangan saat ini dihapus dari perangkat ini.', danger: true, confirmLabel: 'Mulai baru',
    onConfirm: () => {
      setD(x => ({ ...dokBaru(hariIni()), penanda: x.penanda.map(p => ({ ...p, ttd: '' })) }));
      setImpor(null); setUbah(false); setCari(''); setSaring('semua'); setPesan(null); berkas.pakaiFile(null); foto.kosongkan();
    },
  });

  const dicek = r.ok + r.tidak;
  const persen = r.total ? Math.round((dicek / r.total) * 100) : 0;

  return {
    d, setD, ubah, setUbah, cari, setCari, saring, setSaring, impor, setImpor, sibuk, setSibuk, pesan, setPesan,
    seret, setSeret, konfirmasi, setKonfirmasi, inputBerkas, berkas, foto, r, ganda, nomor, tampil, ubahDok,
    ubahItem, hapusItem, ubahPenanda, tambahItem, bacaBerkas, pakaiImpor, unduhPdf, sisaKeSesuai, kosongkanCek,
    mulaiBaru, dicek, persen,
  };
}
