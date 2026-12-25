'use client';

import React, { useCallback } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { AuditEntry, Scope } from '../dasbor/TipeDasbor';

export interface AuditKPIKonteks {
  scope: Scope;
  scopeReady: boolean;
  setAudit: React.Dispatch<React.SetStateAction<AuditEntry[]>>;
  setAuditLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

export function useAuditKPI({ scope, scopeReady, setAudit, setAuditLoading }: AuditKPIKonteks) {
  const fetchAudit = useCallback(async () => {
    if (!scopeReady || scope.kind === 'none') { setAuditLoading(false); return; }
    setAuditLoading(true);
    try {
      const ticketQ = (() => {
        let q = supabase.from('tickets').select('id,project_name,status,assign_name,created_by,created_at,date').order('created_at',{ascending:false}).limit(40);
        if (scope.kind==='pts_sup'&&scope.ptsMemberNames?.length) q=q.in('assign_name',scope.ptsMemberNames);
        return q;
      })();
      const actQ = (() => {
        let q = supabase.from('activity_logs').select('id,ticket_id,handler_name,action_taken,new_status,notes,created_at').order('created_at',{ascending:false}).limit(80);
        if (scope.kind==='pts_sup'&&scope.ptsMemberNames?.length) q=q.in('handler_name',scope.ptsMemberNames);
        return q;
      })();
      const reminderQ = (() => {
        let q = supabase.from('reminders').select('id,project_name,category,status,assign_name,created_by,created_at,updated_at').order('updated_at',{ascending:false}).limit(50);
        if (scope.kind==='pts_sup'&&scope.ptsMemberNames?.length) q=q.in('assign_name',scope.ptsMemberNames);
        return q;
      })();

      const [ticketsRes, actLogsRes, remindersRes, usersRes, movRes] = await Promise.all([
        ticketQ, actQ, reminderQ,
        scope.kind==='admin' ? supabase.from('users').select('id,full_name,role,created_at').order('created_at',{ascending:false}).limit(20) : Promise.resolve({data:[]}),
        (scope.kind==='admin'||scope.kind==='pts_sup')
          ? supabase.from('movement_logs').select('id,nama_pts,event,status_barang,project_name,created_at,created_by').order('created_at',{ascending:false}).limit(20)
          : Promise.resolve({data:[]}),
      ]);

      const entries: AuditEntry[] = [];

      (ticketsRes.data??[]).forEach((t) =>{
        entries.push({
          id:`ticket-${t.id}`, module:'Ticketing', icon:'🎫', actor:t.created_by??'Unknown', action:'Ticket dibuat',
          target:t.project_name??'-', detail:`Status: ${t.status}${t.assign_name?` · Handler: ${t.assign_name}`:''}`,
          ts:t.created_at ?? '', severity:t.status==='Waiting Approval'?'warn':'info',
        });
      });
      (actLogsRes.data??[]).forEach((a) =>{
        const isCrit=['Solved','Overdue'].includes(a.new_status ?? ''), isWarn=['Waiting Approval','Warranty','Out Of Warranty'].includes(a.new_status ?? '');
        entries.push({
          id:`act-${a.id}`, module:'Ticketing', icon:isCrit?'✅':'🔄', actor:a.handler_name??'System',
          action:`Status → ${a.new_status}`, target:a.action_taken??'', detail:a.notes??'', ts:a.created_at ?? '',
          severity:isCrit?'critical':isWarn?'warn':'info',
        });
      });
      (remindersRes.data??[]).forEach((r) =>{
        const isUpdated = r.updated_at && r.updated_at !== r.created_at;
        const ts = r.updated_at ?? r.created_at ?? '';
        const action = r.status==='done' ? 'Reminder diselesaikan' : isUpdated ? 'Reminder diupdate' : 'Reminder dibuat';
        const icon = r.status==='done' ? '✅' : isUpdated ? '🔄' : '🗓️';
        const sev: 'info'|'warn' = r.status==='done' ? 'info' : 'warn';
        entries.push({ id:`rem-${r.id}`,module:'Reminder',icon, actor:r.created_by??'Unknown', action, target:r.project_name??'-', detail:`${r.category??''}${r.assign_name?` · ${r.assign_name}`:''}`, ts, severity:sev });
      });
      (usersRes.data??[]).forEach((u) =>{
        entries.push({ id:`usr-${u.id}`,module:'User',icon:'👤', actor:'Admin', action:'User ditambahkan', target:u.full_name, detail:`Role: ${u.role}`, ts:u.created_at ?? '', severity:'info' });
      });
      (movRes.data??[]).forEach((m) =>{
        entries.push({
          id:`mov-${m.id}`, module:'Unit Movement', icon:'🚚', actor:m.created_by??m.nama_pts??'Unknown',
          action:`Unit ${m.status_barang}`, target:m.project_name??m.event??'-', detail:m.event??'', ts:m.created_at ?? '',
          severity:'info',
        });
      });

      entries.sort((a,b)=>new Date(b.ts).getTime()-new Date(a.ts).getTime());
      setAudit(entries);
    } catch(e){ console.error('Audit error:',e); }
    finally { setAuditLoading(false); }
  }, [scope, scopeReady]);
  return { fetchAudit };
}
