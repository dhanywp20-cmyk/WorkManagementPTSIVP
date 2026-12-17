import { Isian, IsianSandi } from './Isian';
import type { KonteksLogin } from './jenis';

export function FormMasuk({ k }: { k: KonteksLogin }) {
  const { teks, loginForm, setLoginForm, loginErr, loginLoading, masukBerhasil, handleLogin, bukaLupaSandi } = k;
  const catatan = teks('kepalaKartuLogin');
  return (
    <form className="lm-form" noValidate onSubmit={e => { e.preventDefault(); void handleLogin(); }}>
      <Isian id="f-dashboard-page-1" label={teks('labelEmailLogin')} ikon="email" type="text" autoComplete="username" autoCapitalize="none"
        placeholder={teks('contohEmailLogin')} nilai={loginForm.username} ubah={v => setLoginForm(f => ({ ...f, username: v }))} />
      <IsianSandi id="f-dashboard-login-pwd" label={teks('labelSandiLogin')} ikon="sandi" autoComplete="current-password"
        placeholder={teks('contohSandiLogin')} lihat={teks('lihatSandiLogin')} tutup={teks('tutupSandiLogin')}
        nilai={loginForm.password} ubah={v => setLoginForm(f => ({ ...f, password: v }))}
        samping={<button type="button" className="lm-tautan" onClick={bukaLupaSandi}>{teks('lupaSandiLogin')}</button>} />
      {loginErr && <div role="alert" className="lm-galat">{loginErr}</div>}
      <button type="submit" className="lm-tombol" disabled={loginLoading || masukBerhasil}>
        {loginLoading && <span aria-hidden="true" className="lm-putar" />}
        {teks(loginLoading ? 'tombolCekLogin' : 'tombolLogin')}
      </button>
      {catatan && <p className="lm-catatan">{catatan}</p>}
    </form>
  );
}
