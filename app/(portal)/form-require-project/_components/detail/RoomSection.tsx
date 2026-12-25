'use client';
import { IkonTeks } from '@/components/ui/Ikon';
import { denganNilai, useDaftarPilihan } from '@/lib/pengaturan/daftar-pilihan';
import { useEffect, useRef, useState } from 'react';
import { BrandPicMapping, RoomDetail } from '../shared';
import { PilihanYaTidak } from '../form-baru/InputPilihan';
import { LampiranRuangTamu } from './LampiranRuangTamu';
import { FotoRuang } from './FotoRuang';
import { PeralatanRuang } from './PeralatanRuang';

export function RoomSection({ room, rIdx, onUpdate, onRemove, brandPicMappings, photos, onAddPhotos, onRemovePhoto, toggleArr, boqFile, onSetBoq, isGuest }: {
  room: RoomDetail; rIdx: number;
  onUpdate: (patch: Partial<RoomDetail>) => void;
  onRemove: () => void;
  brandPicMappings: BrandPicMapping[];
  photos: File[];
  onAddPhotos: (files: File[]) => void;
  onRemovePhoto: (i: number) => void;
  toggleArr: (arr: string[], val: string) => string[];
  boqFile?: File | null;
  onSetBoq?: (file: File | null) => void;
  isGuest?: boolean;
}) {
  const merekDisplay = useDaftarPilihan('merek-display');
  const merekMiddleware = useDaftarPilihan('merek-middleware');
  const [previews, setPreviews] = useState<string[]>([]);
  useEffect(() => { setPreviews(photos.map(f => URL.createObjectURL(f))); }, [photos]);
  const fileRef = useRef<HTMLInputElement>(null);
  const boqRef = useRef<HTMLInputElement>(null);
  const getBrandPic = (type: 'display'|'middleware', brand: string) =>
    brandPicMappings.find(m => m.brand_type === type && m.brand_name === brand);

  const YN = ({ label, field, value }: { label: string; field: keyof RoomDetail; value: string }) => (
    <PilihanYaTidak label={label} value={value} onChange={v => onUpdate({ [field]: v })} />
  );

  const Chips = ({ label, opts, value, field, multi=true }: { label:string; opts:string[]; value:string[]; field:keyof RoomDetail; multi?:boolean }) => (
    <div className="mb-4">
      <label className="block text-xs font-bold text-gray-600 tracking-widest uppercase mb-2">{label}</label>
      <div className="flex flex-wrap gap-2">
        {opts.map(opt => {
          const active = value.includes(opt);
          return (
            <button aria-pressed={active} key={opt} type="button"
              onClick={() => onUpdate({ [field]: multi ? toggleArr(value, opt) : (active ? [] : [opt]) })}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-sm font-medium transition-all ${active
                ? 'border-teal-500 bg-teal-50 text-teal-700 shadow-md'
                : 'border-gray-300 bg-white text-gray-600 hover:border-teal-300 hover:bg-teal-50/50'}`}>
              <div className={`w-4 h-4 rounded-sm border-2 flex items-center justify-center shrink-0 transition-all ${active ? 'border-teal-500 bg-teal-500' : 'border-gray-400'}`}>
                {active && <svg aria-hidden="true" focusable="false" className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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

  return (
    <div className="space-y-0">
      <div className="flex items-center gap-2 mb-4 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl">
        <span className="text-xs font-black text-teal-700 shrink-0">Ruangan {rIdx + 2}</span>
        <input value={room.room_name} onChange={e => onUpdate({ room_name: e.target.value })}
          placeholder="Nama ruangan / area..."
          className="flex-1 min-w-0 border border-gray-200 rounded-lg px-2.5 py-1.5 text-sm font-medium bg-white outline-hidden focus:border-teal-400" />
        <button aria-label="Tutup" type="button" onClick={onRemove}
          className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 transition-all shrink-0">
          <svg aria-hidden="true" focusable="false" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>

      {Chips({ label: "Kebutuhan *", opts: ['Signage','Immersive','Meeting Room','Mapping','Command Center','Hybrid Classroom'], value: room.kebutuhan, field: "kebutuhan", multi: false })}
      <div className="mb-4">
        <input value={room.kebutuhan_other} onChange={e => onUpdate({ kebutuhan_other: e.target.value })} placeholder="Other kebutuhan..."
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white outline-hidden focus:border-teal-400" />
      </div>

      {Chips({ label: "Solution Product *", opts: ['Videowall','Signage Display','Videotron','Projector','Kiosk','IFP'], value: room.solution_product, field: "solution_product" })}
      <div className="mb-4">
        <input value={room.solution_other} onChange={e => onUpdate({ solution_other: e.target.value })} placeholder="Other solution..."
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white outline-hidden focus:border-teal-400" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4 pt-2 border-t border-gray-100">
        <div>
          <label
            htmlFor="request-brand-display"
            className="block text-[11px] font-bold text-amber-700 uppercase tracking-widest mb-1.5"
          ><IkonTeks nama="🖥" />Brand Display <span className="text-gray-500 font-normal">(opsional)</span></label>
          <select id="request-brand-display" value={room.brand_display} onChange={e => {
            const brand = e.target.value;
            const pic = getBrandPic('display', brand);
            onUpdate({ brand_display: brand, brand_display_pic_id: pic?.pic_user_id||'', brand_display_pic_name: pic?.pic_user_name||'' });
          }} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white outline-hidden focus:border-amber-400 appearance-none">
            <option value="">Pilih Brand Display</option>
            {denganNilai(merekDisplay, room.brand_display).map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          {room.brand_display && room.brand_display_pic_name
            && <p className="mt-1 text-[11px] text-amber-700 font-semibold bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1"><IkonTeks nama="👤" />PIC: {room.brand_display_pic_name}</p>}
          {room.brand_display && !room.brand_display_pic_name && <p className="mt-1 text-[11px] text-gray-500 italic">PIC belum di-set admin</p>}
        </div>
        <div>
          <label
            htmlFor="request-brand-display-2"
            className="block text-[11px] font-bold text-amber-700 uppercase tracking-widest mb-1.5"
          ><IkonTeks nama="🖥" />Brand Display 2 <span className="text-gray-500 normal-case font-normal">(opsional)</span></label>
          <select id="request-brand-display-2" value={room.brand_display_2 ?? ''} onChange={e => {
            const brand = e.target.value;
            const pic = getBrandPic('display', brand);
            onUpdate({ brand_display_2: brand, brand_display_2_pic_id: pic?.pic_user_id||'', brand_display_2_pic_name: pic?.pic_user_name||'' });
          }} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white outline-hidden focus:border-amber-400">
            <option value="">Pilih Brand Display 2</option>
            {denganNilai(merekDisplay, room.brand_display_2).map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          {room.brand_display_2 && room.brand_display_2_pic_name
            && <p className="mt-1 text-[11px] text-amber-700 font-semibold bg-amber-50 border border-amber-200 rounded-sm px-2 py-1"><IkonTeks nama="👤" />PIC: {room.brand_display_2_pic_name}</p>}
          {room.brand_display_2 && !room.brand_display_2_pic_name && <p className="mt-1 text-[11px] text-gray-500 italic">PIC belum di-mapping</p>}
        </div>
        <div>
          <label
            htmlFor="request-brand-middleware"
            className="block text-[11px] font-bold text-violet-600 uppercase tracking-widest mb-1.5"
          ><IkonTeks nama="🔌" />Brand Middleware <span className="text-gray-500 font-normal">(opsional)</span></label>
          <select id="request-brand-middleware" value={room.brand_middleware} onChange={e => {
            const brand = e.target.value;
            const pic = getBrandPic('middleware', brand);
            onUpdate({ brand_middleware: brand, brand_middleware_pic_id: pic?.pic_user_id||'', brand_middleware_pic_name: pic?.pic_user_name||'' });
          }} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white outline-hidden focus:border-violet-400 appearance-none">
            <option value="">Pilih Brand Middleware</option>
            {denganNilai(merekMiddleware, room.brand_middleware).map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          {room.brand_middleware && room.brand_middleware_pic_name
            && <p className="mt-1 text-[11px] text-violet-700 font-semibold bg-violet-50 border border-violet-200 rounded-lg px-2.5 py-1"><IkonTeks nama="👤" />PIC: {room.brand_middleware_pic_name}</p>}
          {room.brand_middleware && !room.brand_middleware_pic_name && <p className="mt-1 text-[11px] text-gray-500 italic">PIC belum di-set admin</p>}
        </div>
      </div>

      {room.kebutuhan.includes('Signage') && (
        <div className="mb-4 pt-2 border-t border-gray-100">
          {Chips({ label: "Layout Signage", opts: ['Single Zone','Multi Zone','Full Screen','Custom Layout'], value: room.layout_signage, field: "layout_signage" })}
          {Chips({ label: "Jaringan CMS", opts: ['Cloud','Onpremise','USB'], value: room.jaringan_cms, field: "jaringan_cms" })}
          <div className="grid grid-cols-2 gap-3 mt-1">
            <div>
              <label htmlFor="request-room-section-jumlah-input" className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Jumlah Input</label>
              <input
                id="request-room-section-jumlah-input"
                value={room.jumlah_input}
                onChange={e => onUpdate({jumlah_input:e.target.value})}
                placeholder="e.g. 4"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white outline-hidden focus:border-teal-400"
              />
            </div>
            <div>
              <label htmlFor="request-room-section-jumlah-output" className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Jumlah Output</label>
              <input
                id="request-room-section-jumlah-output"
                value={room.jumlah_output}
                onChange={e => onUpdate({jumlah_output:e.target.value})}
                placeholder="e.g. 2"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white outline-hidden focus:border-teal-400"
              />
            </div>
          </div>
        </div>
      )}

      <div className="mb-4 pt-2 border-t border-gray-100">
        {Chips({ label: "Source", opts: ['PC / Mini PC','Laptop','URL Dashboard','NVR CCTV','Media Player','IPTV','Set Top Box'], value: room.source, field: "source" })}
        <div className="flex gap-3 mb-3">
          {room.source.includes('Laptop') && <div className="flex-1 min-w-0">
            <label htmlFor="request-qty-laptop" className="block text-[11px] font-bold text-amber-700 uppercase tracking-widest mb-1">Qty Laptop</label>
            <input
              id="request-qty-laptop"
              type="number"
              min="1"
              value={room.source_laptop_qty}
              onChange={e=>onUpdate({source_laptop_qty:e.target.value})}
              placeholder="1"
              className="w-full border border-amber-200 rounded-lg px-3 py-2 text-sm bg-amber-50 outline-hidden focus:border-amber-400"
            />
          </div>}
          {room.source.includes('PC / Mini PC') && <div className="flex-1 min-w-0">
            <label htmlFor="request-qty-pc" className="block text-[11px] font-bold text-blue-600 uppercase tracking-widest mb-1">Qty PC</label>
            <input
              id="request-qty-pc"
              type="number"
              min="1"
              value={room.source_pc_qty}
              onChange={e=>onUpdate({source_pc_qty:e.target.value})}
              placeholder="1"
              className="w-full border border-blue-200 rounded-lg px-3 py-2 text-sm bg-blue-50 outline-hidden focus:border-blue-400"
            />
          </div>}
        </div>
        <input
          value={room.source_other}
          onChange={e=>onUpdate({source_other:e.target.value})}
          placeholder="Other source..."
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white outline-hidden focus:border-teal-400"
        />
      </div>

      <PeralatanRuang YN={YN} room={room} onUpdate={onUpdate} Chips={Chips} />

      <div className="pt-2 border-t border-gray-100 space-y-3 mb-4">
        <div>
          <label htmlFor="request-room-section-ukuran-ruangan-p-l" className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Ukuran Ruangan (P×L×T)</label>
          <input
            id="request-room-section-ukuran-ruangan-p-l"
            value={room.ukuran_ruangan}
            onChange={e=>onUpdate({ukuran_ruangan:e.target.value})}
            placeholder="e.g. 8m×6m×3m"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white outline-hidden focus:border-teal-400"
          />
        </div>
        <div>
          <label htmlFor="request-room-section-suggest-tampilan-w-h" className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Suggest Tampilan (W×H)</label>
          <input
            id="request-room-section-suggest-tampilan-w-h"
            value={room.suggest_tampilan}
            onChange={e=>onUpdate({suggest_tampilan:e.target.value})}
            placeholder="e.g. 1920×1080 atau 4K"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white outline-hidden focus:border-teal-400"
          />
        </div>
        <div>
          <label htmlFor="request-room-section-keterangan-lain" className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Keterangan Lain</label>
          <textarea
            id="request-room-section-keterangan-lain"
            value={room.keterangan_lain}
            onChange={e=>onUpdate({keterangan_lain:e.target.value})}
            rows={2}
            placeholder="Info tambahan..."
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white outline-hidden focus:border-teal-400 resize-none"
          />
        </div>
      </div>

      {isGuest && (
        <LampiranRuangTamu
          fileRef={fileRef} room={room} onAddPhotos={onAddPhotos} previews={previews} onRemovePhoto={onRemovePhoto}
          photos={photos} boqRef={boqRef} onSetBoq={onSetBoq} boqFile={boqFile}
        />
      )}
      {!isGuest && (
        <FotoRuang
          fileRef={fileRef} room={room} onAddPhotos={onAddPhotos} previews={previews} onRemovePhoto={onRemovePhoto}
          photos={photos}
        />
      )}
    </div>
  );
}
