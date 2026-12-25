'use client';
import { useState } from 'react';
import { MiniPieChart } from '@/components';
import { Ikon } from '@/components/ui/Ikon';
import { NETRAL, BAYANG } from '@/lib/tampilan/token';
import { useAngkaNaik } from '@/components/ui/AngkaNaik';
import { uraiPilihan } from '@/lib/kuis/pilihan-ganda';

export { InfoLine } from '@/components';

export function StatusDonutCard({
  data, onSliceClick, title, icon, activeStatus,
}: {
  activeStatus?: string[];
  data: { name: string; value: number; color: string }[];
  total: number;
  onSliceClick: (name: string) => void;
  title: string;
  icon: string;
}) {
  return (
    <MiniPieChart
      data={data}
      title={title}
      icon={icon}
      activeFilter={activeStatus}
      onSliceClick={onSliceClick}
    />
  );
}

export function SalesDivisionDonutCard({
  data, onSliceClick, activeDivision,
}: {
  data: { name: string; value: number; color: string }[];
  total: number;
  onSliceClick: (name: string) => void;
  activeDivision: string | null;
}) {
  return (
    <MiniPieChart
      data={data}
      title="Sales Division"
      icon="📊"
      activeFilter={uraiPilihan(activeDivision, '')}
      onSliceClick={onSliceClick}
    />
  );
}

export function ProductDonutCard({
  data, onSliceClick, activeProduct,
}: {
  data: { name: string; value: number; color: string }[];
  total: number;
  onSliceClick: (name: string) => void;
  activeProduct: string | null;
}) {
  return (
    <MiniPieChart
      data={data}
      title="Product"
      icon="📦"
      activeFilter={uraiPilihan(activeProduct, '')}
      onSliceClick={onSliceClick}
    />
  );
}

export function HandlerDonutCard({
  data,
  total,
  teamToggle,
  onToggle,
  onSliceClick,
  activeHandler,
  title,
  icon,
}: {
  data: { name: string; value: number; color: string }[];
  total: number;
  teamToggle: "PTS" | "Services";
  onToggle: (t: "PTS" | "Services") => void;
  onSliceClick: (name: string) => void;
  activeHandler: string | null;
  title: string;
  icon: string;
}) {
  const [hov, setHov] = useState<number | null>(null);
  const pilihHandler = uraiPilihan(activeHandler, '');
  const totalNaik = useAngkaNaik(total);
  let cumAngle = -Math.PI / 2;
  const cx = 60, cy = 60, r = 50, ir = 28;
  const slices = total > 0 ? data.map((d, i) => {
    const angle = (d.value / total) * 2 * Math.PI;
    const x1 = cx + r * Math.cos(cumAngle), y1 = cy + r * Math.sin(cumAngle);
    const x2 = cx + r * Math.cos(cumAngle + angle), y2 = cy + r * Math.sin(cumAngle + angle);
    const xi1 = cx + ir * Math.cos(cumAngle), yi1 = cy + ir * Math.sin(cumAngle);
    const xi2 = cx + ir * Math.cos(cumAngle + angle), yi2 = cy + ir * Math.sin(cumAngle + angle);
    const large = angle > Math.PI ? 1 : 0;
    const path = `M ${xi1} ${yi1} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${xi2} ${yi2} A ${ir} ${ir} 0 ${large} 0 ${xi1} ${yi1} Z`;
    cumAngle += angle;
    return { ...d, path, isFullCircle: d.value >= total, i };
  }) : [];
  return (
    <div data-kartu3d className="rounded-xl p-2 sm:p-4 flex flex-col gap-1.5 sm:gap-3 min-w-0" style={{ background: `linear-gradient(180deg, ${NETRAL.permukaan}, #f8fafc)`, border: `1px solid ${NETRAL.garis}`, boxShadow: BAYANG.kartu3d }}>
      <div className="flex flex-wrap items-center justify-between gap-1">
        <p className="flex items-center gap-1.5 text-[11px] sm:text-[12.5px] font-semibold text-slate-700 leading-tight min-w-0">
          <Ikon nama={icon} ukuran={14} className="text-slate-500 shrink-0" />
          <span className="truncate">{title}</span>
        </p>
        <div className="flex bg-gray-100 rounded-lg p-0.5">
          {(["PTS", "Services"] as const).map((t) => (
            <button
              key={t}
              onClick={() => onToggle(t)}
              className={`px-1.5 py-0.5 sm:px-3 sm:py-1 rounded-md text-[11px] sm:text-xs font-bold transition-all ${teamToggle === t ? "bg-white shadow-sm text-purple-600" : "text-gray-500 hover:text-gray-700"}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      {total === 0 ? (
        <p className="text-gray-500 text-sm text-center py-4">Belum ada data handler</p>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-3">
          <svg aria-hidden="true" focusable="false" width="120" height="120" viewBox="0 0 120 120" className="shrink-0 w-[58px] h-[58px] sm:w-[120px] sm:h-[120px]">
            {slices.map((s) =>
              s.isFullCircle ? (
                <g key={s.i} style={{ cursor: "pointer" }} onClick={() => onSliceClick(s.name)}
                  onMouseEnter={() => setHov(s.i)} onMouseLeave={() => setHov(null)}>
                  <circle cx={60} cy={60} r={50} fill={s.color}
                    opacity={hov === null || hov === s.i ? 1 : 0.45}
                    style={{ filter: hov === s.i ? `drop-shadow(0 0 4px ${s.color})` : "none" }} />
                  <circle cx={60} cy={60} r={28} fill="white" />
                </g>
              ) : (
                <path key={s.i} d={s.path} fill={s.color}
                  opacity={hov === null || hov === s.i ? 1 : 0.45}
                  style={{ cursor: "pointer", transition: "opacity 0.15s", filter: hov === s.i || pilihHandler.includes(s.name) ? `drop-shadow(0 0 4px ${s.color})` : "none" }}
                  onMouseEnter={() => setHov(s.i)} onMouseLeave={() => setHov(null)} onClick={() => onSliceClick(s.name)} />
              )
            )}
            <text x="60" y="57" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1e293b">{totalNaik}</text>
            <text x="60" y="70" textAnchor="middle" fontSize="7" fill="#94a3b8" fontWeight="600">TOTAL</text>
          </svg>
          <div className="flex flex-col gap-0.5 sm:gap-1.5 flex-1 basis-[95px] min-w-[95px] sm:basis-[150px] sm:min-w-[150px] max-w-[210px] max-h-[68px] sm:max-h-[120px] overflow-y-auto">
            {slices.map((s) => (
              <div key={s.i} className="flex items-center gap-1.5 cursor-pointer rounded-lg px-1.5 py-0.5 transition-all"
                style={{ background: hov === s.i || pilihHandler.includes(s.name) ? `${s.color}20` : "transparent", outline: pilihHandler.includes(s.name) ? `1px solid ${s.color}` : "none" }}
                onMouseEnter={() => setHov(s.i)} onMouseLeave={() => setHov(null)} onClick={() => onSliceClick(s.name)}>
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full shrink-0" style={{ background: s.color }} />
                <span className="text-[10px] sm:text-[11px] font-semibold text-gray-600 truncate flex-1">{s.name}</span>
                <span className="text-[10px] sm:text-[11px] font-bold shrink-0" style={{ color: s.color }}>{s.value}</span>
                {pilihHandler.includes(s.name) && <span className="text-[10px] font-bold text-purple-600 shrink-0">✓</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
