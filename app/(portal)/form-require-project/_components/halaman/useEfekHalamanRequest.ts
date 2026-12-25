'use client';

import { useEffect, type RefObject, type Dispatch, type SetStateAction, useState } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { User, ProjectRequest, ProjectMessage } from '../shared';
import { tabTampak } from '@/lib/tampilan/tab-tampak';

export interface EfekHalamanRequestKonteks {
  activeRequestIdRef: RefObject<string | null>;
  appReady: boolean;
  currentUser: User;
  fetchAttachments: (requestId: string) => Promise<void>;
  fetchRequests: () => Promise<void>;
  isIVPGuest: boolean;
  isPTS: boolean;
  messages: ProjectMessage[];
  messagesEndRef: RefObject<HTMLDivElement | null>;
  requests: ProjectRequest[];
  selectedRequest: ProjectRequest | null;
  setMessages: Dispatch<SetStateAction<ProjectMessage[]>>;
  setUnreadCount: Dispatch<SetStateAction<number>>;
  setUnreadMsgMap: Dispatch<SetStateAction<Record<string, number>>>;
}

export function useEfekHalamanRequest({
  activeRequestIdRef, appReady, currentUser, fetchAttachments, fetchRequests, isIVPGuest, isPTS, messages,
  messagesEndRef, requests, selectedRequest, setMessages, setUnreadCount, setUnreadMsgMap,
}: EfekHalamanRequestKonteks) {
  const [ticketPopupShown, setTicketPopupShown] = useState(false);
  const [showTicketPopup, setShowTicketPopup] = useState(false);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  useEffect(() => {
    if (!appReady || ticketPopupShown) return;
    const activeTickets = requests.filter(r => r.status === 'pending' || r.status === 'approved' || r.status === 'in_progress');
    if (activeTickets.length > 0) {
      setShowTicketPopup(true);
      setTicketPopupShown(true);
    }
  }, [appReady, requests, ticketPopupShown]);

  useEffect(() => {
    const channel = supabase.channel('global_messages_notif')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'project_messages' },
        (payload) => {
          const msg = payload.new as ProjectMessage;
          if (msg.sender_role === 'system') return;
          setUnreadMsgMap(prev => {
            if (!selectedRequest || selectedRequest.id !== msg.request_id) {
              return { ...prev, [msg.request_id]: (prev[msg.request_id] || 0) + 1 };
            }
            return prev;
          });
        })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [selectedRequest, setUnreadMsgMap]);

  useEffect(() => {
    if (!isPTS) return;
    const pendingCount = isIVPGuest
      ? requests.filter(r => r.ivp_assignee === currentUser.full_name && (r.status === 'approved' || r.status === 'in_progress')).length
      : requests.filter(r => r.status === 'pending').length;
    setUnreadCount(pendingCount);
  }, [requests, isPTS]);

  useEffect(() => {
    if (!selectedRequest) { activeRequestIdRef.current = null; return; }
    const reqId = selectedRequest.id;
    activeRequestIdRef.current = reqId;
    const channelName = `detail_chat:${reqId}_${Date.now()}`;
    let attachDebounce: ReturnType<typeof setTimeout> | null = null;
    const channel = supabase.channel(channelName)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'project_messages', filter: `request_id=eq.${reqId}` },
        (payload) => {
          if (activeRequestIdRef.current !== reqId) return;
          setMessages(prev => {
            const exists = prev.some(m => m.id === (payload.new as ProjectMessage).id);
            if (exists) return prev;
            return [...prev, payload.new as ProjectMessage];
          });
          const stored = JSON.parse(localStorage.getItem('pts_last_seen') || '{}');
          stored[reqId] = Date.now();
          localStorage.setItem('pts_last_seen', JSON.stringify(stored));
        })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'project_attachments', filter: `request_id=eq.${reqId}` },
        () => {
          if (activeRequestIdRef.current !== reqId) return;
          if (attachDebounce) clearTimeout(attachDebounce);
          attachDebounce = setTimeout(() => fetchAttachments(reqId), 800);
        })
      .subscribe();

    const pollInterval = setInterval(async () => {
      if (activeRequestIdRef.current !== reqId || !tabTampak()) return;
      const { data } = await supabase.from('project_messages').select('id,request_id,sender_id,sender_name,sender_role,message,created_at').eq('request_id', reqId).order('created_at', { ascending: true });
      if (data && activeRequestIdRef.current === reqId) {
        setMessages(prev => { if (data.length === prev.length) return prev; return data as ProjectMessage[]; });
      }
    }, 60000);

    return () => {
      activeRequestIdRef.current = null;
      if (attachDebounce) clearTimeout(attachDebounce);
      clearInterval(pollInterval);
      supabase.removeChannel(channel);
    };
  }, [selectedRequest?.id, fetchAttachments]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, messagesEndRef]);
  return { showTicketPopup, setShowTicketPopup };
}
