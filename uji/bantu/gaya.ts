import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export function bacaGaya(berkas = 'app/globals.css'): string {
  return readFileSync(berkas, 'utf8').replace(/\r\n/g, '\n')
    .replace(/@import '(\.[^']+)';/g, (_, relatif: string) => bacaGaya(join(dirname(berkas), relatif)));
}
