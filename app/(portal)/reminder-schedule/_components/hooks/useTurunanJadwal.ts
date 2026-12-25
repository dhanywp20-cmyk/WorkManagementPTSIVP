'use client';

import { cocokPilihan, uraiPilihan } from '@/lib/kuis/pilihan-ganda';
import { kelompokkanReminder, pieKategori, pieDivisiSales, pieTeamPts, pieProduk } from '../daftar/olah-data';
import { Status, Reminder, TeamUser, isDueToday } from '../shared';
import { bolehDitugaskanOleh } from '@/lib/pengguna/tim';
import { hasFullAccess } from '@/lib/pengguna/wewenang';
import { isPimpinan } from '@/lib/pengguna/pimpinan';
import { bolehUbahJadwal } from '@/lib/jadwal/aturan';
import { useState } from 'react';

export interface TurunanJadwalKonteks {
  currentUser: TeamUser | null;
  managerUserId: string;
  reminders: Reminder[];
  teamUsers: TeamUser[];
}

export function useTurunanJadwal({ currentUser, managerUserId, reminders, teamUsers }: TurunanJadwalKonteks) {
  const [searchDivisionSales, setSearchDivisionSales]       = useState('');
  const [searchTeamHandler, setSearchTeamHandler] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchProduct, setSearchProduct] = useState('');
  const [productFilter, setProductFilter] = useState<string | null>(null);
  const [selectedCalDay, setSelectedCalDay] = useState<string | null>(null);
  const [filterStatus, setFilterStatus]     = useState<Status | 'all'>('all');
  const [filterYear, setFilterYear]         = useState<string>('all');
  const [searchProject, setSearchProject]   = useState('');
  const [searchSales, setSearchSales]       = useState('');

  const availableYears = Array.from(new Set(reminders.map(r => r.due_date.substring(0, 4)))).sort((a, b) => b.localeCompare(a));

  const filteredReminders = reminders.filter(r => {
    if (filterStatus !== 'all' && r.status !== filterStatus) return false;
    if (filterYear !== 'all' && !r.due_date.startsWith(filterYear)) return false;
    if (!cocokPilihan(filterCategory, r.category)) return false;
    const rName = ((r.project_name || '').trim() || ((r).title || '').trim()).toLowerCase();
    if (searchProject && !rName.includes(searchProject.toLowerCase()) &&
        !r.address?.toLowerCase().includes(searchProject.toLowerCase())) return false;
    if (searchSales && !r.sales_name?.toLowerCase().includes(searchSales.toLowerCase())) return false;
    const divisi = uraiPilihan(searchDivisionSales, '').map(q => q.toLowerCase());
    if (divisi.length && !divisi.some(q => r.sales_division?.toLowerCase().includes(q))) return false;
    const handler = uraiPilihan(searchTeamHandler, '').map(q => q.toLowerCase());
    if (handler.length && !handler.some(q => r.assign_name?.toLowerCase().includes(q) || r.assigned_to?.toLowerCase().includes(q))) return false;
    if (!cocokPilihan(productFilter, r.product, '')) return false;
    if (searchProduct && !r.product?.toLowerCase().includes(searchProduct.toLowerCase())) return false;
    if (selectedCalDay && r.due_date !== selectedCalDay) return false;
    return true;
  }).sort((a, b) => {
    return (b.created_at || '').localeCompare(a.created_at || '');
  });

  const groupedReminders = kelompokkanReminder(filteredReminders);

  const todayCount      = reminders.filter(r => isDueToday(r.due_date) && r.status !== 'done' && r.status !== 'cancelled').length;
  const pendingCount    = reminders.filter(r => r.status === 'pending').length;
  const doneCount       = reminders.filter(r => r.status === 'done').length;
  const totalCount      = reminders.length;

  const sourceReminders = filterYear === 'all' ? reminders : reminders.filter(r => r.due_date.startsWith(filterYear));

  const projectPieData = pieKategori(sourceReminders);
  const salesPieData = pieDivisiSales(sourceReminders);
  const teamPtsPieData = pieTeamPts(sourceReminders);
  const productPieData = pieProduk(sourceReminders);

  const isAdmin = ['admin', 'superadmin'].includes(currentUser?.role?.toLowerCase() ?? '');
  const teamUsersDitawarkan = teamUsers.filter(u => bolehDitugaskanOleh(u, isAdmin));
  const isManager = !!currentUser?.id && (
    hasFullAccess(currentUser) ||
    (!!managerUserId && currentUser.id === managerUserId)
  );
  const canApproveAssign = isAdmin || isManager;
  const isMyReviewStage = (r: Reminder) => r.routing_status === 'internal_review' &&
    (currentUser?.id === r.internal_sales_id || currentUser?.id === r.internal_sales_id_2);
  const bolehEditReminder = (r: Reminder): boolean =>
    bolehUbahJadwal(currentUser, r, { isAdmin, isManager, pimpinan: isPimpinan(currentUser) });
  const canInternalApprove = (r: Reminder) => {
    if (isPimpinan(currentUser)) return false;
    if (r.routing_status !== 'internal_review') return false;
    if (currentUser?.id === r.internal_sales_id && !r.internal_approved_at) return true;
    if (currentUser?.id === r.internal_sales_id_2 && !r.internal_approved_at_2) return true;
    return false;
  };
  const canAddReminder = isAdmin || currentUser?.role === 'team';
  const isGuest = (currentUser?.role === 'guest' || currentUser?.role === 'sales') && !isPimpinan(currentUser);
  return {
    availableYears, filteredReminders, groupedReminders, todayCount, pendingCount, doneCount, totalCount,
    sourceReminders, projectPieData, salesPieData, teamPtsPieData, productPieData, isAdmin, teamUsersDitawarkan,
    isManager, canApproveAssign, isMyReviewStage, bolehEditReminder, canInternalApprove, canAddReminder, isGuest,
    searchDivisionSales, setSearchDivisionSales, searchTeamHandler, setSearchTeamHandler, filterCategory,
    setFilterCategory, searchProduct, setSearchProduct, productFilter, setProductFilter, selectedCalDay,
    setSelectedCalDay, filterStatus, setFilterStatus, filterYear, setFilterYear, searchProject, setSearchProject,
    searchSales, setSearchSales,
  };
}
