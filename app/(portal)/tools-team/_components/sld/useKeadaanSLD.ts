'use client';
import { type SetStateAction, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getSession } from '@/lib/auth/sesi';
import { merek as merekKini } from '@/lib/merek/inti';
import { contohVoiceKamar } from '@/lib/sld/contoh';
import {
  bersihkanDok, dokBaru, hapusFotoLokal, hurufSah, pasangFoto, petaFoto, tanpaFoto, ubahKertas
} from '@/lib/sld/dok';
import { dokRuang, gabungRuang, jumlahRuang, semuaPerangkat } from '@/lib/sld/ruang';
import { rapikanLabel, terapkanQtyDiNama } from '@/lib/sld/rapikan';
import { geometri } from '@/lib/sld/gambar/geometri';
import { segarkanFotoTim as segarkanFotoTimDok, type ItemTim } from '@/lib/sld/katalog/tim';
import { isiPreset, presetKabel } from '@/lib/sld/katalog/preset-kabel';
import { periksaDok } from '@/lib/sld/turunan';
import { type Format, hapusObjek, terapkanFormat } from '@/lib/sld/pilih';
import { gantiTeks } from '@/lib/sld/cari';
import { type Arah, type CaraSambung, hubungkanBanyak, tambahTerhubung } from '@/lib/sld/sambung-cepat';
import { type BlokJudul, type DokSLD, type Kertas } from '@/lib/sld/tipe';
import { useRiwayat } from '../bersama/riwayat';
import { hapusIngatanLama, muatFotoDraf, muatGaleri, muatLogo, simpanFotoDraf } from './foto-lokal';
import { useEditPerangkat } from './keadaan/useEditPerangkat';
import { useEditKabel } from './keadaan/useEditKabel';
import { useKlipSLD } from './keadaan/useKlipSLD';
import type { Pilihan } from './keadaan/usePilihanSLD';
import { useFotoSLD } from './keadaan/useFotoSLD';
import { useEditKeterangan } from './keadaan/useEditKeterangan';
import { usePilihanSLD } from './keadaan/usePilihanSLD';
import { useRuangSLD } from './keadaan/useRuangSLD';

const KUNCI = 'tools-team-sld-v1';

export type Alat = 'pilih' | 'geser' | 'garis' | 'panah' | 'teks' | 'area' | 'format' | 'hapus';

const namaPengguna = () => {
  const u = getSession<{ full_name?: string; username?: string }>();
  return u?.full_name || u?.username || '';
};

function muatDraf(): DokSLD | null {
  try {
    const mentah = JSON.parse(localStorage.getItem(KUNCI) ?? 'null') as Record<string, unknown> | null;
    const d = bersihkanDok(mentah, merekKini().penyetujuDokumen);
    return d && mentah && !('kertas' in mentah) ? ubahKertas(d, '169') : d;
  } catch { return null; }
}

export function useKeadaanSLD() {
  const [proyek, setProyek] = useState<DokSLD>(() => dokBaru('', merekKini().penyetujuDokumen));
  const [ruangAktif, setRuangAktifState] = useState(0);
  const ruangRef = useRef(0);
  const aktif = Math.min(ruangAktif, jumlahRuang(proyek) - 1);
  const dok = useMemo(() => dokRuang(proyek, aktif), [proyek, aktif]);
  const setDok = useCallback((f: SetStateAction<DokSLD>) => setProyek(p => {
    const i = Math.min(ruangRef.current, jumlahRuang(p) - 1), lama = dokRuang(p, i), baru = typeof f === 'function' ? f(lama) : f;
    return baru === lama ? p : gabungRuang(p, i, baru);
  }), []);
  const [siap, setSiap] = useState(false);
  const [pilih, setPilih] = useState<Pilihan>(null);
  const [galatSimpan, setGalatSimpan] = useState(false);
  const { galeri, setGaleri, logo, setLogoState, tambahGaleri, hapusGaleri, setLogo, pasangFotoKe } = useFotoSLD({ setGalatSimpan, setDok });
  const mulaiRef = useRef<(d: DokSLD) => void>(() => {});

  useEffect(() => {
    let batal = false;
    const d = muatDraf() ?? dokBaru(namaPengguna(), merekKini().penyetujuDokumen);
    void Promise.all([muatFotoDraf().catch(() => ({})), muatGaleri().catch(() => []), muatLogo().catch(() => null)]).then(([peta, g, l]) => {
      if (batal) return;
      void hapusIngatanLama().catch(() => {});
      const awal = pasangFoto(d, peta);
      setProyek(awal); setGaleri(g); setLogoState(l); setSiap(true); mulaiRef.current(awal);
    });
    return () => { batal = true; };
  }, []);
  useEffect(() => {
    if (!siap) return;
    const t = setTimeout(() => {
      try { localStorage.setItem(KUNCI, JSON.stringify(tanpaFoto(proyek))); setGalatSimpan(false); } catch { setGalatSimpan(true); }
    }, 500);
    return () => clearTimeout(t);
  }, [proyek, siap]);
  const kunciFoto = semuaPerangkat(proyek).map(p => (p.gambar ? `${p.id}:${p.gambar.length}` : '')).join('|');
  const dokRef = useRef(dok);
  const {
    setGrup, terpilih, terpilihRef, pilihRef, pilihBanyak, togglePilih, kelompokkanTerpilih, kunciTerpilih,
    geserGrup, hapusTerpilih, ratakanTerpilih, urutkanTerpilih, samakanUkuranTerpilih,
  } = usePilihanSLD({ pilih, dokRef, setPilih, setDok });
  const {
    ubahKabel, presetTerakhir, kabelBaruId, setKabelBaruId, setPresetTerakhir, hubungkan, kabelBebas, geserKabel,
    bersihkanKabelYatim,
  } = useEditKabel({ setDok, setPilih });
  const { tambahZona, ubahZona, tambahGarisBebas, ubahGarisBebas, tambahTeks, ubahTeks, duplikatTeks } = useEditKeterangan({ dokRef, setDok, setPilih });
  const {
    ubahPerangkat, putarPerangkat, balikPerangkat, tambahObjekTim, tambahPerangkat, duplikat, aturLabelDi,
    aturLebarLabel, aturModel,
  } = useEditPerangkat({ setDok, dokRef, setPilih }); dokRef.current = dok;
  const proyekRef = useRef(proyek); proyekRef.current = proyek;
  useEffect(() => {
    if (!siap) return;
    const t = setTimeout(() => { simpanFotoDraf(petaFoto(proyekRef.current)).catch(() => setGalatSimpan(true)); }, 600);
    return () => clearTimeout(t);
  }, [kunciFoto, siap]);

  const riwayat = useRiwayat(proyek, setProyek);
  mulaiRef.current = riwayat.mulaiBaru;
  const geo = useMemo(() => geometri(dok), [dok]);
  const temuan = useMemo(() => periksaDok(dok), [dok]);
  const setWatermark = useCallback((aktif: boolean) => setDok(d => ({ ...d, watermark: aktif })), [setDok]);

  const ubahBlok = useCallback((p: Partial<BlokJudul>) => setDok(d => ({ ...d, blok: { ...d.blok, ...p } })), [setDok]);
  const [alat, setAlat] = useState<Alat>('pilih');
  const gambarKabel = alat === 'garis';
  const setGambarKabel = useCallback((v: boolean) => setAlat(v ? 'garis' : 'pilih'), []);
  const terapkanFormatKe = useCallback((f: Format, id: string) => setDok(d => terapkanFormat(d, f, id)), [setDok]); terpilihRef.current = terpilih; pilihRef.current = pilih;
  const { salin, tempel, gandakan } = useKlipSLD({ dokRef, terpilihRef, setDok, pilihBanyak });
  const hubungkanTerpilih = useCallback((cara: CaraSambung) => {
    const h = hubungkanBanyak(dokRef.current, terpilihRef.current, cara, isiPreset(presetKabel(presetTerakhir)));
    if (h.kabel.length) { setDok(h.dok); dokRef.current = h.dok; }
    return h;
  }, [presetTerakhir, setDok]);
  const tambahCepat = useCallback((id: string, arah: Arah) => {
    const h = tambahTerhubung(dokRef.current, id, arah, isiPreset(presetKabel(presetTerakhir)));
    if (!h) return false;
    setDok(h.dok); dokRef.current = h.dok; setPilih({ jenis: 'p', id: h.id }); setGrup({ utama: null, ids: [] });
    return true;
  }, [presetTerakhir, setDok]);
  const gantiSemua = useCallback((cari: string, ganti: string) => { const h = gantiTeks(dokRef.current, cari, ganti); if (h.jumlah) setDok(h.dok); return h.jumlah; }, [setDok]);
  const aturLompat = useCallback((aktif: boolean) => setProyek(p => ({ ...p, tanpaLompat: aktif ? undefined : true })), []);

  const hapus = useCallback((p: Pilihan) => {
    if (!p) return;
    setDok(d => hapusObjek(d, [p.id]));
    setPilih(null);
  }, [setDok]);
  const aturSheet2 = useCallback((aktif: boolean) => setProyek(p => ({ ...p, tanpaKoneksi: aktif ? undefined : true })), []);
  const aturKertas = useCallback((k: Kertas) => setProyek(p => ubahKertas(p, k)), []);
  const qtyDariNama = useCallback(() => setDok(d => terapkanQtyDiNama(d)), [setDok]);
  const rapikanSemuaLabel = useCallback(() => { const h = rapikanLabel(dokRef.current); if (h.dipindah) setDok(h.dok); return h.dipindah; }, [setDok]);
  const { ubahBoq, pilihRuang, tambahRuangBaru, duplikatRuangKe, hapusRuangKe, namaiRuangKe } = useRuangSLD({ setProyek, ruangRef, setRuangAktifState, setPilih, proyekRef });
  const aturHurufDok = useCallback((kunci: 'perangkat' | 'kabel', nilai: number | undefined) => setDok(d => {
    const huruf = { ...d.huruf, [kunci]: hurufSah(nilai) };
    return { ...d, huruf: huruf.perangkat || huruf.kabel ? huruf : undefined };
  }), [setDok]);

  const hapusSemuaFotoLokal = useCallback(() => setProyek(p => hapusFotoLokal(p)), []);
  const segarkanFotoTim = useCallback((daftar: ItemTim[]) => setProyek(p => segarkanFotoTimDok(p, daftar) ?? p), []);
  const muat = useCallback((d: DokSLD) => { ruangRef.current = 0; setRuangAktifState(0); setProyek(d); riwayat.mulaiBaru(d); setPilih(null); }, [riwayat]);
  const baru = useCallback(() => muat(dokBaru(namaPengguna(), merekKini().penyetujuDokumen)), [muat]);
  const contoh = useCallback(() => muat(ubahKertas(contohVoiceKamar(namaPengguna()), '169')), [muat]);

  return {
    dok, setDok, proyek, ruangAktif: aktif, pilihRuang, tambahRuangBaru, duplikatRuangKe, qtyDariNama, rapikanSemuaLabel, hapusRuangKe, namaiRuangKe, siap, pilih, setPilih, geo, temuan, riwayat, galatSimpan, galeri, tambahGaleri, hapusGaleri, pasangFotoKe, logo, setLogo, setWatermark,
    ubahBlok, ubahPerangkat, putarPerangkat, balikPerangkat, ubahKabel, tambahTeks, ubahTeks, duplikatTeks, terpilih, pilihBanyak, togglePilih, geserGrup, salin, tempel, gandakan, hubungkanTerpilih, tambahCepat, kelompokkanTerpilih, kunciTerpilih, hapusTerpilih, ratakanTerpilih,
    aturLabelDi, aturLebarLabel, aturModel, tambahZona, ubahZona, tambahGarisBebas, ubahGarisBebas,
    bersihkanKabelYatim, aturKertas, aturSheet2, aturHurufDok, ubahBoq, tambahPerangkat, tambahObjekTim, segarkanFotoTim, hapusSemuaFotoLokal, duplikat, hubungkan, kabelBebas, geserKabel, hapus, muat, baru, contoh,
    presetTerakhir, setPresetTerakhir, kabelBaruId, setKabelBaruId, gambarKabel, setGambarKabel, alat, setAlat, terapkanFormatKe, urutkanTerpilih, samakanUkuranTerpilih, gantiSemua, aturLompat,
  };
}

export type KeadaanSLD = ReturnType<typeof useKeadaanSLD>;
