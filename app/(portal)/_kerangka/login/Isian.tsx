'use client';
import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';

const IKON = { email: Mail, sandi: Lock } as const;

type AtributInput = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'id'>;

export function Isian({ id, label, nilai, ubah, ikon, samping, ...lain }: AtributInput & {
  id: string; label: string; nilai: string; ubah: (v: string) => void;
  ikon?: keyof typeof IKON; samping?: React.ReactNode;
}) {
  const Gambar = ikon ? IKON[ikon] : null;
  return (
    <div className="lm-kolom">
      <div className="lm-kolom-atas">
        <label htmlFor={id}>{label}</label>
        {samping}
      </div>
      <div className="lm-isian-kotak">
        {Gambar && <Gambar size={20} aria-hidden="true" className="lm-isian-ikon" />}
        <input id={id} value={nilai} onChange={e => ubah(e.target.value)} {...lain}
          className={`lm-isian ${Gambar ? 'lm-isian-berikon' : ''}`} />
      </div>
    </div>
  );
}

export function IsianSandi({ lihat, tutup, ...lain }: Omit<React.ComponentProps<typeof Isian>, 'type'> & {
  lihat: string; tutup: string;
}) {
  const [terbuka, setTerbuka] = useState(false);
  return (
    <div className="lm-sandi">
      <Isian {...lain} type={terbuka ? 'text' : 'password'} />
      <button type="button" className="lm-mata" onClick={() => setTerbuka(v => !v)} aria-label={terbuka ? tutup : lihat} aria-pressed={terbuka}>
        {terbuka ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
      </button>
    </div>
  );
}

export function Pilih({ id, label, nilai, ubah, kosong, opsi }: {
  id: string; label: string; nilai: string; ubah: (v: string) => void;
  kosong: string; opsi: readonly (string | readonly [string, string])[];
}) {
  return (
    <div className="lm-kolom">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={nilai} onChange={e => ubah(e.target.value)} className="lm-isian">
        <option value="">{kosong}</option>
        {opsi.map(o => {
          const [isi, tulisan] = typeof o === 'string' ? [o, o] : o;
          return <option key={isi} value={isi}>{tulisan}</option>;
        })}
      </select>
    </div>
  );
}
