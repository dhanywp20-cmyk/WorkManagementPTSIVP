'use client';

import { LayarGalat } from '@/components/sistem/LayarGalat';

export default function GalatModul({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <LayarGalat error={error} reset={reset} />;
}
