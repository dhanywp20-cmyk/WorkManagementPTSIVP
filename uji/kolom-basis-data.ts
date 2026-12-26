import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import * as ts from 'typescript';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, info: unknown = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`, info); } };

const SARINGAN = new Set(['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'in', 'is', 'not', 'like', 'ilike', 'order', 'contains', 'overlaps', 'filter']);
const uraikan = (nama: string, isi: string) => ts.createSourceFile(nama, isi, ts.ScriptTarget.Latest, true, nama.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
const jelajah = (n: ts.Node, f: (n: ts.Node) => void) => { f(n); ts.forEachChild(n, c => jelajah(c, f)); };
const polos = (s: string) => s.replace(/['"]/g, '');

const kolomTabel = new Map<string, Set<string>>();
jelajah(uraikan('database.ts', readFileSync('types/database.ts', 'utf8')), n => {
  if (!ts.isPropertySignature(n) || n.name.getText() !== 'Row' || !n.type || !ts.isTypeLiteralNode(n.type)) return;
  const tabel = n.parent.parent;
  if (ts.isPropertySignature(tabel)) kolomTabel.set(polos(tabel.name.getText()), new Set(n.type.members.map(m => polos(m.name?.getText() ?? ''))));
});

function kolomSelect(teks: string): string[] {
  const bagian: string[] = [];
  let dalam = 0, awal = 0;
  [...teks, ','].forEach((h, i) => {
    if (h === '(') dalam++; else if (h === ')') dalam--;
    else if (h === ',' && dalam === 0) { bagian.push(teks.slice(awal, i)); awal = i + 1; }
  });
  return bagian.map(b => b.trim()).filter(b => b && !/[(*!]/.test(b)).map(b => b.replace(/^[^:]+:(?!:)/, '').split(/::|->/)[0].trim());
}

function periksaIsi(nama: string, isi: string): { diperiksa: number; salah: string[] } {
  const sumber = uraikan(nama, isi);
  const isian = new Map<string, ts.Expression[]>();
  jelajah(sumber, n => {
    if (ts.isVariableDeclaration(n) && n.initializer && ts.isIdentifier(n.name)) isian.set(n.name.text, [...(isian.get(n.name.text) ?? []), n.initializer]);
  });
  const tunggal = (e: ts.Identifier) => { const a = isian.get(e.text); return a?.length === 1 ? a[0] : null; };
  const tabelDari = (e: ts.Expression | null, dalam = 0): string | null => {
    if (!e || dalam > 12) return null;
    if (ts.isParenthesizedExpression(e) || ts.isAwaitExpression(e) || ts.isAsExpression(e)) return tabelDari(e.expression, dalam + 1);
    if (ts.isArrowFunction(e)) return ts.isBlock(e.body) ? null : tabelDari(e.body, dalam + 1);
    if (ts.isConditionalExpression(e)) return tabelDari(e.whenTrue, dalam + 1) ?? tabelDari(e.whenFalse, dalam + 1);
    if (ts.isIdentifier(e)) return tabelDari(tunggal(e), dalam + 1);
    if (!ts.isCallExpression(e)) return null;
    if (ts.isIdentifier(e.expression)) return tabelDari(e.expression, dalam + 1);
    if (!ts.isPropertyAccessExpression(e.expression)) return null;
    const [arg] = e.arguments;
    if (e.expression.name.text === 'from' && arg && ts.isStringLiteralLike(arg)) return /storage$/.test(e.expression.expression.getText()) ? null : arg.text;
    return tabelDari(e.expression.expression, dalam + 1);
  };
  const teksDari = (e: ts.Expression): string | null => {
    if (ts.isStringLiteralLike(e)) return e.text;
    const asal = ts.isIdentifier(e) ? tunggal(e) : null;
    return asal && ts.isStringLiteralLike(asal) ? asal.text : null;
  };

  let diperiksa = 0;
  const salah: string[] = [];
  jelajah(sumber, n => {
    if (!ts.isCallExpression(n) || !ts.isPropertyAccessExpression(n.expression) || !n.arguments[0]) return;
    const cara = n.expression.name.text;
    if (cara !== 'select' && !SARINGAN.has(cara)) return;
    const teks = teksDari(n.arguments[0]);
    const tabel = teks === null ? null : tabelDari(n.expression.expression);
    const kolom = tabel ? kolomTabel.get(tabel) : undefined;
    if (teks === null || !kolom) return;
    const dipakai = cara === 'select' ? kolomSelect(teks) : teks.includes('.') ? [] : [teks.split('->')[0]];
    for (const k of dipakai) {
      diperiksa++;
      if (!kolom.has(k)) salah.push(`${nama}:${sumber.getLineAndCharacterOfPosition(n.expression.name.getStart()).line + 1} ${tabel}.${k}`);
    }
  });
  return { diperiksa, salah };
}

const berkas = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? berkas(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []);

console.log('\nKolom pada permintaan data ada di basis data');
const contoh = periksaIsi('contoh.ts', `
  const catatan = () => db.from('tech_notes').select('id', { count: 'exact', head: true });
  catatan().eq('status', 'approved').gte('created_at', awal);
  db.from('project_attachments').select('file_name, created_at, file_url');
  db.from('project_attachments').select('waktu:uploaded_at, request:project_requests(id, salah)').order('uploaded_at');
`);
cek('kolom karangan pada saringan dan select terdeteksi', contoh.salah.length === 2 && contoh.salah[0].endsWith('tech_notes.created_at') && contoh.salah[1].endsWith('project_attachments.created_at'), contoh.salah);

const hasil = ['app', 'lib', 'components'].flatMap(berkas).flatMap(b => {
  const isi = readFileSync(b, 'utf8');
  return isi.includes('.from(') ? [periksaIsi(b, isi)] : [];
});
const salah = hasil.flatMap(h => h.salah);
const jumlah = hasil.reduce((a, h) => a + h.diperiksa, 0);
cek('tipe basis data terbaca', kolomTabel.size > 80, kolomTabel.size);
cek('sebagian besar permintaan ikut diperiksa', jumlah > 3000, jumlah);
cek('tidak ada kolom yang tidak dikenal', salah.length === 0, salah);

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
