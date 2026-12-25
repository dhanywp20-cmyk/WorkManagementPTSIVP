'use client';

import type { Dispatch, SetStateAction, JSX } from 'react';
import { ListEmptyState, MobileListCard, MobileCardBadge, ViewIconBtn, EditIconBtn, DeleteIconBtn } from '@/components';
import type { HasilPaginasi } from '@/components/index';
import { splitTypeLines, fmtDate, type MovementLog } from './shared';

interface DaftarLogHpProps {
  filteredLogs: MovementLog[];
  filterStatus: string;
  filterEvent: string;
  filterPTS: string;
  filterYear: string;
  setFilterStatus: Dispatch<SetStateAction<string>>;
  setFilterEvent: Dispatch<SetStateAction<string>>;
  setFilterPTS: Dispatch<SetStateAction<string>>;
  setFilterYear: Dispatch<SetStateAction<string>>;
  hal: HasilPaginasi<MovementLog>;
  setViewLog: Dispatch<SetStateAction<MovementLog | null>>;
  bolehEditLog: (log: MovementLog) => boolean;
  setEditLog: Dispatch<SetStateAction<MovementLog | null | undefined>>;
  tombolKembali: (log: MovementLog) => JSX.Element | null;
  isAdmin: boolean;
  setDeleteConfirm: Dispatch<SetStateAction<MovementLog | null>>;
}

export function DaftarLogHp({
  filteredLogs, filterStatus, filterEvent, filterPTS, filterYear, setFilterStatus, setFilterEvent, setFilterPTS,
  setFilterYear, hal, setViewLog, bolehEditLog, setEditLog, tombolKembali, isAdmin, setDeleteConfirm,
}: DaftarLogHpProps) {
  return (
    <div className="md:hidden bg-gray-50/70 p-1.5 space-y-1.5">
      {filteredLogs.length === 0 && (
        <ListEmptyState
          adaFilterAktif={filterStatus !== 'All' || filterEvent !== 'All' || filterPTS !== 'All' || filterYear !== 'All'}
          onReset={() => { setFilterStatus('All'); setFilterEvent('All'); setFilterPTS('All'); setFilterYear('All'); }}
          icon="📦"
          judulKosong="Belum ada log pergerakan"
          deskripsiKosong="Perpindahan unit yang tercatat akan muncul di sini."
        />
      )}
      {hal.potongan.map((log) => {
        const isMasuk = log.status_barang === 'Masuk';
        const typeLines = splitTypeLines(log.type_barang);
        return (
          <MobileListCard
            key={log.id}
            title={log.project_name || '-'}
            onClick={() => setViewLog(log)}
            meta={<div className="truncate">{fmtDate(log.tanggal)}{log.event ? ` · ${log.event}` : ''}</div>}
            badges={<MobileCardBadge style={isMasuk ? { background: '#d1fae5', color: '#065f46' } : { background: '#fee2e2', color: '#991b1b' }}>{isMasuk ? '📥' : '📤'} {log.status_barang}</MobileCardBadge>}
            fields={[
              { label: 'PTS', value: log.nama_pts || '-' },
              { label: 'Pihak Luar', value: log.nama_luar || '-' },
              { label: 'Type', value: typeLines.length > 0 ? typeLines.join(', ') : '-', span2: true },
              { label: 'SN', value: log.serial_number, span2: true, hide: !log.serial_number, valueClass: 'text-gray-600 font-mono text-[11px]' },
            ]}
            actions={<>
              <ViewIconBtn onClick={() => setViewLog(log)} label="Lihat" />
              {bolehEditLog(log) && <EditIconBtn onClick={() => setEditLog(log)} />}
              {tombolKembali(log)}
              {isAdmin && <DeleteIconBtn onClick={() => setDeleteConfirm(log)} />}
            </>}
          />
        );
      })}
    </div>
  );
}
