import { ChipVersi } from '@/components/shared/ChipVersi';
import { LangkahDuaFaktor } from '../LangkahDuaFaktor';
import { FormDaftar } from './FormDaftar';
import { FormMasuk } from './FormMasuk';
import type { KonteksLogin } from './jenis';

export function KartuLogin({ k }: { k: KonteksLogin }) {
  const { teks, showRegister, langkah2fa, masukBerhasil, pindahForm } = k;
  const subjudul = teks(showRegister ? 'subjudulDaftarLogin' : 'subjudulKartuLogin');
  const isi = showRegister ? <FormDaftar k={k} /> : langkah2fa ? (
    <LangkahDuaFaktor tahap={langkah2fa.tahap} tantangan={langkah2fa.tantangan} teks={teks} onBerhasil={k.lanjutMasuk}
      onBatal={() => { k.setLangkah2fa(null); k.setLoginForm(f => ({ ...f, password: '' })); }} />
  ) : <FormMasuk k={k} />;

  return (
    <section className="lm-kanan">
      <div className={`lm-kartu ${showRegister ? 'lm-kartu-daftar' : ''}`}>
        <h2>{teks(showRegister ? 'judulDaftarLogin' : 'judulKartuLogin')}</h2>
        {subjudul && <p className="lm-kartu-sub">{subjudul}</p>}
        <div className="lm-tab" role="group">
          <i aria-hidden="true" />
          <button type="button" aria-pressed={!showRegister} onClick={() => pindahForm(false)}>{teks('tabMasukLogin')}</button>
          <button type="button" aria-pressed={showRegister} onClick={() => pindahForm(true)}>{teks('tabDaftarLogin')}</button>
        </div>
        {isi}
        {masukBerhasil && (
          <div className="lm-berhasil" role="status">
            <svg width="92" height="92" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23" /><path d="M15 27l8 8 14-16" /></svg>
            <b>{teks('berhasilLogin')}</b>
            <span>{teks('subBerhasilLogin')}</span>
          </div>
        )}
      </div>
      <p className="lm-kaki">{teks('kakiLogin')}<ChipVersi /></p>
    </section>
  );
}
