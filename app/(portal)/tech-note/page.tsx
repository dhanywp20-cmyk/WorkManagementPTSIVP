'use client';

import React, { Suspense } from 'react';
import { TechNotePageInner } from './_components/BagianTechNote';

export default function TechNotePage() {
  return (
    <Suspense>
      <TechNotePageInner />
    </Suspense>
  );
}
