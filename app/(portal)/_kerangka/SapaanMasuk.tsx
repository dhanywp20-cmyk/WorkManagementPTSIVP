'use client';
import type React from 'react';
import { createPortal } from 'react-dom';
import { useMerek, type Merek } from '@/lib/merek/inti';
import { animasiMasuk, isiTeks, kelasLogin, varLogin } from '@/lib/merek/login';
import { hurufJakarta } from './login/huruf';
import { useHurufJendela } from './login/useHurufJendela';

const DURASI_DASAR = 3600;

export function SapaanMasuk({ mode, nama, merekPratinjau }: {
  mode: 'tampil' | 'pamit'; nama: string; merekPratinjau?: Merek;
}) {
  const tersimpan = useMerek();
  const merek = merekPratinjau ?? tersimpan;
  const { jenis, teks, milidetik } = animasiMasuk(merek);
  const berhuruf = jenis === 'huruf' && mode === 'tampil';
  const huruf = useHurufJendela(teks, berhuruf);
  if (typeof document === 'undefined' || jenis === 'mati') return null;
  const sub = isiTeks(merek, merek.subSapaanLogin, { nama });
  return createPortal(
    <div className={`skala-asli lm-sapa lm-sapa-${mode} lm-sapa-${jenis} ${kelasLogin(merek)} ${hurufJakarta.variable}`} aria-hidden="true"
      style={{ ...varLogin(merek), '--tempo': milidetik / DURASI_DASAR } as React.CSSProperties}>
      {berhuruf && <span ref={huruf.ref} className="lm-huruf" style={huruf.awal}>{teks}</span>}
      <div className="lm-sapa-isi">
        <b>{isiTeks(merek, merek.sapaanLogin, { nama })}</b>
        {sub && <span>{sub}</span>}
      </div>
    </div>,
    document.body,
  );
}
