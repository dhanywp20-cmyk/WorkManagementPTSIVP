'use client';

import { Suspense } from 'react';
import { AnalyticsPlatform } from './_components/AnalyticsPlatform';
import { LoadingScreen } from '@/components/shared/LoadingScreen';

export default function Page() {
  return (
    <Suspense fallback={
      <div className="relative h-screen"><LoadingScreen message="Memuat Analytics…" /></div>
    }>
      <AnalyticsPlatform />
    </Suspense>
  );
}
