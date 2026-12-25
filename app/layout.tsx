import './globals.css';
import './gaya/login/login.css';
import './gaya/tema/gelap.css';
import './gaya/tema/gelap-kaca.css';
import './gaya/tema/gelap-kontras.css';
import './gaya/tema/bingkai.css';
import './gaya/tema/aksen-biru.css';
import './gaya/tema/glass-merah.css';
import './gaya/tema/dark.css';
import './gaya/tema/dasbor-kanvas.css';
import './gaya/tema/bingkai-login.css';
import './gaya/login/login-studio.css';
import './gaya/tema/studio.css';
import type { Metadata, Viewport } from 'next';
import { cookies, headers } from 'next/headers';
import { PwaBootstrap } from '@/components/shared/PwaBootstrap';
import { PembaruanAndroid } from '@/components/shared/PembaruanAndroid';
import { PantauVersiWeb } from '@/components/shared/PantauVersiWeb';
import { PenjagaGalatTulis } from '@/components/shared/PenjagaGalatTulis';
import { PenjagaDialog } from '@/components/shared/PenjagaDialog';
import { PelaporGalat } from '@/components/shared/PelaporGalat';
import { TanamMerek } from '@/components/shared/TanamMerek';
import { KEPALA_NONCE } from '@/lib/keamanan/csp';
import { bacaPengaturanAwal } from '@/lib/merek/awal';
import { PenyelarasTema, SKRIP_TEMA_AWAL } from '@/components/shared/Tema';
import { hurufGeist } from '@/components/shared/huruf-studio';
import { hurufJakarta } from './(portal)/_kerangka/login/huruf';
import { STUDIO } from '@/lib/merek/tema-edisi';
import { ZAMRUD } from '@/lib/merek/studio';

export const metadata: Metadata = {
  title: { default: 'Dashboard PTS IVP - IndoVisual', template: '%s · PTS IVP' },
  description: 'Portal Terpadu Support IndoVisual',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'PTS Portal',
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/icons/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: STUDIO ? ZAMRUD : '#e11d48',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nonce = (await headers()).get(KEPALA_NONCE) ?? undefined;
  const pengaturan = (await cookies()).has('ivp_session') ? null : await bacaPengaturanAwal();
  return (
    <html lang="id" suppressHydrationWarning data-merek={pengaturan ? 'server' : undefined} className={STUDIO ? `tema-studio ${hurufGeist.variable}` : hurufJakarta.variable}>
      <head>
        <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: SKRIP_TEMA_AWAL }} />
      </head>
      <body className="antialiased">
        <TanamMerek baris={pengaturan} />
        <PenyelarasTema />
        <PwaBootstrap />
        <PenjagaGalatTulis />
        <PelaporGalat />
        <PenjagaDialog />
        <PembaruanAndroid />
        <PantauVersiWeb />
        {children}
      </body>
    </html>
  );
}
