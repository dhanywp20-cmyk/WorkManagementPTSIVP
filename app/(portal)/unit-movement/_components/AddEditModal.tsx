'use client';
import { denganNilai, useDaftarPilihan } from '@/lib/pengaturan/daftar-pilihan';
import { useState } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { User, MovementLog, KONDISI_BARANG_LIST, KondisiBarang, uploadFiles, splitTypeLines, fmtDate, adalahPinjaman } from './shared';
import { MultiFileField } from './MultiFileField';
import { UrlListField } from './UrlListField';
import { ModalPortal } from '@/components';
import { IkonTeks } from '@/components/ui/Ikon';
import { tanggalLokal } from '@/lib/umum/tanggal-lokal';
import { createNotificationForAdmins } from '@/lib/notifikasi/dalam-aplikasi';

export function AddEditModal({ log, kembaliDari, currentUser, teamMembers, onClose, onSave }: {
  log?:MovementLog|null; kembaliDari?:MovementLog|null; currentUser:User; teamMembers:string[]; onClose:()=>void; onSave:()=>void;
}) {
  const daftarEvent = useDaftarPilihan('unit-event');
  const isEdit = !!log;
  const asal = kembaliDari ?? null;
  const [form, setForm] = useState(asal ? {
    tanggal: tanggalLokal(), status_barang: 'Masuk' as 'Masuk'|'Keluar',
    nama_pts: asal.nama_pts ?? '', nama_luar: asal.nama_luar ?? '', event: asal.event ?? 'Project',
    project_name: asal.project_name ?? '', type_barang: asal.type_barang ?? '', serial_number: asal.serial_number ?? '',
    catatan: `Kembali dari keluar ${fmtDate(asal.tanggal)}`, foto_surat_url: '', foto_barang_url: '',
    kondisi_barang: (asal.kondisi_barang ?? 'Baik') as KondisiBarang, expected_return_date: '',
  } : {
    tanggal:              log?.tanggal?.split('T')[0] ?? tanggalLokal(),
    status_barang:        (log?.status_barang ?? 'Keluar') as 'Masuk'|'Keluar',
    nama_pts:             log?.nama_pts      ?? '',
    nama_luar:            log?.nama_luar     ?? '',
    event:                log?.event         ?? 'Project',
    project_name:         log?.project_name  ?? '',
    type_barang:          log?.type_barang   ?? '',
    serial_number:        log?.serial_number ?? '',
    catatan:              log?.catatan       ?? '',
    foto_surat_url:       log?.foto_surat_url  ?? '',
    foto_barang_url:      log?.foto_barang_url ?? '',
    kondisi_barang:       (log?.kondisi_barang ?? 'Baik') as KondisiBarang,
    expected_return_date: log?.expected_return_date ?? '',
  });
  const [suratFiles,  setSuratFiles]  = useState<File[]>([]);
  const [barangFiles, setBarangFiles] = useState<File[]>([]);
  const [saving,    setSaving]    = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error,     setError]     = useState('');

  const set = (k:string,v:string) => setForm(p=>({...p,[k]:v}));
  const isMasuk = form.status_barang==='Masuk';
  const inp = "w-full px-3 py-2.5 rounded-xl text-sm outline-hidden transition-all border border-gray-200 bg-gray-50 focus:bg-white focus:border-amber-400 focus:ring-2 focus:ring-amber-100";
  const lbl = "block text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-1.5";

  const handleSave = async () => {
    if (!form.tanggal||!form.nama_pts||!form.project_name) { setError('Tanggal, Nama PTS, dan Project wajib diisi.'); return; }
    setSaving(true); setUploading(true); setError('');
    try {
      let suratUrl  = form.foto_surat_url;
      let barangUrl = form.foto_barang_url;
      if (suratFiles.length>0) {
        const uploaded = await uploadFiles(suratFiles,'surat');
        const existing = suratUrl ? suratUrl.split(',').map(s=>s.trim()).filter(Boolean) : [];
        suratUrl = [...existing,...uploaded].join(',');
      }
      if (barangFiles.length>0) {
        const uploaded = await uploadFiles(barangFiles,'barang');
        const existing = barangUrl ? barangUrl.split(',').map(s=>s.trim()).filter(Boolean) : [];
        barangUrl = [...existing,...uploaded].join(',');
      }
      setUploading(false);
      const payload = {
        tanggal: form.tanggal, status_barang: form.status_barang,
        nama_pts: form.nama_pts, nama_luar: form.nama_luar,
        event: form.event, project_name: form.project_name,
        type_barang: form.type_barang, serial_number: form.serial_number,
        catatan: form.catatan, foto_surat_url: suratUrl, foto_barang_url: barangUrl,
        created_by: currentUser.username,
        kondisi_barang: form.kondisi_barang || null,
        expected_return_date: (!isMasuk && form.expected_return_date) ? form.expected_return_date : null,
        ...(asal ? { checkout_reference_id: asal.id } : {}),
      };
      if (isEdit) { const {error:e}=await supabase.from('movement_logs').update(payload).eq('id',log!.id); if(e)throw e; }
      else {
        const {data:baru,error:e}=await supabase.from('movement_logs').insert([payload]).select('id').single(); if(e)throw e;
        if (asal) {
          const {data:ditutup,error:eKembali}=await supabase.from('movement_logs').update({return_confirmed:true}).eq('id',asal.id).select('id');
          if (eKembali || !ditutup?.length) throw new Error(`log masuk tersimpan, tetapi status pinjaman belum berubah${eKembali ? `: ${eKembali.message}` : ' (hanya pembuat log atau admin yang boleh menutup pinjaman)'}`);
        }
        const unit = splitTypeLines(form.type_barang)[0] ?? form.type_barang;
        void createNotificationForAdmins({
          type: 'system', title: `📦 Unit ${isMasuk ? 'masuk' : 'keluar'}: ${form.project_name}`,
          body: [unit, form.nama_pts, !isMasuk && form.expected_return_date ? `kembali ${fmtDate(form.expected_return_date)}` : ''].filter(Boolean).join(' · '),
          action_url: '/unit-movement', ref_id: baru?.id, created_by: currentUser.id,
        });
      }
      onSave();
    } catch(e:any) { setError('Gagal: '+e.message); setSaving(false); setUploading(false); }
  };

  return (
  <ModalPortal>
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-1000 flex items-center justify-center p-4" style={{background:'rgba(0,0,0,0.6)',backdropFilter:'blur(6px)'}}>
      <div className="w-full max-w-lg max-h-full overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white z-10 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{background:'linear-gradient(135deg,#f59e0b,#d97706)'}}>{isEdit?'✏️':asal?'📥':'➕'}</span>
            <div>
              <h2 className="font-bold text-gray-900">{isEdit?'Edit Movement Log':asal?'Catat Barang Kembali':'Tambah Movement Log'}</h2>
              {asal && <p className="text-[11.5px] text-gray-500">Keluar {fmtDate(asal.tanggal)} · {asal.project_name || '-'} - log Masuk ditautkan & pinjaman ditandai kembali.</p>}
            </div>
          </div>
          <button aria-label="Tutup" onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors">✕</button>
        </div>
        <div className="p-6 space-y-4">
          {error&&<div className="px-4 py-3 rounded-xl text-sm font-semibold text-red-700 bg-red-50 border border-red-200">{error}</div>}

          <div><label htmlFor="f-unit-movement-components-addeditmodal-1" className={lbl}><IkonTeks nama="📅" />Tanggal In/Out</label>
            <input id="f-unit-movement-components-addeditmodal-1" type="date" className={inp} value={form.tanggal} onChange={e=>set('tanggal',e.target.value)}/></div>

          <div><label className={lbl}><IkonTeks nama="📦" />Status Barang</label>
            <div className="flex gap-2">
              {(['Masuk','Keluar'] as const).map(s=>(
                <button key={s} type="button" onClick={()=>set('status_barang',s)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-bold transition-all border-2"
                  style={form.status_barang===s ? (s==='Masuk'?{background:'#d1fae5',color:'#065f46',borderColor:'#10b981'}:{background:'#fee2e2',color:'#991b1b',borderColor:'#ef4444'}) : {background:'#f8fafc',color:'#64748b',borderColor:'#e2e8f0'}}>
                  {s==='Masuk'?'📥':'📤'} {s}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl space-y-3" style={{background:'#fffbeb',border:'1px solid #fde68a'}}>
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-700">
              {isMasuk?'📥 PTS = Penerima - Pengirim adalah Pihak Luar':'📤 PTS = Pengirim - Penerima adalah Pihak Luar'}
            </p>
            <div><label htmlFor="f-unit-movement-components-addeditmodal-2" className={lbl}>{isMasuk?'👤 Nama PTS (Penerima)':'👤 Nama PTS (Pengirim)'}</label>
              <select id="f-unit-movement-components-addeditmodal-2" className={inp+" cursor-pointer"} value={form.nama_pts} onChange={e=>set('nama_pts',e.target.value)}>
                <option value="">-- Pilih Anggota PTS --</option>
                {teamMembers.map(m=><option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div><label htmlFor="f-unit-movement-components-addeditmodal-3" className={lbl}>{isMasuk?'🏢 Pengirim (Pihak Luar)':'🏢 Penerima (Pihak Luar)'}</label>
              <input id="f-unit-movement-components-addeditmodal-3" type="text" className={inp} placeholder="Nama pihak luar..." value={form.nama_luar} onChange={e=>set('nama_luar',e.target.value)}/></div>
          </div>

          <div><label htmlFor="f-unit-movement-components-addeditmodal-4" className={lbl}><IkonTeks nama="📋" />Nama Project</label>
            <input id="f-unit-movement-components-addeditmodal-4" type="text" className={inp} placeholder="Nama project..." value={form.project_name} onChange={e=>set('project_name',e.target.value)}/></div>

          <div><label htmlFor="f-unit-movement-components-addeditmodal-5" className={lbl}><IkonTeks nama="🎯" />Event</label>
            <select id="f-unit-movement-components-addeditmodal-5" className={inp+" cursor-pointer"} value={form.event} onChange={e=>set('event',e.target.value)}>
              {denganNilai(daftarEvent, form.event).map(ev=><option key={ev} value={ev}>{ev}</option>)}
            </select>
          </div>

          <div><label htmlFor="f-unit-movement-components-addeditmodal-6" className={lbl}><IkonTeks nama="📦" />Type Barang</label>
            <textarea id="f-unit-movement-components-addeditmodal-6" className={inp+" resize-none"} rows={3} placeholder="Nama / tipe barang (satu per baris jika multiple)..." value={form.type_barang} onChange={e=>set('type_barang',e.target.value)}/></div>

          <div><label htmlFor="f-unit-movement-components-addeditmodal-7" className={lbl}><IkonTeks nama="🔢" />Serial Number</label>
            <input id="f-unit-movement-components-addeditmodal-7" type="text" className={inp} placeholder="Serial number..." value={form.serial_number} onChange={e=>set('serial_number',e.target.value)}/></div>

          <div>
            <label className={lbl}><IkonTeks nama="🔍" />Kondisi Barang</label>
            <div className="flex gap-2">
              {KONDISI_BARANG_LIST.map(k=>(
                <button key={k} type="button" onClick={()=>set('kondisi_barang',k)}
                  className="flex-1 py-2 rounded-xl text-xs font-bold transition-all border-2"
                  style={form.kondisi_barang===k
                    ? k==='Baik'         ? {background:'#d1fae5',color:'#065f46',borderColor:'#10b981'}
                    : k==='Perlu Service'? {background:'#fef3c7',color:'#92400e',borderColor:'#f59e0b'}
                    :                     {background:'#fee2e2',color:'#991b1b',borderColor:'#ef4444'}
                    : {background:'#f8fafc',color:'#64748b',borderColor:'#e2e8f0'}}>
                  {k==='Baik'?'✅':k==='Perlu Service'?'⚠️':'❌'} {k}
                </button>
              ))}
            </div>
          </div>

          {!isMasuk && (
            <div>
              <label htmlFor="f-unit-movement-components-addeditmodal-8" className={lbl}><IkonTeks nama="📅" />Perkiraan Tanggal Kembali</label>
              <input id="f-unit-movement-components-addeditmodal-8" type="date" className={inp} value={form.expected_return_date}
                onChange={e=>set('expected_return_date',e.target.value)}
                min={form.tanggal}/>
              {adalahPinjaman(form.event) && !form.expected_return_date ? (
                <p className="text-[11px] text-red-700 mt-1 font-semibold">
                  <IkonTeks nama="⚠" />Event {form.event} biasanya pinjaman. Isi tanggal kembali supaya muncul di pengingat Open Loan &amp; Dashboard.
                </p>
              ) : (
                <p className="text-[11px] text-amber-700 mt-1 font-medium">
                  <IkonTeks nama="ℹ" />Isi untuk memantau barang yang belum kembali (Open Loan alert)
                </p>
              )}
            </div>
          )}

          <div><label htmlFor="f-unit-movement-components-addeditmodal-9" className={lbl}><IkonTeks nama="📝" />Catatan</label>
            <textarea id="f-unit-movement-components-addeditmodal-9" className={inp+" resize-none"} rows={3} placeholder="Keterangan tambahan..." value={form.catatan} onChange={e=>set('catatan',e.target.value)}/></div>

          <MultiFileField label="Upload Foto Surat Jalan" icon="📄" files={suratFiles}
            onAdd={f=>setSuratFiles(p=>[...p,...f])} onRemove={i=>setSuratFiles(p=>p.filter((_,idx)=>idx!==i))}/>

          <UrlListField label="Link Foto Surat Jalan (Google Drive / URL)" icon="🔗"
            value={form.foto_surat_url} onChange={v=>set('foto_surat_url',v)}/>

          <MultiFileField label="Upload Foto Barang" icon="🖼️" files={barangFiles}
            onAdd={f=>setBarangFiles(p=>[...p,...f])} onRemove={i=>setBarangFiles(p=>p.filter((_,idx)=>idx!==i))}/>

          <UrlListField label="Link Foto Barang (Google Drive / URL)" icon="🔗"
            value={form.foto_barang_url} onChange={v=>set('foto_barang_url',v)}/>

          <div className="px-4 py-3 rounded-xl text-xs text-blue-700 bg-blue-50 border border-blue-100">
            <p className="font-bold mb-1"><IkonTeks nama="💡" />Cara pakai Google Drive link</p>
            <p>Buka file di Google Drive → klik kanan → <strong>Get link</strong> → ubah akses ke <strong>Anyone with the link</strong> → copy URL → paste di kolom Link di atas.</p>
          </div>

          {uploading&&(
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200">
              <div className="w-4 h-4 border-2 border-amber-300 border-t-amber-600 rounded-full animate-spin shrink-0"/>
              <span className="text-xs font-semibold text-amber-700">Mengupload file ke Supabase Storage...</span>
            </div>
          )}

          <button type="button" onClick={handleSave} disabled={saving}
            className="tombol-utama w-full py-3.5 rounded-kontrol text-sm font-bold transition-all disabled:opacity-60 disabled:cursor-not-allowed">
            {saving?'⏳ Menyimpan...':isEdit?'💾 Simpan Perubahan':'➕ Tambah Log'}
          </button>
        </div>
      </div>
    </div>
  </ModalPortal>
  );
}
