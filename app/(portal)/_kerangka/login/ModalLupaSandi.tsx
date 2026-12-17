import type React from 'react';
import { X } from 'lucide-react';
import { ModalPortal } from '@/components/shared';
import { sebutKanalOtp } from '@/lib/notifikasi/otp-reset';
import { kelasLogin, varLogin } from '@/lib/merek/login';
import { hurufJakarta } from './huruf';
import type { KonteksLogin } from './jenis';

export function ModalLupaSandi({ k }: { k: KonteksLogin }) {
  const { merek, teks, forgotStep, forgotMsg, forgotLoading, handleForgotRequest, handleForgotVerify } = k;
  const kirim = (e: React.FormEvent) => {
    e.preventDefault();
    void (forgotStep === 'request' ? handleForgotRequest() : handleForgotVerify());
  };
  const { kanalLupa, pilihanKanal } = k;
  const kanal = pilihanKanal ? sebutKanalOtp([pilihanKanal]) : '';
  const tanpaKanal = kanalLupa?.length === 0;
  const isian = (id: string, contoh: string, nilai: string, ubah: (v: string) => void, lain: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input id={id} aria-label={contoh} placeholder={contoh} value={nilai} onChange={e => ubah(e.target.value)} className="lm-isian" {...lain} />
  );
  return (
    <ModalPortal>
      <div role="dialog" aria-modal="true" aria-labelledby="judul-lupa-sandi"
        className={`skala-asli lm-jendela ${kelasLogin(merek)} ${hurufJakarta.variable}`} style={varLogin(merek)}>
        <form className="lm-form lm-jendela-isi" noValidate onSubmit={kirim}>
          <div className="lm-kolom-atas">
            <h3 id="judul-lupa-sandi" className="lm-subjudul">{teks('judulLupa')}</h3>
            <button type="button" className="lm-tutup" aria-label={teks('tutupLupa')} onClick={() => k.setShowForgot(false)}><X size={20} aria-hidden="true" /></button>
          </div>
          {forgotMsg && <div role="status" className={forgotMsg.type === 'error' ? 'lm-galat' : 'lm-beres'}>{forgotMsg.text}</div>}
          {tanpaKanal ? <p>{teks('tanpaKanalLupa')}</p> : forgotStep === 'request' ? (
            <>
              {kanalLupa && kanalLupa.length > 1 && (
                <div className="lm-kolom">
                  <span className="lm-label" id="label-kanal-lupa">{teks('pilihKanalLupa')}</span>
                  <div className={`lm-tab${pilihanKanal === kanalLupa[1] ? ' lm-tab-kedua' : ''}`} role="group" aria-labelledby="label-kanal-lupa">
                    <i aria-hidden="true" />
                    {kanalLupa.map(x => (
                      <button key={x} type="button" aria-pressed={pilihanKanal === x} onClick={() => k.setPilihanKanal(x)}>{sebutKanalOtp([x])}</button>
                    ))}
                  </div>
                </div>
              )}
              <p>{teks('ketLupa', { kanal })}</p>
              {isian('f-lupa-akun', teks('contohAkunLupa'), k.forgotUsername, k.setForgotUsername, { type: 'text', autoComplete: 'username' })}
              <button type="submit" className="lm-tombol" disabled={forgotLoading || kanalLupa === null}>{teks(forgotLoading ? 'prosesLupa' : 'tombolLupa', { kanal })}</button>
            </>
          ) : (
            <>
              <p>{teks('ketOtpLupa', { kanal })}</p>
              {isian('f-lupa-otp', teks('contohOtpLupa'), k.forgotOtp, k.setForgotOtp, { type: 'text', inputMode: 'numeric', autoComplete: 'one-time-code', maxLength: 6 })}
              {isian('f-lupa-baru', teks('contohBaruLupa'), k.forgotNewPwd, k.setForgotNewPwd, { type: 'password', autoComplete: 'new-password' })}
              {isian('f-lupa-ulang', teks('contohUlangLupa'), k.forgotConfirmPwd, k.setForgotConfirmPwd, { type: 'password', autoComplete: 'new-password' })}
              <div className="lm-dua">
                <button type="button" className="lm-tombol lm-tombol-kedua" onClick={k.bukaLupaSandi}>{teks('kembaliLupa')}</button>
                <button type="submit" className="lm-tombol" disabled={forgotLoading}>{teks(forgotLoading ? 'prosesSimpanLupa' : 'simpanLupa')}</button>
              </div>
              <button type="button" className="lm-tautan lm-tautan-tengah" disabled={forgotLoading} onClick={() => void handleForgotRequest()}>{teks('ulangKirimLupa')}</button>
            </>
          )}
          {!tanpaKanal && teks('bantuanLupa') && <p className="lm-catatan">{teks('bantuanLupa')}</p>}
        </form>
      </div>
    </ModalPortal>
  );
}
