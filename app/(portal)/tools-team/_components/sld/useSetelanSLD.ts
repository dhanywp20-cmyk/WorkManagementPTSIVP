
import { useState } from 'react';
export const KUNCI_RINCI = 'tools-team-sld-rinci';

export const KUNCI_SHEET = 'tools-team-sld-ikut-sheet';

export const KUNCI_TAMPILAN = 'tools-team-sld-tampilan';

export function useSetelanSLD() {
  const [simpleMode, setSimpleState] = useState(() => { try { return typeof window !== 'undefined' && localStorage.getItem(KUNCI_RINCI) === 'simple'; } catch { return false; } });
  const setSimple = (v: boolean) => { setSimpleState(v); try { localStorage.setItem(KUNCI_RINCI, v ? 'simple' : 'lengkap'); } catch {  } };
  const [ikutSheet, setIkutSheetState] = useState<{ s2: boolean; s3: boolean }>(() => {
    try { const v = JSON.parse(localStorage.getItem(KUNCI_SHEET) ?? 'null') as { s2?: boolean; s3?: boolean } | null; return { s2: v?.s2 !== false, s3: v?.s3 !== false }; } catch { return { s2: true, s3: true }; }
  });
  const setIkutSheet = (v: { s2: boolean; s3: boolean }) => { setIkutSheetState(v); try { localStorage.setItem(KUNCI_SHEET, JSON.stringify(v)); } catch {  } };
  const [tampilan, setTampilanState] = useState<{ grid: boolean; jepret: boolean }>(() => {
    try { const v = JSON.parse(localStorage.getItem(KUNCI_TAMPILAN) ?? '{}'); return { grid: v.grid === true, jepret: v.jepret !== false }; } catch { return { grid: false, jepret: true }; }
  });
  const setTampilan = (x: Partial<typeof tampilan>) => {
    const n = { ...tampilan, ...x };
    setTampilanState(n);
    try { localStorage.setItem(KUNCI_TAMPILAN, JSON.stringify(n)); } catch { return; }
  };

  return { simpleMode, setSimple, ikutSheet, setIkutSheet, tampilan, setTampilan };
}
