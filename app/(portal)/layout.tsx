import { cookies } from 'next/headers';
import { GerbangPortal } from './_kerangka/GerbangPortal';

export default async function LayoutPortal({ children }: { children: React.ReactNode }) {
  const adaSesi = Boolean((await cookies()).get('ivp_session')?.value);
  return <GerbangPortal adaSesi={adaSesi}>{children}</GerbangPortal>;
}
