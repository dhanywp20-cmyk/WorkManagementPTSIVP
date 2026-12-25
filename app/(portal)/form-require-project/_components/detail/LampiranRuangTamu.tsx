'use client';

import type { RefObject } from 'react';
import { IkonTeks, Ikon } from '@/components/ui/Ikon';
import { RoomDetail } from '../shared';

interface LampiranRuangTamuProps {
  fileRef: RefObject<HTMLInputElement | null>;
  room: RoomDetail;
  onAddPhotos: (files: File[]) => void;
  previews: string[];
  onRemovePhoto: (i: number) => void;
  photos: File[];
  boqRef: RefObject<HTMLInputElement | null>;
  onSetBoq: ((file: File | null) => void) | undefined;
  boqFile: File | null | undefined;
}

export function LampiranRuangTamu({ fileRef, room, onAddPhotos, previews, onRemovePhoto, photos, boqRef, onSetBoq, boqFile }: LampiranRuangTamuProps) {
  return (
    <div className="pt-2 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2"><IkonTeks nama="📸" />Foto Survey Ruangan Ini</label>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden"
          id={`room-photo-${room.id}`}
          onChange={e => { const files = Array.from(e.target.files||[]); if(files.length) onAddPhotos(files); e.target.value=''; }}/>
        {previews.length === 0 ? (
          <label
            htmlFor={`room-photo-${room.id}`}
            className="w-full border-2 border-dashed border-gray-300 rounded-xl py-4 flex flex-col items-center justify-center text-gray-500 hover:border-teal-400 hover:text-teal-500 transition-all cursor-pointer"
          >
            <span className="text-2xl mb-1"><Ikon nama="📷" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
            <span className="text-xs font-medium">Klik upload foto</span>
            <span className="text-[11px] opacity-70">Max 10 foto</span>
          </label>
        ) : (
          <div>
            <div className="grid grid-cols-4 gap-1.5 mb-2">
              {previews.map((src, i) => (
                <div key={i} className="relative group rounded-lg overflow-hidden aspect-square border border-gray-200">
                  <img src={src} alt="" className="w-full h-full object-cover"/>
                  <button
                    aria-label="Tutup"
                    type="button"
                    onClick={() => onRemovePhoto(i)}
                    className="absolute top-0.5 right-0.5 bg-red-500 text-white w-4 h-4 rounded-full text-[11px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >✕</button>
                </div>
              ))}
              {photos.length < 10 && (
                <label htmlFor={`room-photo-${room.id}`} className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-500 hover:border-teal-400 cursor-pointer">
                  <span className="text-xl">+</span>
                </label>
              )}
            </div>
            <p className="text-[11px] text-gray-500">{photos.length}/10 foto</p>
          </div>
        )}
      </div>
      <div>
        <label htmlFor="request-boq-excel-ruangan-ini" className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2"><IkonTeks nama="📊" />BOQ Excel Ruangan Ini</label>
        <input id="request-boq-excel-ruangan-ini" ref={boqRef} type="file" accept=".xlsx,.xls,.csv" className="hidden"
          onChange={e => { const f = e.target.files?.[0]; if (f && onSetBoq) onSetBoq(f); e.target.value=''; }} />
        {!boqFile ? (
          <button type="button" onClick={() => boqRef.current?.click()}
            className="w-full border-2 border-dashed border-emerald-300 rounded-xl py-4 flex flex-col items-center justify-center text-emerald-700 hover:border-emerald-500 hover:bg-emerald-50 transition-all cursor-pointer">
            <span className="text-2xl mb-1"><Ikon nama="📊" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
            <span className="text-xs font-medium">Klik upload BOQ</span>
            <span className="text-[11px] opacity-70">.xlsx / .xls / .csv</span>
          </button>
        ) : (
          <div>
            <div className="border-2 border-emerald-300 bg-emerald-50 rounded-xl p-3 flex items-center gap-3">
              <span className="text-xl"><Ikon nama="📊" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-emerald-800 truncate">{boqFile.name}</p>
                <p className="text-[11px] text-emerald-700">{(boqFile.size/1024).toFixed(1)} KB</p>
              </div>
              <button aria-label="Tutup" type="button" onClick={() => onSetBoq && onSetBoq(null)} className="text-red-600 hover:text-red-700 font-bold text-sm">✕</button>
            </div>
            <button type="button" onClick={() => boqRef.current?.click()}
              className="mt-1.5 w-full text-xs text-emerald-700 hover:text-emerald-800 font-bold py-1 transition-all"><IkonTeks nama="🔄" />Ganti File</button>
          </div>
        )}
      </div>
    </div>
  );
}
