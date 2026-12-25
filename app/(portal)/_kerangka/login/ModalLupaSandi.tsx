import type React from 'react';
import type { CSSProperties } from 'react';
import { X } from 'lucide-react';
import { ModalPortal } from '@/components/dialog/ModalPortal';
import { PILIHAN_RESET, sebutKanalOtp, type PilihanReset } from '@/lib/notifikasi/otp-reset';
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
  const sebut = (x: PilihanReset) => (x === 'admin' ? teks('pilihAdminLupa') : sebutKanalOtp([x]));
  const mati = kanalLupa ? PILIHAN_RESET.filter(x => x !== 'admin' && !kanalLupa.includes(x)) : [];
  const keAdmin = pilihanKanal === 'admin';
  const kanal = sebut(pilihanKanal);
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
          {forgotMsg && <div role="status" className={forgotMsg.type === 'error' ? 'lm-galat' : 'lm-selesai'}>{forgotMsg.text}</div>}
          {forgotStep === 'terkirim' ? (
            <button type="button" className="lm-tombol lm-tombol-kedua" onClick={() => k.setShowForgot(false)}>{teks('tutupLupa')}</button>
          ) : forgotStep === 'request' ? (
            <>
              <div className="lm-kolom">
                <span className="lm-label" id="label-kanal-lupa">{teks('pilihKanalLupa')}</span>
                <div className="lm-tab lm-tab-tiga" role="group" aria-labelledby="label-kanal-lupa"
                  style={{ '--ke': PILIHAN_RESET.indexOf(pilihanKanal) } as CSSProperties}>
                  <i aria-hidden="true" />
                  {PILIHAN_RESET.map(x => (
                    <button key={x} type="button" aria-pressed={pilihanKanal === x} disabled={mati.includes(x)} onClick={() => k.setPilihanKanal(x)}>{sebut(x)}</button>
                  ))}
                </div>
                {mati.length > 0 && <small className="lm-mati">{teks('kanalMatiLupa', { kanal: mati.map(sebut).join(' / ') })}</small>}
              </div>
              <p>{keAdmin ? teks('ketAdminLupa') : teks('ketLupa', { kanal })}</p>
              {isian('lupa-akun', teks('contohAkunLupa'), k.forgotUsername, k.setForgotUsername, { type: 'text', autoComplete: 'username' })}
              <button type="submit" className="lm-tombol" disabled={forgotLoading || kanalLupa === null}>{teks(forgotLoading ? 'prosesLupa' : keAdmin ? 'tombolAdminLupa' : 'tombolLupa', { kanal })}</button>
            </>
          ) : (
            <>
              <p>{teks('ketOtpLupa', { kanal })}</p>
              {isian('lupa-otp', teks('contohOtpLupa'), k.forgotOtp, k.setForgotOtp, { type: 'text', inputMode: 'numeric', autoComplete: 'one-time-code', maxLength: 6 })}
              {isian('lupa-password-baru', teks('contohBaruLupa'), k.forgotNewPwd, k.setForgotNewPwd, { type: 'password', autoComplete: 'new-password' })}
              {isian('lupa-password-ulang', teks('contohUlangLupa'), k.forgotConfirmPwd, k.setForgotConfirmPwd, { type: 'password', autoComplete: 'new-password' })}
              <div className="lm-dua">
                <button type="button" className="lm-tombol lm-tombol-kedua" onClick={k.bukaLupaSandi}>{teks('kembaliLupa')}</button>
                <button type="submit" className="lm-tombol" disabled={forgotLoading}>{teks(forgotLoading ? 'prosesSimpanLupa' : 'simpanLupa')}</button>
              </div>
              <button type="button" className="lm-tautan lm-tautan-tengah" disabled={forgotLoading} onClick={() => void handleForgotRequest()}>{teks('ulangKirimLupa')}</button>
            </>
          )}
          {!keAdmin && teks('bantuanLupa') && <p className="lm-catatan">{teks('bantuanLupa')}</p>}
        </form>
      </div>
    </ModalPortal>
  );
}
