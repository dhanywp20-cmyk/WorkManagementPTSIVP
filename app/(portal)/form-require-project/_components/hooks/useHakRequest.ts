'use client';

import { PERAN_INTERNAL } from '@/lib/pengguna/peran';
import { isPimpinan } from '@/lib/pengguna/pimpinan';
import { hasFullAccess } from '@/lib/pengguna/wewenang';
import { ProjectRequest, getRoomAssignName, User } from '../shared';

export interface HakRequestParams {
  currentUser: User;
}

export function useHakRequest({ currentUser }: HakRequestParams) {
  const role = currentUser.role?.toLowerCase().trim() ?? '';
  const isPTS = PERAN_INTERNAL.includes(role);
  const pimpinan = isPimpinan(currentUser);
  const isTeamPTS = role === 'team_pts' || role === 'team';
  const isSuperAdmin = role === 'superadmin';
  const isAdmin = role === 'admin';
  const bisaKelolaRequest = isAdmin || isSuperAdmin || hasFullAccess(currentUser as never);

  const bolehEditRequest = (req: ProjectRequest): boolean =>
    !pimpinan && (bisaKelolaRequest
    || req.requester_id === currentUser.id
    || (!!currentUser.full_name && req.sales_name === currentUser.full_name)
    || (!!currentUser.full_name && req.assign_name === currentUser.full_name)
    || (!!currentUser.full_name && req.ivp_assignee === currentUser.full_name));

  const bolehRerouteRequest = (r: ProjectRequest) =>
    !['in_progress', 'completed', 'rejected'].includes(r.status ?? '');
  const isIVPGuest = role === 'guest' && !pimpinan && (currentUser.sales_division === 'IVP' || currentUser.sales_division === 'MVI');
  const isNonIVPGuest = role === 'guest' && !pimpinan && currentUser.sales_division !== 'IVP';
  const canSetInProgress = (req: ProjectRequest, roomIdx: number) =>
    isPTS && (bisaKelolaRequest || getRoomAssignName(req, roomIdx) === currentUser.full_name);
  const canInternalApproveProject = (req: ProjectRequest) => {
    if (req.routing_status !== 'internal_review') return false;
    if (currentUser.id === req.internal_sales_id && !req.internal_approved_at) return true;
    if (currentUser.id === req.internal_sales_id_2 && !req.internal_approved_at_2) return true;
    return false;
  };

  return {
    role, isPTS, pimpinan, isTeamPTS, isSuperAdmin, isAdmin, bisaKelolaRequest, bolehEditRequest,
    bolehRerouteRequest, isIVPGuest, isNonIVPGuest, canSetInProgress, canInternalApproveProject,
  };
}
