import { S, tuval, kutu, cizgi, blok, yuzey, duvarX, duvarY, yapistir, silindir, esik, karis, zar, isik, izdusum, kure, kisi } from "./cizim.js";
import { cevrele, koyult } from "./kisi.js";
import { yaz, genislik } from "./yazi.js";
import { karo } from "./esyalar.js";
import { Sokak } from "./sokak.js";
import { masaustu } from "./masaustu.js";

export function cerceveAdresi(kat) {
  const c = tuval(20, 20), g = c.getContext("2d"), halka = (i, r) => { kutu(g, i, i, 20 - 2 * i, 1, r[0]); kutu(g, i, i, 1, 20 - 2 * i, r[0]); kutu(g, i, 19 - i, 20 - 2 * i, 1, r[1]); kutu(g, 19 - i, i, 1, 20 - 2 * i, r[1]); };
  halka(0, [S, S]); halka(1, ["#c8bcf4", "#5c5090"]); halka(2, ["#7c70b8", "#7c70b8"]); halka(3, ["#6c60a4", "#6c60a4"]); halka(4, ["#40366c", "#a89cdc"]); halka(5, [S, S]);
  for (const x of [0, 18]) for (const y of [0, 18]) g.clearRect(x, y, 2, 2);
  for (const [x, y] of [[1, 1], [18, 1], [1, 18], [18, 18]]) kutu(g, x, y, 1, 1, S);
  for (const x of [2, 16]) for (const y of [2, 16]) { kutu(g, x, y, 2, 2, "#ffd24a"); kutu(g, x + 1, y + 1, 1, 1, "#a87418"); }
  const d = tuval(20 * kat, 20 * kat), k = d.getContext("2d"); k.imageSmoothingEnabled = false; k.drawImage(c, 0, 0, d.width, d.height);
  return `url(${d.toDataURL()})`;
}

const EN = 64, BOY = 84, UZUN = 32, yuksel = (h) => Math.round(Math.max(0, Math.min(UZUN - 2, (h - 112) * 0.36))), kap = new Map();
function yuz(b, goz, agiz) {
  const a = [b.kimlik, goz, agiz].join("|"); if (kap.has(a)) return kap.get(a);
  if (kap.size > 200) kap.clear();
  const c = tuval(EN, BOY + UZUN), g = c.getContext("2d"), r = (x, y, w, h, k) => kutu(g, 30 + x, 6 + y, w, h, k), [t, tk] = b.ten, [s, sk, sa] = b.takim, h = b.sac, hk = koyult(h, 0.65), ha = karis(h, "#ffffff", 0.35), m = b.model, ta = karis(t, "#ffffff", 0.4), tk2 = koyult(tk, 0.72), skk = koyult(sk, 0.65);
  for (let y = 42; y < 78 + UZUN; y++) {
    const i = y - 42, sol = [8, 13, 17, 20, 22, 23, 24][i] ?? 25, sag = [9, 13, 16, 18, 19, 20][i] ?? 20;
    for (let x = -sol; x <= sag; x++) r(x, y, 1, 1, x > sag - 6 + esik(x + 30, y) * 5 ? sk : i < 3 && x < 1 && x > -sol + 3 ? sa : x < -sol + 2 ? sa : s);
  }
  for (let y = 50; y < 78 + UZUN; y++) { r(-15 + Math.min(3, Math.floor((y - 50) / 9)), y, 1, 1, sk); r(16, y, 1, 1, skk); }
  for (let y = 41; y < 60; y++) { const o = y - 41, sol = Math.round(-6 + o * 0.5), sag = Math.round(11 - o * 0.38); if (sag <= sol) break; r(sol, y, sag - sol, 1, "#ffffff"); r(6, y, Math.max(0, sag - 6), 1, "#d4d4e4"); r(sol - 4, y, 4, 1, s); r(sol - 1, y, 1, 1, sa); r(sag, y, 3, 1, sk); r(sag, y, 1, 1, skk); }
  r(2, 43, 5, 3, b.kravat); r(5, 43, 2, 3, koyult(b.kravat, 0.7)); for (let y = 46; y < 58; y++) { const w = y > 55 ? 2 : 3; r(3, y, w, 1, b.kravat); r(5, y, 1, 1, koyult(b.kravat, 0.7)); if (y % 4 === 1) r(3, y, 2, 1, karis(b.kravat, "#ffffff", 0.45)); }
  r(4, 60, 1, 1, skk); r(4, 64, 1, 1, skk); r(10, 53, 4, 1, "#ffffff"); r(11, 52, 2, 1, "#ffffff"); r(10, 54, 5, 1, skk);
  r(-4, 34, 11, 9, tk); r(-4, 38, 5, 5, t); r(-3, 36, 10, 2, tk2);

  const sol = (y) => [-5, -8, -9, -10][y - 10] ?? (y > 33 ? [-7, -5, -3, -1, 1][y - 34] : y > 28 ? [-9, -9, -8, -8, -7][y - 29] : -11);
  const sag = (y) => [6, 8, 9, 10, 10, 11, 11, 11, 11, 11, 10, 10, 10, 11, 11, 11, 11, 11, 10, 10, 10, 10, 10, 9, 9, 9, 8, 7, 5][y - 10];
  for (let y = 10; y <= 38; y++) for (let x = sol(y); x <= sag(y); x++) { const o = (x + 11) / 22 + (y > 33 ? 0.2 : 0); r(x, y, 1, 1, o > 0.95 ? tk2 : o > 0.8 + esik(x + 30, y) * 0.14 || (x < -5 && y > 28 && esik(x, y) < 0.6) ? tk : t); }
  r(-2, 13, 5, 1, ta); r(-3, 14, 3, 2, ta); r(-3, 26, 4, 2, karis(t, "#ff6048", 0.26)); r(9, 26, 2, 2, karis(tk, "#ff6048", 0.2));
  r(-10, 21, 4, 7, t); r(-10, 20, 3, 1, t); r(-9, 22, 2, 4, tk); r(-8, 23, 1, 2, tk2); r(-10, 28, 2, 1, tk); r(-6, 21, 1, 7, tk);
  if (goz) { r(-1, 21, 5, 3, "#ffffff"); r(8, 21, 3, 3, "#f0f0f8"); r(1, 21, 3, 3, "#20304c"); r(9, 21, 2, 3, "#20304c"); r(2, 22, 1, 2, S); r(10, 22, 1, 2, S); r(1, 21, 1, 1, "#ffffff"); r(9, 21, 1, 1, "#ffffff"); r(-1, 20, 5, 1, tk2); r(8, 20, 3, 1, tk2); r(0, 24, 4, 1, tk); }
  else { r(-1, 22, 5, 1, "#1c0c0c"); r(8, 22, 3, 1, "#1c0c0c"); }
  const k = agiz === "soru" ? 1 : 0; r(-2, 18 - k, 6, 1, h === "#e4e4ec" ? "#a0a0b0" : hk); r(-1, 17 - k, 4, 1, hk); r(8, 18 - 2 * k, 4, 1, hk); r(8, 17 - 2 * k, 3, 1, hk);
  r(6, 20, 1, 5, ta); r(7, 21, 1, 5, tk); r(6, 25, 3, 2, t); r(8, 24, 1, 3, tk); r(5, 27, 4, 1, tk2);
  if (b.sakal === 1) for (let y = 22; y <= 40; y++) { const u = y > 38 ? 1 + (y - 38) : sol(y), v = y > 38 ? 6 - (y - 38) * 2 : sag(y); for (let x = u; x <= v; x++) if (y < 28 ? x > -7 && x < -4 : (y > 28 && !(x > 1 && x < 8 && y > 30 && y < 34)) || x < -5) r(x, y, 1, 1, x > 7 || (x * 3 + y * 5) % 7 === 0 ? hk : (x + y) % 5 === 0 ? ha : h); }
  if (b.sakal === 2) { r(1, 29, 9, 1, h); r(0, 30, 11, 1, h); r(7, 30, 4, 1, hk); r(-1, 31, 2, 1, h); r(9, 31, 2, 1, hk); }
  if (agiz === "soru") { r(3, 31, 4, 3, "#5c1410"); r(4, 31, 3, 1, "#ffffff"); r(4, 33, 2, 1, "#e05848"); } else { r(1, 32, 8, 1, "#7c2418"); r(0, 31, 1, 1, "#7c2418"); r(9, 31, 1, 1, "#7c2418"); r(3, 33, 5, 1, "#e08870"); if (agiz === "gulus") r(2, 32, 7, 1, "#ffffff"), r(2, 33, 6, 1, "#7c2418"); }
  if (b.gozluk) { g.globalAlpha = 0.3; r(-2, 20, 7, 5, "#90f0ff"); r(8, 20, 4, 5, "#90f0ff"); g.globalAlpha = 1; for (const [x, w] of [[-3, 9], [7, 5]]) { r(x, 19, w, 1, "#1c1420"); r(x, 25, w, 1, "#1c1420"); r(x, 19, 1, 7, "#1c1420"); r(x + w - 1, 19, 1, 7, "#1c1420"); r(x + 2, 20, 1, 2, "#ffffff"); } r(5, 21, 3, 1, "#1c1420"); r(-9, 21, 7, 1, "#1c1420"); }
  const sacPik = (x, y) => r(x, y, 1, 1, x < -11 || x > 8 + (y % 3) || (x * 2 + y) % 9 === 0 ? hk : y < 9 && x < 5 && x > -5 && (x + y) % 4 ? ha : h);
  if (m === 0) { for (let y = 17; y < 29; y++) for (let x = -13; x < -9; x++) if (x > -13 || (y > 18 && y < 27)) if (x < -10 || y < 20) r(x, y, 1, 1, (x + y) % 4 ? h : hk); r(-1, 11, 6, 1, "#fff4e8"); r(-2, 12, 2, 1, "#fff4e8"); }
  else if (m === 7) {
    for (let y = 14; y < 28; y++) for (let x = -13; x < -9; x++) if (x < -10 || y < 20) r(x, y, 1, 1, (x + y) % 4 ? h : hk); r(-7, 15, 2, 7, h);
    for (let y = -4; y < 11; y++) { const i = y < -3 ? 4 : y < -1 ? 2 : 0; for (let x = -12 + i; x <= 11 - i; x++) r(x, y, 1, 1, y > 6 ? (x > 6 ? koyult(b.kravat, 0.7) : b.kravat) : x > 5 + esik(x + 30, y + 6) * 4 ? sk : x < -5 && x > -9 ? sa : s); }
    r(0, -4, 7, 2, sk); r(-17, 10, 34, 2, s); r(-16, 12, 36, 2, s); r(-16, 10, 18, 1, sa); r(-14, 13, 34, 1, sk); r(-9, 14, 26, 1, skk); r(-6, 15, 16, 2, tk);
  } else {
    const cizgiY = (x) => ({ 1: 12 + (x + 9) * 0.26, 2: 11 + (Math.abs(x) % 4 < 2 ? 2 : 0), 3: 10 + Math.abs(x - 3) * 0.42, 4: 12 + (Math.abs(x) % 5 < 2 ? 1 : 0), 5: 15 + (x % 3 ? 0 : 1), 6: 10 + (x + 9) * 0.1 })[m];
    for (let x = -14; x <= 12; x++) { const e = Math.abs(x + 1), bas = Math.round(4 + (e > 7 ? (e - 7) ** 1.5 * 0.5 : 0)), son = x < -12 ? 24 : x < -10 ? 29 : x < -7 ? 19 : x < -4 ? 22 : x > 10 ? 17 : Math.min(cizgiY(x), 17); for (let y = bas; y <= son; y++) sacPik(x, y); }
    if (m === 2) for (let x = -10; x <= 12; x += 4) for (let i = 0; i < 6; i++) for (let j = 0; j <= Math.floor((6 - i) / 2); j++) sacPik(x + j + Math.floor(i / 3), 4 - i + (Math.abs(x - 1) > 8 ? 3 : 0));
    if (m === 4) [[-12, 8], [-7, 4], [-1, 2], [6, 3], [11, 8], [-13, 14], [12, 13], [-9, 10], [0, 8], [6, 9], [-13, 20], [-12, 25]].forEach(([x, y], i) => kure(g, 30 + x, 6 + y, 4, 4, [koyult(hk, 0.8), hk, h, ha], i, 0));
    if (m === 6) for (let y = -3; y < 6; y++) for (let x = -9 + Math.max(0, 1 - y); x <= 13 - Math.max(0, y > 2 ? 0 : 1 - y); x++) sacPik(x, y);
    if (m === 3) for (let y = 4; y < 11; y++) r(3, y, 1, 1, hk);
    if (m === 1) for (let x = -8; x < 9; x += 3) cizgi(g, [30 + x, 6 + 6], [30 + x + 4, 6 + 12], hk);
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

const ofisKap = new Map();
function ofis(w, h, renk, bolum) {
  const a = [w, h, renk, bolum].join("|"); if (ofisKap.has(a)) return ofisKap.get(a);
  if (ofisKap.size > 60) ofisKap.clear();
  const c = tuval(w, h), g = c.getContext("2d"), r = zar(31), cx = Math.round(w * 0.5) - 6, taban = h - 30 - yuksel(h), P = izdusum(cx, taban, [1, 0.5], [-1, 0.5]), Z = Math.max(82, Math.min(taban - 6, 140)), U = w, pb = Math.round(40 + (Z - 82) * 0.7);
  const acik = karis(bolum, "#2c2450", 0.62), orta = karis(bolum, "#1c1638", 0.74), koyu = karis(bolum, "#120c2c", 0.82), cizgiR = karis(bolum, "#ffffff", 0.35);
  g.drawImage(arka(w, Math.max(40, h - 82 - yuksel(h)), renk, bolum), 0, 0);
  yuzey(g, P, 0, 0, 0, U, U, "#4c3420", "#5c4028", 0.5);
  duvarX(g, P, 0, U, 0, 0, Z, acik, karis(acik, "#ffffff", 0.06), 0.4); duvarX(g, P, 0, U, 0, 0, 22, koyult(acik, 0.72)); duvarX(g, P, 0, U, 0, 22, 2, cizgiR);
  duvarY(g, P, 0, U, 0, 0, Z, orta, koyu, 0.5); duvarY(g, P, 0, U, 0, 0, 22, koyu); duvarY(g, P, 0, U, 0, 22, 2, karis(bolum, "#120c2c", 0.35));
  for (let i = 8; i < U; i += 10) { duvarX(g, P, i, 1, 0, 0, 22, koyult(acik, 0.55)); duvarY(g, P, i, 1, 0, 0, 22, koyult(koyu, 0.7)); }
  const PE = 20, pen = tuval(PE, pb), k = pen.getContext("2d");
  kutu(k, 0, 0, PE, pb, "#0c0820"); for (let y = 0; y < pb; y++) for (let x = 0; x < PE; x++) if (y / pb > esik(x, y) * 0.8 + 0.25) kutu(k, x, y, 1, 1, "#3c2068");
  for (let x = 0; x < PE;) { const e = 5 + Math.floor(r() * 5), b = Math.round(pb * (0.3 + r() * 0.45)); kutu(k, x, pb - b, e, b, "#07041a"); kutu(k, x, pb - b, e, 1, "#4c3c88"); for (let i = 1; i < e - 1; i += 2) for (let j = 3; j < b; j += 3) if (r() < 0.5) kutu(k, x + i, pb - b + j, 1, 2, r() < 0.7 ? "#ffc850" : "#58d8f0"); x += e + 1; }
  kutu(k, 12, 4, 4, 4, "#fff4d0"); kutu(k, 11, 5, 1, 2, "#fff4d0"); kutu(k, 16, 5, 1, 2, "#d8c8a0");
  kutu(k, 0, 0, PE, 2, "#e8e0ff"); kutu(k, 0, pb - 2, PE, 2, "#a89cdc"); for (const x of [0, 9, PE - 2]) kutu(k, x, 0, 2, pb, "#c8bcf4"); kutu(k, 0, Math.round(pb / 2) - 2, PE, 1, "#8c80c0"); for (let i = 0; i < 4; i++) kutu(k, 2, 3 + i * 2, PE - 4, 1, "#d8d0f4");
  yapistir(g, P, pen, "y", cx, 0, Z - 8);
  const raf = (x, z, en) => { blok(g, P, x, 0, z, en, 6, 2, ["#c88c50", "#985c2c", "#643818"]); };
  const cilt = ["#ff5048", "#ffd24a", "#40c8d8", "#ff70c0", "#70d060", "#f4ecd8", "#8878f0"];
  for (const [z, bas] of [[58, 0], ...(Z > 104 ? [[77, 3]] : [])]) {
    raf(14, z, 28);
    for (let x = 15 + bas, i = 0; x < 33 - bas; i++) { const e = 3, b = 9 + Math.floor(r() * 4), q = cilt[Math.floor(r() * 7)]; if (r() < 0.86) blok(g, P, x, 0, z + 2, e, 5, b, [karis(q, "#ffffff", 0.4), q, koyult(q, 0.6)], null, koyult(q, 0.35)); x += e; }
  }
  { const [x, y] = P(41, 2, 60); kutu(g, x - 1, y - 10, 3, 2, "#ffd24a"); kutu(g, x - 3, y - 8, 7, 5, "#ffd24a"); kutu(g, x - 3, y - 8, 2, 4, "#fff4c0"); kutu(g, x, y - 4, 1, 3, "#a87418"); kutu(g, x - 2, y - 1, 5, 2, "#a87418"); }
  if (Z > 118) {
    const m = P(25, 0, 107);
    for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const n = Math.hypot(i, j); if (n < 8.6) kutu(g, m[0] + i, m[1] + j + Math.round(i / 2), 1, 1, n > 7.5 ? S : n > 5.8 ? bolum : n > 4.9 && (i === 0 || j === 0) ? "#1c1420" : "#fff4dc"); }
    kutu(g, m[0], m[1] - 4, 1, 5, "#1c1420"); for (let i = 1; i < 4; i++) kutu(g, m[0] + i, m[1] + Math.round(i / 2), 1, 1, "#e83048");
  }
  duvarX(g, P, 0, U, 0, Z, 3, cizgiR); duvarY(g, P, 0, U, 0, Z, 3, bolum); cizgi(g, P(0, 0, 0), P(0, 0, Z), koyult(koyu, 0.6)); yuzey(g, P, -3, -3, Z + 3, U, 3, karis(bolum, "#ffffff", 0.55)); yuzey(g, P, -3, -3, Z + 3, 3, U, karis(bolum, "#ffffff", 0.45));
  if (h > 140) {
    const x = cx - 4, y = Math.max(20, taban - 108);
    kutu(g, x, 0, 1, y, S);
    for (let i = 0; i < 7; i++) { const n = 2 + Math.round(i * 1.2); kutu(g, x - n - 1, y + i, 2 * n + 3, 1, S); kutu(g, x - n, y + i, 2 * n + 1, 1, bolum); kutu(g, x - n, y + i, Math.max(1, n - 1), 1, karis(bolum, "#ffffff", 0.45)); kutu(g, x + n - 1, y + i, 2, 1, koyult(bolum, 0.6)); }
    kutu(g, x - 1, y - 1, 3, 1, "#ffd24a"); kutu(g, x - 10, y + 7, 21, 1, S); kutu(g, x - 6, y + 7, 13, 2, "#fff8d8"); kutu(g, x - 4, y + 9, 9, 1, "#ffe8a0");
  }
  kutu(g, w - 1, 0, 1, h, S);
  ofisKap.set(a, c);
  return c;
}

const masaP = (w, h) => izdusum(Math.round(w * 0.5) - 6, h - 17 - yuksel(h), [1, 0.5], [-1, 0.5]);
const masaKap = new Map();
function masa(w, h, durum, renk, bolum, esya) {
  const a = [w, h, durum, renk, bolum, esya].join("|"); if (masaKap.has(a)) return masaKap.get(a);
  if (masaKap.size > 60) masaKap.clear();
  const c = tuval(w, h), g = c.getContext("2d"), P = masaP(w, h), calis = durum === "calisiyor" || durum === "arkada", K = 12;
  yuzey(g, P, K, -w, 0, 2 * w, 3 * w, "#b87438", "#c88448", 0.45);
  for (let i = 0; i < 9; i++) cizgi(g, P(K + 5 + i * 6, -50 + ((i * 37) % 50), 0), P(K + 5 + i * 6, -12 + ((i * 29) % 50), 0), "#a0602c");
  if (h > 158) { blok(g, P, K + 27, 0, 0, 10, 12, 2, ["#fff4dc", "#d8c8a0", "#a89870"]); blok(g, P, K + 28, 1, 2, 10, 12, 1, ["#ffffff", "#e0d4b0", "#b0a480"]); for (let i = 0; i < 3; i++) cizgi(g, P(K + 31 + i * 2, 3, 3), P(K + 31 + i * 2, i === 2 ? 7 : 11, 3), "#a89cb8"); }
  if (h > 166) { const [x, y] = P(K + 20, 34, 0); g.globalAlpha = 0.3; kutu(g, x - 4, y + 2, 11, 2, S); g.globalAlpha = 1; silindir(g, x, y, 5, 8, [karis(bolum, "#ffffff", 0.4), bolum, koyult(bolum, 0.6)], karis(bolum, "#ffffff", 0.7), "#3c2010"); kutu(g, x + 5, y - 6, 3, 1, bolum); kutu(g, x + 7, y - 6, 1, 4, bolum); kutu(g, x + 5, y - 2, 3, 1, koyult(bolum, 0.7)); }
  cizgi(g, P(K - 1, -w, 0), P(K - 1, w, 0), S); cizgi(g, P(K, -w, 0), P(K, w, 0), "#f0b878"); cizgi(g, P(K + 1, -w, 0), P(K + 1, w, 0), "#d89858");
  if (esya) { const [x, y] = P(K + 4, -28, 0); g.globalAlpha = 0.35; kutu(g, x - 5, y - 1, 12, 3, S); g.globalAlpha = 1; masaustu(g, esya, false, x, y); }
  if (calis) {
    yuzey(g, P, K + 3, -9, 0, 16, 25, "#8c5426");
    blok(g, P, K + 2, -10, 0, 12, 24, 1, ["#c8c8d8", "#9898ac", "#686880"]); blok(g, P, K + 13, -10, 1, 1, 24, 15, ["#f4f4ff", "#a8a8bc", "#8c8ca4"]);
    const [x, y] = P(K + 14, 2, 9); for (const [i, j, n] of [[-2, -1, 5], [-1, -2, 3], [-1, 0, 3], [0, 1, 1], [0, -3, 1]]) kutu(g, x + i, y + j, n, 1, renk);
  } else if (durum === "bosta") { blok(g, P, K + 3, -14, 0, 14, 22, 2, ["#b8b8cc", "#8c8ca4", "#606078"], "#e8e8f4"); }
  masaKap.set(a, c);
  return c;
}
const kagitKap = new Map();
function kagit(b, durum, renk) {
  const a = b.kimlik + durum; if (kagitKap.has(a)) return kagitKap.get(a);
  if (kagitKap.size > 60) kagitKap.clear();
  const c = tuval(40, 46), g = c.getContext("2d"), kol = tuval(40, 46), q = kol.getContext("2d"), y = tuval(20, 26), k = y.getContext("2d"), [t, tk] = b.ten, [s, sk, sa] = b.takim, P = izdusum(14, 8, [1, 0.25], [-1, 0.25]);
  kutu(k, 0, 0, 20, 26, "#fff4dc"); kutu(k, 0, 0, 20, 4, renk); kutu(k, 0, 0, 20, 1, karis(renk, "#ffffff", 0.5)); kutu(k, 18, 4, 2, 22, "#dccca8"); kutu(k, 0, 25, 20, 1, "#c8b48c"); kutu(k, 0, 4, 1, 21, "#c8b48c");
  if (durum === "bekliyor") { const r = "#d83060"; kutu(k, 7, 7, 6, 2, r); kutu(k, 5, 8, 3, 3, r); kutu(k, 12, 8, 3, 5, r); kutu(k, 9, 12, 4, 2, r); kutu(k, 9, 13, 2, 4, r); kutu(k, 9, 19, 2, 3, r); }
  else { for (let i = 0; i < 4; i++) kutu(k, 4 + i, 12 + i, 2, 3, "#189858"); for (let i = 0; i < 8; i++) kutu(k, 8 + i, 15 - i, 2, 3, "#189858"); for (const j of [20, 22]) kutu(k, 3, j, j === 20 ? 13 : 9, 1, "#a89c88"); }
  kutu(q, 9, 31, 7, 14, s); kutu(q, 9, 31, 1, 14, sa); kutu(q, 14, 31, 2, 14, sk);
  kutu(q, 9, 29, 7, 2, "#ffffff"); kutu(q, 14, 29, 2, 2, "#d4d4e4"); kutu(q, 9, 23, 6, 6, t); kutu(q, 9, 23, 5, 1, karis(t, "#ffffff", 0.4)); kutu(q, 9, 28, 6, 1, tk);
  yapistir(g, P, y, "x", 0, 0, 0);
  cevrele(c); cevrele(kol);
  kutu(g, 13, 23, 6, 1, tk); kutu(g, 13, 24, 5, 3, tk); kutu(g, 13, 24, 5, 2, t); kutu(g, 14, 24, 3, 1, karis(t, "#ffffff", 0.4)); kutu(g, 18, 24, 1, 3, tk);
  kagitKap.set(a, [kol, c]);
  return [kol, c];
}

export function portre(g, w, h, b, durum, renk, bolum, t, kalan = 0, esya = null) {
  g.drawImage(ofis(w, h, renk, bolum), 0, 0);
  const calis = durum === "calisiyor" || durum === "arkada", uyku = durum === "bosta", goz = !uyku && (t + b.kimlik.length * 700) % 4200 > 160, nefes = Math.floor(t / 1100) % 2, X = Math.round(w * 0.42) - 32, Y = h - BOY + 2 + nefes - yuksel(h), P = masaP(w, h);
  for (const [i, j, e, u, r] of [[2, 45, 40, 50, S], [3, 44, 38, 50, S], [3, 45, 38, 50, "#2c2844"], [4, 45, 36, 1, "#6c6498"], [3, 46, 2, 50, "#4c4478"]]) kutu(g, X + i, Y + j, e, u, r);
  g.drawImage(yuz(b, goz, durum === "bekliyor" ? "soru" : durum === "bitti" ? "gulus" : ""), X, Y);
  const el = durum === "bekliyor" || durum === "bitti" ? kagit(b, durum, renk) : null, ex = X + 34, ey = h - 44 - yuksel(h);
  if (el) g.drawImage(el[0], ex, ey);
  g.drawImage(masa(w, h, durum, renk, bolum, esya), 0, 0);
  if (el) g.drawImage(el[1], ex, ey);
  if (uyku) for (let i = 0; i < 3; i++) { const f = (t / 2600 + i / 3) % 1; const x = X + 47 + Math.round(f * 14 + Math.sin(f * 7) * 2), y = Y + 26 - Math.round(f * 8); g.globalAlpha = Math.min(1, (1 - f) * 3); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) yaz(g, i % 2 ? "z" : "Z", x + a, y + b, S); yaz(g, i % 2 ? "z" : "Z", x, y, "#ffffff"); } g.globalAlpha = 1;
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
