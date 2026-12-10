'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, Minus, Plus, ScanLine, Trash2, X } from 'lucide-react';
import { angkaQty, daftarSn, type ItemBarang, selisihTerima, type SnGanda } from '@/lib/checklist/barang';
import { bisaPindai, PindaiSn } from './PindaiSn';
import { TipBantuan } from '../bersama/ui';
import { MAKS_FOTO } from './foto-cek';

const kelasIsian = 'min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-base sm:text-[13px] text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-200 focus:border-blue-400';
const kelasLabel = 'mb-1.5 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-600';
const kelasGeser = 'grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40';

function LihatFoto({ foto, awal, nama, onTutup, onHapus }: { foto: string[]; awal: number; nama: string; onTutup: () => void; onHapus: (i: number) => void }) {
  const [i, setI] = useState(awal);
  const n = foto.length, k = Math.min(i, n - 1);
  if (!n) return null;
  return (
    <div role="dialog" aria-modal="true" aria-label={`Foto ${nama}`} className="fixed inset-0 z-1000 flex flex-col bg-slate-950/90 p-3" onClick={onTutup}
      onKeyDown={e => { if (e.key === 'Escape') onTutup(); if (e.key === 'ArrowRight') setI((k + 1) % n); if (e.key === 'ArrowLeft') setI((k - 1 + n) % n); }}>
      <div className="flex items-center gap-2 text-white" onClick={e => e.stopPropagation()}>
        <p className="mr-auto min-w-0 truncate text-[13px] font-semibold">{nama} · foto {k + 1} / {n}</p>
        <button type="button" onClick={() => { onHapus(k); if (n <= 1) onTutup(); else setI(Math.max(0, k - 1)); }}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-rose-200 hover:bg-white/10"><Trash2 size={15} /> Hapus</button>
        <button type="button" autoFocus onClick={onTutup} aria-label="Tutup" className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10"><X size={18} /></button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center">
        <img src={foto[k]} alt={`Foto bukti ${nama} ${k + 1}`} className="max-h-full max-w-full rounded-lg object-contain" onClick={e => e.stopPropagation()} />
        {n > 1 && (
          <>
            <button type="button" aria-label="Foto sebelumnya" onClick={e => { e.stopPropagation(); setI((k - 1 + n) % n); }}
              className="absolute left-1 grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"><ChevronLeft size={20} /></button>
            <button type="button" aria-label="Foto berikutnya" onClick={e => { e.stopPropagation(); setI((k + 1) % n); }}
              className="absolute right-1 grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"><ChevronRight size={20} /></button>
          </>
        )}
      </div>
    </div>
  );
}

export function DetailTerima({ it, foto, ganda, onUbah, onFoto, onHapusFoto }: {
  it: ItemBarang; foto: string[]; ganda?: SnGanda;
  onUbah: (id: string, p: Partial<ItemBarang>) => void; onFoto: (id: string, f: File[]) => void; onHapusFoto: (id: string, i: number) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [lihat, setLihat] = useState<number | null>(null);
  const [pindai, setPindai] = useState(false);
  const [kamera] = useState(bisaPindai);
  const snKini = useRef(it.sn);
  useEffect(() => { snKini.current = it.sn; }, [it.sn]);
  const tambahSn = useCallback((v: string) => {
    if (daftarSn(snKini.current).some(x => x.toUpperCase() === v.toUpperCase())) return;
    const lama = (snKini.current ?? '').replace(/\s+$/, '');
    snKini.current = (lama ? `${lama}\n${v}` : v).slice(0, 4000);
    onUbah(it.id, { sn: snKini.current });
  }, [it.id, onUbah]);
  const s = selisihTerima(it), sn = daftarSn(it.sn), terima = angkaQty(it.diterima);
  const batasSn = s ? s.diterima : angkaQty(it.qty);
  const geser = (d: number) => onUbah(it.id, { diterima: String(Math.max(0, Math.round(((terima ?? 0) + d) * 1000) / 1000)) });
  const satuan = it.satuan ? ` ${it.satuan}` : '';

  return (
    <div className="col-span-full mt-1 grid gap-4 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_minmax(0,17rem)]">
      <section className="min-w-0">
        <p className={kelasLabel}>Qty diterima</p>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => geser(-1)} disabled={!terima} aria-label="Kurangi qty diterima" className={kelasGeser}><Minus size={15} /></button>
          <input value={it.diterima ?? ''} onChange={e => onUbah(it.id, { diterima: e.target.value.slice(0, 40) })} inputMode="decimal" placeholder="–"
            aria-label={`Qty diterima ${it.nama}`} className={`${kelasIsian} w-16 text-center tabular-nums`} />
          <button type="button" onClick={() => geser(1)} aria-label="Tambah qty diterima" className={kelasGeser}><Plus size={15} /></button>
        </div>
        <p className="mt-1.5 text-[12px] text-slate-500 tabular-nums">Dipesan {it.qty || '-'}{satuan}</p>
        {s && (
          <p className={`mt-0.5 text-[12px] font-semibold tabular-nums ${s.kurang > 0 ? 'text-rose-700' : s.kurang < 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
            {s.kurang > 0 ? `Kurang ${s.kurang}${satuan}` : s.kurang < 0 ? `Lebih ${-s.kurang}${satuan}` : 'Lengkap sesuai pesanan'}
          </p>
        )}
        {it.qty && angkaQty(it.qty) !== null && (!s || s.kurang !== 0) && (
          <button type="button" onClick={() => onUbah(it.id, { diterima: it.qty })} className="mt-1 text-[12px] font-semibold text-blue-700 hover:underline">
            Diterima lengkap
          </button>
        )}
      </section>

      <section className="min-w-0">
        <p className={kelasLabel}>
          Serial number
          <TipBantuan label="serial number" teks="Satu SN per baris (koma juga bisa). Scanner barcode bisa langsung dipakai - Enter otomatis pindah baris. Kolom cari di atas juga mencari SN." />
          <span className="ml-auto normal-case tracking-normal font-semibold text-slate-500 tabular-nums">{sn.length ? `${sn.length}${batasSn ? ` / ${batasSn}` : ''} SN` : ''}</span>
        </p>
        <textarea value={it.sn ?? ''} onChange={e => onUbah(it.id, { sn: e.target.value.slice(0, 4000) })} rows={3} spellCheck={false}
          placeholder="Ketik / scan SN, satu per baris" aria-label={`Serial number ${it.nama}`} className={`${kelasIsian} w-full resize-y font-mono sm:text-[12.5px]`} />
        {kamera && (
          <button type="button" onClick={() => setPindai(true)} className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] font-semibold text-slate-700 hover:bg-slate-50">
            <ScanLine size={14} /> Pindai dengan kamera
          </button>
        )}
        {ganda?.map(g => (
          <p key={g.sn} className="mt-1 text-[12px] font-semibold text-rose-700 wrap-break-word">SN {g.sn} juga tercatat di {g.lain.join(', ')}.</p>
        ))}
        {batasSn !== null && sn.length > batasSn && <p className="mt-1 text-[12px] font-semibold text-amber-700">Jumlah SN melebihi qty {s ? 'diterima' : 'dipesan'}.</p>}
      </section>

      <section className="min-w-0 sm:col-span-2 lg:col-span-1">
        <p className={kelasLabel}>
          Foto bukti
          <TipBantuan label="foto bukti" teks="Foto disimpan di browser perangkat ini dan ikut tercetak di PDF (lampiran). Foto tidak ikut tersimpan ke server - unduh PDF sebelum pindah perangkat." />
          <span className="ml-auto normal-case tracking-normal font-semibold text-slate-500 tabular-nums">{foto.length} / {MAKS_FOTO}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {foto.map((u, i) => (
            <div key={i} className="relative">
              <button type="button" onClick={() => setLihat(i)} aria-label={`Lihat foto ${i + 1}`}
                className="block h-16 w-16 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 hover:ring-2 hover:ring-blue-300">
                <img src={u} alt="" className="h-full w-full object-cover" />
              </button>
              <button type="button" onClick={() => onHapusFoto(it.id, i)} aria-label={`Hapus foto ${i + 1}`}
                className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-slate-800 text-white shadow-sm hover:bg-rose-600"><X size={12} strokeWidth={3} /></button>
            </div>
          ))}
          {foto.length < MAKS_FOTO && (
            <button type="button" onClick={() => input.current?.click()}
              className="flex h-16 w-16 flex-col items-center justify-center gap-0.5 rounded-lg border-2 border-dashed border-slate-300 text-[11px] font-semibold text-slate-500 hover:border-blue-400 hover:text-blue-700">
              <Camera size={18} /> Foto
            </button>
          )}
        </div>
        <input ref={input} type="file" accept="image/*" multiple className="hidden"
          onChange={e => { const f = Array.from(e.target.files ?? []); e.target.value = ''; if (f.length) onFoto(it.id, f); }} />
      </section>

      {pindai && <PindaiSn nama={it.nama || 'barang'} onDapat={tambahSn} onTutup={() => setPindai(false)} />}
      {lihat !== null && <LihatFoto foto={foto} awal={lihat} nama={it.nama} onTutup={() => setLihat(null)} onHapus={i => onHapusFoto(it.id, i)} />}
    </div>
  );
}
