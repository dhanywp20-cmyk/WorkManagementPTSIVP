'use client';
import type React from 'react';
import { createPortal } from 'react-dom';
import { LogoMerek } from '@/components/shared';
import { useMerek, varLogin, salamWaktu, isiNama } from '@/lib/merek/inti';

/**
 * Sapaan sesudah login berhasil (semua teks & warna dari Pengaturan Merek).
 * "tampil" = di layar login: latar memudar ke warna login, logo + salam + nama + garis progres muncul bertahap.
 * "pamit"  = saat dashboard muncul: sapaan yang sama memudar & sedikit membesar, dashboard muncul di baliknya.
 * Dirender ke <body> supaya tidak ikut ter-skala/buram oleh animasi kemunculan dashboard.
 */
export function SapaanMasuk({ mode, nama }: { mode: 'tampil' | 'pamit'; nama: string }) {
  const merek = useMerek();
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div className={`lm-sapa lm-sapa-${mode}`} style={varLogin(merek) as React.CSSProperties} aria-hidden="true">
      <span className="lm-sapa-latar" />
      <div className="lm-sapa-isi">
        <span className="lm-sapa-logo"><LogoMerek ukuran="lg" gaya="tembus" /></span>
        <div className="lm-sapa-teks">
          <span className="lm-sapa-salam">{salamWaktu(merek)}</span>
          <span className="lm-sapa-nama">{isiNama(merek.sapaanLogin, nama)}</span>
          {merek.subSapaanLogin && <span className="lm-sapa-sub">{merek.subSapaanLogin}</span>}
        </div>
        <span className="lm-sapa-bar"><span /></span>
      </div>
    </div>,
    document.body,
  );
}
