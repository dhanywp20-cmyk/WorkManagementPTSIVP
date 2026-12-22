import { Geist } from 'next/font/google';

export const hurufGeist = Geist({
  subsets: ['latin'],
  weight: 'variable',
  display: 'swap',
  preload: false,
  variable: '--huruf-geist',
});
