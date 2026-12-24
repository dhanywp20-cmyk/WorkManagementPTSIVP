export const KEPALA_NONCE = 'x-nonce';

export function buatNonce(): string {
  return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
}

const asalDatabase = (alamat: (string | undefined)[]): string[] =>
  [...new Set(alamat.flatMap(a => (a && URL.canParse(a) ? [new URL(a).origin] : [])))];

export function susunCsp(nonce: string, { pengembangan = false, database = [] }: { pengembangan?: boolean; database?: (string | undefined)[] } = {}): string {
  const asal = asalDatabase(database);
  const db = asal.join(' ');
  const siaran = asal.map(a => a.replace(/^http/, 'ws')).join(' ');
  const aturan: [string, string][] = [
    ['default-src', "'self'"],
    ['script-src', `'self' 'nonce-${nonce}' 'strict-dynamic' 'wasm-unsafe-eval'${pengembangan ? " 'unsafe-eval'" : ''}`],
    ['script-src-attr', "'none'"],
    ['style-src', "'self' 'unsafe-inline'"],
    ['img-src', `'self' data: blob: https: ${db}`],
    ['media-src', `'self' data: blob: ${db}`],
    ['font-src', "'self' data:"],
    ['connect-src', `'self' data: blob: ${db} ${siaran}`],
    ['worker-src', "'self' blob:"],
    ['frame-src', "'self' blob:"],
    ['manifest-src', "'self'"],
    ['object-src', "'none'"],
    ['base-uri', "'self'"],
    ['form-action', "'self'"],
    ['frame-ancestors', "'self'"],
  ];
  return aturan.map(([nama, isi]) => `${nama} ${isi.trim().replace(/ +/g, ' ')}`).join('; ');
}
