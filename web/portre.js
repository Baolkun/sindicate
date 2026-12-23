import { S, tuval, kutu, cizgi, esik, karis, zar, isik, izdusum, kure, kisi } from "./cizim.js";
import { cevrele, koyult } from "./kisi.js";
import { yaz, genislik } from "./yazi.js";
import { karo } from "./esyalar.js";
import { Sokak } from "./sokak.js";

export function cerceveAdresi(kat) {
  const c = tuval(20, 20), g = c.getContext("2d"), halka = (i, r) => { kutu(g, i, i, 20 - 2 * i, 1, r[0]); kutu(g, i, i, 1, 20 - 2 * i, r[0]); kutu(g, i, 19 - i, 20 - 2 * i, 1, r[1]); kutu(g, 19 - i, i, 1, 20 - 2 * i, r[1]); };
  halka(0, [S, S]); halka(1, ["#c8bcf4", "#5c5090"]); halka(2, ["#7c70b8", "#7c70b8"]); halka(3, ["#6c60a4", "#6c60a4"]); halka(4, ["#40366c", "#a89cdc"]); halka(5, [S, S]);
  for (const x of [0, 18]) for (const y of [0, 18]) g.clearRect(x, y, 2, 2);
  for (const [x, y] of [[1, 1], [18, 1], [1, 18], [18, 18]]) kutu(g, x, y, 1, 1, S);
  for (const x of [2, 16]) for (const y of [2, 16]) { kutu(g, x, y, 2, 2, "#ffd24a"); kutu(g, x + 1, y + 1, 1, 1, "#a87418"); }
  const d = tuval(20 * kat, 20 * kat), k = d.getContext("2d"); k.imageSmoothingEnabled = false; k.drawImage(c, 0, 0, d.width, d.height);
  return `url(${d.toDataURL()})`;
}

const EN = 60, BOY = 66, kap = new Map();
function yuz(b, goz, agiz) {
  const a = [b.kimlik, goz, agiz].join("|"); if (kap.has(a)) return kap.get(a);
  if (kap.size > 200) kap.clear();
  const c = tuval(EN, BOY), g = c.getContext("2d"), r = (x, y, w, h, k) => kutu(g, 30 + x, 6 + y, w, h, k), [t, tk] = b.ten, [s, sk, sa] = b.takim, h = b.sac, hk = koyult(h, 0.65), ha = karis(h, "#ffffff", 0.35), m = b.model, ta = karis(t, "#ffffff", 0.4), tk2 = koyult(tk, 0.72);
  for (let y = 42; y < 60; y++) { const w = [9, 14, 18, 20, 22, 23, 24][y - 42] ?? 25; for (let x = -w; x <= w; x++) r(x, y, 1, 1, x > w - 5 + esik(x + 30, y) * 4 ? sk : y - 42 < 3 && x < 0 && x > -w + 3 ? sa : s); }
  r(-16, 50, 1, 10, sk); r(16, 50, 1, 10, koyult(sk, 0.7));
  for (let y = 41; y < 57; y++) { const w = Math.round(7 - (y - 41) * 0.42); r(-w, y, 2 * w + 1, 1, "#ffffff"); r(1, y, w, 1, "#d4d4e4"); r(-w - 4, y, 4, 1, s); r(-w - 1, y, 1, 1, sa); r(w + 1, y, 4, 1, sk); r(w + 1, y, 1, 1, koyult(sk, 0.6)); }
  r(-2, 43, 5, 3, b.kravat); r(1, 43, 2, 3, koyult(b.kravat, 0.7)); for (let y = 46; y < 57; y++) { r(-1, y, 3, 1, b.kravat); r(1, y, 1, 1, koyult(b.kravat, 0.7)); if (y % 4 === 1) r(-1, y, 2, 1, karis(b.kravat, "#ffffff", 0.45)); }
  r(9, 51, 5, 1, "#ffffff"); r(10, 50, 3, 1, "#ffffff"); r(9, 52, 6, 1, koyult(sk, 0.6));
  r(-5, 35, 11, 8, tk); r(-5, 39, 5, 4, t); r(-4, 36, 9, 2, tk2);
  r(-13, 21, 3, 6, t); r(-12, 22, 1, 4, tk); r(11, 21, 3, 6, tk); r(12, 22, 1, 4, tk2);
  const yar = (y) => (y < 10 || y > 38 ? 0 : [6, 8, 9][y - 10] ?? [10, 10, 9, 9, 8, 7, 6, 4][y - 31] ?? 11);
  for (let y = 10; y <= 38; y++) { const w = yar(y); for (let x = -w; x <= w; x++) { const o = (x + w) / (2 * w) + (y > 33 ? 0.22 : 0); r(x, y, 1, 1, o > 0.92 ? tk2 : o > 0.74 + esik(x + 30, y) * 0.16 ? tk : t); } }
  r(-7, 14, 3, 1, ta); r(-8, 15, 2, 2, ta); r(-8, 26, 3, 2, karis(t, "#ff6048", 0.28)); r(5, 26, 3, 2, karis(tk, "#ff6048", 0.2));
  if (goz) { r(-7, 21, 5, 3, "#ffffff"); r(4, 21, 5, 3, "#f0f0f8"); r(-5, 21, 3, 3, "#20304c"); r(5, 21, 3, 3, "#20304c"); r(-4, 22, 1, 2, S); r(6, 22, 1, 2, S); r(-5, 21, 1, 1, "#ffffff"); r(5, 21, 1, 1, "#ffffff"); r(-7, 20, 5, 1, tk2); r(4, 20, 5, 1, tk2); }
  else { r(-7, 22, 5, 1, "#1c0c0c"); r(4, 22, 5, 1, "#1c0c0c"); }
  const k = agiz === "soru" ? 1 : 0; r(-8, 18 - k, 6, 1, h === "#e4e4ec" ? "#a0a0b0" : hk); r(-7, 17 - k, 4, 1, hk); r(3, 18 - 2 * k, 6, 1, hk); r(4, 17 - 2 * k, 4, 1, hk);
  r(1, 22, 1, 5, tk); r(-1, 27, 4, 1, tk2); r(-1, 24, 1, 2, ta); r(2, 25, 1, 2, tk);
  if (b.sakal === 1) for (let y = 23; y <= 40; y++) { const w = y > 38 ? 4 - (y - 39) * 2 : yar(y); for (let x = -w; x <= w; x++) if ((y > 28 && !(Math.abs(x) < 4 && y > 30 && y < 34)) || Math.abs(x) > w - (y > 26 ? 3 : 2)) r(x, y, 1, 1, x > w * 0.4 || (x * 3 + y * 5) % 7 === 0 ? hk : (x + y) % 5 === 0 ? ha : h); }
  if (b.sakal === 2) { r(-5, 29, 11, 1, h); r(-6, 30, 13, 1, h); r(1, 30, 6, 1, hk); r(-6, 31, 2, 1, h); r(5, 31, 2, 1, hk); }
  if (agiz === "soru") { r(-2, 31, 5, 3, "#5c1410"); r(-1, 31, 3, 1, "#ffffff"); r(-1, 33, 3, 1, "#e05848"); } else { r(-4, 32, 9, 1, "#7c2418"); r(-5, 31, 1, 1, "#7c2418"); r(5, 31, 1, 1, "#7c2418"); r(-2, 33, 5, 1, "#e08870"); if (agiz === "gulus") r(-3, 32, 7, 1, "#ffffff"), r(-3, 33, 7, 1, "#7c2418"); }
  if (b.gozluk) { g.globalAlpha = 0.3; r(-8, 20, 7, 5, "#90f0ff"); r(3, 20, 7, 5, "#90f0ff"); g.globalAlpha = 1; for (const x of [-9, 2]) { r(x, 19, 9, 1, "#1c1420"); r(x, 25, 9, 1, "#1c1420"); r(x, 19, 1, 7, "#1c1420"); r(x + 8, 19, 1, 7, "#1c1420"); r(x + 2, 20, 1, 2, "#ffffff"); } r(-1, 21, 3, 1, "#1c1420"); r(-12, 21, 3, 1, "#1c1420"); r(11, 21, 2, 1, "#1c1420"); }
  const sacPik = (x, y) => r(x, y, 1, 1, x > 6 + (y % 3) ? hk : (x * 2 + y) % 9 === 0 ? hk : y < 9 && x < 1 && x > -8 && (x + y) % 4 ? ha : h);
  if (m === 0) { r(-12, 17, 2, 7, h); r(11, 17, 2, 7, hk); r(-5, 11, 6, 1, "#fff4e8"); r(-6, 12, 2, 1, "#fff4e8"); }
  else if (m === 7) {
    r(-12, 15, 2, 7, h); r(11, 15, 2, 7, hk);
    for (let y = -4; y < 11; y++) { const w = y < -3 ? 7 : y < -1 ? 10 : 11; for (let x = -w; x <= w; x++) r(x, y, 1, 1, y > 6 ? (x > 6 ? koyult(b.kravat, 0.7) : b.kravat) : x > 5 + esik(x + 30, y + 6) * 4 ? sk : x < -6 && x > -9 ? sa : s); }
    r(-3, -4, 7, 2, sk); r(-19, 11, 39, 3, s); r(-17, 11, 20, 1, sa); r(-18, 13, 37, 1, sk); r(-15, 14, 31, 1, koyult(sk, 0.6)); r(-9, 15, 19, 2, tk);
  } else {
    const cizgiY = (x) => ({ 1: 12 + (x + 11) * 0.28, 2: 11 + (Math.abs(x) % 4 < 2 ? 2 : 0), 3: 10 + Math.abs(x + 2) * 0.42, 4: 12 + (Math.abs(x) % 5 < 2 ? 1 : 0), 5: 15 + (x % 3 ? 0 : 1), 6: 10 + (x + 11) * 0.1 })[m];
    for (let x = -13; x <= 13; x++) { const e = Math.abs(x), bas = Math.round(4 + (e > 7 ? (e - 7) ** 1.5 * 0.55 : 0)), son = e > 10 ? 22 : e > 9 ? 18 : Math.min(cizgiY(x), 17); for (let y = bas; y <= son; y++) sacPik(x, y); }
    if (m === 2) for (let x = -11; x <= 11; x += 4) for (let i = 0; i < 6; i++) for (let j = 0; j <= Math.floor((6 - i) / 2); j++) sacPik(x + j + (x > 0 ? 1 : -1) * Math.floor(i / 3), 4 - i + (Math.abs(x) > 8 ? 3 : 0));
    if (m === 4) [[-10, 7], [-5, 3], [1, 2], [7, 4], [11, 9], [-12, 13], [12, 14], [-7, 9], [0, 8], [6, 9]].forEach(([x, y], i) => kure(g, 30 + x, 6 + y, 4, 4, [koyult(hk, 0.8), hk, h, ha], i, 0));
    if (m === 6) for (let y = -3; y < 6; y++) for (let x = -10 + Math.max(0, 1 - y); x <= 11 - Math.max(0, y > 2 ? 0 : 1 - y); x++) sacPik(x, y);
    if (m === 3) for (let y = 4; y < 11; y++) r(-2, y, 1, 1, hk);
    if (m === 1) for (let x = -9; x < 9; x += 3) cizgi(g, [30 + x, 6 + 6], [30 + x + 4, 6 + 12], hk);
  }
  cevrele(c); kap.set(a, c);
  return c;
}

const arkaKap = new Map();
function arka(w, h, renk, bolum) {
  const a = [w, h, renk, bolum].join("|"); if (arkaKap.has(a)) return arkaKap.get(a);
  if (arkaKap.size > 60) arkaKap.clear();
  const c = tuval(w, h), g = c.getContext("2d"), r = zar(9), dip = karis(bolum, "#1a1040", 0.55);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x += 1) kutu(g, x, y, 1, 1, y / h > esik(x, y) * 0.9 + 0.1 ? dip : "#120c2c");
  for (let i = 0; i < 14; i++) kutu(g, r() * w, r() * h * 0.4, 1, 1, "#8c80c8");
  for (let x = -4; x < w;) { const e = 9 + Math.floor(r() * 9), b = Math.round(Math.min(h, 150) * (0.38 + r() * 0.3)); kutu(g, x, h - b, e, b, "#0c0820"); kutu(g, x, h - b, e, 1, "#2c2058"); for (let i = 2; i < e - 2; i += 3) for (let j = 3; j < b; j += 4) if (r() < 0.45) kutu(g, x + i, h - b + j, 1, 2, r() < 0.7 ? "#ffc850" : "#58d8f0"); x += e + Math.floor(r() * 3); }
  isik(g, Math.round(w / 2), h - 34, Math.min(42, w), renk, 0.5);
  g.globalAlpha = 0.09; for (let i = 0; i < 3; i++) for (let y = 0; y < h; y++) kutu(g, w * 0.75 - y * 0.5 + i * 7, y, 4, 1, "#ffffff"); g.globalAlpha = 1;
  kutu(g, 0, 0, w, 1, karis(bolum, "#0c0820", 0.3)); kutu(g, w - 1, 0, 1, h, S);
  arkaKap.set(a, c);
  return c;
}

export function portre(g, w, h, b, durum, renk, bolum, t, kalan = 0) {
  g.drawImage(arka(w, h, renk, bolum), 0, 0);
  const goz = (t + b.kimlik.length * 700) % 4200 > 160, nefes = Math.floor(t / 1100) % 2;
  g.drawImage(yuz(b, goz, durum === "bekliyor" ? "soru" : durum === "bitti" ? "gulus" : ""), Math.round(w / 2 - 30), h - BOY + 1 + nefes);
  if (kalan) { const m = `+${kalan}`, e = genislik(m) + 7; kutu(g, 3, 3, e, 13, S); kutu(g, 4, 4, e - 2, 11, renk); yaz(g, m, 7, 6, "#0a0614"); }
}

class Oda extends Sokak {
  constructor(w, h, tur) {
    super();
    Object.assign(this, { w, h, sabit: [], canli: [], masalar: {}, isaretler: [], sular: [], fener: [], r: zar(5) });
    this.z = tuval(w, h); this.zg = this.z.getContext("2d");
    const [en, der] = { arsiv: [54, 40], kucuk: [52, 42] }[tur] || [84, 58];
    this.P = izdusum(Math.round(w / 2 - (en - der) / 2), h - Math.round((en + der) / 2) - 3, [1, 0.5], [-1, 0.5]);
    const g = this.zg, R = tur === "arsiv" ? "#c8a878" : "#ff48c8";
    g.drawImage(arka(w, h, R, R), 0, 0);
    karo(g, this.P, 0, 0, en, der, 0, tur === "arsiv" ? ["#6c4c34", "#5c3e2a", "#38241a"] : ["#4c3c7c", "#3e3068", "#241a44"], 12, this.r);
    this.camDuvar("y", 0, der, 0, 0, 40, R); this.camDuvar("x", 0, en, 0, 0, 40, R);
    if (tur === "arsiv") { this.dosyaDolabi(3, 3, 0, 2); this.koliler(18, 14, 0); }
    else if (tur === "kucuk") { this.hali(12, 18, 0, 32, 20, ["#28989c", "#e8f4e8", "#ff9058"], "kilim"); this.kanepe(12, 2, 0, 36, "#e8486c"); this.sehpa(19, 22, 0, 16, 11); this.bitki("pasa", 5, 30, 0, 0); this.kedi(43, 34, 0); }
    else {
      this.hali(16, 24, 0, 40, 26, ["#28989c", "#e8f4e8", "#ff9058"], "kilim");
      this.kanepe(5, 3, 0, 46, "#e8486c"); this.otomat(60, 3, 0); this.sehpa(24, 30, 0, 18, 12); this.bitki("deve", 9, 48, 0, 0); this.puf(66, 36, 0, "#ffd040"); this.kedi(56, 50, 0);
    }
    this.sabit.sort((a, b) => a.s - b.s);
  }
  ciz(g, t) {
    g.drawImage(this.z, 0, 0);
    const son = this.canli.map((c) => ({ s: c.s, ciz: () => c.ciz(g, t) })).sort((a, b) => a.s - b.s); let i = 0;
    for (const e of this.sabit) { while (i < son.length && son[i].s < e.s) son[i++].ciz(); g.drawImage(e.c, e.x, e.y); }
    while (i < son.length) son[i++].ciz();
    kutu(g, this.w - 1, 0, 1, this.h, S);
  }
}
const odalar = new Map();
export function oda(g, w, h, tur, t) { const a = [w, h, tur].join(); if (!odalar.has(a)) { if (odalar.size > 6) odalar.clear(); odalar.set(a, new Oda(w, h, tur)); } odalar.get(a).ciz(g, t); }

export function kafa(c, b, kat) {
  c.width = 30; c.height = 26; c.style.width = 30 * kat + "px"; c.style.height = 26 * kat + "px";
  const g = c.getContext("2d");
  kutu(g, 0, 0, 30, 26, S); kutu(g, 1, 1, 28, 24, "#3c3068"); kutu(g, 1, 1, 28, 1, "#5c5090");
  g.beginPath(); g.rect(1, 1, 28, 24); g.clip(); g.imageSmoothingEnabled = false; g.scale(2, 2);
  kisi(g, b, 7, 28, "gd", "dur", 0);
}
