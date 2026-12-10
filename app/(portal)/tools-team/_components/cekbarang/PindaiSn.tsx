'use client';
import { useEffect, useRef, useState } from 'react';
import { ScanLine, X } from 'lucide-react';

type Detektor = { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
type KelasDetektor = new () => Detektor;

const kelasDetektor = (): KelasDetektor | undefined =>
  typeof window === 'undefined' ? undefined : (window as unknown as { BarcodeDetector?: KelasDetektor }).BarcodeDetector;

export const bisaPindai = () => !!kelasDetektor() && typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;

export function PindaiSn({ nama, onDapat, onTutup }: { nama: string; onDapat: (sn: string) => void; onTutup: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const dapat = useRef(onDapat);
  const [galat, setGalat] = useState('');
  const [terbaca, setTerbaca] = useState<string[]>([]);
  useEffect(() => { dapat.current = onDapat; });
  useEffect(() => {
    const D = kelasDetektor();
    if (!D) return;
    let hidup = true, t = 0, aliran: MediaStream | null = null;
    const det = new D(), sudah = new Set<string>();
    const putar = async () => {
      if (!hidup || !video.current) return;
      try {
        for (const k of await det.detect(video.current)) {
          const sn = k.rawValue.trim().slice(0, 120);
          if (!sn || sudah.has(sn.toUpperCase())) continue;
          sudah.add(sn.toUpperCase());
          dapat.current(sn);
          setTerbaca(p => [sn, ...p]);
          navigator.vibrate?.(60);
        }
      } catch { }
      if (hidup) t = window.setTimeout(putar, 250);
    };
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }).then(async s => {
      aliran = s;
      if (!hidup || !video.current) { s.getTracks().forEach(x => x.stop()); return; }
      video.current.srcObject = s;
      await video.current.play();
      putar();
    }).catch((e: unknown) => setGalat(e instanceof Error && e.name === 'NotAllowedError' ? 'Izin kamera ditolak - izinkan kamera untuk situs ini lalu coba lagi.' : 'Kamera tidak bisa dibuka di perangkat ini.'));
    return () => { hidup = false; clearTimeout(t); aliran?.getTracks().forEach(x => x.stop()); };
  }, []);
  return (
    <div role="dialog" aria-modal="true" aria-label={`Pindai SN ${nama}`} className="fixed inset-0 z-1000 flex flex-col bg-slate-950 p-3 text-white"
      onKeyDown={e => { if (e.key === 'Escape') onTutup(); }}>
      <div className="flex items-center gap-2">
        <ScanLine size={18} className="shrink-0" />
        <p className="mr-auto min-w-0 truncate text-[13px] font-semibold">Pindai SN · {nama}</p>
        <button type="button" autoFocus onClick={onTutup} className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-2 text-[13px] font-bold hover:bg-white/25">
          <X size={16} /> Selesai
        </button>
      </div>
      <div className="relative mt-3 flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl bg-black">
        <video ref={video} muted playsInline className="h-full w-full object-contain" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-[12%] top-1/2 h-28 -translate-y-1/2 rounded-xl border-2 border-white/70" />
        {galat && <p role="alert" className="absolute inset-x-4 top-4 rounded-lg bg-rose-600 px-3 py-2 text-center text-[13px] font-semibold">{galat}</p>}
      </div>
      <p className="mt-2 text-center text-[12.5px] text-white/80">Arahkan barcode / QR ke dalam kotak. SN yang terbaca langsung masuk; SN yang sama tidak dobel.</p>
      {terbaca.length > 0 && (
        <p role="status" className="mt-1.5 max-h-20 overflow-y-auto text-center font-mono text-[12.5px] text-emerald-300">
          {terbaca.length} terbaca: {terbaca.join(' · ')}
        </p>
      )}
    </div>
  );
}
