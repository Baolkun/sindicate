import { HARFLER, ESDEGER, SATIR } from "./yazi.js";

const B = 100;
const bayt = (...l) => l.flatMap(([v, n]) => Array.from({ length: n }, (_, i) => Math.floor(v / 2 ** (8 * (n - 1 - i))) & 255));
const b16 = (...l) => bayt(...l.map((v) => [v & 65535, 2])), b32 = (...l) => bayt(...l.map((v) => [v >>> 0, 4]));

function sekil(sutunlar) {
  const n = [];
  sutunlar.forEach((b, x) => { for (let r = 0; r < SATIR; r++) { if (!(b & (1 << r))) continue; let s = r; while (s + 1 < SATIR && b & (1 << (s + 1))) s++; n.push([x * B, (SATIR - 2 - r) * B, (x + 1) * B, (SATIR - 3 - s) * B]); r = s; } });
  if (!n.length) return [];
  const xs = [], ys = []; let ox = 0, oy = 0;
  for (const [a, u, c, d] of n) for (const [x, y] of [[a, d], [a, u], [c, u], [c, d]]) { xs.push(x - ox); ys.push(y - oy); ox = x; oy = y; }
  const kutu = [Math.min(...n.map((k) => k[0])), Math.min(...n.map((k) => k[3])), Math.max(...n.map((k) => k[2])), Math.max(...n.map((k) => k[1]))];
  const g = [...b16(n.length, ...kutu, ...n.map((_, i) => i * 4 + 3), 0), ...xs.map(() => 1), ...b16(...xs), ...b16(...ys)];
  while (g.length % 4) g.push(0);
  return g;
}

export function yaziTipiVerisi() {
  const harf = Object.keys(HARFLER), kutuBos = [127, 65, 65, 127].map((x) => x << 3), sekiller = [sekil(kutuBos), ...harf.map((h) => sekil(HARFLER[h]))], en = [500, ...harf.map((h) => (HARFLER[h].length + 1) * B)], n = sekiller.length;
  const kod = harf.map((h, i) => [h.charCodeAt(0), i + 1]);
  for (const [a, b] of Object.entries({ ...ESDEGER, "\u00a0": " " })) kod.push([a.charCodeAt(0), harf.indexOf(b) + 1]);
  kod.sort((a, b) => a[0] - b[0]); kod.push([65535, 0]);
  const m = kod.length, us = Math.floor(Math.log2(m)), alt = [...b16(4, 16 + m * 8, 0, m * 2, 2 ** us * 2, us, m * 2 - 2 ** us * 2), ...b16(...kod.map((k) => k[0])), 0, 0, ...b16(...kod.map((k) => k[0])), ...b16(...kod.map(([k, g]) => (k === 65535 ? 1 : g - k))), ...b16(...kod.map(() => 0))];
  const yer = [0]; sekiller.forEach((s) => yer.push(yer[yer.length - 1] + s.length));
  const adlar = [[1, "Ofis"], [2, "Regular"], [3, "Ofis 1"], [4, "Ofis"], [5, "Version 1.0"], [6, "Ofis-Regular"]], metin = adlar.map(([, s]) => [...s].flatMap((c) => b16(c.charCodeAt(0)))); let kay = 0;
  const maxN = Math.max(...sekiller.map((s) => (s.length ? s[0] * 256 + s[1] : 0))), ust = 1000, dip = -200;
  const T = {
    "OS/2": [...b16(4, 500, 400, 5, 0, 600, 600, 0, 0, 600, 600, 0, 400, 100, 300, 0), ...Array(10).fill(0), ...b32(1, 0, 0, 0), 79, 70, 73, 83, ...b16(64, 32, 65535, ust, dip, 0, ust, -dip), ...b32(1, 0), ...b16(500, 700, 0, 32, 1)],
    cmap: [...b16(0, 1, 3, 1), ...b32(12), ...alt],
    glyf: sekiller.flat(),
    head: [...b32(0x10000, 0x10000, 0, 0x5f0f3cf5), ...b16(3, 1000), ...b32(0, 0, 0, 0), ...b16(0, dip, 1000, ust, 0, 8, 2, 1, 0)],
    hhea: [...b32(0x10000), ...b16(ust, dip, 0, Math.max(...en), 0, 0, 1000, 1, 0, 0, 0, 0, 0, 0, 0, n)],
    hmtx: en.flatMap((e) => b16(e, 0)),
    loca: b32(...yer),
    maxp: [...b32(0x10000), ...b16(n, maxN * 4, maxN, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0)],
    name: [...b16(0, adlar.length, 6 + adlar.length * 12), ...adlar.flatMap(([id], i) => { const u = metin[i].length, s = b16(3, 1, 0x409, id, u, kay); kay += u; return s; }), ...metin.flat()],
    post: [...b32(0x30000, 0), ...b16(-100, 100), ...b32(0, 0, 0, 0, 0)],
  };
  const ad = Object.keys(T), g = Math.floor(Math.log2(ad.length)), bas = [...b32(0x10000), ...b16(ad.length, 16 * 2 ** g, g, 16 * (ad.length - 2 ** g))], govde = []; let konum = 12 + 16 * ad.length;
  for (const a of ad) {
    const u = T[a].length, d = T[a]; while (d.length % 4) d.push(0);
    let top = 0; for (let i = 0; i < d.length; i += 4) top = (top + ((d[i] << 24) | (d[i + 1] << 16) | (d[i + 2] << 8) | d[i + 3])) >>> 0;
    bas.push(...[...a].map((c) => c.charCodeAt(0)), ...b32(top, konum, u)); govde.push(d); konum += d.length;
  }
  return new Uint8Array([...bas, ...govde.flat()]);
}

export async function yaziTipiKur() {
  const f = new FontFace("Ofis", yaziTipiVerisi().buffer, { weight: "100 900" });
  document.fonts.add(await f.load());
}
