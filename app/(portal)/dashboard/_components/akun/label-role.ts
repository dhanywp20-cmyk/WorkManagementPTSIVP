const LABEL_ROLE: Record<string, string> = {
  superadmin: 'Superadmin', admin: 'Administrator', team: 'Team', guest: 'Guest',
};

export function labelRole(role: string): string {
  return LABEL_ROLE[role] ?? role;
}
