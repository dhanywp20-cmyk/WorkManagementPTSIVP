import type { SetelanTenggat } from '@/lib/tiket/tenggat';

export interface User {
  id: string; full_name: string; role: string | null;
  team_type?: string | null; jabatan?: string | null; allowed_menus?: string[] | null;
  username?: string; sales_division?: string | null; access_level?: string | null;
}

export interface TicketRow   { id: string; project_name: string; assign_name: string; status: string; date: string; created_at: string; overdue_settings?: SetelanTenggat[] | SetelanTenggat | null; }

export interface ReminderRow { id: string; project_name: string; notes: string; due_date: string; status: string; assign_name: string; assigned_to: string; category: string; created_at: string; batch_id?: string | null; }

export interface ProjectRow  { id: string; project_name: string; sales_name: string; status: string; created_at: string; }

export interface AuditRow {
  id: string; user_name: string; action: string; module: string;
  target_name: string | null; old_value: string | null; new_value: string | null;
  notes: string | null; created_at: string;
  source: 'audit_trail' | 'activity_logs';
}

export interface Stats {
  ticketOpen: number; ticketOverdue: number;
  reminderPending: number; projectPending: number; userPending: number;
  overdueTickets: TicketRow[]; pendingReminders: ReminderRow[];
  pendingProjects: ProjectRow[];
  myOpenTickets: TicketRow[]; myTodayReminders: ReminderRow[];
  activity: { id: string; label: string; sub: string; time: string; dot: string }[];
}

export type Tab = 'kpi' | 'command' | 'audit' | 'pemakaian';
