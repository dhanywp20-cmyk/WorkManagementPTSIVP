'use client';
import { useMemo, useState } from 'react';
import { ConfirmDialog, type ConfirmState, ModalTolak, TombolSetujui, TombolTolak } from '@/components';
import { CheckCheck, Eraser, Send, ShieldCheck, Trophy } from 'lucide-react';
import { type Bahasa, jumlahCek, type KartuBanding, loloskanSemua } from '@/lib/perbandingan/inti';
import { buangBarisSama, hitungUnggul, jumlahBarisSama, labelProduk } from '@/lib/perbandingan/rapikan';
import { type CaraSusun, PanelBuat } from './perbandingan/PanelBuat';
import { PratinjauKartu } from './perbandingan/PratinjauKartu';
import { DaftarPengajuan } from './perbandingan/DaftarPengajuan';
import { useBuatPerbandingan } from './perbandingan/useBuatPerbandingan';
import { type RingkasPengajuan, usePengajuan } from './perbandingan/usePengajuan';
import { type FormatUnduh, unduhBanding } from './perbandingan/ekspor';
import { TombolUnduh } from './perbandingan/TombolUnduh';
import { LibraryBanding } from './perbandingan/LibraryBanding';
import { useDrafLokal } from './bersama/penjaga-kerja';
import { getSession } from '@/lib/auth/sesi';
import { isPimpinan } from '@/lib/pengguna/pimpinan';
import { adapterTim } from './bersama/berkas/tipe';
import { useBerkas } from './bersama/berkas/useBerkas';
import { BilahFile } from './bersama/berkas/BilahFile';
import { DialogBerkas } from './bersama/berkas/DialogBerkas';

type Tab = 'buat' | 'pengajuan' | 'pustaka';
type Mode = { jenis: 'baru' } | { jenis: 'periksa'; r: RingkasPengajuan } | { jenis: 'lihat'; r: Pick<RingkasPengajuan, 'id' | 'judul' | 'status'>; asal: Tab };
type IsiBanding = { kartu: KartuBanding | null; bahasa: Bahasa };
const adapterBanding = adapterTim('banding', 'comparison', x => {
  const k = (x as IsiBanding).kartu;
  return k ? [k.judul, k.produk.map(p => p.nama).join(' vs ')].filter(Boolean).join(' · ') : 'Belum disusun';
});
const sahBanding = (x: unknown): x is IsiBanding => {
  const d = x as IsiBanding | null;
  return !!d && typeof d === 'object' && (d.bahasa === 'en' || d.bahasa === 'id')
    && (d.kartu === null || (typeof d.kartu === 'object' && Array.isArray(d.kartu.produk) && Array.isArray(d.kartu.bagian)));
};
const tombol = 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-bold disabled:opacity-50';

export function ProductComparison() {
  const b = useBuatPerbandingan();
  const p = usePengajuan();
  const [tab, setTab] = useState<Tab>('buat');
  const [bahasa, setBahasa] = useState<Bahasa>('en');
  const [cara, setCara] = useState<CaraSusun>('otomatis');
  const [jawaban, setJawaban] = useState('');
  const [kartu, setKartu] = useState<KartuBanding | null>(null);
  const [mode, setMode] = useState<Mode>({ jenis: 'baru' });
  const [catatan, setCatatan] = useState('');
  const [tolakBuka, setTolakBuka] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState<ConfirmState | null>(null);
  const [pesan, setPesan] = useState<{ t: string; galat?: boolean } | null>(null);
  const [kerja, setKerja] = useState<string | null>(null);
  useDrafLokal<{ kartu: KartuBanding | null; bahasa: Bahasa } | undefined>('wm_banding_draf', mode.jenis === 'baru' ? { kartu, bahasa } : undefined, d => {
    if (d?.kartu) { setKartu(d.kartu); setBahasa(d.bahasa); }
  });
  const [hanyaLihat] = useState(() => isPimpinan(getSession()));
  const isiBerkas = useMemo(() => ({ kartu, bahasa }), [kartu, bahasa]);
  const berkas = useBerkas({
    adapter: adapterBanding, data: isiBerkas, hanyaLihat, namaAwal: () => kartu?.judul.trim() || 'Comparison',
    kosongkan: () => { setKartu(null); setPesan(null); },
    terapkan: x => { if (!sahBanding(x)) return false; setKartu(x.kartu); setBahasa(x.bahasa); setMode({ jenis: 'baru' }); setTab('buat'); return true; },
  });
  const cek = kartu ? jumlahCek(kartu) : 0;
  const sama = kartu ? jumlahBarisSama(kartu) : 0;
  const unggul = kartu ? hitungUnggul(kartu) : [];
  const label = kartu ? labelProduk(kartu) : [];
  const jalankan = async (id: string, f: () => Promise<void | string>) => {
    setKerja(id); setPesan(null);
    try { const t = await f(); if (t) setPesan({ t }); } catch (e) { setPesan({ t: (e as Error).message, galat: true }); } finally { setKerja(null); }
  };
  const terima = (h: { data: KartuBanding; dicek: number; terpangkas: string[] }) => {
    setKartu(h.data); setMode({ jenis: 'baru' });
    return [h.dicek ? `${h.dicek} nilai perlu dicek (kuning).` : 'Semua nilai bersumber dari brosur.', h.terpangkas.length ? `Teks ${h.terpangkas.join(', ')} terlalu panjang - sebagian dipangkas.` : ''].filter(Boolean).join(' ');
  };
  const bukaPengajuan = (r: RingkasPengajuan) => jalankan(r.id, async () => {
    setKartu(await p.ambil(r.id)); setCatatan(''); berkas.pakaiFile(null);
    setMode(p.peran?.verifikator && r.status === 'menunggu' ? { jenis: 'periksa', r } : { jenis: 'lihat', r, asal: 'pengajuan' }); setTab('buat');
  });
  const bukaPustaka = (r: { id: string; judul: string }) => jalankan(r.id, async () => {
    setKartu(await p.ambil(r.id)); berkas.pakaiFile(null); setMode({ jenis: 'lihat', r: { ...r, status: 'disetujui' }, asal: 'pustaka' }); setTab('buat');
  });
  const jadiDasar = (id: string) => jalankan(id, async () => {
    const k = await p.ambil(id); berkas.pakaiFile(null); setKartu(k); setMode({ jenis: 'baru' }); setTab('buat');
    return 'Isi disalin jadi Comparison baru - ubah seperlunya lalu ajukan / unduh.';
  });
  const unduhId = (id: string, f: FormatUnduh) => jalankan(id, async () => { await unduhBanding(await p.ambil(id), f); });
  const keTab = (t: Tab) => { setTab(t); if (t === 'pengajuan') void p.muat(); if (t === 'pustaka') void p.muatPustaka(); };
  const labelTab = (t: Tab) => (t === 'buat' ? 'Buat Comparison' : t === 'pustaka' ? `Library${p.pustaka ? ` (${p.pustaka.length})` : ''}`
    : `${p.peran?.verifikator ? 'Verifikasi' : 'Pengajuan saya'} (${p.daftar.filter(x => x.status === 'menunggu').length || p.daftar.length})`);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {(['buat', 'pengajuan', 'pustaka'] as const).map(t => (
          <button key={t} type="button" onClick={() => keTab(t)} aria-pressed={tab === t}
            className={`px-4 py-2 rounded-xl text-[13px] font-bold border ${tab === t ? 'bg-blue-700 border-blue-700 text-white' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
            {labelTab(t)}
          </button>
        ))}
        {p.peran && !p.peran.langsung && (
          <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-slate-600" title="PDF untuk customer harus diverifikasi Team PTS (Admin / Supervisor PTS IVP & MVI) sebelum diunduh">
            <ShieldCheck size={14} className="text-emerald-600" /> Diverifikasi Team PTS
          </span>
        )}
      </div>

      {tab === 'pustaka' ? (
        <LibraryBanding daftar={p.pustaka} galat={p.galatPustaka} muatUlang={() => void p.muatPustaka()} sibuk={kerja}
          buka={r => void bukaPustaka(r)} dasar={r => void jadiDasar(r.id)} unduh={(r, f) => void unduhId(r.id, f)} />
      ) : tab === 'pengajuan' ? (
        p.peran ? <DaftarPengajuan daftar={p.daftar} peran={p.peran} sibuk={kerja} buka={r => void bukaPengajuan(r)}
          unduh={(r, f) => void unduhId(r.id, f)} dasar={r => void jadiDasar(r.id)}
          hapus={r => setKonfirmasi({
            message: r.status === 'menunggu' && !p.peran?.verifikator ? `Tarik pengajuan "${r.judul}"?` : `Hapus "${r.judul}" dari database? Tidak bisa dibatalkan.`,
            confirmLabel: 'Hapus', danger: true, onConfirm: () => void jalankan(r.id, async () => { await p.hapus(r.id); return 'Dihapus.'; }),
          })} />
          : <p className="text-[13px] text-slate-500">{p.galat ?? 'Memuat…'}</p>
      ) : (
        <>
          {mode.jenis === 'baru' && (
            <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white border border-slate-200 px-3 py-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Berkas</span>
              <BilahFile b={berkas} />
            </div>
          )}
          {mode.jenis === 'baru' && !kartu && (
            <PanelBuat b={b} bahasa={bahasa} setBahasa={setBahasa} cara={cara} setCara={setCara} jawaban={jawaban} setJawaban={setJawaban}
              galatBrosur={t => setPesan({ t, galat: true })}
              buatOtomatis={() => void jalankan('ai', async () => terima(await b.otomatis(bahasa)))}
              salinPrompt={() => void jalankan('salin', async () => { await navigator.clipboard.writeText(b.prompt(bahasa)); return 'Prompt tersalin - tempel di AI chat, lalu tempel jawabannya di bawah.'; })}
              pakaiJawaban={() => void jalankan('pakai', async () => terima(b.pakaiJawaban(jawaban, bahasa)))} />
          )}

          {kartu && (
            <section className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white border border-slate-200 p-3">
                {cek > 0 && <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-[12px] font-bold" title="Klik sel kuning untuk memutuskan satu per satu">{cek} nilai perlu dicek</span>}
                {cek > 0 && p.peran?.lolosSemua && (mode.jenis === 'periksa' || (mode.jenis === 'baru' && p.peran.langsung)) && (
                  <button type="button" onClick={() => setKonfirmasi({ message: `Loloskan ${cek} nilai yang ditandai "cek" apa adanya?`, confirmLabel: 'Loloskan semua', onConfirm: () => setKartu(k => (k ? loloskanSemua(k) : k)) })}
                    title="Terima semua nilai bertanda cek sekaligus (berisi teks = disebut brosur, kosong = tidak dipublikasikan)"
                    className={`${tombol} text-amber-900 border border-amber-300 bg-amber-50 hover:bg-amber-100`}><CheckCheck size={15} /> Loloskan semua</button>
                )}
                {unggul.some(Boolean) && (
                  <span className="inline-flex flex-wrap items-center gap-1.5 text-[12px] font-semibold text-slate-600" title="Jumlah baris yang ditandai unggul (✓) per produk">
                    <Trophy size={14} className="text-emerald-600" aria-hidden="true" />
                    {label.map((nama, i) => (
                      <span key={i} title={nama} className={`max-w-[14rem] truncate rounded-full px-2 py-0.5 ${i === 0 ? 'bg-rose-50 text-rose-800' : 'bg-slate-100 text-slate-700'}`}>{nama}: {unggul[i]}</span>
                    ))}
                  </span>
                )}
                {sama > 0 && mode.jenis !== 'lihat' && (
                  <button type="button" title="Spesifikasi yang nilainya persis sama di semua produk tidak membedakan - buang agar kartu lebih ringkas"
                    onClick={() => setKonfirmasi({ message: `Buang ${sama} baris yang nilainya sama di semua produk?`, confirmLabel: 'Buang', onConfirm: () => setKartu(k => (k ? buangBarisSama(k) : k)) })}
                    className={`${tombol} border border-slate-200 text-slate-700 hover:bg-slate-50`}><Eraser size={15} /> Rapikan {sama} baris sama</button>
                )}
                {mode.jenis === 'baru' && <button type="button" onClick={() => berkas.baru?.()} className={`${tombol} text-slate-600 hover:bg-slate-100`}>Ulangi</button>}
                {mode.jenis !== 'baru' && <button
                  type="button"
                  onClick={() => { setKartu(null); keTab(mode.jenis === 'lihat' ? mode.asal : 'pengajuan'); setMode({ jenis: 'baru' }); }}
                  className={`${tombol} text-slate-600 hover:bg-slate-100`}
                >Kembali</button>}
                <div className="ml-auto flex flex-wrap items-center gap-2">
                  {mode.jenis === 'baru' && p.peran?.langsung && (
                    <TombolUnduh disabled={cek > 0 || (!!kerja && kerja !== 'unduh')} sibuk={kerja === 'unduh'} judul={cek > 0 ? 'Putuskan terlebih dahulu semua nilai bertanda cek' : undefined}
                      pilih={f => void jalankan('unduh', () => unduhBanding(kartu, f))} />
                  )}
                  {mode.jenis === 'baru' && p.peran && !p.peran.langsung && (
                    <button type="button" disabled={!!kerja} onClick={() => void jalankan('aju', async () => {
                      await p.ajukan(kartu);
                      setKartu(null);
                      setTab('pengajuan');
                      return 'Diajukan - Team PTS mendapat notifikasi untuk memverifikasi.';
                    })}
                      className={`${tombol} text-white bg-blue-700 hover:bg-blue-800`}><Send size={15} /> Ajukan verifikasi</button>
                  )}
                  {mode.jenis === 'periksa' && (
                    <>
                      <input
                        value={catatan}
                        onChange={e => setCatatan(e.target.value)}
                        placeholder="Catatan (opsional)"
                        aria-label="Catatan persetujuan"
                        className="w-56 rounded-lg border border-slate-200 px-2.5 py-2 text-base sm:text-[13px]"
                      />
                      <TombolTolak disabled={!!kerja} onClick={() => setTolakBuka(true)} />
                      <TombolSetujui
                        disabled={cek > 0 || !!kerja}
                        onClick={() => void jalankan('setuju', async () => {
                          await p.putuskan(mode.r.id, 'setujui', catatan, kartu);
                          setKartu(null);
                          setMode({ jenis: 'baru' });
                          setTab('pengajuan');
                          return 'Disetujui - pengaju bisa mengunduh PDF.';
                        })}
                      />
                      <ModalTolak buka={tolakBuka} onTutup={() => setTolakBuka(false)} judul="Tolak Pengajuan Comparison" sibuk={kerja === 'tolak'}
                        onTolak={alasan => {
                          setTolakBuka(false);
                          void jalankan('tolak', async () => { await p.putuskan(mode.r.id, 'tolak', alasan); setKartu(null); setMode({ jenis: 'baru' }); setTab('pengajuan'); return 'Ditolak - pengaju mendapat notifikasi.'; });
                        }} />
                    </>
                  )}
                  {mode.jenis === 'lihat' && mode.r.status === 'disetujui' && (
                    <TombolUnduh disabled={!!kerja && kerja !== 'unduh'} sibuk={kerja === 'unduh'} pilih={f => void jalankan('unduh', () => unduhBanding(kartu, f))} />
                  )}
                  {mode.jenis === 'lihat' && mode.r.status === 'ditolak' && (
                    <button type="button" onClick={() => setMode({ jenis: 'baru' })} className={`${tombol} border border-slate-200 text-slate-800 hover:bg-slate-50`}>Perbaiki & ajukan lagi</button>
                  )}
                </div>
              </div>
              <PratinjauKartu k={kartu} ubah={setKartu} bolehEdit={mode.jenis !== 'lihat'} />
            </section>
          )}
        </>
      )}
      {pesan && <p role="status" className={`text-[13px] font-semibold ${pesan.galat ? 'text-rose-700' : 'text-emerald-700'}`}>{pesan.t}</p>}
      <ConfirmDialog state={konfirmasi} onCancel={() => setKonfirmasi(null)} />
      <DialogBerkas b={berkas} />
    </div>
  );
}
