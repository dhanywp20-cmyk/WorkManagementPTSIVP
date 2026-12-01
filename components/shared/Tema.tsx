'use client';
import { useEffect, useSyncExternalStore } from 'react';

export const KUNCI_TEMA = 'wm-tema';
export const KUNCI_GAYA = 'wm-gaya';
export const KUNCI_GAYA_BAWAAN = 'wm-gaya-bawaan';
const KELAS = 'gelap';
const KELAS_MATTE = 'gaya-matte';
const LEBAR_HP = '(max-width: 767px)';

export const WARNA_BILAH = { matte: '#0f2559', glass: '#0b1430' } as const;

/* Mode Dark (nilai tersimpan tetap 'glass' supaya pilihan lama pengguna terbawa) = tema-dark.css. Hanya di
   portal setelah masuk: layar masuk, kelas/kuis online,
   dan halaman bagikan tetap terang. Sesi portal tersimpan di sessionStorage 'ivp_user' (lib/auth/sesi.ts). */
const KUNCI_SESI = 'ivp_user';
const POLA_JALUR_TERANG = '^/(kelas|checklist|project-progress/share)';

export const SKRIP_TEMA_AWAL = `try{var d=document.documentElement,h=matchMedia('${LEBAR_HP}').matches,l=localStorage,g=l.getItem('${KUNCI_GAYA}');if(h?g!=='glass':(g||l.getItem('${KUNCI_GAYA_BAWAAN}'))==='matte')d.classList.add('${KELAS_MATTE}');else if(sessionStorage.getItem('${KUNCI_SESI}')&&!new RegExp('${POLA_JALUR_TERANG}').test(location.pathname)){d.classList.add('${KELAS}');d.style.colorScheme='dark'}}catch(e){}`;

const sedangGelap = () => typeof document !== 'undefined' && document.documentElement.classList.contains(KELAS);
const sedangMatte = () => typeof document !== 'undefined' && document.documentElement.classList.contains(KELAS_MATTE);
const layarHp = () => typeof window !== 'undefined' && window.matchMedia(LEBAR_HP).matches;
const baca = (kunci: string) => { try { return localStorage.getItem(kunci); } catch { return null; } };
const bolehGelap = () => {
  try { return !!sessionStorage.getItem(KUNCI_SESI) && !new RegExp(POLA_JALUR_TERANG).test(location.pathname); }
  catch { return false; }
};

function terapkan(gelap: boolean) {
  document.documentElement.classList.toggle(KELAS, gelap);
  document.documentElement.style.colorScheme = gelap ? 'dark' : '';
  window.dispatchEvent(new CustomEvent('wm-tema', { detail: gelap }));
}

type JendelaApk = Window & { AndroidApp?: { warnaBilah?: (hex: string) => void } };

function setelBilah(matte: boolean) {
  const warna = matte ? WARNA_BILAH.matte : WARNA_BILAH.glass;
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute('content', warna));
  try { (window as JendelaApk).AndroidApp?.warnaBilah?.(warna); } catch {}
}

function selaraskanGelap(matte: boolean) {
  const gelap = !matte && bolehGelap();
  if (gelap !== sedangGelap()) terapkan(gelap);
}

function terapkanGaya(matte: boolean) {
  document.documentElement.classList.toggle(KELAS_MATTE, matte);
  setelBilah(matte);
  selaraskanGelap(matte);
  window.dispatchEvent(new CustomEvent('wm-gaya', { detail: matte }));
}

function selaraskan() {
  const pilihan = baca(KUNCI_GAYA);
  const matte = layarHp() ? pilihan !== 'glass' : (pilihan ?? baca(KUNCI_GAYA_BAWAAN)) === 'matte';
  if (matte !== sedangMatte()) terapkanGaya(matte);
  else { setelBilah(matte); selaraskanGelap(matte); }
}

/** Dipanggil saat sesi dibuat/dihapus supaya mode Dark ikut menyala/padam. */
export const EVENT_SESI = 'wm-sesi';

export function kembaliTerang() {
  try { localStorage.removeItem(KUNCI_TEMA); } catch {}
  if (typeof document !== 'undefined' && sedangGelap()) terapkan(false);
}

export function PenyelarasTema() {
  useEffect(() => {
    selaraskan();
    const dariTabLain = (e: StorageEvent) => { if (e.key === KUNCI_TEMA || e.key === KUNCI_GAYA || e.key === KUNCI_GAYA_BAWAAN) selaraskan(); };
    const mq = window.matchMedia(LEBAR_HP);
    window.addEventListener('storage', dariTabLain);
    window.addEventListener(KUNCI_GAYA_BAWAAN, selaraskan);
    window.addEventListener(EVENT_SESI, selaraskan);
    mq.addEventListener('change', selaraskan);
    return () => {
      window.removeEventListener('storage', dariTabLain);
      window.removeEventListener(KUNCI_GAYA_BAWAAN, selaraskan);
      window.removeEventListener(EVENT_SESI, selaraskan);
      mq.removeEventListener('change', selaraskan);
    };
  }, []);
  return null;
}

const langgananGaya = (ubah: () => void) => {
  window.addEventListener('wm-gaya', ubah);
  return () => window.removeEventListener('wm-gaya', ubah);
};

export function useGaya(): [boolean, () => void] {
  const matte = useSyncExternalStore(langgananGaya, sedangMatte, () => false);
  const tukar = () => {
    const baru = !sedangMatte();
    try { localStorage.setItem(KUNCI_GAYA, baru ? 'matte' : 'glass'); } catch {}
    terapkanGaya(baru);
  };
  return [matte, tukar];
}

export function IkonGaya({ matte, className = 'w-4 h-4' }: { matte: boolean; className?: string }) {
  return matte ? (
    <svg aria-hidden="true" focusable="false" className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="8.5" strokeWidth={2} />
      <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
    </svg>
  ) : (
    <svg aria-hidden="true" focusable="false" className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
    </svg>
  );
}
