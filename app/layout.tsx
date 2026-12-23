import './globals.css';
import './login.css';
import './tema-gelap.css';
import './tema-gelap-kaca.css';
import './tema-gelap-kontras.css';
import './tema-bingkai.css';
import './tema-aksen-biru.css';
import './tema-glass-merah.css';
import './tema-dark.css';
import './tema-dasbor-kanvas.css';
import './tema-bingkai-login.css';
import './login-studio.css';
import './tema-studio.css';
import type { Metadata, Viewport } from 'next';
import { PwaBootstrap, PembaruanAndroid, PantauVersiWeb, PenjagaGalatTulis, PenjagaDialog, PelaporGalat } from '@/components/shared';
import { PenyelarasTema, SKRIP_TEMA_AWAL } from '@/components/shared/Tema';
import { hurufGeist } from '@/components/shared/huruf-studio';
import { hurufJakarta } from './(portal)/_kerangka/login/huruf';
import { STUDIO } from '@/lib/merek/tema-edisi';
import { ZAMRUD } from '@/lib/merek/studio';

const SKRIP_BINGKAI = "try{var b=new URLSearchParams(location.search).get('bingkai');if(b==='lembar'||b==='melayang')localStorage.setItem('wm-bingkai',b);b=localStorage.getItem('wm-bingkai');if(b==='lembar'||b==='melayang')document.documentElement.dataset.bingkai=b}catch(e){}";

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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning className={STUDIO ? `tema-studio ${hurufGeist.variable}` : hurufJakarta.variable}
      data-bingkai={STUDIO ? undefined : 'lembar'}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SKRIP_TEMA_AWAL }} />
        {!STUDIO && <script dangerouslySetInnerHTML={{ __html: SKRIP_BINGKAI }} />}
      </head>
      <body className="antialiased">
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
