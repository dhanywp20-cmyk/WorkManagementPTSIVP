'use client';
import { useEffect, useState } from 'react';
import { animasiMasuk, kelasLogin, varLogin } from '@/lib/merek/login';
import { STUDIO } from '@/lib/merek/tema-edisi';
import { ukuranGedung } from '@/lib/merek/gambar';
import { hurufJakarta } from './login/huruf';
import { KartuLogin } from './login/KartuLogin';
import { LayarMasukStudio } from './login/LayarMasukStudio';
import { ModalLupaSandi } from './login/ModalLupaSandi';
import { PanelKiri } from './login/PanelKiri';
import { SapaanMasuk } from './SapaanMasuk';
import { useLayarMasuk, type LayarMasukKonteks } from './useLayarMasuk';

const TUNDA_HURUF_MS = 2500;

export function LayarMasuk(konteks: LayarMasukKonteks) {
  return STUDIO ? <LayarMasukStudio {...konteks} /> : <LayarMasukUtama {...konteks} />;
}

function LayarMasukUtama(konteks: LayarMasukKonteks) {
  const k = useLayarMasuk(konteks);
  const { merek, masukBerhasil, loginLoading, showForgot, namaSapa } = k;
  const fase = masukBerhasil ? 'berhasil' : loginLoading ? 'cek' : 'diam';
  const gedung = merek.gambarGedungLogin.trim();
  const [tenang, setTenang] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setTenang(true), TUNDA_HURUF_MS); return () => window.clearTimeout(t); }, []);
  const siapkanHuruf = (tenang || loginLoading || masukBerhasil) && animasiMasuk(merek).jenis === 'huruf';

  return (
    <div className={`layar-masuk skala-asli ${kelasLogin(merek)} ${hurufJakarta.variable}`} style={varLogin(merek)}>
      <div className={`lm-dasar lm-fase-${fase}`}>
        <div className={`lm-latar ${siapkanHuruf ? 'lm-siapkan-huruf' : ''}`} aria-hidden="true">
          {gedung && gedung !== '-' && (
            // eslint-disable-next-line @next/next/no-img-element
            <img {...ukuranGedung(gedung)} src={gedung} alt="" decoding="async" fetchPriority="high" />
          )}
        </div>
        <div className="lm-isi">
          <PanelKiri k={k} />
          <KartuLogin k={k} />
        </div>
      </div>
      {masukBerhasil && <SapaanMasuk mode="tampil" nama={namaSapa} merekPratinjau={konteks.merekPratinjau} />}
      {showForgot && <ModalLupaSandi k={k} />}
    </div>
  );
}
