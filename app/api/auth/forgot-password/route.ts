import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getAdminClient } from '@/lib/supabase/admin';
import { bacaMerekServer } from '@/lib/merek/server';
import { MEREK_BAWAAN } from '@/lib/merek/bawaan';
import { isiTeks } from '@/lib/merek/login';
import { bacaPengaturan } from '@/lib/notifikasi/pengaturan';
import { EVENT_OTP_RESET, kanalOtpReset, polaUsername } from '@/lib/notifikasi/otp-reset';
import { mintaResetKeAdmin } from '@/lib/notifikasi/minta-reset-server';
import { kirimNotifServer } from '@/lib/notifikasi/kirim-server';

export const dynamic = 'force-dynamic';

const OTP_EXPIRY_MINUTES = 10;

function generateOTP(): string {
  return String(crypto.randomInt(100000, 1000000));
}

function hashOTP(otp: string): string {
  return crypto.createHash('sha256').update(otp).digest('hex');
}

async function susunPesan(nama: string, kode: string): Promise<string> {
  const merek = await bacaMerekServer();
  const isi = { nama, kode, menit: String(OTP_EXPIRY_MINUTES) };
  const pesan = isiTeks(merek, merek.pesanOtpLupa, isi);
  return pesan.includes(kode) ? pesan : isiTeks(merek, MEREK_BAWAAN.pesanOtpLupa, isi);
}

export async function POST(request: NextRequest) {
  const supabase = getAdminClient();

  try {
    const { username, kanal: diminta } = await request.json();
    if (!username) {
      return NextResponse.json({ error: 'Username wajib diisi.' }, { status: 400 });
    }

    const kunci = String(username).trim().toLowerCase();

    if (diminta === 'admin') {
      const pola = polaUsername(kunci);
      const { data: pemohon } = pola
        ? await supabase.from('users').select('id, full_name, username, phone_number').ilike('username', pola).maybeSingle()
        : { data: null };
      if (pemohon) await mintaResetKeAdmin(supabase, pemohon);
      return NextResponse.json({ success: true, kanal: ['admin'] });
    }

    const menyala = kanalOtpReset(await bacaPengaturan(true));
    const dipilih = menyala.filter(k => k === diminta);
    const kanal = dipilih.length ? dipilih : menyala;
    if (!kanal.length) {
      const merek = await bacaMerekServer();
      return NextResponse.json({ error: isiTeks(merek, merek.tanpaKanalLupa) || MEREK_BAWAAN.tanpaKanalLupa }, { status: 503 });
    }

    const jawabanNetral = NextResponse.json({ success: true, kanal });
    const pola = polaUsername(kunci);
    if (!pola) return jawabanNetral;

    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count: recentCount } = await supabase
      .from('password_reset_otps')
      .select('*', { count: 'exact', head: true })
      .ilike('username', pola)
      .gte('created_at', oneHourAgo);

    if ((recentCount ?? 0) >= 3) {
      return NextResponse.json({
        error: 'Terlalu banyak permintaan OTP. Coba lagi dalam 1 jam.',
      }, { status: 429 });
    }

    const { data: user } = await supabase
      .from('users')
      .select('id, full_name, phone_number, telegram_chat_id')
      .ilike('username', pola)
      .maybeSingle();

    const nomor = kanal.includes('whatsapp') ? user?.phone_number?.trim() : '';
    const chat = kanal.includes('telegram') ? user?.telegram_chat_id?.trim() : '';
    if (!user || (!nomor && !chat)) return jawabanNetral;

    await supabase
      .from('password_reset_otps')
      .update({ used: true })
      .eq('username', kunci)
      .eq('used', false);

    const otp      = generateOTP();
    const otpHash  = hashOTP(otp);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000).toISOString();

    const { error: insertErr } = await supabase.from('password_reset_otps').insert({
      username:   kunci,
      otp_hash:   otpHash,
      expires_at: expiresAt,
    });

    if (insertErr) {
      console.error('[forgot-password] insert error:', insertErr);
      return NextResponse.json({
        error: 'Gagal membuat OTP. Coba lagi beberapa saat.',
      }, { status: 500 });
    }

    const hasil = await kirimNotifServer([user], await susunPesan(user.full_name ?? '', otp), EVENT_OTP_RESET, kanal);
    if (hasil.gagal) console.error(`[forgot-password] ${hasil.gagal} pengiriman gagal untuk user ${user.id}`);
    return jawabanNetral;

  } catch (e) {
    console.error('[forgot-password] error:', e);
    return NextResponse.json({ error: 'Terjadi kesalahan server.' }, { status: 500 });
  }
}
