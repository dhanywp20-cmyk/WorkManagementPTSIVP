'use client';
import type React from 'react';
import { Ikon } from '@/components/shared/Ikon';
import { daftarModulLogin, daftarTeks, kelasLogin, varLogin } from '@/lib/merek/login';
import { SapaanMasuk } from '../SapaanMasuk';
import { useLayarMasuk, type LayarMasukKonteks } from '../useLayarMasuk';
import { hurufJakarta } from './huruf';
import type { KonteksLogin } from './jenis';
import { KartuLogin } from './KartuLogin';
import { LogoLogin } from './LogoLogin';
import { ModalLupaSandi } from './ModalLupaSandi';

export function LayarMasukStudio(konteks: LayarMasukKonteks) {
  const k = useLayarMasuk(konteks);
  const { merek, teks, masukBerhasil, loginLoading, showForgot, namaSapa } = k;
  const fase = masukBerhasil ? 'berhasil' : loginLoading ? 'cek' : 'diam';
  const barisPortal = teks('barisPortalLogin');

  return (
    <div className={`layar-masuk skala-asli ls ${kelasLogin(merek)} ${hurufJakarta.variable}`} style={varLogin(merek)}>
      <div className={`ls-dasar ls-fase-${fase}`}>
        <section className="ls-kiri">
          <header className="ls-merek">
            <LogoLogin url={merek.logoUrl} nama={merek.namaPerusahaan} />
            <div className="min-w-0">
              <b>{merek.namaPlatform}</b>
              {barisPortal && <span>{barisPortal}</span>}
            </div>
          </header>
          <KartuLogin k={k} />
        </section>
        <PanelStudio k={k} />
      </div>
      {masukBerhasil && <SapaanMasuk mode="tampil" nama={namaSapa} merekPratinjau={konteks.merekPratinjau} />}
      {showForgot && <ModalLupaSandi k={k} />}
    </div>
  );
}

function PanelStudio({ k }: { k: KonteksLogin }) {
  const { merek, teks } = k;
  const gambar = merek.gambarGedungLogin.trim();
  const alur = daftarTeks(merek.alurLogin);
  const modul = daftarModulLogin(merek).slice(0, 4);
  const modulLain = daftarTeks(merek.modulLainLogin, ',');
  const judul = [teks('judulBesarLogin'), teks('judulBesarLogin2')].filter(Boolean);
  const keterangan = teks('subjudulLogin');

  return (
    <section className="ls-panel" aria-label={merek.namaPlatform}>
      <div className="ls-panel-latar" aria-hidden="true">
        {gambar && gambar !== '-' && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={gambar} alt="" decoding="async" />
        )}
        <i className="ls-cahaya ls-cahaya-1" />
        <i className="ls-cahaya ls-cahaya-2" />
        <i className="ls-kisi" />
      </div>

      <div className="ls-panel-isi">
        <div className="ls-kepala">
          {merek.namaPortal && <span className="ls-chip"><i aria-hidden="true" />{merek.namaPortal}</span>}
          {judul.length > 0 && <h1>{judul.map(b => <span key={b}>{b}</span>)}</h1>}
          {keterangan && <p>{keterangan}</p>}
        </div>

        {(alur.length > 0 || modul.length > 0) && (
          <div className="ls-jendela">
            <div className="ls-jendela-atas" aria-hidden="true">
              <i /><i /><i />
              <span>{merek.namaPlatformSingkat || merek.namaPlatform}</span>
            </div>
            {alur.length > 0 && (
              <ol className="ls-alur" style={{ '--jumlah': alur.length } as React.CSSProperties}>
                {alur.map((l, i) => (
                  <li key={l} style={{ '--i': i } as React.CSSProperties}>
                    <b aria-hidden="true">{String(i + 1).padStart(2, '0')}</b>
                    <span>{l}</span>
                  </li>
                ))}
              </ol>
            )}
            {modul.length > 0 && (
              <ul className="ls-modul">
                {modul.map(([ikon, nama, ket], i) => (
                  <li key={nama} style={{ '--i': i } as React.CSSProperties}>
                    <span className="ls-modul-ikon" aria-hidden="true">
                      {ikon ? <Ikon nama={ikon} ukuran={18} tebal={2} /> : <i />}
                    </span>
                    <div className="min-w-0">
                      <b>{nama}</b>
                      {ket && <span>{ket}</span>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {modulLain.length > 0 && (
          <div className="ls-lain">
            {teks('labelModulLainLogin') && <span>{teks('labelModulLainLogin')}</span>}
            <ul>{modulLain.map(m => <li key={m}>{m}</li>)}</ul>
          </div>
        )}
      </div>
    </section>
  );
}
