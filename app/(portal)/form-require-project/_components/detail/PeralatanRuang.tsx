'use client';

import type { JSX } from 'react';
import { RoomDetail } from '../shared';

interface PeralatanRuangProps {
  YN: ({ label, field, value }: { label: string; field: keyof RoomDetail; value: string; }) => JSX.Element;
  room: RoomDetail;
  onUpdate: (patch: Partial<RoomDetail>) => void;
  Chips: ({ label, opts, value, field, multi }: { label: string; opts: string[]; value: string[]; field: keyof RoomDetail; multi?: boolean; }) => JSX.Element;
}

export function PeralatanRuang({ YN, room, onUpdate, Chips }: PeralatanRuangProps) {
  return (
    <>
      <div className="pt-2 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
      <div>
        {YN({ label: "Camera Conference", field: "camera_conference", value: room.camera_conference })}
        {room.camera_conference==='Yes' && <div className="ml-4 mb-4 space-y-3 border-l-2 border-teal-200 pl-4">
          <div>
            <label htmlFor="request-peralatan-ruang-jumlah-camera" className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Jumlah Camera</label>
            <input
              id="request-peralatan-ruang-jumlah-camera"
              value={room.camera_jumlah}
              onChange={e=>onUpdate({camera_jumlah:e.target.value})}
              placeholder="e.g. 2 unit"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white outline-hidden focus:border-teal-400"
            />
          </div>
          {Chips({ label: "Tipe Tracking", opts: ['Auto Tracking','Manual PTZ','Fixed'], value: room.camera_tracking, field: "camera_tracking" })}
        </div>}
      </div>

      <div>
        {YN({ label: "Audio System", field: "audio_system", value: room.audio_system })}
        {room.audio_system==='Yes' && <div className="ml-4 mb-4 space-y-3 border-l-2 border-teal-200 pl-4">
          <div>
            <label htmlFor="request-peralatan-ruang-mixer-dsp" className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Mixer / DSP</label>
            <input id="request-peralatan-ruang-mixer-dsp"
              value={room.audio_mixer}
              onChange={e => onUpdate({ audio_mixer: e.target.value })}
              placeholder="e.g. Yamaha QL1, QSC, etc."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white outline-hidden focus:border-teal-400"/>
          </div>
          {Chips({ label: "Audio Detail", opts: ['Speaker Ceiling','Speaker Line Array','Subwoofer','Microphone','Amplifier'], value: room.audio_detail, field: "audio_detail" })}
        </div>}
      </div>
      </div>

      <div className="pt-2 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
        <div>
          {YN({ label: "Wallplate Input", field: "wallplate_input", value: room.wallplate_input })}
          {room.wallplate_input==='Yes' && <div className="ml-4 border-l-2 border-teal-200 pl-4 mb-4">
            <label htmlFor="request-peralatan-ruang-jumlah-wallplate" className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Jumlah Wallplate</label>
            <input id="request-peralatan-ruang-jumlah-wallplate" value={room.wallplate_jumlah} onChange={e=>onUpdate({wallplate_jumlah:e.target.value})} placeholder="e.g. 3 unit"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white outline-hidden focus:border-teal-400"/>
          </div>}
        </div>
        <div>
          {YN({ label: "Tabletop Input", field: "tabletop_input", value: room.tabletop_input })}
          {room.tabletop_input==='Yes' && <div className="ml-4 border-l-2 border-teal-200 pl-4 mb-4">
            <label htmlFor="request-peralatan-ruang-jumlah-tabletop" className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Jumlah Tabletop</label>
            <input
              id="request-peralatan-ruang-jumlah-tabletop"
              value={room.tabletop_jumlah}
              onChange={e=>onUpdate({tabletop_jumlah:e.target.value})}
              placeholder="e.g. 2 unit"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white outline-hidden focus:border-teal-400"
            />
          </div>}
        </div>
      </div>

      <div className="pt-2 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
      <div>
        {YN({ label: "Wireless Presentation", field: "wireless_presentation", value: room.wireless_presentation })}
        {room.wireless_presentation==='Yes' && <div className="ml-4 mb-4 space-y-3 border-l-2 border-teal-200 pl-4">
          {Chips({ label: "Wireless Mode", opts: ['Aplikasi','AirPlay','Miracast','Chromecast','BYOM'], value: room.wireless_mode, field: "wireless_mode" })}
          {YN({ label: "Dongle", field: "wireless_dongle", value: room.wireless_dongle })}
        </div>}
      </div>

      <div>
        {YN({ label: "Controller / Automation", field: "controller_automation", value: room.controller_automation })}
        {room.controller_automation==='Yes' && <div className="ml-4 mb-4 border-l-2 border-teal-200 pl-4">
          {Chips({ label: "Controller Type", opts: ['Cue','Wyrestorm','Extron','Custom'], value: room.controller_type, field: "controller_type" })}
        </div>}
      </div>
      </div>
    </>
  );
}
