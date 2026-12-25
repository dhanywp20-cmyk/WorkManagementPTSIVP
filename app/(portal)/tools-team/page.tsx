'use client';
import { Suspense, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { PageHeader } from '@/components';
import { getSession, startSessionWatcher } from '@/lib/auth/sesi';
import { Ikon } from '@/components/ui/Ikon';
import type { SubLED } from './_components/KalkulatorLED';
import { bolehLihatPustaka } from '@/lib/pustaka/inti';
import { alatAvBoleh } from '@/lib/lisensi/klien';
import { WAJIB_LISENSI } from '@/lib/lisensi/mode';
import { muatLisensi } from '@/components/fitur/Lisensi';
import { catatPemakaian } from '@/lib/sistem/pemakaian';
import { PenjagaAlat } from './_components/bersama/PenjagaAlat';
import { KonteksLayarPenuh, useLayarPenuh } from './_components/bersama/layar-penuh';
import { Expand, Minimize } from 'lucide-react';
import { useBukaAlat } from './_components/bersama/antar-alat';
import { LoadingScreen, InlineSpinner } from '@/components/ui/LoadingScreen';

const Memuat = () => <InlineSpinner label="Memuat alat…" className="h-[420px]" />;
const Desain3D = dynamic(() => import('./_components/Desain3D'), { ssr: false, loading: Memuat });
const KalkulatorLED = dynamic(() => import('./_components/KalkulatorLED').then(m => m.KalkulatorLED), { loading: Memuat });
const KalkulatorAV = dynamic(() => import('./_components/KalkulatorAV').then(m => m.KalkulatorAV), { loading: Memuat });
const SLD = dynamic(() => import('./_components/SLD').then(m => m.SLD), { loading: Memuat });
const Pustaka = dynamic(() => import('./_components/Pustaka').then(m => m.Pustaka), { loading: Memuat });
const ProductComparison = dynamic(() => import('./_components/ProductComparison').then(m => m.ProductComparison), { loading: Memuat });
const ChecklistBarang = dynamic(() => import('./_components/ChecklistBarang').then(m => m.ChecklistBarang), { loading: Memuat });

const ALAT = [
  { k: '3d', judul: 'Desain 3D Ruang', ket: 'Tata letak ruang AV + analisis jarak pandang', ikon: '🧊', C: Desain3D },
  { k: 'led', judul: 'LED Configurator', ket: 'Calculator LED, Screen & Power Connection, daftar material & penawaran', ikon: '📺', C: KalkulatorLED },
  { k: 'av', judul: 'Kalkulator AV', ket: 'Ukuran layar, videowall & IFP (BOM & penawaran), proyektor, sinyal & jaringan AV, audio & akustik, daya, rak, PoE, cakupan mikrofon, kamera, isi pipa & tray kabel', ikon: '🧮', C: KalkulatorAV },
  { k: 'sld', judul: 'Single Line Diagram', ket: 'Diagram koneksi perangkat (SLD) A3: kanvas drag & drop, tabel koneksi, daftar perangkat, ekspor PDF / PNG', ikon: '〰', C: SLD },
  { k: 'banding', judul: 'Product Comparison', ket: 'Battle card perbandingan produk dari brosur PDF - template baku, diverifikasi Team PTS', ikon: '⚖️', C: ProductComparison },
  { k: 'cekbarang', judul: 'Checklist Barang', ket: 'Impor daftar barang dari Excel / PDF, centang hasil cek, unduh PDF bertanda tangan', ikon: '📋', C: ChecklistBarang },
  { k: 'pustaka', judul: 'Pustaka', ket: 'Katalog produk, data acuan & artikel panduan tim - diisi Admin, dipakai kalkulator', ikon: '📚', C: Pustaka },
] as const;
const PUNYA_LAYAR = new Set(['3d', 'sld']);
type Alat = (typeof ALAT)[number];
const bolehSesi = (x: Alat) => x.k !== 'pustaka' || bolehLihatPustaka(getSession<Parameters<typeof bolehLihatPustaka>[0]>());
const alatAwal = (daftar: readonly Alat[], q: string | null) => {
  const k = q === 'koneksi' ? 'led' : q;
  return daftar.some(a => a.k === k) ? k! : daftar[0]?.k ?? '';
};

function ToolsKerjaInner() {
  const sp = useSearchParams();
  const [siap, setSiap] = useState(false);
  const [alat, setAlat] = useState<Alat[]>(() => ALAT.filter(bolehSesi));
  const [aktif, setAktif] = useState<string>(() => alatAwal(alat, sp.get('alat')));
  const subQ = sp.get('sub');
  const subAwal: SubLED = sp.get('alat') === 'koneksi' ? 'koneksi' : (['koneksi', 'daya', 'banding', 'konten', 'lapangan'] as const).find(v => v === subQ) ?? 'led';

  useEffect(() => {
    const u = getSession();
    if (!u) {
      const target = window.top !== window ? window.top : window;
      if (target) target.location.href = '/dashboard';
      return;
    }
    let hidup = true;
    (WAJIB_LISENSI ? muatLisensi() : Promise.resolve()).then(() => {
      if (!hidup) return;
      const izin = ALAT.filter(x => bolehSesi(x) && alatAvBoleh(x.k));
      setAlat(izin);
      setAktif(a => (izin.some(x => x.k === a) ? a : alatAwal(izin, new URLSearchParams(window.location.search).get('alat'))));
      setSiap(true);
    });
    const henti = startSessionWatcher();
    return () => { hidup = false; henti(); };
  }, []);
  useEffect(() => { if (siap && aktif) catatPemakaian('tools-team', aktif); }, [siap, aktif]);

  const [penuh, aturPenuh] = useLayarPenuh();
  const [dibuka, setDibuka] = useState<string[]>([aktif]);
  if (!dibuka.includes(aktif)) setDibuka([...dibuka, aktif]);
  const pilih = (k: string) => {
    if (!alat.some(a => a.k === k)) return;
    setAktif(k);
    aturPenuh(false);
    try { const url = new URL(window.location.href); url.searchParams.set('alat', k); url.searchParams.delete('sub'); window.history.replaceState(null, '', url); } catch {  }
  };
  const pilihSub = (sub: SubLED) => {
    try { const url = new URL(window.location.href); url.searchParams.set('alat', 'led'); if (sub === 'led') url.searchParams.delete('sub'); else url.searchParams.set('sub', sub); window.history.replaceState(null, '', url); } catch {  }
  };
  useBukaAlat(pilih);
  const barisAlat = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const b = barisAlat.current;
    const t = b?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (b && t && b.scrollWidth > b.clientWidth) b.scrollTo({ left: t.offsetLeft - (b.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' });
  }, [aktif, siap]);

  if (!siap) return <LoadingScreen message="Memuat AV Solution Tools…" />;
  if (!alat.length) {
    return (
      <div className="min-h-screen" style={{ background: 'var(--latar-halaman, #f1f5f9)' }}>
        <PageHeader icon="🧮" title="AV Solution Tools" subtitle="Kalkulator & desain untuk engineer Audio Visual" />
        <p className="mx-auto mt-10 max-w-md rounded-xl border border-slate-200 bg-white px-5 py-4 text-center text-sm text-slate-600">
          Belum ada alat AV Solution Tools yang terbuka untuk akun atau lisensi ini. Hubungi admin platform Anda.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--latar-halaman, #f1f5f9)' }}>
      <PageHeader icon="🧮" title="AV Solution Tools" subtitle="Kalkulator & desain untuk engineer Audio Visual">
        <div ref={barisAlat} role="group" aria-label="Pilih alat"
          className="relative flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto overflow-x-auto sm:overflow-visible sm:flex-wrap py-1 -my-1 gulir-tanpa-bilah">
        {alat.map(a => {
          const on = a.k === aktif;
          return (
            <button key={a.k} type="button" onClick={() => pilih(a.k)} aria-pressed={on} title={a.ket}
              className={`flex shrink-0 whitespace-nowrap items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl text-[13px] sm:text-sm font-bold transition-all sm:hover:scale-105 ${on
                ? 'text-white hover:opacity-90'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'}`}
              style={on ? { background: 'linear-gradient(135deg, var(--merek-utama), var(--merek-utama-2))', boxShadow: '0 4px 14px var(--merek-utama-tembus)' } : undefined}>
              <Ikon nama={a.ikon} ukuran={15} />{a.judul}
            </button>
          );
        })}
        <button type="button" onClick={() => aturPenuh(true)} title="Layar penuh (Esc untuk keluar)" aria-label="Layar penuh"
          className="grid shrink-0 place-items-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition-all sm:hover:scale-105">
          <Expand size={16} aria-hidden="true" />
        </button>
        </div>
      </PageHeader>
      <div className="mx-auto px-3 sm:px-6 py-4 space-y-4">
        <main data-tanpa-miring className="min-w-0">
          {alat.filter(a => dibuka.includes(a.k)).map(a => {
            const layar = penuh && a.k === aktif && !PUNYA_LAYAR.has(a.k);
            return (
              <section key={a.k} hidden={a.k !== aktif} aria-label={a.judul}
                className={layar ? 'fixed top-0 right-0 bottom-0 left-0 z-[900] overflow-auto bg-slate-100 px-2 sm:px-4 pb-4 print:static print:overflow-visible print:p-0' : undefined}>
                {layar && (
                  <div className="sticky top-0 z-40 -mx-2 sm:-mx-4 mb-3 flex items-center gap-2 border-b border-slate-200 bg-white/95 px-3 py-2 backdrop-blur print:hidden">
                    <Ikon nama={a.ikon} ukuran={15} />
                    <span className="min-w-0 flex-1 truncate text-sm font-bold text-slate-800">{a.judul}</span>
                    <button type="button" onClick={() => aturPenuh(false)} title="Keluar layar penuh (Esc)"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50">
                      <Minimize size={14} aria-hidden="true" />Keluar layar penuh
                    </button>
                  </div>
                )}
                <KonteksLayarPenuh.Provider value={{ penuh: penuh && a.k === aktif, atur: aturPenuh }}>
                <PenjagaAlat nama={a.judul}>{a.k === 'led' ? <KalkulatorLED subAwal={subAwal} onSub={pilihSub} /> : <a.C />}</PenjagaAlat>
              </KonteksLayarPenuh.Provider>
              </section>
            );
          })}
        </main>
      </div>
    </div>
  );
}

export default function ToolsKerjaPage() {
  return <Suspense fallback={null}><ToolsKerjaInner /></Suspense>;
}
