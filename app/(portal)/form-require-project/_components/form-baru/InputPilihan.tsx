'use client';
import { useId } from 'react';


const toggleArr = (arr: string[], val: string): string[] =>
  arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val];

export const CheckGroup = ({ label, options, value, onChange }: { label: string; options: string[]; value: string[]; onChange: (v: string[]) => void }) => (
  <div className="mb-4">
    <label className="block text-xs font-bold text-gray-600 tracking-widest uppercase mb-2">{label}</label>
    <div className="flex flex-wrap gap-2">
      {options.map(opt => {
        const checked = value.includes(opt);
        return (
          <button key={opt} type="button" aria-pressed={checked} onClick={() => onChange(toggleArr(value, opt))}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-sm font-medium transition-all ${checked
              ? 'border-teal-500 bg-teal-50 text-teal-700 shadow-md'
              : 'border-gray-300 bg-white text-gray-600 hover:border-teal-300 hover:bg-teal-50/50'}`}>
            <div className={`w-4 h-4 rounded-sm border-2 flex items-center justify-center shrink-0 transition-all ${checked ? 'border-teal-500 bg-teal-500' : 'border-gray-400'}`}>
              {checked && <svg aria-hidden="true" focusable="false" className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>}
            </div>
            {opt}
          </button>
        );
      })}
    </div>
  </div>
);

const KELAS_KOLOM = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white outline-hidden focus:border-teal-400';

export function KolomTeks({ label, value, onChange, placeholder, baris }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; baris?: number }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">{label}</label>
      {baris
        ? <textarea id={id} value={value} onChange={e => onChange(e.target.value)} rows={baris} placeholder={placeholder} className={`${KELAS_KOLOM} resize-none`} />
        : <input id={id} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={KELAS_KOLOM} />}
    </div>
  );
}

export function PilihanYaTidak({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className="ya-tidak flex items-center justify-between gap-3 min-h-[40px] mb-3">
      <span id={id} className="text-xs font-bold text-gray-600 tracking-widest uppercase">{label}</span>
      <div role="radiogroup" aria-labelledby={id} className="inline-flex shrink-0 p-[3px] rounded-[10px] bg-slate-100 border border-slate-200">
        {['Yes', 'No'].map(opt => {
          const aktif = value === opt;
          return (
            <button key={opt} type="button" role="radio" aria-checked={aktif} onClick={() => onChange(opt)}
              className={`min-w-[56px] h-[30px] px-3 rounded-[8px] text-[13px] font-semibold transition-all ${aktif ? 'bg-white text-teal-700 shadow-[0_1px_3px_rgba(15,23,42,0.16)]' : 'text-slate-500 hover:text-slate-700'}`}>
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const yaTidak = (o: string[]) => o.length === 2 && o[0] === 'Yes' && o[1] === 'No';

export const RadioGroup = ({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) => (
  yaTidak(options) ? <PilihanYaTidak label={label} value={value} onChange={onChange} /> :
  <div className="mb-4">
    <label className="block text-xs font-bold text-gray-600 tracking-widest uppercase mb-2">{label}</label>
    <div className="flex flex-wrap gap-2">
      {options.map(opt => (
        <button key={opt} type="button" onClick={() => onChange(opt)}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-sm font-medium transition-all ${value === opt
            ? 'border-teal-500 bg-teal-50 text-teal-700 shadow-md'
            : 'border-gray-300 bg-white text-gray-600 hover:border-teal-300'}`}>
          <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${value === opt ? 'border-teal-500' : 'border-gray-400'}`}>
            {value === opt && <div className="w-2 h-2 rounded-full bg-teal-500" />}
          </div>
          {opt}
        </button>
      ))}
    </div>
  </div>
);
