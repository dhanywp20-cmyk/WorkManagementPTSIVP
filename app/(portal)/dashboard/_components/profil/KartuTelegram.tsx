'use client';

import { IkonTeks } from '@/components/ui/Ikon';
import { Kartu } from '../akun/BantuAkun';
import { User } from '../shared';

interface KartuTelegramProps {
  userData: User;
  autoHubung: 'diam' | 'menunggu' | 'gagal';
  putuskanTelegram: () => Promise<void>;
  menghubungkan: boolean;
  telegramBot: { status: 'memuat' | 'siap' | 'galat'; username?: string; kode?: string; alasan?: string; };
  mulaiAutoHubung: () => void;
  pesanTelegram: { tipe: 'ok' | 'gagal'; teks: string; } | null;
}

export function KartuTelegram({
  userData, autoHubung, putuskanTelegram, menghubungkan, telegramBot, mulaiAutoHubung, pesanTelegram,
}: KartuTelegramProps) {
  return (
    <Kartu icon="✈️" judul="Notifikasi Telegram">
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Status</span>
          {userData.telegram_terhubung ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold text-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Terhubung
            </span>
          ) : autoHubung === 'menunggu' ? (
            <span className="inline-flex items-center gap-1.5 text-sky-700 font-bold text-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" /> Menunggu konfirmasi…
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-amber-700 font-bold text-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Belum Terhubung
            </span>
          )}
        </div>

        {userData.telegram_terhubung ? (
          <>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Notifikasi assign & jadwal akan ikut masuk ke Telegram, berdampingan dengan WhatsApp.
            </p>
            <button onClick={putuskanTelegram} disabled={menghubungkan}
              className="w-full py-2 rounded-xl border border-red-200 bg-white text-xs font-bold text-red-600 hover:bg-red-50 transition-all disabled:opacity-40">
              {menghubungkan ? 'Memutuskan…' : 'Putuskan Telegram'}
            </button>
          </>
        ) : telegramBot.status === 'galat' ? (
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Belum bisa dipakai - {telegramBot.alasan}
          </p>
        ) : (
          <>
            <ol className="text-[11px] text-slate-500 leading-relaxed space-y-1 list-decimal list-inside">
              <li>Tekan <b>Buka Bot &amp; Kirim Start</b> - Telegram terbuka, tekan <b>Start</b> di sana.</li>
              <li>Kembali ke sini - koneksi terdeteksi otomatis, tidak perlu menekan apa pun lagi.</li>
            </ol>
            <button onClick={mulaiAutoHubung} disabled={autoHubung === 'menunggu' || telegramBot.status !== 'siap'}
              className="w-full py-2.5 rounded-xl text-white text-sm font-bold transition-all disabled:opacity-40 flex items-center justify-center gap-2"
              style={{ background: '#0088cc' }}>
              {telegramBot.status === 'memuat' ? 'Memuat…' : autoHubung === 'menunggu' ? 'Menunggu konfirmasi…' : '➤ Buka Bot & Kirim Start'}
            </button>
            {autoHubung === 'menunggu' && (
              <p className="text-[11px] text-sky-700 leading-relaxed">
                <IkonTeks nama="⏳" />Mengecek otomatis tiap beberapa detik, maks. 5 menit setelah Anda menekan Start di Telegram.
              </p>
            )}
            {autoHubung === 'gagal' && (
              <p className="text-[11px] text-red-600 leading-relaxed">
                <IkonTeks nama="⚠" />Belum terhubung. Pastikan sudah menekan Start di bot, lalu tekan tombolnya lagi.
              </p>
            )}
          </>
        )}

        {pesanTelegram && (
          <div className={`rounded-lg px-2.5 py-2 text-[11px] font-semibold ${pesanTelegram.tipe === 'ok' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
            {pesanTelegram.tipe === 'ok' ? '✅' : '⚠️'} {pesanTelegram.teks}
          </div>
        )}
      </div>
    </Kartu>
  );
}
