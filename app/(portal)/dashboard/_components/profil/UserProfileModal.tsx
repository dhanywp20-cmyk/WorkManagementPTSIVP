'use client';

import { User } from '../shared';
import { ModalPortal } from '@/components';

import { Kartu, Kelompok } from '../akun/BantuAkun';
import { InstallGuideModal } from '../mobile/InstallGuideModal';
import { useModalProfil } from './useModalProfil';
import { KepalaProfil } from './KepalaProfil';
import { KartuTelegram } from './KartuTelegram';
import { KartuInformasi } from './KartuInformasi';
import { KartuSandi } from './KartuSandi';
import { KartuAplikasi } from './KartuAplikasi';
import { KartuHakAkses } from './KartuHakAkses';

interface UserProfileModalProps {
  currentUser: User;
  onClose: () => void;
}

export function UserProfileModal({ currentUser, onClose }: UserProfileModalProps) {
  const {
    salam, userData, jabatanCfg, menuAktif, notification, telegramAktif, autoHubung, putuskanTelegram,
    menghubungkan, telegramBot, mulaiAutoHubung, pesanTelegram, editPhone, phoneInput, setPhoneInput, handleSavePhone,
    saving, setEditPhone, bergabung, atasanList, ivpList, sortedSubordinates, editPassword, passwordInput,
    setPasswordInput, getPasswordStrength, confirmPassword, setConfirmPassword, handleSavePassword, setEditPassword, statusInstall, handlePasangAplikasi,
    memasang, merek, setShowInstallGuide, roleClass, cariIzin, setCariIzin, menuTersaring, showInstallGuide,
  } = useModalProfil({ currentUser });

  return (
  <ModalPortal>
    <div role="dialog" aria-modal="true" style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }} className="fixed inset-0 z-1000 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-slate-50 rounded-kartu shadow-modal w-full max-w-5xl h-full max-h-full flex flex-col overflow-hidden border border-slate-200">

        <KepalaProfil
          onClose={onClose} salam={salam} userData={userData} jabatanCfg={jabatanCfg} menuAktif={menuAktif}
        />

        {notification && (
          <div className={`mx-5 mt-4 px-4 py-3 rounded-lg text-sm font-semibold flex items-center gap-2 shrink-0 ${notification.type === 'success'
            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {notification.type === 'success' ? '✅' : '❌'} {notification.msg}
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-y-auto p-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

            <div className="lg:col-span-2 space-y-4">

              {telegramAktif && (
              <KartuTelegram
                userData={userData} autoHubung={autoHubung} putuskanTelegram={putuskanTelegram}
                menghubungkan={menghubungkan} telegramBot={telegramBot} mulaiAutoHubung={mulaiAutoHubung}
                pesanTelegram={pesanTelegram}
              />
              )}

              <KartuInformasi
                userData={userData} editPhone={editPhone} phoneInput={phoneInput} setPhoneInput={setPhoneInput}
                handleSavePhone={handleSavePhone} saving={saving} setEditPhone={setEditPhone} bergabung={bergabung}
              />

              <Kartu icon="🗂️" judul="Struktur Organisasi">
                <div className="p-4 space-y-3">
                  <Kelompok label={`Atasan${userData.sales_division ? ' · ' + userData.sales_division : ''}`} kosong="Belum ada atasan terdaftar" orang={atasanList} warna="#b45309" />
                  <Kelompok label="Sales Internal (IVP)" kosong="Belum ada Sales Internal terpetakan" orang={ivpList} warna="#0369a1" />
                  <Kelompok label="Bawahan" kosong="Belum ada bawahan terdaftar" orang={sortedSubordinates} warna="#4d7c0f" />
                </div>
              </Kartu>

              <KartuSandi
                editPassword={editPassword} passwordInput={passwordInput} setPasswordInput={setPasswordInput}
                getPasswordStrength={getPasswordStrength} confirmPassword={confirmPassword}
                setConfirmPassword={setConfirmPassword} handleSavePassword={handleSavePassword} saving={saving}
                setEditPassword={setEditPassword} userData={userData}
              />
            </div>

            <div className="space-y-4">
              <KartuAplikasi
                statusInstall={statusInstall} handlePasangAplikasi={handlePasangAplikasi} memasang={memasang}
                setShowInstallGuide={setShowInstallGuide}
              />

              <Kartu icon="🎭" judul="Peran Pengguna" hitung="1 Role">
                <div className="p-4 space-y-3">
                  <span className={`inline-flex px-3 py-1.5 rounded-lg text-xs font-bold border ${roleClass}`}>
                    {userData.role}
                  </span>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">Level Akses</p>
                    <span className={`inline-flex px-3 py-1.5 rounded-lg text-xs font-bold border ${
                      (userData as { access_level?: string }).access_level === 'full'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-500 border-slate-200'
                    }`}>
                      {(userData as { access_level?: string }).access_level === 'full' ? '🔓 Full Access' : '🔒 Guest'}
                    </span>
                  </div>
                </div>
              </Kartu>

              <KartuHakAkses
                menuAktif={menuAktif} cariIzin={cariIzin} setCariIzin={setCariIzin} menuTersaring={menuTersaring}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
    {showInstallGuide && <InstallGuideModal warnaUtama={merek.warnaUtama} onClose={() => setShowInstallGuide(false)} />}
  </ModalPortal>
  );
}
