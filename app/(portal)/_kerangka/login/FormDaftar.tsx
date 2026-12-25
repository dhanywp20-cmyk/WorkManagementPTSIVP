import { JABATAN_LIST } from '../../dashboard/_components/shared';
import { Isian, IsianSandi, Pilih } from './Isian';
import type { KonteksLogin } from './jenis';

const DIVISI = ['PTS', 'Sales', 'Marketing'] as const;

export function FormDaftar({ k }: { k: KonteksLogin }) {
  const { teks, registerForm: isi, setRegisterForm, registerErr, registerLoading, registerSuccess, registerBypass } = k;
  const ubah = (perubahan: Partial<typeof isi>) => setRegisterForm(f => ({ ...f, ...perubahan }));

  if (registerSuccess) {
    return (
      <div className="lm-form lm-selesai" role="status">
        <p className="lm-subjudul">{teks('berhasilDaftar')}</p>
        <p>{teks(registerBypass ? 'teksBerhasilKodeDaftar' : 'teksBerhasilDaftar')}</p>
        <button type="button" className="lm-tombol" onClick={() => k.pindahForm(false)}>{teks('kembaliDaftar')}</button>
      </div>
    );
  }

  const mata = { lihat: teks('lihatSandiLogin'), tutup: teks('tutupSandiLogin') };
  const unit = isi.divisi === 'Sales' || isi.divisi === 'Marketing' ? { divisi: isi.divisi } : null;
  return (
    <form className="lm-form lm-form-daftar" noValidate onSubmit={e => { e.preventDefault(); void k.handleRegister(); }}>
      <div className="lm-dua">
        <Isian id="daftar-nama" label={teks('labelNamaDaftar')} type="text" autoComplete="name"
          placeholder={teks('contohNamaDaftar')} nilai={isi.full_name} ubah={v => ubah({ full_name: v })} />
        <Isian id="daftar-email" label={teks('labelEmailDaftar')} type="email" autoComplete="email"
          placeholder={teks('contohEmailDaftar')} nilai={isi.username} ubah={v => ubah({ username: v })} />
        <IsianSandi id="f-dashboard-daftar-pwd" label={teks('labelSandiDaftar')} autoComplete="new-password" {...mata}
          placeholder={teks('contohSandiDaftar')} nilai={isi.password} ubah={v => ubah({ password: v })} />
        <IsianSandi id="f-dashboard-daftar-pwd2" label={teks('labelUlangDaftar')} autoComplete="new-password" {...mata}
          placeholder={teks('contohUlangDaftar')} nilai={isi.confirm_password} ubah={v => ubah({ confirm_password: v })} />
        <Pilih id="daftar-divisi" label={teks('labelDivisiDaftar')} kosong={teks('pilihDivisiDaftar')} opsi={DIVISI}
          nilai={isi.divisi} ubah={v => ubah({ divisi: v, pts_type: '', sales_division: '' })} />
        {isi.divisi === 'PTS' && (
          <Pilih id="daftar-tipe" label={teks('labelTipeDaftar')} kosong={teks('pilihTipeDaftar')}
            opsi={k.daftarKelompokPTS.map(x => x.label)} nilai={isi.pts_type} ubah={v => ubah({ pts_type: v })} />
        )}
        {unit && (
          <Pilih id="daftar-unit" label={teks('labelUnitDaftar', unit)} kosong={teks('pilihUnitDaftar', unit)}
            opsi={k.daftarDivisi} nilai={isi.sales_division} ubah={v => ubah({ sales_division: v })} />
        )}
        <Pilih id="daftar-jabatan" label={teks('labelJabatanDaftar')} kosong={teks('pilihJabatanDaftar')}
          opsi={JABATAN_LIST} nilai={isi.jabatan} ubah={v => ubah({ jabatan: v })} />
        <Isian id="daftar-telepon" label={teks('labelHpDaftar')} type="tel" autoComplete="tel"
          placeholder={teks('contohHpDaftar')} nilai={isi.phone_number} ubah={v => ubah({ phone_number: v })} />
        <Isian id="daftar-kode-acara" label={teks('labelKodeDaftar')} type="text"
          placeholder={teks('contohKodeDaftar')} nilai={isi.event_code} ubah={v => ubah({ event_code: v })} />
      </div>
      {registerErr && <div role="alert" className="lm-galat">{registerErr}</div>}
      <button type="submit" className="lm-tombol" disabled={registerLoading}>
        {registerLoading && <span aria-hidden="true" className="lm-putar" />}
        {teks(registerLoading ? 'tombolProsesDaftar' : 'tombolDaftar')}
      </button>
    </form>
  );
}
