'use client';
import { useEffect, useRef, useState } from 'react';
import { Ikon } from '../ui/Ikon';
import { NETRAL, BAYANG } from '@/lib/tampilan/token';
import { useAngkaNaik } from '../ui/AngkaNaik';

const PERMUKAAN = NETRAL.permukaan;

const KELAS_LEGENDA = 'overflow-y-auto pr-1.5 -mr-1 max-h-[88px] sm:max-h-[112px] overscroll-contain rounded-md focus:outline-hidden focus-visible:ring-2 focus-visible:ring-slate-300';

type Item = { label: string; value: number; color: string; lipat?: boolean };

function Kartu({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div data-kartu3d className="rounded-xl p-2 sm:p-4 flex flex-col gap-1.5 sm:gap-3 min-w-0"
      style={{ background: `linear-gradient(180deg, ${NETRAL.permukaan}, #f8fafc)`, border: `1px solid ${NETRAL.garis}`, boxShadow: BAYANG.kartu3d }}>
      <p className="flex items-center gap-1.5 text-[11px] sm:text-[12.5px] font-semibold text-slate-700 leading-tight">
        {icon && <Ikon nama={icon} ukuran={14} className="text-slate-500" />}
        <span className="truncate">{title}</span>
      </p>
      {children}
    </div>
  );
}

export const tukarPilihan = (daftar: readonly string[], nilai: string): string[] =>
  daftar.includes(nilai) ? daftar.filter(x => x !== nilai) : [...daftar, nilai];

export function MiniPieChart({
  data, title, icon, activeFilter, onSliceClick,
  centerValue, centerLabel, valueSuffix,
}: {
  data: { label?: string; name?: string; value: number; color: string }[];
  title: string; icon: string;
  activeFilter?: string | readonly string[] | null;
  onSliceClick?: (label: string) => void;
  centerValue?: string | number;
  centerLabel?: string;
  valueSuffix?: string;
}) {
  const [hov, setHov] = useState<number | null>(null);
  const legendaRef = useRef<HTMLUListElement | null>(null);
  const [dapatDigulir, setDapatDigulir] = useState(false);
  useEffect(() => {
    const el = legendaRef.current;
    if (!el) { setDapatDigulir(false); return; }
    const ukur = () => setDapatDigulir(el.scrollHeight > el.clientHeight + 2);
    ukur();
    const ro = new ResizeObserver(ukur);
    ro.observe(el);
    return () => ro.disconnect();
  }, [data]);

  const semua: Item[] = data.map(d => ({ label: d.label ?? d.name ?? '', value: d.value, color: d.color }));
  const total = semua.reduce((s, d) => s + d.value, 0);
  const tengahAngka = centerValue === undefined || typeof centerValue === 'number';
  const angkaNaik = useAngkaNaik(tengahAngka ? Number(centerValue ?? total) : 0);

  if (total === 0) {
    return (
      <Kartu title={title} icon={icon}>
        <p className="text-slate-500 text-[11px] sm:text-xs text-center py-3 sm:py-6">Belum ada data</p>
      </Kartu>
    );
  }

  const bisaKlik = typeof onSliceClick === 'function';

  if (valueSuffix === '%') {
    return (
      <Kartu title={title} icon={icon}>
        {centerValue !== undefined && (
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg sm:text-2xl sm:leading-8 font-bold text-slate-900 leading-none">{centerValue}</span>
            <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 uppercase tracking-wide">{(centerLabel ?? '').toLowerCase()}</span>
          </div>
        )}
        <ul className="flex flex-col gap-1.5 sm:gap-2">
          {semua.map((s, i) => (
            <li key={i}>
              <button type="button" disabled={!bisaKlik} onClick={() => onSliceClick?.(s.label)}
                className={`w-full text-left ${bisaKlik ? 'cursor-pointer' : 'cursor-default'}`}>
                <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px]">
                  <span className="truncate text-slate-600 font-medium">{s.label}</span>
                  <span className="font-semibold text-slate-800 tabular-nums shrink-0">{s.value}%</span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${Math.max(0, Math.min(100, s.value))}%`, background: s.color }} />
                </div>
              </button>
            </li>
          ))}
        </ul>
      </Kartu>
    );
  }

  const items = semua;
  const cx = 60, cy = 60, r = 52, ir = 38;
  let sudut = -Math.PI / 2;
  const slices = items.map((d, i) => {
    const a = (d.value / total) * 2 * Math.PI;
    const x1 = cx + r * Math.cos(sudut), y1 = cy + r * Math.sin(sudut);
    const x2 = cx + r * Math.cos(sudut + a), y2 = cy + r * Math.sin(sudut + a);
    const xi1 = cx + ir * Math.cos(sudut), yi1 = cy + ir * Math.sin(sudut);
    const xi2 = cx + ir * Math.cos(sudut + a), yi2 = cy + ir * Math.sin(sudut + a);
    const besar = a > Math.PI ? 1 : 0;
    const path = `M ${xi1} ${yi1} L ${x1} ${y1} A ${r} ${r} 0 ${besar} 1 ${x2} ${y2} L ${xi2} ${yi2} A ${ir} ${ir} 0 ${besar} 0 ${xi1} ${yi1} Z`;
    sudut += a;
    return { ...d, path, i, penuh: d.value === total, garis: Math.min(2, a * r / 4) };
  });

  const persen = (v: number) => Math.round((v / total) * 100);
  const dipilih = new Set(activeFilter == null ? [] : typeof activeFilter === 'string' ? [activeFilter] : activeFilter);
  const aktifIdx = dipilih.size === 1 ? slices.findIndex(s => dipilih.has(s.label)) : -1;
  const sorot = hov ?? (aktifIdx >= 0 ? aktifIdx : null);
  const redup = (i: number) => hov !== null ? hov !== i : dipilih.size > 0 && !dipilih.has(slices[i].label);
  const pilihan = slices.filter(s => dipilih.has(s.label));
  const jumlahPilihan = pilihan.reduce((n, s) => n + s.value, 0);
  const tengah = sorot !== null
    ? { angka: `${slices[sorot].value}`, ket: `${persen(slices[sorot].value)}% · ${slices[sorot].label}` }
    : pilihan.length > 1 ? { angka: `${jumlahPilihan}`, ket: `${pilihan.length} dipilih · ${persen(jumlahPilihan)}%` }
    : { angka: tengahAngka ? `${angkaNaik}` : `${centerValue}`, ket: (centerLabel ?? 'Total').toLowerCase() };

  const klik = (s: { label: string; lipat?: boolean }) => { if (bisaKlik && !s.lipat) onSliceClick!(s.label); };

  const ringkasan = slices.map(s => `${s.label} ${s.value} (${persen(s.value)}%)`).join(', ');

  return (
    <Kartu title={title} icon={icon}>
      <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2 sm:gap-3 min-w-0">
        <svg role="img" aria-label={`${title}: ${ringkasan}`} width="120" height="120" viewBox="0 0 120 120"
          className="shrink-0 w-[64px] h-[64px] sm:w-[84px] sm:h-[84px] xl:w-[92px] xl:h-[92px]">
          {slices.map(s => s.penuh ? (
            <circle key={s.i} cx={cx} cy={cy} r={(r + ir) / 2} fill="none" stroke={s.color} strokeWidth={r - ir}
              opacity={redup(s.i) ? 0.3 : 1}
              onMouseEnter={() => setHov(s.i)} onMouseLeave={() => setHov(null)} onClick={() => klik(s)}
              style={{ cursor: bisaKlik && !s.lipat ? 'pointer' : 'default', transition: 'opacity .15s' }} />
          ) : (
            <path key={s.i} d={s.path} fill={s.color} stroke={PERMUKAAN} strokeWidth={s.garis} strokeLinejoin="round"
              opacity={redup(s.i) ? 0.3 : 1}
              onMouseEnter={() => setHov(s.i)} onMouseLeave={() => setHov(null)} onClick={() => klik(s)}
              style={{ cursor: bisaKlik && !s.lipat ? 'pointer' : 'default', transition: 'opacity .15s' }} />
          ))}
          <text x="60" y="61" textAnchor="middle" fontSize="19" fontWeight="700" style={{ fill: 'var(--gt-0f172a, #0f172a)' }}>{tengah.angka}</text>
          <text x="60" y="75" textAnchor="middle" fontSize="7.5" fontWeight="500" style={{ fill: 'var(--gt-475569, #475569)' }}>
            {tengah.ket.length > 22 ? tengah.ket.slice(0, 21) + '…' : tengah.ket}
          </text>
        </svg>

        <ul ref={legendaRef} tabIndex={dapatDigulir ? 0 : -1}
          aria-label={dapatDigulir ? `${slices.length} kategori - gulir untuk melihat semua` : undefined}
          className={`flex flex-col gap-px sm:gap-0.5 w-full min-w-0 sm:w-auto sm:flex-1 sm:basis-0 ${KELAS_LEGENDA}`}>
          {slices.map(s => {
            const aktif = dipilih.has(s.label);
            return (
              <li key={s.i}>
                <button type="button" disabled={!bisaKlik || s.lipat} aria-pressed={bisaKlik ? aktif : undefined}
                  onMouseEnter={() => setHov(s.i)} onMouseLeave={() => setHov(null)}
                  onFocus={() => setHov(s.i)} onBlur={() => setHov(null)}
                  onClick={() => klik(s)}
                  className={`w-full min-w-0 grid grid-cols-[8px_minmax(0,1fr)_auto_auto] items-center gap-1.5 sm:gap-2 rounded-md px-1 sm:px-1.5 py-0.5 sm:py-1 text-left transition-colors ${bisaKlik && !s.lipat ? 'cursor-pointer hover:bg-slate-50' : 'cursor-default'} ${aktif ? 'bg-slate-100' : ''}`}
                  style={{ opacity: redup(s.i) ? 0.55 : 1 }}>
                  <span className="w-2 h-2 rounded-full" style={{ background: s.color }} aria-hidden="true" />
                  <span title={`${s.label}: ${s.value}${valueSuffix ?? ''} (${persen(s.value)}%)`}
                    className={`text-[10px] sm:text-[11px] truncate ${aktif ? 'font-semibold text-slate-900' : 'font-medium text-slate-600'}`}>{s.label}</span>
                  <span className="text-[10px] sm:text-[11px] font-semibold text-slate-800 tabular-nums text-right whitespace-nowrap">{s.value}{valueSuffix ?? ''}</span>
                  <span className="text-[10px] sm:text-[11px] text-slate-500 tabular-nums text-right w-8 whitespace-nowrap">{persen(s.value)}%</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      {dapatDigulir && (
        <p className="text-[10px] sm:text-[11px] text-slate-500 text-center sm:text-left truncate">
          {slices.length} kategori · gulir daftar
        </p>
      )}
    </Kartu>
  );
}
