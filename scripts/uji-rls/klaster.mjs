import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const EXE = process.platform === 'win32' ? '.exe' : '';

function folderBiner() {
  const induk = ['C:/Program Files/PostgreSQL', '/usr/lib/postgresql', '/opt/homebrew/opt'];
  const calon = [process.env.PG_BIN, ...induk.filter(existsSync).flatMap(i => readdirSync(i).sort().reverse().map(v => join(i, v, 'bin')))];
  const ada = calon.find(c => c && existsSync(join(c, `initdb${EXE}`)));
  if (!ada) throw new Error('PostgreSQL tidak ditemukan. Isi PG_BIN dengan folder yang memuat initdb.');
  return ada;
}

const portKosong = () => new Promise((beres, tolak) => {
  const s = createServer();
  s.once('error', tolak);
  s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => beres(port)); });
});

const jeda = ms => new Promise(r => setTimeout(r, ms));

export async function klasterSementara() {
  const biner = folderBiner();
  const folder = mkdtempSync(join(tmpdir(), 'uji-rls-'));
  const data = join(folder, 'data');
  const alat = nama => join(biner, `${nama}${EXE}`);
  const siap = spawnSync(alat('initdb'), ['-D', data, '-A', 'trust', '-U', 'postgres', '-E', 'UTF8', '--no-locale', '--no-sync'], { encoding: 'utf8' });
  if (siap.status !== 0) throw new Error(`initdb gagal: ${siap.stderr}`);

  const port = await portKosong();
  const server = spawn(alat('postgres'), ['-D', data, '-p', String(port), '-c', 'listen_addresses=127.0.0.1', '-c', 'fsync=off', '-c', 'unix_socket_directories='], { stdio: 'ignore' });
  const env = { ...process.env, PGHOST: '127.0.0.1', PGPORT: String(port), PGUSER: 'postgres', PGPASSWORD: '', PGCLIENTENCODING: 'UTF8', PGCONNECT_TIMEOUT: '5' };
  for (let i = 0; i < 60 && spawnSync(alat('pg_isready'), ['-q'], { env }).status !== 0; i++) await jeda(250);

  const jalankan = (basis, sql, { ketat = true } = {}) => {
    const r = spawnSync(alat('psql'), ['-X', '-qAt', '-v', `ON_ERROR_STOP=${ketat ? 1 : 0}`, '-d', basis], { env, input: sql, encoding: 'utf8', maxBuffer: 1 << 26 });
    if (ketat && r.status !== 0) throw new Error(r.stderr || `psql berhenti dengan kode ${r.status}`);
    return { keluaran: r.stdout.trim(), galat: r.stderr.trim() };
  };

  const tutup = async () => {
    spawnSync(alat('pg_ctl'), ['-D', data, '-m', 'immediate', 'stop'], { stdio: 'ignore' });
    if (server.exitCode === null) server.kill();
    await jeda(300);
    rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  };
  return { jalankan, tutup };
}

const petik = nilai => `'${String(nilai).replace(/'/g, "''")}'`;

export function sebagai(klaim, sql) {
  return `begin;\nset local request.jwt.claims = ${petik(JSON.stringify(klaim))};\nset local role anon;\n${sql};\nrollback;`;
}
