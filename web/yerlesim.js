import { ayar } from "./bolumler.js";
import { VARLIKLAR, varlikBoyu } from "./varlik.js";
import { doseme } from "./arsa.js";

export const BIRIM = 8, BITKILER = ["deve", "pasa", "palmiye", "kaucuk", "egrelti", "kaktus"];
const TASAN = { toplanti: [32, 35, 5] };
const olcu = (tur, n) => (tur === "masa" ? (n & 1 ? [29, 36] : [36, 29]) : BITKILER.includes(tur) ? [16, 16] : TASAN[tur] || varlikBoyu(tur));
const gecerli = (p) => Array.isArray(p) && (p[0] === "masa" || BITKILER.includes(p[0]) || VARLIKLAR.includes(p[0])) && p.slice(1).every(Number.isInteger) && p.length === 4;

export function izgara(a) {
  const en = Math.floor(a.w / BIRIM), boy = Math.floor(a.d / BIRIM), x = a.x + Math.floor((a.w % BIRIM) / 2), y = a.y + Math.floor((a.d % BIRIM) / 2);
  return { en, boy, x, y, kapi: Math.floor((a.yol(0, a.z)[1][0] - x) / BIRIM) };
}
export const hucre = ([tur, , , n]) => olcu(tur, n).slice(0, 2).map((u) => Math.ceil(u / BIRIM));
export function konum(a, p) {
  const z = izgara(a), [w, d, kay = 0] = olcu(p[0], p[3]), [e, f] = hucre(p);
  return { x: z.x + p[1] * BIRIM + Math.floor((e * BIRIM - w) / 2), y: z.y + p[2] * BIRIM + Math.floor((f * BIRIM - d) / 2), w, d, kay };
}

function uzaklik(a, liste) {
  const z = izgara(a), u = Array(z.en * z.boy).fill(-1), sira = [[z.kapi, z.boy - 1]];
  for (const p of liste) { const [e, f] = hucre(p); for (let j = p[2]; j < p[2] + f; j++) u.fill(-2, j * z.en + p[1], j * z.en + p[1] + e); }
  const bak = (i, j) => (i < 0 || j < 0 || i >= z.en || j >= z.boy ? -2 : u[j * z.en + i]);
  u[(z.boy - 1) * z.en + z.kapi] = 0;
  for (const [i, j] of sira) for (const [p, q] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (bak(p, q) === -1) { u[q * z.en + p] = bak(i, j) + 1; sira.push([p, q]); }
  return bak;
}
const cikislar = (p, bak) => { const [e, f] = hucre(p), [, i, j, n] = p; return (n & 1 ? [[i + 1, j + f], [i + 1, j - 1]] : [[i + e, j + 1], [i - 1, j + 1]]).filter(([q, r]) => bak(q, r) >= 0).sort((s, t) => bak(...s) - bak(...t)); };

export function engel(a, liste, p) {
  const z = izgara(a), [, i, j] = p, [e, f] = hucre(p);
  if (i < 0 || j < 0 || i + e > z.en || j + f > z.boy) return "disari";
  if (liste.some((q) => { const [g, h] = hucre(q); return i < q[1] + g && q[1] < i + e && j < q[2] + h && q[2] < j + f; })) return "dolu";
  if (j + f === z.boy && i <= z.kapi + 1 && i + e >= z.kapi) return "kapi";
  const hepsi = [...liste, p], bak = uzaklik(a, hepsi);
  return hepsi.every((q) => q[0] !== "masa" || cikislar(q, bak).length) ? null : "yol";
}

export function enYakin(a, liste, [tur, i, j, n], enCok = Infinity) {
  const z = izgara(a), [e, f] = hucre([tur, 0, 0, n]), l = [];
  for (let q = 0; q <= z.boy - f; q++) for (let p = 0; p <= z.en - e; p++) l.push([Math.hypot(p - i, q - j), p, q]);
  const yer = l.filter((k) => k[0] <= enCok).sort((s, t) => s[0] - t[0]).find(([, p, q]) => !engel(a, liste, [tur, p, q, n]));
  return yer ? [tur, yer[1], yer[2], n] : null;
}
export function sigdir(a, liste) {
  const son = [];
  for (const p of liste) { const yer = enYakin(a, son, p); if (yer) son.push(yer); }
  return son;
}

export function yolBul(a, liste, p) {
  const z = izgara(a), bak = uzaklik(a, liste), k = konum(a, p), X = (i) => z.x + (i + 0.5) * BIRIM, Y = (j) => z.y + (j + 0.5) * BIRIM;
  let [i, j] = cikislar(p, bak)[0], yon = null;
  const yol = [p[3] & 1 ? [k.x + 8, Y(j), a.z] : [X(i), k.y + 8, a.z]];
  while (bak(i, j)) {
    const l = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([s, t]) => bak(i + s, j + t) === bak(i, j) - 1), yeni = l.find((d) => yon && d[0] === yon[0] && d[1] === yon[1]) || l[0];
    if (yeni !== yon) yol.push([X(i), Y(j), a.z]);
    yon = yeni; i += yon[0]; j += yon[1];
  }
  return [...yol, [X(i), Y(j), a.z], ...a.yol(0, a.z).slice(1)];
}

export function otomatik(id, a) {
  const z = izgara(a), koy = (tur, x, y, n) => { const [w, d, kay = 0] = olcu(tur, n), [e, f] = hucre([tur, 0, 0, n]); return [tur, (x - (e * BIRIM - w) / 2 - z.x) / BIRIM, (y - kay - (f * BIRIM - d) / 2 - z.y) / BIRIM, n]; };
  return sigdir(a, [...a.masa.map(([x, y], i) => koy("masa", x, y, i * 2 + (a.yon === "gd"))), ...doseme(id, a).map(([v, x, y]) => koy(v, x, y, 0)), ...a.bitki.map(([tur, x, y, n]) => koy(tur, x - 8, y - 8, n))]);
}
export function duzeni(id, a) {
  const l = ayar.duzen?.[id];
  if (!Array.isArray(l)) return null;
  const son = sigdir(a, l.filter(gecerli));
  return son.some((p) => p[0] === "masa") ? son : null;
}
