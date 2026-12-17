import type React from 'react';
import { Ikon } from '@/components/shared/Ikon';
import { daftarModulLogin, daftarTeks } from '@/lib/merek/login';
import type { KonteksLogin } from './jenis';
import { LogoLogin } from './LogoLogin';

export function PanelKiri({ k }: { k: KonteksLogin }) {
  const { merek, teks } = k;
  const alur = daftarTeks(merek.alurLogin);
  const modul = daftarModulLogin(merek);
  const modulLain = daftarTeks(merek.modulLainLogin, ',');
  const judul = [teks('judulBesarLogin'), teks('judulBesarLogin2')].filter(Boolean);
  const barisPortal = teks('barisPortalLogin');
  const keterangan = teks('subjudulLogin');

  return (
    <section className="lm-kiri">
      <div className="lm-merek">
        <LogoLogin url={merek.logoUrl} nama={merek.namaPerusahaan} />
        <div className="min-w-0">
          <b>{merek.namaPlatform}</b>
          {barisPortal && <span>{barisPortal}</span>}
        </div>
      </div>

      <div className="lm-kepala">
        {judul.length > 0 && <h1>{judul.map(b => <span key={b}>{b}</span>)}</h1>}
        {keterangan && <p>{keterangan}</p>}
      </div>

      <div className="lm-bawah">
        {alur.length > 0 && (
          <div className="lm-alur" style={{ '--jumlah': alur.length } as React.CSSProperties}>
            <span aria-hidden="true" className="lm-alur-garis" />
            <ol>
              {alur.map((l, i) => (
                <li key={l} style={{ '--i': i } as React.CSSProperties}><b>{i + 1}</b>{l}</li>
              ))}
            </ol>
          </div>
        )}
        {modul.length > 0 && (
          <ul className="lm-modul">
            {modul.map(([ikon, nama, ket]) => (
              <li key={nama}>
                {ikon && <Ikon nama={ikon} ukuran={24} tebal={1.9} className="lm-modul-ikon" />}
                <div className="min-w-0">
                  <b>{nama}</b>
                  {ket && <span>{ket}</span>}
                </div>
              </li>
            ))}
          </ul>
        )}
        {modulLain.length > 0 && <p className="lm-lain">{[teks('labelModulLainLogin'), modulLain.join(', ')].filter(Boolean).join(' ')}</p>}
      </div>
    </section>
  );
}
