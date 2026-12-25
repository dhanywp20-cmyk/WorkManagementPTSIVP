'use client';

import type { Dispatch, SetStateAction } from 'react';
import { ModalPortal } from '@/components';
import { IkonTeks } from '@/components/ui/Ikon';
import { IncentiveProjectRow, generateTranches, petaPorsiBerlaku, type SkemaInsentif, formatRupiah } from '../perhitungan';
import { PemuatTeks } from '@/components/ui/LoadingScreen';

export interface ModalGenerateTrancheProps {
  generateProject: IncentiveProjectRow | null;
  generating: boolean;
  handleGenerateTranches: () => Promise<void>;
  setGenerateProject: Dispatch<SetStateAction<IncentiveProjectRow | null>>;
  setShowGenerateModal: Dispatch<SetStateAction<boolean>>;
  showGenerateModal: boolean;
  skema: SkemaInsentif | null;
}

export function ModalGenerateTranche({ generateProject, generating, handleGenerateTranches, setGenerateProject, setShowGenerateModal, showGenerateModal, skema }: ModalGenerateTrancheProps) {
  return (
    <>
      {showGenerateModal && generateProject && (
      <ModalPortal>
        <div
          role="dialog"
          aria-modal="true"
          style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
          className="fixed inset-0 flex items-center justify-center z-1200 p-4"
          onClick={e => { if (e.target === e.currentTarget) { setShowGenerateModal(false); setGenerateProject(null); } }}
        >
          <div className="bg-white rounded-kartu shadow-modal w-full max-w-md p-6 border border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-4"><IkonTeks nama="⚡" />Generate Tranche</h3>
            <p className="text-sm text-gray-500 mb-1">Project: <strong className="text-gray-800">{generateProject.project_name}</strong></p>
            <p className="text-sm text-gray-500 mb-4">BAST: <strong>{generateProject.bast_date}</strong> · Pool: <strong className="text-emerald-700">{formatRupiah(generateProject.incentive_value || 0)}</strong></p>
            {(() => {
              if (!skema) return <PemuatTeks label="Memuat skema insentif…" className="mb-6" />;
              if (!generateProject.bast_date) return <p className="text-sm text-amber-700 mb-6"><IkonTeks nama="⚠" />BAST belum diisi - isi lewat 💲 Input Nominal terlebih dahulu.</p>;
              const pool = generateProject.incentive_value || 0;
              const pctInst = petaPorsiBerlaku(
                skema, generateProject.mode_penyelesaian === 'remote', true,
              ).pctInstaller;
              const poolTim = pool * ((100 - pctInst) / 100);
              const daftar = generateTranches(skema, generateProject.id, generateProject.bast_date!, generateProject.mode_penyelesaian);
              const tahapPertama = daftar.length ? Math.min(...daftar.map(t => t.tranche_number)) : 1;
              return (
                <div className="space-y-2 mb-6">
                  {daftar.map(t => {
                    const installerDiSini = pctInst > 0 && skema.installerBayarDiMuka && t.tranche_number === tahapPertama;
                    return (
                      <div key={t.tranche_number} className="rounded-lg px-4 py-2.5 border border-gray-100" style={{ background: 'rgb(249,250,251)' }}>
                        <div className="flex justify-between items-baseline gap-2 flex-wrap">
                          <span className="text-sm font-bold text-gray-700">Tahap {t.tranche_number} · Bayar {t.payment_year}</span>
                          <span className="text-sm text-gray-500">
                            Tim PTS {t.percentage}% · {formatRupiah(Math.round(poolTim * t.percentage / 100))}
                          </span>
                        </div>
                        {installerDiSini && (
                          <div className="flex justify-between items-baseline gap-2 flex-wrap mt-1 pt-1 border-t border-gray-100">
                            <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-sm">+ PTS Daerah - lunas sekali</span>
                            <span className="text-sm text-amber-700 font-bold">{pctInst}% · {formatRupiah(Math.round(pool * pctInst / 100))}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {pctInst > 0 && (
                    <p className="text-[11px] text-gray-500 leading-relaxed pt-1">
                      Porsi PTS Daerah {pctInst}% dipotong dari pool terlebih dahulu; sisa {100 - pctInst}% milik Tim PTS
                      itulah yang dipecah {daftar.map(t => `${t.percentage}%`).join(' / ')} selama {daftar.length} tahun.
                    </p>
                  )}
                </div>
              );
            })()}
            <div className="flex gap-3">
              <button onClick={() => { setShowGenerateModal(false); setGenerateProject(null); }} className="tombol-kedua flex-1 py-2.5 rounded-kontrol font-bold text-sm">Batal</button>
              <button onClick={handleGenerateTranches} disabled={generating}
                className="tombol-utama flex-1 py-2.5 rounded-kontrol font-bold text-sm  flex items-center justify-center gap-2 disabled:opacity-50">
                {generating && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                Generate
              </button>
            </div>
          </div>
        </div>
      </ModalPortal>
      )}
    </>
  );
}
