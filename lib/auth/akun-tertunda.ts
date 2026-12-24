export const TIM_TERTUNDA = 'Pending Approval';

export const PESAN_TERTUNDA = 'Akun Anda masih menunggu persetujuan admin. Anda akan dihubungi setelah akun diaktifkan.';

export function akunTertunda(user: { team_type?: string | null } | null | undefined): boolean {
  return (user?.team_type ?? '') === TIM_TERTUNDA;
}
