import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const PORTAL = 'app/(portal)/';

const gabung = (berkas: string[]) => berkas.map(b => readFileSync(b, 'utf8')).join('\n');

export function bacaSinar(): string {
  const dir = `${PORTAL}tools-team/_components/desain3d/mesin/cahaya/`;
  return gabung(['sinar', 'konteks-sinar', 'tembakan-sinar', 'bidikan-proyektor', 'jala-cahaya', 'kerucut-sinar', 'ukuran-gambar', 'bidang-gambar'].map(n => `${dir}${n}.ts`));
}

export function bacaKerangka(): string {
  const dir = `${PORTAL}_kerangka/`;
  return gabung(readdirSync(dir).filter(n => /^(KerangkaPortal\.tsx|use[A-Z]\w*\.ts)$/.test(n)).sort().map(n => join(dir, n)));
}
