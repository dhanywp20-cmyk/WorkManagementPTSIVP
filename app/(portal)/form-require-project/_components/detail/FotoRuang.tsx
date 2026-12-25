'use client';

import type { RefObject } from 'react';
import { IkonTeks, Ikon } from '@/components/ui/Ikon';
import { RoomDetail } from '../shared';

interface FotoRuangProps {
  fileRef: RefObject<HTMLInputElement | null>;
  room: RoomDetail;
  onAddPhotos: (files: File[]) => void;
  previews: string[];
  onRemovePhoto: (i: number) => void;
  photos: File[];
}

export function FotoRuang({ fileRef, room, onAddPhotos, previews, onRemovePhoto, photos }: FotoRuangProps) {
  return (
    <div className="pt-2 border-t border-gray-100">
      <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2"><IkonTeks nama="📸" />Foto Survey Ruangan Ini</label>
      <input ref={fileRef} type="file" accept="image/*" multiple className="hidden"
        id={`room-photo-ng-${room.id}`}
        onChange={e => { const files = Array.from(e.target.files||[]); if(files.length) onAddPhotos(files); e.target.value=''; }}/>
      {previews.length === 0 ? (
        <label
          htmlFor={`room-photo-ng-${room.id}`}
          className="w-full border-2 border-dashed border-gray-300 rounded-xl py-4 flex flex-col items-center justify-center text-gray-500 hover:border-teal-400 hover:text-teal-500 transition-all cursor-pointer"
        >
          <span className="text-2xl mb-1"><Ikon nama="📷" ukuran="1em" className="inline-block align-[-0.12em]" /></span><span className="text-xs font-medium">Klik upload foto</span>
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
              <label htmlFor={`room-photo-ng-${room.id}`} className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-500 hover:border-teal-400 cursor-pointer">
                <span className="text-xl">+</span>
              </label>
            )}
          </div>
          <p className="text-[11px] text-gray-500">{photos.length}/10 foto</p>
        </div>
      )}
    </div>
  );
}
