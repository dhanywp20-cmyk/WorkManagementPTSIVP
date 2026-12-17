'use client';
import React, { useState } from 'react';
import { MEREK_BAWAAN, type Merek } from '@/lib/merek/inti';
import { KELOMPOK_LOGIN, LOGIN_BAWAAN, type KunciLogin } from '@/lib/merek/kolom-login';
import type { KelompokLogin, KolomLogin } from '@/lib/merek/kolom';
import { Area, Geser, Isian, Kepala, Pilihan, Unggah, Warna } from './merek-isian';
import { PratinjauLogin } from './merek-login-pratinjau';

interface Sifat {
  form: Merek;
  mengunggah: string | null;
  ubah: (kunci: keyof Merek, nilai: string) => void;
  setForm: React.Dispatch<React.SetStateAction<Merek>>;
  onBerkas: (berkas: File, kunci: KunciLogin) => void;
}

function IsianLogin({ k, form, mengunggah, ubah, onBerkas }: Omit<Sifat, 'setForm'> & { k: KolomLogin<KunciLogin> }) {
  const nilai = form[k.kunci] ?? '';
  const umum = { label: k.label, nilai, onChange: (v: string) => ubah(k.kunci, v) };
  switch (k.jenis) {
    case 'warna': return <Warna {...umum} />;
    case 'area': return <Area {...umum} bawaan={k.bawaan} baris={k.baris ?? 3} catatan={k.catatan} />;
    case 'geser': return <Geser {...umum} bawaan={k.bawaan} min={k.min} maks={k.maks} langkah={k.langkah} satuan={k.satuan} catatan={k.catatan} />;
    case 'pilihan': return <Pilihan {...umum} nilai={nilai || k.bawaan} opsi={k.pilihan ?? []} keterangan={k.catatan} />;
    case 'gambar': return (
      <Unggah label={k.label} jenis="gambarLogin" nilai={nilai} nilaiBawaan={k.bawaan} sedang={mengunggah === k.kunci}
        keterangan={k.catatan ?? ''} onBerkas={f => onBerkas(f, k.kunci)} onHapus={() => ubah(k.kunci, k.bawaan)} />
    );
    default: return <Isian {...umum} bawaan={k.bawaan} catatan={k.catatan} />;
  }
}

const LEBAR_PENUH = new Set(['area', 'gambar']);

function Kelompok({ kelompok, setForm, ...lain }: Sifat & { kelompok: KelompokLogin<KunciLogin> }) {
  const { form } = lain;
  const berubah = kelompok.kolom.filter(k => (form[k.kunci] ?? '') !== k.bawaan).length;
  const kembalikan = () => setForm(f => ({ ...f, ...Object.fromEntries(kelompok.kolom.map(k => [k.kunci, k.bawaan])) }));
  return (
    <details className="group rounded-xl border border-slate-200 bg-white">
      <summary className="flex cursor-pointer items-center gap-3 px-4 py-3 list-none [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold text-slate-800">{kelompok.judul}</span>
          <span className="block text-xs text-slate-500 mt-0.5">{kelompok.catatan}</span>
        </span>
        {berubah > 0 && <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">{berubah} diubah</span>}
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180"
          fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
      </summary>
      <div className="border-t border-slate-100 p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-4">
          {kelompok.kolom.map(k => (
            <div key={k.kunci} className={LEBAR_PENUH.has(k.jenis) ? 'sm:col-span-2' : 'min-w-0'}>
              <IsianLogin k={k} {...lain} />
            </div>
          ))}
        </div>
        {berubah > 0 && (
          <button type="button" onClick={kembalikan} className="mt-4 text-xs font-bold text-slate-500 hover:text-slate-800 hover:underline">
            Kembalikan bagian ini ke awal
          </button>
        )}
      </div>
    </details>
  );
}

export function MerekLoginBagian(sifat: Sifat) {
  const { form, setForm } = sifat;
  const jumlah = Object.keys(LOGIN_BAWAAN).length;
  return (
    <section className="rounded-2xl border border-slate-200">
      <Kepala judul="Halaman Login" catatan={`Semua teks, gambar, warna, dan animasi halaman login (${jumlah} pengaturan) diatur di sini dan tersimpan di database.`} />
      <div className="p-4 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
        <div className="min-w-0 lg:order-2 lg:sticky lg:top-2"><PratinjauLogin form={form} /></div>
        <div className="min-w-0 space-y-3">
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Isi tanda - saja untuk menyembunyikan sebuah teks. Kolom yang dikosongkan kembali ke teks awal.
          </p>
          {KELOMPOK_LOGIN.map(k => <Kelompok key={k.id} kelompok={k} {...sifat} />)}
          <button type="button" onClick={() => setForm(f => ({ ...f, ...LOGIN_BAWAAN, logoUrl: f.logoUrl || MEREK_BAWAAN.logoUrl }))}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 hover:underline">
            Kembalikan semua pengaturan login ke awal
          </button>
        </div>
      </div>
    </section>
  );
}
