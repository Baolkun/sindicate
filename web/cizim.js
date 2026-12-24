import { yaz, genislik } from "./yazi.js";
import { cevrele, koyult } from "./kisi.js";

export const S = "#000000";
export const tuval = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
export const kutu = (g, x, y, w, h, r) => { g.fillStyle = r; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
export const zar = (t) => () => { t = (t + 0x6d2b79f5) | 0; let a = Math.imul(t ^ (t >>> 15), 1 | t); a = (a + Math.imul(a ^ (a >>> 7), 61 | a)) ^ a; return ((a ^ (a >>> 14)) >>> 0) / 4294967296; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export const esik = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

export const serme = (g, e) => (e.en ? g.drawImage(e.c, e.i, 0, e.en, e.c.height, e.x, e.y, e.en, e.c.height) : g.drawImage(e.c, e.x, e.y));
export function izdusum(ox, oy, a, b) {
  const P = (x, y, z = 0) => [Math.round(ox + x * a[0] + y * b[0]), Math.round(oy + x * a[1] + y * b[1] - z)];
  P.a = a; P.b = b; P.derin = (x, y) => x * a[1] + y * b[1];
  return P;
}

export function cokgen(g, n, renk, ikinci, oran = 0.5) {
  let y0 = Infinity, y1 = -Infinity;
  for (const [, y] of n) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  for (let y = y0; y < y1; y++) {
    let a = Infinity, b = -Infinity;
    for (let i = 0; i < n.length; i++) {
      const [px, py] = n[i], [qx, qy] = n[(i + 1) % n.length], o = y + 0.5;
      if ((py <= o && qy > o) || (qy <= o && py > o)) { const x = px + ((o - py) / (qy - py)) * (qx - px); a = Math.min(a, x); b = Math.max(b, x); }
    }
    if (b <= a) continue;
    a = Math.round(a); b = Math.round(b);
    g.fillStyle = renk; g.fillRect(a, y, b - a, 1);
    if (ikinci) { g.fillStyle = ikinci; for (let x = a; x < b; x++) if (esik(x, y) < oran) g.fillRect(x, y, 1, 1); }
  }
}

export function cizgi(g, [x0, y0], [x1, y1], renk) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
  g.fillStyle = renk;
  for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 1, 1);
}

export function blok(g, P, x, y, z, w, d, h, [u, s, r], parlak, cerceve = S) {
  const A = P(x, y, z + h), B = P(x + w, y, z + h), C = P(x + w, y + d, z + h), D = P(x, y + d, z + h), E = P(x, y + d, z), F = P(x + w, y + d, z), G = P(x + w, y, z);
  const sag = ([a, b]) => [a + 1, b];
  cokgen(g, [A, B, sag(B), sag(C), C, D, sag(D), sag(A)], u); cokgen(g, [D, C, F, E], s); cokgen(g, [sag(C), sag(B), B, G, F, C], r);
  if (parlak) { cizgi(g, D, C, parlak); cizgi(g, C, B, parlak); }
  if (cerceve) [[A, B], [B, G], [G, F], [F, E], [E, D], [D, A]].forEach(([p, q]) => cizgi(g, p, q, cerceve));
}

export const yuzey = (g, P, x, y, z, w, d, r, r2, o) => cokgen(g, [P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)], r, r2, o);
export const duvarX = (g, P, x, w, y, z, h, r, r2, o) => cokgen(g, [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y, z), P(x, y, z)], r, r2, o);
export const duvarY = (g, P, y, d, x, z, h, r, r2, o) => cokgen(g, [P(x, y + d, z + h), P(x, y, z + h), P(x, y, z), P(x, y + d, z)], r, r2, o);

export function yapistir(g, P, c, eksen, bas, sabit, zUst) {
  const [ex, ey] = eksen === "x" ? P.a : [-P.b[0], -P.b[1]], [px, py] = eksen === "x" ? P(bas, sabit, zUst) : P(sabit, bas, zUst), e = ey / ex;
  for (let i = 0; i < c.width; i++) g.drawImage(c, i, 0, 1, c.height, px + i, py + Math.round(i * e), 1, c.height);
}

export function konturlu(g, ciz) {
  const c = tuval(g.canvas.width, g.canvas.height), k = c.getContext("2d"); k.setTransform(g.getTransform()); ciz(k); k.resetTransform();
  g.save(); g.resetTransform(); g.drawImage(cevrele(c), 0, 0); g.restore();
}
export function disk3(g, P, eksen, u, sabit, z, r, renk) {
  const R = Math.ceil(r), f = typeof renk === "function" ? renk : () => renk;
  for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const n = Math.hypot(i, j), k = n <= r + 0.3 && f(n, i, j); if (k) { const [a, b] = eksen === "x" ? P(u + i, sabit, z) : P(sabit, u + i, z); kutu(g, a, b - j, 1, 1, k); } }
}
export function boru(g, P, eksen, u, z, r, bas, son, [acik, orta, koyu], uc, egim = 0) {
  for (let s = bas; s <= son; s += 0.5) disk3(g, P, eksen, u, s, z + (s - bas) * egim, r, (n, i, j) => (j > r * 0.35 ? acik : j > -r * 0.4 ? orta : koyu));
  if (uc) disk3(g, P, eksen, u, son, z + (son - bas) * egim, r, uc);
}
export function donel(g, x, y, h, cap, renk) {
  for (let j = 0; j < h; j++) {
    const r = cap(j), [acik, orta, koyu] = renk(j);
    for (let i = -Math.floor(r); i <= r; i++) { const e = Math.round(Math.sqrt(Math.max(0, 1 - (i / (r + 0.3)) ** 2)) * r * 0.5), o = r < 1 ? 0.4 : (i + r) / (2 * r); kutu(g, x + i, y - j - e, 1, 2 * e + 1, o < 0.16 ? orta : o < 0.44 ? acik : o < 0.72 ? orta : koyu); }
  }
}
export function levha(g, P, c, eksen, bas, sabit, zUst, kalin, yan) {
  const d = tuval(c.width, c.height), k = d.getContext("2d"); k.drawImage(c, 0, 0); k.globalCompositeOperation = "source-in"; kutu(k, 0, 0, c.width, c.height, yan);
  for (let i = kalin; i > 0; i -= 0.5) yapistir(g, P, d, eksen, bas, sabit - i, zUst);
  yapistir(g, P, c, eksen, bas, sabit, zUst);
}
export function ayaklar(g, P, x, y, z, h, r, renk) {
  for (const [i, j] of [[-0.97, 0.26], [0.26, -0.97], [0.71, 0.71]]) { const p = P(x, y, z + h), q = P(x + i * r, y + j * r, z); cizgi(g, p, q, renk[1]); cizgi(g, [p[0] - 1, p[1]], [q[0] - 1, q[1]], renk[0]); }
}

export function kasali(g, P, c, eksen, bas, sabit, zUst, renk, kalin = 3, [kx, ky] = [6, 5]) {
  const m = tuval(c.width, c.height), k = m.getContext("2d"), w = c.width - 2 * kx, h = c.height - 2 * ky;
  kutu(k, kx + 1, ky, w - 2, h, koyult(renk, 0.32)); kutu(k, kx, ky + 1, w, h - 2, koyult(renk, 0.32)); kutu(k, kx + 1, ky, w - 2, 1, karis(renk, "#ffffff", 0.25));
  konturlu(g, (q) => { for (let i = kalin; i > 0; i -= 0.5) yapistir(q, P, m, eksen, bas, sabit - i, zUst); });
  yapistir(g, P, c, eksen, bas, sabit, zUst);
}

export function neon(metin, renk, kat = 2) {
  const gw = genislik(metin) * kat, gh = 7 * kat, c = tuval(gw + 22, gh + 20), g = c.getContext("2d"), t = tuval(genislik(metin), 12), k = t.getContext("2d");
  yaz(k, metin, 0, 3, renk);
  const px = k.getImageData(0, 0, t.width, 12).data, dolu = (i, j) => i >= 0 && j >= 0 && i < t.width && j < 12 && px[(j * t.width + i) * 4 + 3] > 0, X = 11, Y = 10 - 3 * kat, w = gw + 10, h = gh + 10;
  const her = (fn) => { for (let j = 0; j < 12; j++) for (let i = 0; i < t.width; i++) if (dolu(i, j)) fn(X + i * kat, Y + j * kat, i, j); };
  [[9, 0.05], [7, 0.08], [5, 0.14]].forEach(([p, a]) => { g.globalAlpha = a; kutu(g, 11 - p, 10 - p, gw + 2 * p, gh + 2 * p, renk); }); g.globalAlpha = 1;
  kutu(g, 7, 5, w - 2, h, S); kutu(g, 6, 6, w, h - 2, S);
  kutu(g, 7, 6, w - 2, h - 2, karis(renk, "#101020", 0.35)); kutu(g, 8, 6, w - 4, 1, karis(renk, "#ffffff", 0.65)); kutu(g, 7, 7, 1, h - 4, karis(renk, "#ffffff", 0.35)); kutu(g, 8, 4 + h - 1, w - 4, 1, karis(renk, "#101020", 0.6));
  for (let j = 0; j < gh + 6; j++) for (let i = 0; i < gw + 6; i++) kutu(g, 8 + i, 7 + j, 1, 1, esik(i, j) < 0.55 - (j / (gh + 6)) * 0.75 ? karis(renk, "#0a0614", 0.72) : "#0a0614");
  for (const [i, j] of [[9, 8], [gw + 12, 8], [9, gh + 11], [gw + 12, gh + 11]]) kutu(g, i, j, 1, 1, karis(renk, "#ffffff", 0.5));
  her((x, y) => kutu(g, x + 1, y + 1, kat, kat, karis(renk, "#0a0614", 0.7)));
  g.globalAlpha = 0.28; her((x, y) => { kutu(g, x - 1, y, kat + 2, kat, renk); kutu(g, x, y - 1, kat, kat + 2, renk); }); g.globalAlpha = 1;
  her((x, y, i, j) => { kutu(g, x, y, kat, kat, karis(renk, "#ffffff", kat === 1 ? 0.45 : 0.3)); if (kat === 1) return; if (!dolu(i, j - 1)) kutu(g, x, y, kat, 1, karis(renk, "#ffffff", 0.85)); if (!dolu(i, j + 1)) kutu(g, x, y + kat - 1, kat, 1, renk); });
  return c;
}

const kap = new Map(), BOYA = { h: "#3c3c46", y: "#ffd820", p: "#ffb48c", w: "#ffffff" };
export function resim(ad, satirlar) {
  if (!kap.has(ad)) {
    const c = tuval(Math.max(...satirlar.map((s) => s.length)) + 2, satirlar.length + 1), g = c.getContext("2d");
    satirlar.forEach((s, y) => [...s].forEach((h, x) => { if (BOYA[h]) kutu(g, x + 1, y + 1, 1, 1, BOYA[h]); }));
    kap.set(ad, cevrele(c));
  }
  return kap.get(ad);
}

const kisiKap = new Map();
export function kisi(g, b, x, y, yon, poz, kare) {
  const n = poz === "yuru" || poz === "kos" ? 8 : 4, ters = yon === "gb" || yon === "kb", arka = yon[0] === "k", a = [b.kimlik, ters, arka, poz, kare % n].join("|");
  let c = kisiKap.get(a);
  if (!c) {
    if (kisiKap.size > 1500) kisiKap.clear();
    c = cizKisi(b, arka, poz, kare % n);
    if (ters) { const d = tuval(28, 33), k = d.getContext("2d"); k.translate(28, 0); k.scale(-1, 1); k.drawImage(c, 0, 0); c = d; }
    kisiKap.set(a, c);
  }
  g.drawImage(c, Math.round(x) - 14, Math.round(y) - 29);
}

function adimla(p, kos) {
  const dur = kos ? 0.36 : 0.56, A = kos ? 6 : 4;
  if (p < dur) return { f: A - (2 * A * p) / dur, k: 0, b: 0.6, q: 1 };
  const q = (p - dur) / (1 - dur);
  return { f: -A + 2 * A * q * q * (3 - 2 * q), k: Math.sin(Math.PI * q ** (kos ? 0.65 : 0.8)) * (kos ? 4.4 : 2.4), b: Math.sin(Math.PI * q) * (kos ? 3 : 2), q };
}

function cizKisi(b, arka, poz, kare) {
  let kay = 0;
  const c = tuval(28, 33), g = c.getContext("2d"), r = (x, y, w, h, k) => kutu(g, x + 6 + kay, y + 4, w, h, k);
  const [t, tk] = b.ten, [s, sk, sa] = b.takim, h = b.sac, hk = koyult(h, 0.65), ha = koyult(h, 1.35), otur = poz === "otur" || poz === "uyu", tabure = poz === "tabure" || poz === "tabureis", calis = poz === "otur" || poz === "is" || poz === "tabureis", kos = poz === "kos", yuru = poz === "yuru" || kos;
  const o = otur ? 6 + (poz === "uyu" ? 1 + (kare % 2) : 0) : tabure ? 3 : yuru ? (kos ? [0, -1, -2, -1][kare % 4] : [0, 0, -1, -1][kare % 4]) : 0;
  const v = arka ? -1 : 1, yakin = adimla(kare / 8, kos), uzak = adimla((kare / 8 + 0.5) % 1, kos);
  const kol = (x, w, f, renk, el) => {
    const a = -f * (kos ? 0.6 : 0.75);
    if (!kos) { for (let i = 0; i < 7; i++) r(x + Math.round((a * i) / 6), 8 + o + i, w, 1, renk); r(x + Math.round(a * 1.1), 15 + o - (Math.abs(a) > 2 ? 1 : 0), w, 1, el); return; }
    for (let i = 0; i < 4; i++) r(x + Math.round((a * i) / 3), 8 + o + i, w, 1, renk);
    const X = x + Math.round(a), y = a > 1 ? -1 : 0; r(X, 12 + o, 2, 1, renk); r(X + 1, 12 + o + y, 3, 1, renk); r(X + 3, 11 + o + y, 2, 1, el);
  };
  if (yuru) {
    const bacak = (hx, l, renk, ay, dip) => {
      const y0 = 15 + o, y1 = Math.round(22 + dip - l.k + l.f * 0.42 * v), n = Math.max(2, y1 - y0); let x = hx;
      for (let i = 0; i < n; i++) { x = hx + Math.round(l.f * (i / n) + l.b * Math.sin((Math.PI * i) / n)); r(x, y0 + i, 2, 1, renk); }
      const X = hx + Math.round(l.f);
      if (l.q < 0.4) { r(X - 1, y1, 2, 3, ay); r(X - 1, y1, 1, 3, "#2c1810"); } else { r(X, y1, 3, 1, ay); r(X, y1 + 1, 3, 1, "#2c1810"); }
    };
    kay = kos ? 1 : 0; if (arka) kol(4, 1, uzak.f, sa, t); else kol(12, 1, uzak.f, sk, tk); kay = 0;
    bacak(arka ? 6 : 9, uzak, sk, "#44281a", -1); bacak(arka ? 9 : 6, yakin, s, "#5a3420", 0);
    kay = kos ? 1 : 0;
  } else if (tabure && arka) {
    r(9, 19, 2, 3, sk); r(6, 19, 2, 3, s); r(9, 22, 2, 2, "#44281a"); r(6, 22, 2, 2, "#5a3420");
  } else if (!otur && !tabure) {
    r(9, 15, 2, 7, sk); r(6, 15, 2, 7, s);
    [[9, "#44281a"], [6, "#5a3420"]].forEach(([x, ay]) => { r(x, 22, 3, 1, ay); r(x, 23, 3, 1, "#2c1810"); });
  }
  r(5, 8 + o, 7, 8, s); r(11, 9 + o, 1, 7, sk); r(5, 8 + o, 2, 1, sa);
  if (arka) r(8, 10 + o, 1, 6, sk);
  else { r(8, 8 + o, 3, 1, "#ffffff"); r(8, 9 + o, 2, 1, "#ffffff"); r(9, 8 + o, 1, 5, b.kravat); r(7, 9 + o, 1, 3, sa); if (b.onluk) { r(7, 9 + o, 1, 2, b.onluk); r(10, 9 + o, 1, 2, b.onluk); r(6, 11 + o, 5, 5, b.onluk); r(6, 11 + o, 1, 5, karis(b.onluk, "#ffffff", 0.35)); } }
  if (poz === "kagit" && !arka) { r(4, 9 + o, 2, 4, sa); r(8, 10 + o, 6, 6, "#fff4dc"); r(9, 11 + o, 3, 1, b.kravat); r(9, 13 + o, 4, 1, "#8a8494"); r(5, 12 + o, 3, 2, s); r(8, 12 + o, 1, 2, t); r(13, 12 + o, 1, 2, tk); }
  else if (calis) { const d = kare % 2; r(4, 9 + o, 2, 4, sa); r(5, 13 + o - d, 5, 2, s); r(10, 13 + o - d, 2, 1, t); r(11, 11 + o + d, 2, 2, sk); r(12, 13 + o + d, 2, 1, tk); }
  else if (poz === "uyu") { r(4, 9 + o, 2, 6, sa); r(12, 9 + o, 1, 6, sk); }
  else if (yuru) { if (arka) kol(11, 2, yakin.f, sk, tk); else kol(4, 2, yakin.f, sa, t); if (kos) { r(4, 15 + o, 1, 1, sk); if (!arka) r(8, 12 + o, 1, 1, b.kravat); } }
  else { r(4, 9 + o, 2, 6, sa); r(4, 15 + o, 2, 1, t); r(12, 9 + o, 1, 6, sk); r(12, 15 + o, 1, 1, tk); }
  if (tabure && !arka) {
    r(9, 17, 5, 2, sk); r(12, 19, 2, 3, sk); r(12, 22, 3, 1, "#44281a"); r(12, 23, 3, 1, "#2c1810");
    r(6, 18, 5, 2, s); r(6, 18, 4, 1, sa); r(9, 20, 2, 2, s); r(9, 22, 3, 1, "#5a3420"); r(9, 23, 3, 1, "#2c1810");
  }
  const y = o;
  r(6, 7 + y, 5, 1, tk); r(5, 2 + y, 7, 5, t);
  if (arka) { r(5, 2 + y, 7, 4, h); r(6, 6 + y, 5, 1, hk); r(11, 3 + y, 1, 3, hk); r(12, 4 + y, 1, 1, tk); }
  else {
    r(5, 4 + y, 1, 3, tk); r(5, 2 + y, 2, 2, h); r(6, 4 + y, 1, 2, tk);
    if (poz === "uyu") { r(8, 4 + y, 1, 1, tk); r(11, 4 + y, 1, 1, tk); } else { r(8, 4 + y, 1, 1, "#1c0c0c"); r(11, 4 + y, 1, 1, "#1c0c0c"); }
    r(8, 3 + y, 2, 1, hk); r(11, 3 + y, 1, 1, hk); r(10, 5 + y, 1, 1, tk); r(9, 6 + y, 2, 1, "#a03c24");
    if (b.sakal === 1) { r(6, 5 + y, 1, 2, h); r(7, 6 + y, 5, 1, h); r(8, 7 + y, 3, 1, h); r(9, 6 + y, 2, 1, "#a03c24"); }
    if (b.sakal === 2) r(9, 5 + y, 3, 1, h);
    if (b.gozluk) { r(7, 4 + y, 5, 1, "#1c0c0c"); r(8, 4 + y, 1, 1, "#8cf0ff"); r(11, 4 + y, 1, 1, "#8cf0ff"); }
  }
  const m = b.model;
  if (m === 0) { r(5, 1 + y, 7, 1, t); r(7, 1 + y, 2, 1, "#ffe8d4"); if (arka) { r(5, 2 + y, 7, 2, t); } else r(5, 2 + y, 2, 1, t); }
  else if (m === 7) { const [f, fk, fa] = b.takim; r(3, 2 + y, 11, 1, f); r(3, 2 + y, 4, 1, fa); r(5, -1 + y, 7, 2, f); r(6, -1 + y, 2, 1, fa); r(11, -1 + y, 1, 2, fk); r(5, 1 + y, 7, 1, b.kravat); }
  else {
    r(5, 0 + y, 7, 2, h); r(4, 1 + y, 1, 4, h); r(7, 0 + y, 3, 1, ha); r(11, 1 + y, 1, 2, hk);
    if (m === 2) [5, 7, 9, 11].forEach((x) => r(x, -1 + y, 1, 1, h));
    if (m === 4) { r(4, 0 + y, 9, 3, h); [5, 8, 11].forEach((x) => r(x, -1 + y, 1, 1, h)); r(7, 1 + y, 1, 1, hk); r(10, 1 + y, 1, 1, hk); }
    if (m === 6) { r(6, -1 + y, 6, 1, h); r(8, -1 + y, 3, 1, ha); r(12, 0 + y, 1, 2, hk); }
    if (m === 1 && !arka) r(7, 2 + y, 3, 1, h);
  }
  return cevrele(c);
}

export const karis = (a, b, o) => { const p = (r) => [1, 3, 5].map((i) => parseInt(r.slice(i, i + 2), 16)), [x, y] = [p(a), p(b)]; return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * o).toString(16).padStart(2, "0")).join(""); };
const gurultu = (x, y, t) => { let h = Math.imul(x * 374761393 + y * 668265263 + t * 1274126177, 1103515245); h ^= h >>> 13; return ((Math.imul(h, 1274126177) ^ (h >>> 16)) >>> 0) / 4294967296; };

export function kure(g, cx, cy, rx, ry, renkler, tohum = 0, puruz = 0.5, duz = 0) {
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    const u = Math.hypot(x / (rx + 0.4), y / (ry + 0.4)), n = gurultu(Math.floor((x + 40) / 3), Math.floor((y + 40) / 2), tohum);
    if (u > 1 || (duz && y > ry * duz) || (puruz && u > 0.86 && n < 0.45)) continue;
    const i = (0.62 - x / rx * 0.35 - y / ry * 0.5 - u * u * 0.18 + (n - 0.5) * puruz) * renkler.length + (esik(cx + x, cy + y) - 0.5) * 0.8;
    kutu(g, cx + x, cy + y, 1, 1, renkler[Math.max(0, Math.min(renkler.length - 1, Math.floor(i)))]);
  }
}

export function yaprak(g, x, y, boy, en, aci, [koyu, orta, acik, damar], yirtik) {
  const c = Math.cos(aci), s = Math.sin(aci), R = Math.ceil(boy + en);
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const u = (i * c + j * s) / boy, v = -i * s + j * c, w = (en / 2) * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.08))), 0.7);
    if (u < 0 || u > 1 || Math.abs(v) > w) continue;
    if (yirtik && Math.abs(v) > w * 0.45 && Math.floor(u * boy) % 4 === 2) continue;
    kutu(g, x + i, y + j, 1, 1, Math.abs(v) < 0.55 ? damar : Math.abs(v) > w - 0.9 ? koyu : v * c < 0 ? acik : orta);
  }
}

export function silindir(g, x, y, r, h, [acik, orta, koyu], ust, ic) {
  const e = (i) => Math.round(Math.sqrt(Math.max(0, 1 - (i / (r + 0.3)) ** 2)) * r * 0.5);
  for (let i = -r; i <= r; i++) { const o = (i + r) / (2 * r), renk = o < 0.2 ? orta : o < 0.45 ? acik : o < 0.72 ? orta : koyu; kutu(g, x + i, y - h, 1, h + e(i), renk); }
  for (let i = -r; i <= r; i++) kutu(g, x + i, y - h - e(i), 1, 2 * e(i) + 1, ust);
  if (ic) for (let i = 1 - r; i < r; i++) { const k = Math.max(0, e(i) - 1); kutu(g, x + i, y - h - k, 1, 2 * k + 1, ic); }
}

export function isik(g, x, y, r, renk, guc = 0.5) {
  g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = guc; g.fillStyle = renk;
  for (let j = -Math.ceil(r / 2); j <= r / 2; j++) for (let i = -r; i <= r; i++) { const u = 1 - Math.hypot(i, j * 2) / r; if (u > 0 && u * 0.95 > esik(x + i, y + j)) g.fillRect(x + i, y + j, 1, 1); }
  g.globalAlpha = guc * 0.35;
  for (const o of [1, 0.7, 0.4]) for (let j = -Math.ceil((r * o) / 2); j <= (r * o) / 2; j++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (j / ((r * o) / 2)) ** 2)) * r * o); g.fillRect(x - w, y + j, 2 * w, 1); }
  g.restore();
}

const YESIL = [["#0c4a2c", "#1c8040", "#48b850", "#a8e070"], ["#0e4438", "#1a7458", "#3cac78", "#90dca8"], ["#285018", "#4a8c20", "#84c030", "#d0ec70"]];
const SAKSI = [["#ff9468", "#d8603c", "#943820", "#ffb890"], ["#ffffff", "#d0d0dc", "#8c8ca4", "#ffffff"], ["#58d8d0", "#24a09c", "#125c60", "#a0f4ec"], ["#ffdc60", "#dca020", "#966410", "#fff0a0"], ["#8c78e8", "#5c48b8", "#382880", "#b8a8ff"]];
const BICIM = { deve: (o) => 0.68 + o * 0.32, pasa: () => 0.86, palmiye: (o) => 0.74 + Math.sin(o * 3.1) * 0.26, kaucuk: (o) => 0.55 + Math.sqrt(o) * 0.45, egrelti: (o) => 0.4 + Math.sqrt(o) * 0.6, kaktus: (o) => (o < 0.25 ? 1 : 0.66 + o * 0.2) };
const INIS = { deve: 3, pasa: 2, palmiye: 3, kaucuk: 2, egrelti: 3, kaktus: 1 };
const bitkiKap = new Map();
export function bitkiResmi(tur, n = 0) {
  const a = tur + n;
  if (bitkiKap.has(a)) return bitkiKap.get(a);
  const c = tuval(46, 62), g = c.getContext("2d"), x = 23, r = zar(n * 77 + 5), Y = YESIL[n % 3], [sa, so, sk, su] = SAKSI[n % 5];
  const saksi = (y, rr, h) => {
    const B = BICIM[tur], H = h + 2, govde = h;
    donel(g, x, y + 1, H, (j) => (j >= govde ? rr : rr * B(j / govde)), (j) => (j >= govde ? [su, sa, so] : n % 2 && j === Math.floor(govde / 2) ? [su, su, sa] : [sa, so, sk]));
    for (let i = 1 - rr; i < rr; i++) { const k = Math.max(0, Math.round(Math.sqrt(1 - (i / (rr + 0.3)) ** 2) * rr * 0.5) - 1); kutu(g, x + i, y - h - k, 1, 2 * k + 1, i < 0 ? "#4c2c1c" : "#3a2014"); }
    g.translate(0, INIS[tur]);
  };
  const sap = (x1, y1, x2, y2, renk) => { for (let i = 0; i <= 12; i++) { const o = i / 12; kutu(g, x + x1 + (x2 - x1) * o * o, y1 + (y2 - y1) * o, 1, 1, renk); } };
  if (tur === "deve") {
    saksi(56, 6, 8); const t = 46;
    [[-9, -10, 2.9, 11, 9], [9, -11, 0.2, 11, 9], [-6, -19, -2.5, 12, 9], [7, -20, -0.7, 12, 10], [0, -23, -1.5, 13, 9], [-3, -9, 2.2, 9, 7], [4, -8, 0.8, 9, 7]].forEach(([a, b, k, boy, en]) => { sap(0, t, a * 0.7, t + b, Y[0]); yaprak(g, x + Math.round(a * 0.6), t + b, boy, en, k, Y, true); });
  } else if (tur === "pasa") {
    saksi(56, 6, 8);
    [[-4, 17, -0.16], [4, 18, 0.15], [-2, 24, -0.06], [2, 26, 0.05], [0, 20, 0], [-5, 11, -0.3], [5, 12, 0.28]].forEach(([a, h, e]) => { for (let i = 0; i < h; i++) { const w = i > h - 3 ? 1 : i > h * 0.7 ? 2 : 3, px = x + a + Math.round(e * i) - Math.floor(w / 2), y = 47 - i - (Math.abs(a) > 3 ? 1 : 0); kutu(g, px, y, w, 1, (i + a + 9) % 4 === 0 ? Y[0] : Y[1]); if (w > 1) { kutu(g, px, y, 1, 1, "#d8e878"); kutu(g, px + w - 1, y, 1, 1, i % 3 ? Y[2] : "#d8e878"); } } });
  } else if (tur === "palmiye") {
    saksi(56, 6, 9);
    [[-17, -8], [17, -9], [-14, -20], [14, -21], [-6, -28], [7, -29], [-10, -4], [11, -3], [1, -24]].forEach(([dx, dy], k) => { for (let i = 0; i <= 22; i++) { const o = i / 22, px = x + dx * o, py = 46 + dy * Math.sin((o * Math.PI) / 1.7) * 1.02 + o * o * 5; kutu(g, px, py, 1, 1, Y[0]); if (i > 6) { const l = Math.round(4 * Math.sin(o * Math.PI)) + 1; for (let m = 1; m <= l; m++) { kutu(g, px + Math.sign(dx) * m * 0.4, py + m, 1, 1, m < l ? Y[1] : Y[2]); if (i % 2) kutu(g, px + Math.sign(dx) * m * 0.6, py - m * 0.6, 1, 1, k % 2 ? Y[2] : Y[3]); } } } });
  } else if (tur === "kaucuk") {
    saksi(56, 6, 8); kutu(g, x - 1, 30, 1, 18, "#8c5a30"); kutu(g, x, 30, 1, 18, "#5c3418"); sap(0, 38, -5, 30, "#5c3418"); sap(0, 36, 6, 28, "#5c3418");
    kure(g, x, 24, 11, 9, [Y[0], Y[0], Y[1], Y[2], Y[3]], n + 3, 0.7); kure(g, x - 7, 29, 6, 5, [Y[0], Y[1], Y[2]], n + 5, 0.7); kure(g, x + 7, 28, 6, 5, [Y[0], Y[1], Y[2], Y[3]], n + 8, 0.7);
  } else if (tur === "egrelti") {
    saksi(56, 5, 6);
    for (let k = 0; k < 13; k++) { const a = -Math.PI + (k / 12) * Math.PI, L = 10 + r() * 4; for (let i = 0; i < L; i++) { const o = i / L, px = x + Math.cos(a) * i, py = 48 + Math.sin(a) * i * 0.9 + o * o * 7; kutu(g, px, py, 1, 1, Y[1 + (k % 3)]); if (i % 2) { kutu(g, px, py - 1, 1, 1, Y[3]); kutu(g, px, py + 1, 1, 1, Y[0]); } } }
  } else if (tur === "kaktus") {
    saksi(56, 5, 6); const kol = (a, y0, h, w) => { kutu(g, x + a, y0 - h, w, h, "#2c8c48"); kutu(g, x + a, y0 - h, 1, h, "#6cd070"); kutu(g, x + a + w - 1, y0 - h, 1, h, "#145c34"); for (let i = 1; i < h; i += 3) kutu(g, x + a + Math.floor(w / 2), y0 - i - 1, 1, 1, "#e8f4b0"); };
    kol(-2, 50, 20, 5); kol(-7, 40, 7, 3); kutu(g, x - 5, 39, 4, 2, "#2c8c48"); kol(4, 43, 9, 3); kutu(g, x + 3, 42, 3, 2, "#145c34"); kutu(g, x - 1, 28, 3, 2, "#ff60b0"); kutu(g, x, 27, 1, 1, "#ffd0f0");
  } else if (tur === "cinar") {
    kutu(g, x - 2, 34, 5, 24, "#6a4020"); kutu(g, x - 2, 34, 1, 24, "#a87040"); kutu(g, x + 2, 34, 1, 24, "#3c2010"); [38, 43, 49, 54].forEach((y, i) => kutu(g, x - 1 + (i % 2), y, 2, 1, "#3c2010")); sap(0, 40, -9, 29, "#4c2c14"); sap(0, 39, 9, 28, "#4c2c14");
    const G = ["#082420", "#0e3c30", "#185c3c", "#309048", "#78c858"];
    [[9, 27, 10, 8, 2], [-9, 27, 11, 8, 4], [0, 31, 12, 6, 6], [-5, 17, 11, 9, 8], [6, 16, 11, 9, 9], [0, 10, 9, 7, 12]].forEach(([a, b, p, q, t]) => kure(g, x + a, b, p, q, G, t + n, 0.75));
    for (let i = 0; i < 9; i++) kutu(g, x - 15 + r() * 30, 8 + r() * 24, 1, 1, "#ffe8a0");
  }
  g.resetTransform(); bitkiKap.set(a, cevrele(c));
  return c;
}
