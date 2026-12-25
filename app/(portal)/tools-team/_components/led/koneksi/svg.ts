import { esc } from '../../bersama/cetak';
import { type DataKoneksi, kodePort, kunci, type Susunan, warnaPort } from './data';
import { bisaUbin, detailRC, jariLencana, modulPerSel, namaUnitKoneksi, pathSiku, penandaSE, selTidakPenuh, skalaKoneksi, tengahLangkah, teksSpekRC, titikSiku, ubinModul, ujungPort } from './svg-modul';
import { type SusunanMulti, teksRentangPort } from './multi';

export interface OpsiSvgKoneksi {
  judul?: string; interaktif?: boolean; portAktif?: number;
  skala?: number;
  layar?: number;
  detail?: boolean;
}

type Sisi = 'kiri' | 'kanan' | 'atas' | 'bawah';

const lebarTag = (teks: string) => 8 + teks.length * 6.4;

function sisiTepi(t: Susunan, c: number, r: number, utama?: (s: Sisi) => number): Sisi | null {
  const jarak: { sisi: Sisi; v: number }[] = [{ sisi: 'kiri', v: c }, { sisi: 'kanan', v: t.K - 1 - c }, { sisi: 'atas', v: r }, { sisi: 'bawah', v: t.B - 1 - r }];
  jarak.sort((a, b) => a.v - b.v || (utama ? utama(b.sisi) - utama(a.sisi) : 0));
  return jarak[0].v === 0 ? jarak[0].sisi : null;
}

export function svgKoneksi(d: DataKoneksi, t: Susunan, o: OpsiSvgKoneksi = {}): string {
  const rx = Math.max(1, t.resX), ry = Math.max(1, t.resY);
  const selW = Math.max(1, ...t.lebar), selH = Math.max(1, ...t.tinggi);
  const skala = o.skala ?? skalaKoneksi(t, rx, ry, !!o.interaktif);
  const W = t.resX * skala, H = t.resY * skala;
  const utama = (sisi: Sisi) => ((sisi === 'kiri' || sisi === 'kanan') === (t.arah === 'horizontal') ? 1 : 0);
  const masuk = t.hasil.port.filter(p => p.mulai).map(p => ({ p, m: p.mulai!, sisi: sisiTepi(t, p.mulai!.c, p.mulai!.r, utama) }));
  const akhir = new Map<number, { c: number; r: number; urut: number }>();
  if (t.cadangan !== 'tidak') for (const s of t.hasil.sel) { const a = akhir.get(s.port); if (!a || s.urut > a.urut) akhir.set(s.port, s); }
  const tagDi = (arah: Sisi) => Math.max(0, ...masuk.filter(x => x.sisi === arah).map(x => lebarTag(kodePort(t, x.p.port))),
    ...[...akhir].filter(([, m]) => sisiTepi(t, m.c, m.r) === arah).map(([port]) => lebarTag(`B${kodePort(t, port).slice(1)}`)));
  const tagKiri = tagDi('kiri'), tagKanan = tagDi('kanan');
  const ox = Math.max(52, tagKiri + 26), oy = o.judul ? 52 : 30, xTinggi = tagKiri ? ox - tagKiri - 13 : ox - 34;
  const xs = [ox], ys = [oy];
  t.lebar.forEach(w => xs.push(xs[xs.length - 1] + w * skala));
  t.tinggi.forEach(h => ys.push(ys[ys.length - 1] + h * skala));
  const pusat = (c: number, r: number) => [(xs[c] + xs[c + 1]) / 2, (ys[r] + ys[r + 1]) / 2];
  const selMin = Math.min(selW, selH) * skala;
  const banyak = t.K * t.B > 2500;
  const fs = Math.min(12, selMin * 0.24);
  const n = (v: number) => Math.round(v * 10) / 10;
  const peta = new Map(t.hasil.sel.map(s => [kunci(s.c, s.r), s]));
  const ubin = !banyak && bisaUbin(d, t, xs, ys);
  const opa = ubin ? [0.2, 0.38] : [0.17, 0.32];
  const out: string[] = [];
  out.push('<defs><pattern id="arsir-koneksi" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#e2e8f0"/><line x1="0" y1="0" x2="0" y2="6" stroke="#94a3b8" stroke-width="1.6"/></pattern></defs>');
  if (o.interaktif) out.push('<style>.sel{cursor:pointer}.sel:hover{stroke:#1d4ed8;stroke-width:2.5}</style>');
  for (let r = 0; r < t.B; r++) for (let c = 0; c < t.K; c++) {
    const k = kunci(c, r), s = peta.get(k);
    const isi = t.kosong.has(k) ? 'fill="url(#arsir-koneksi)"'
      : s ? `fill="${warnaPort(s.port)}" fill-opacity="${o.portAktif === s.port ? opa[1] : opa[0]}"` : 'fill="#ffffff"';
    out.push(`<rect x="${n(xs[c])}" y="${n(ys[r])}" width="${n(xs[c + 1] - xs[c])}" height="${n(ys[r + 1] - ys[r])}" ${isi}${o.interaktif ? ` class="sel" data-sel="${k}"${o.layar !== undefined ? ` data-layar="${o.layar}"` : ''}` : ''}/>`);
  }
  const atas: string[] = [];
  if (ubin) atas.push(ubinModul(d, t, xs, ys));
  else if (!t.custom && (t.rcKol > 1 || t.rcBaris > 1) && d.kolom <= 160 && d.baris <= 160) {
    const tipis: string[] = [];
    for (let i = 1; i < d.kolom; i++) if (i % t.rcKol) { const x = n(ox + i * d.pxX * skala); tipis.push(`<line x1="${x}" y1="${oy}" x2="${x}" y2="${n(oy + H)}"/>`); }
    for (let i = 1; i < d.baris; i++) if (i % t.rcBaris) { const y = n(oy + i * d.pxY * skala); tipis.push(`<line x1="${ox}" y1="${y}" x2="${n(ox + W)}" y2="${y}"/>`); }
    const tModul = n(Math.max(0.5, Math.min(1.1, Math.min(d.pxX, d.pxY) * skala * 0.03)));
    if (tipis.length) atas.push(`<g stroke="#7c8ba1" stroke-width="${tModul}" stroke-opacity="0.9">${tipis.join('')}</g>`);
  }
  const batas: string[] = [];
  for (let i = 1; i < t.K; i++) batas.push(`<line x1="${n(xs[i])}" y1="${oy}" x2="${n(xs[i])}" y2="${n(oy + H)}"/>`);
  for (let i = 1; i < t.B; i++) batas.push(`<line x1="${ox}" y1="${n(ys[i])}" x2="${n(ox + W)}" y2="${n(ys[i])}"/>`);
  atas.push(`<g stroke="#334155" stroke-width="${banyak ? 0.6 : n(Math.max(1.2, Math.min(2, selMin * 0.05)))}">${batas.join('')}</g>`);
  atas.push(`<rect x="${ox}" y="${oy}" width="${n(W)}" height="${n(H)}" fill="none" stroke="#0f172a" stroke-width="2.4"/>`);
  for (const { c, r } of t.hasil.tanpaPort) {
    atas.push(`<rect x="${n(xs[c] + 2)}" y="${n(ys[r] + 2)}" width="${n(xs[c + 1] - xs[c] - 4)}" height="${n(ys[r + 1] - ys[r] - 4)}" fill="none" stroke="#f59e0b" stroke-width="1.2" stroke-dasharray="4 3"/>`);
  }
  if (o.portAktif) for (const s of t.hasil.sel) if (s.port === o.portAktif) {
    atas.push(`<rect x="${n(xs[s.c] + 1)}" y="${n(ys[s.r] + 1)}" width="${n(xs[s.c + 1] - xs[s.c] - 2)}" height="${n(ys[s.r + 1] - ys[s.r] - 2)}" fill="none" stroke="${warnaPort(s.port)}" stroke-width="2"/>`);
  }
  const tebal = Math.max(1.8, Math.min(ubin ? 3.6 : 3, selMin * 0.065));
  const panah = Math.max(3.5, Math.min(8, selMin * 0.13));
  const perPort = new Map<number, number[][]>();
  for (const s of t.hasil.sel) { const a = perPort.get(s.port) ?? []; a.push(pusat(s.c, s.r)); perPort.set(s.port, a); }
  const tegak = new Set<string>();
  const tandaiTegak = (x: number, y0: number, y1: number) => {
    const c = xs.findIndex((v, i) => i < t.K && v < x && xs[i + 1] > x);
    if (c < 0) return;
    for (let r = 0; r < t.B; r++) {
      const yt = (ys[r] + ys[r + 1]) / 2;
      if (Math.min(y1, yt) - Math.max(y0, ys[r]) > 1) tegak.add(`${kunci(c, r)}|a`);
      if (Math.min(y1, ys[r + 1]) - Math.max(y0, yt) > 1) tegak.add(`${kunci(c, r)}|b`);
    }
  };
  if (!banyak) {
    perPort.forEach((titik, port) => {
      const warna = warnaPort(port), siku = titikSiku(titik), jalur = pathSiku(siku, Math.min(selMin * 0.2, 14));
      if (siku.length > 1) atas.push(`<path d="${jalur}" fill="none" stroke="#ffffff" stroke-width="${n(tebal + 3.2)}" stroke-linejoin="round" stroke-linecap="round"/>`
        + `<path d="${jalur}" fill="none" stroke="${warna}" stroke-width="${n(tebal)}" stroke-linejoin="round" stroke-linecap="round"/>`);
      const seg: string[] = [];
      for (let i = 1; i < siku.length; i++) {
        const [x0, y0] = siku[i - 1], [x1, y1] = siku[i];
        if (Math.abs(x1 - x0) < 0.5) tandaiTegak(x0, Math.min(y0, y1), Math.max(y0, y1));
      }
      for (let i = 1; selMin >= 12 && i < titik.length; i++) {
        const m = tengahLangkah(titik[i - 1], titik[i]);
        if (!m || m.l < panah * 3) continue;
        const bx = m.x - panah * m.ux, by = m.y - panah * m.uy;
        seg.push(`${n(m.x + panah * m.ux)},${n(m.y + panah * m.uy)} ${n(bx - 0.8 * panah * m.uy)},${n(by + 0.8 * panah * m.ux)} ${n(bx + 0.8 * panah * m.uy)},${n(by - 0.8 * panah * m.ux)}`);
      }
      if (seg.length) atas.push(`<g fill="${warna}" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round" paint-order="stroke">${seg.map(p => `<polygon points="${p}"/>`).join('')}</g>`);
    });
  }
  const diSel = new Set(masuk.filter(x => !x.sisi).map(x => x.p.port));
  const adaLabel = !banyak && fs >= 5.5;
  const opsiPenanda = { r: Math.max(5, Math.min(10, selMin * 0.17)), warna: warnaPort, sel: (c: number, r: number) => [xs[c + 1] - xs[c], ys[r + 1] - ys[r]] };
  const lencanaDi = new Set([...ujungPort(t).values()].flatMap(u => [kunci(u.awal.c, u.awal.r), kunci(u.akhir.c, u.akhir.r)]));
  const jariDi = (k: string, c: number, r: number) => (lencanaDi.has(k) ? jariLencana(opsiPenanda, c, r) : tebal / 2);
  const sisi = (k: string, bag: 'a' | 'b', x: number, w: number, teks: string, uk: number) =>
    (tegak.has(`${k}|${bag}`) && w / 2 - tebal / 2 - 6 >= teks.length * uk * 0.56 ? ` x="${n(x + tebal / 2 + 4)}" text-anchor="start"` : ` x="${n(x)}"`);
  if (adaLabel) {
    const lbl: string[] = [];
    for (const s of t.hasil.sel) {
      const [x, y] = pusat(s.c, s.r);
      const u = Math.min(fs, (xs[s.c + 1] - xs[s.c]) * 0.2, (ys[s.r + 1] - ys[s.r]) * 0.42);
      const tipis = ys[s.r + 1] - ys[s.r] < fs * 2.6, k = kunci(s.c, s.r), teks = `${kodePort(t, s.port).slice(1)}-${s.urut}`;
      const ly = tipis ? y + u * 0.36 : y - Math.max(u * 0.55, jariDi(k, s.c, s.r) + 3);
      if (u >= 4.5 && !(s.urut === 1 && diSel.has(s.port))) lbl.push(`<text${sisi(k, 'a', x, xs[s.c + 1] - xs[s.c], teks, u)} y="${n(ly)}"${u < fs ? ` font-size="${n(u)}"` : ''}>${teks}</text>`);
    }
    atas.push(`<g font-size="${n(fs)}" font-weight="700" text-anchor="middle" fill="#0f172a" font-family="Segoe UI,Arial" paint-order="stroke" stroke="#ffffff" stroke-width="2.4">${lbl.join('')}</g>`);
    const kecil = Math.max(6, fs * 0.78), ukur: string[] = [];
    for (let r = 0; r < t.B; r++) for (let c = 0; c < t.K; c++) {
      const w = xs[c + 1] - xs[c], h = ys[r + 1] - ys[r];
      if (t.kosong.has(kunci(c, r)) || !selTidakPenuh(t, c, r) || h < fs * 3.4) continue;
      const [x, y] = pusat(c, r), k = kunci(c, r);
      const m = modulPerSel(d, t, c, r), muat = (teks: string, ruang: number) => teks.length * kecil * 0.6 <= ruang;
      const jml = `${m.k * m.b > 1 ? `${m.k}×${m.b} = ${m.k * m.b}` : 1} ${namaUnitKoneksi(d)}`, px = `${t.lebar[c]}×${t.tinggi[r]} px`;
      const y1 = y + Math.max(h * 0.31, jariDi(k, c, r) + kecil + 2);
      if (h >= fs * 4.6 && y1 + kecil * 1.2 <= ys[r + 1] - 3 && muat(jml, w - 6) && muat(px, w - 6)) {
        ukur.push(`<text${sisi(k, 'b', x, w, jml, kecil)} y="${n(y1)}" font-weight="700" fill="#1e293b">${jml}</text>`);
        ukur.push(`<text${sisi(k, 'b', x, w, px, kecil)} y="${n(y1 + kecil * 1.2)}">${px}</text>`);
      } else {
        const ringkas = [`${m.k * m.b > 1 ? `${m.k}×${m.b} · ` : ''}${t.lebar[c]}×${t.tinggi[r]}`, `${t.lebar[c]}×${t.tinggi[r]}`].find(v => muat(v, w - 4));
        const y2 = Math.max(y + h * 0.36, y + jariDi(k, c, r) + kecil);
        if (ringkas && y2 <= ys[r + 1] - 2) ukur.push(`<text${sisi(k, 'b', x, w, ringkas, kecil)} y="${n(y2)}">${ringkas}</text>`);
      }
    }
    const halo = 'paint-order="stroke" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"';
    if (ukur.length) atas.push(`<g font-size="${n(kecil)}" text-anchor="middle" fill="#475569" font-family="Segoe UI,Arial" ${halo}>${ukur.join('')}</g>`);
  }
  for (const { p, m, sisi } of masuk) {
    const warna = warnaPort(p.port);
    const [cx, cy] = pusat(m.c, m.r);
    const teks = kodePort(t, p.port);
    if (!sisi) {
      const fb = Math.max(6, Math.min(10, fs + 1)), bw = 5 + teks.length * fb * 0.62, bh = fb + 4;
      const by = cy - jariLencana(opsiPenanda, m.c, m.r) - 3 - bh;
      atas.push(`<rect x="${n(cx - bw / 2)}" y="${n(by)}" width="${n(bw)}" height="${n(bh)}" rx="3" fill="${warna}" stroke="#fff" stroke-width="1"/>`);
      atas.push(`<text x="${n(cx)}" y="${n(by + bh - 3)}" font-size="${n(fb)}" font-weight="700" text-anchor="middle" fill="#fff" font-family="Segoe UI,Arial">${teks}</text>`);
      continue;
    }
    const lw = lebarTag(teks), lh = 15;
    const [lx, ly] = sisi === 'kiri' ? [ox - lw - 6, cy - lh / 2] : sisi === 'kanan' ? [ox + W + 6, cy - lh / 2]
      : sisi === 'atas' ? [cx - lw / 2, oy - lh - 5] : [cx - lw / 2, oy + H + 5];
    const [ex, ey] = sisi === 'kiri' ? [ox, cy] : sisi === 'kanan' ? [ox + W, cy] : sisi === 'atas' ? [cx, oy] : [cx, oy + H];
    const [tx, ty] = sisi === 'kiri' ? [lx + lw, cy] : sisi === 'kanan' ? [lx, cy] : sisi === 'atas' ? [cx, ly + lh] : [cx, ly];
    atas.push(`<line x1="${n(tx)}" y1="${n(ty)}" x2="${n(ex)}" y2="${n(ey)}" stroke="${warna}" stroke-width="1.6"/>`);
    atas.push(`<rect x="${n(lx)}" y="${n(ly)}" width="${n(lw)}" height="${lh}" rx="4" fill="${warna}"/>`);
    atas.push(`<text x="${n(lx + lw / 2)}" y="${n(ly + 11)}" font-size="10" font-weight="700" text-anchor="middle" fill="#fff" font-family="Segoe UI,Arial">${teks}</text>`);
  }
  atas.push(penandaSE(t, pusat, opsiPenanda));
  if (t.cadangan !== 'tidak') {
    akhir.forEach((m, port) => {
      const warna = warnaPort(port);
      const [cx, cy] = pusat(m.c, m.r);
      const sisi = sisiTepi(t, m.c, m.r);
      const teks = `B${kodePort(t, port).slice(1)}`, lw = lebarTag(teks), lh = 15;
      const tag = (x: number, y: number) => {
        atas.push(`<rect x="${n(x)}" y="${n(y)}" width="${n(lw)}" height="${lh}" rx="4" fill="#fff" stroke="${warna}" stroke-width="1.4" stroke-dasharray="3 2"/>`);
        atas.push(`<text x="${n(x + lw / 2)}" y="${n(y + 11)}" font-size="10" font-weight="700" text-anchor="middle" fill="${warna}" font-family="Segoe UI,Arial">${teks}</text>`);
      };
      if (!sisi) { tag(cx - lw / 2, cy + jariLencana(opsiPenanda, m.c, m.r) + 3); return; }
      const [lx, ly] = sisi === 'kiri' ? [ox - lw - 6, cy + 4] : sisi === 'kanan' ? [ox + W + 6, cy + 4]
        : sisi === 'atas' ? [cx + 4, oy - lh - 5] : [cx + 4, oy + H + 5];
      const [tx, ty] = sisi === 'kiri' ? [lx + lw, ly + lh / 2] : sisi === 'kanan' ? [lx, ly + lh / 2] : sisi === 'atas' ? [lx + lw / 2, ly + lh] : [lx + lw / 2, ly];
      atas.push(`<polyline points="${n(cx)},${n(cy)} ${n(tx)},${n(ty)}" fill="none" stroke="${warna}" stroke-width="1.4" stroke-dasharray="4 3"/>`);
      tag(lx, ly);
    });
  }
  const fm = (v: number) => v.toLocaleString('id-ID', { maximumFractionDigits: 2 });
  const mmPerPx = d.wUnit / Math.max(1, d.pxX);
  atas.push(`<text x="${n(ox + W / 2)}" y="${n(oy + H + 36)}" font-size="11" text-anchor="middle" fill="#334155" font-family="Segoe UI,Arial">${t.resX} px · ±${fm((t.resX * mmPerPx) / 1000)} m · ${t.K} kolom receiving card</text>`);
  atas.push(`<text x="${n(xTinggi)}" y="${n(oy + H / 2)}" font-size="11" text-anchor="middle" fill="#334155" font-family="Segoe UI,Arial" transform="rotate(-90 ${n(xTinggi)} ${n(oy + H / 2)})">${t.resY} px · ±${fm((t.resY * mmPerPx) / 1000)} m · ${t.B} baris</text>`);
  atas.push(`<text x="${n(ox + W / 2)}" y="${n(oy + H + 54)}" font-size="11" font-weight="600" text-anchor="middle" fill="#1e3a8a" font-family="Segoe UI,Arial">${esc(teksSpekRC(d, t))}</text>`);
  const det = o.detail === false ? null : detailRC(d, t, ox, oy + H + 76, warnaPort(1));
  if (det) atas.push(det.svg);
  if (o.judul) atas.push(`<text x="${ox}" y="20" font-size="13" font-weight="700" fill="#0f172a" font-family="Segoe UI,Arial">${esc(o.judul)}</text>`);
  out.push(`<g pointer-events="none">${atas.join('')}</g>`);
  const lebar = n(Math.max(W + ox + Math.max(52, tagKanan + 12), det ? ox + det.w : 0)), tinggi = n(H + oy + 66 + (det ? det.h + 14 : 0));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${lebar}" height="${tinggi}" viewBox="0 0 ${lebar} ${tinggi}" style="${o.interaktif
    ? 'display:block;touch-action:none'
    : 'max-width:100%;height:auto;touch-action:auto'}">${out.join('')}</svg>`;
}

const ukurSvg = (x: string, a: 'width' | 'height') => Number(new RegExp(`\\s${a}="([\\d.]+)"`).exec(x)?.[1] ?? 0);

export function svgKoneksiMulti(m: SusunanMulti, o: { interaktif?: boolean; aktif?: number; portAktif?: number } = {}): string {
  if (!m.multi) return svgKoneksi(m.per[0].d, m.per[0].t, { interaktif: o.interaktif, portAktif: o.portAktif });
  const rx = Math.max(1, m.per.reduce((a, b) => a + b.t.resX, 0)), ry = Math.max(1, ...m.per.map(b => b.t.resY));
  const semua = { lebar: m.per.flatMap(b => b.t.lebar), tinggi: m.per.flatMap(b => b.t.tinggi) };
  const skala = skalaKoneksi(semua, rx, ry, !!o.interaktif, o.interaktif ? 1250 : 1100);
  const jarak = 14;
  let x = 0, tinggi = 0;
  const bagian = m.per.map(b => {
    const judul = `${b.nama} · ${teksRentangPort(b)}`;
    const svg = svgKoneksi(b.d, b.t, { judul, interaktif: o.interaktif, skala, layar: b.i, portAktif: b.i === o.aktif ? o.portAktif : undefined });
    const w = ukurSvg(svg, 'width'), h = ukurSvg(svg, 'height');
    const hasil = { x, w, h, svg };
    x += w + jarak; tinggi = Math.max(tinggi, h);
    return hasil;
  });
  const lebar = Math.round(x - jarak);
  const isi = bagian.map((g, i) => {
    const sorot = o.interaktif && i === o.aktif
      ? `<rect x="${g.x + 2}" y="2" width="${g.w - 4}" height="${tinggi - 4}" rx="10" fill="#eff6ff" stroke="#93c5fd" stroke-width="1.5" pointer-events="none"/>` : '';
    return sorot + g.svg.replace(/ style="[^"]*"/, '').replace('<svg ', `<svg x="${g.x}" y="0" `);
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${lebar}" height="${Math.round(tinggi)}" viewBox="0 0 ${lebar} ${Math.round(tinggi)}" style="${o.interaktif
    ? 'display:block;touch-action:none'
    : 'max-width:100%;height:auto;touch-action:auto'}">${isi}</svg>`;
}
