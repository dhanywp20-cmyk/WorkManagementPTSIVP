'use client';

import { StatsSection } from './daftar/StatsSection';
import { FilterBar } from './daftar/FilterBar';
import { TicketListBody } from './daftar/TicketListBody';
import { PapanTicket } from './daftar/PapanTicket';
import { NILAI_DAFTAR_PAPAN, useTampilan } from '@/components/ui/PilihTampilan';
import { useKonteksTicket } from './KonteksTicket';

export function IsiTicketing() {
  const k = useKonteksTicket();
  const { ticketListRef } = k.data;
  const [tampilan] = useTampilan('ticketing', NILAI_DAFTAR_PAPAN, 'daftar');
  return (
    <>
      <div className="flex-1 overflow-y-auto mx-auto w-full px-5 py-5 space-y-4">

        <StatsSection />

        <div ref={ticketListRef} className="rounded-2xl overflow-hidden animate-slide-up anim-d320" style={{ background: "rgba(255,255,255,0.97)", border: "1px solid rgba(200,200,200,0.6)", backdropFilter: "blur(12px)" }}>
          <FilterBar />

          {tampilan === 'papan' ? <PapanTicket /> : <TicketListBody />}
        </div>
      </div>
    </>
  );
}
