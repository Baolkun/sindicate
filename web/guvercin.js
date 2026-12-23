import { S, tuval, kutu, esik, karis, zar, kure } from "./cizim.js";
import { cevrele } from "./kisi.js";
import { yaz, genislik } from "./yazi.js";

const EN = 46, BOY = 38, kareler = new Map(), RENKLER = { yolda: "#ff8cd0", sirada: "#74bdff", ulasti: "#4ff0b0", donuyor: "#ff6b93" };

export function mektup(g, x, y) {
  kutu(g, x - 1, y - 1, 15, 11, S); kutu(g, x, y, 13, 9, "#fff0c8"); kutu(g, x, y + 8, 13, 1, "#c8a468");
  for (let i = 0; i < 6; i++) { kutu(g, x + i, y + i * 0.7, 1, 1, "#b08850"); kutu(g, x + 12 - i, y + i * 0.7, 1, 1, "#b08850"); }
  kutu(g, x + 5, y + 3, 3, 3, "#ff2c9c"); kutu(g, x + 5, y + 3, 1, 1, "#ffb0dc");
}

function kus(poz, yuklu) {
  const ad = poz + yuklu; if (kareler.has(ad)) return kareler.get(ad);
  const c = tuval(EN, BOY), g = c.getContext("2d"), r = (x, y, w, h, k) => kutu(g, x, y, w, h, k), M = ["#40486c", "#6c7cac", "#98a8d4", "#ccd8f4"], tunek = poz >= 4, e = poz === 5 ? 1 : 0;
  for (let i = 0; i < 9; i++) r(3 + i, 21 + (tunek ? 3 : 0) - i * 0.2, 1, 4 - (i < 2 ? 1 : 0), i % 3 === 2 ? "#40486c" : "#5c6894");
  kure(g, 17, 21, 9, 5, M, 3, 0.1);
  if (tunek) for (const x of [15, 19]) { r(x, 27, 1, 4, "#ff9c40"); r(x - 1, 30, 4, 1, "#ff9c40"); }
  for (let i = 0; i < 6; i++) r(22 + i * 0.6, 19 - i + e, 5, 3, i > 3 ? "#8898c8" : esik(i, i) > 0.5 ? "#40d8c0" : "#d858b0");
  kure(g, 28, 13 + e, 4, 4, M, 1, 0);
  r(32, 13 + e, 4, 2, "#ffb040"); r(32, 15 + e, 3, 1, "#c87020"); r(29, 11 + e, 3, 3, "#ffffff"); r(30, 12 + e, 2, 2, "#1c0c0c");
  r(20, 10 + e, 17, 1, "#4a3c86"); r(21, 9 + e, 15, 1, "#7c6cc4"); r(21, 11 + e, 4, 1, "#2c2256"); r(24, 5 + e, 9, 4, "#4a3c86"); r(24, 5 + e, 3, 3, "#8c7cd4"); r(25, 4 + e, 3, 1, "#7c6cc4"); r(30, 4 + e, 2, 1, "#4a3c86"); r(31, 5 + e, 2, 3, "#2c2256"); r(24, 7 + e, 9, 2, "#ff48b8"); r(31, 7 + e, 2, 2, "#a81c78");
  const kanat = tunek ? [[9, 19, 13], [8, 20, 15], [7, 21, 15], [6, 22, 14], [6, 23, 11], [7, 24, 7]] : [
    [[7, 4, 4], [7, 5, 6], [8, 6, 6], [8, 7, 7], [9, 8, 7], [9, 9, 8], [10, 10, 8], [10, 11, 9], [11, 12, 9], [11, 13, 9], [12, 14, 9], [12, 15, 9], [13, 16, 8], [13, 17, 8], [14, 18, 7]],
    [[2, 13, 7], [3, 14, 11], [5, 15, 13], [7, 16, 14], [9, 17, 13], [11, 18, 11], [13, 19, 8]],
    [[13, 19, 9], [12, 20, 10], [11, 21, 10], [10, 22, 10], [9, 23, 10], [8, 24, 9], [8, 25, 8], [7, 26, 7], [7, 27, 6], [6, 28, 5], [6, 29, 4], [6, 30, 3]],
    [[2, 13, 7], [3, 14, 11], [5, 15, 13], [7, 16, 14], [9, 17, 13], [11, 18, 11], [13, 19, 8]],
  ][poz];
  kanat.forEach(([x, y, w], i) => { r(x - 1, y, w + 2, 1, "#20284c"); r(x, y, w, 1, i % 3 === 1 ? "#a8b8e0" : "#8494c4"); r(x, y, Math.max(1, w * 0.3), 1, "#4c5884"); });
  cevrele(c);
  if (yuklu) { r(34, 15 + e, 1, 3, "#ffd24a"); mektup(g, 30, 18 + e); }
  kareler.set(ad, c);
  return c;
}

function kusCiz(g, x, y, sol, poz, yuklu) {
  const c = kus(poz, yuklu ? 1 : 0); x = Math.round(x); y = Math.round(y);
  if (!sol) return g.drawImage(c, x - 20, y - 20);
  g.save(); g.translate(x + 20, y - 20); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore();
}

function balon(g, metin, renk, x, y, W, tik) {
  const w = genislik(metin) + (tik ? 21 : 11); x = Math.round(Math.max(3, Math.min(W - w - 3, x - w / 2))); y = Math.round(y);
  kutu(g, x - 1, y - 1, w + 2, 17, S); kutu(g, x, y, w, 15, karis(renk, "#080412", 0.82)); kutu(g, x, y, w, 1, renk); kutu(g, x, y + 14, w, 1, karis(renk, "#080412", 0.5));
  if (tik) [[0, 3], [1, 4], [2, 5], [3, 4], [4, 3], [5, 2], [6, 1]].forEach(([a, b]) => kutu(g, x + 5 + a, y + 3 + b, 1, 2, "#ffffff"));
  yaz(g, metin, x + (tik ? 16 : 6), y + 4, renk);
}

export class Guvercin {
  constructor(id, x, y) { Object.assign(this, { id, x, y, bas: [x, y], hal: "yolda", yas: 0, aci: Math.PI, iz: [], sol: false, izSure: 0, teslim: -1, hiz: 0.05 }); }

  hedef(kisi, kutusu, W) {
    if (this.hal === "donuyor") return this.bas;
    if (this.teslim > 700) return [this.cikis, -60];
    const [x, y] = kisi, ust = kutusu ? kutusu[1] : y - 14;
    if (this.hal === "ulasti") return [Math.max(26, x - 30), Math.max(30, y - 4)];
    if (this.hal === "sirada") return kutusu ? [kutusu[0] + kutusu[2] - 14, ust - 11] : [x, y - 24];
    return [x + Math.cos(this.aci) * 46, Math.max(28, ust - 18) + Math.sin(this.aci) * 12];
  }

  ciz(g, dt, kisi, kutusu, W, sakin) {
    this.yas += dt;
    if (this.hal === "yolda") this.aci += dt * 0.0021;
    const [hx, hy] = this.hedef(kisi, kutusu, W), dx = hx - this.x, dy = hy - this.y, u = Math.hypot(dx, dy);
    this.hiz = Math.min(0.24, this.hiz + dt * 0.0003);
    const k = sakin ? u : Math.min(u, Math.max(Math.min(u * 0.012, 1) * this.hiz * dt, Math.min(u, 0.02 * dt)));
    if (u > 0.01) { this.x += (dx / u) * k; this.y += (dy / u) * k; }
    if (Math.abs(dx) > 3) this.sol = dx < 0;
    const konuk = this.hal === "sirada" && u < 3, vardi = u < 5;
    if (this.hal === "ulasti" && this.teslim < 0 && vardi) { this.teslim = 0; this.dusus = [this.x + (this.sol ? -14 : 14), this.y + 2]; this.cikis = this.x + (this.x > W / 2 ? -160 : 160); this.birak?.(); }
    if (this.teslim >= 0) this.teslim += dt;
    this.izSure += dt;
    if (this.izSure > 55 && !konuk && k > 0.4) { this.izSure = 0; this.iz.push([this.x - (this.sol ? -12 : 12), this.y + 4, this.yas]); }
    this.iz = this.iz.filter((p) => this.yas - p[2] < 900);
    this.iz.forEach(([x, y, z], i) => { g.globalAlpha = 1 - (this.yas - z) / 900; kutu(g, x, y, i % 2 ? 2 : 1, i % 2 ? 2 : 1, i % 3 ? "#ff48b8" : "#40f0e0"); });
    g.globalAlpha = 1;
    const poz = konuk ? 4 + (Math.floor(this.yas / 420) % 5 === 0 ? 1 : 0) : Math.floor(this.yas / (this.hal === "ulasti" ? 60 : 85)) % 4;
    if (!(this.hal === "donuyor" && vardi)) kusCiz(g, this.x, this.y + (konuk ? 0 : [2, 0, -2, 0][poz]), this.sol, poz, this.teslim < 0);
    const [bx, by] = kisi;
    if (this.teslim >= 0) {
      const o = Math.min(1, this.teslim / 480), renk = RENKLER.ulasti;
      if (o < 1) mektup(g, Math.round(this.dusus[0] + (bx - this.dusus[0]) * o - 6), Math.round(this.dusus[1] + (by + 8 - this.dusus[1]) * o - Math.sin(o * Math.PI) * 16));
      else if (this.teslim < 1300) { const f = (this.teslim - 480) / 820; g.globalAlpha = 1 - f; for (let i = 0; i < 14; i++) { const a = i * 0.449, m = (10 + (i % 3) * 7) * Math.sqrt(f); kutu(g, bx + Math.cos(a) * m * 1.4, by + 8 + Math.sin(a) * m, 2, 2, ["#ff48b8", "#4ff0b0", "#ffd24a"][i % 3]); } g.globalAlpha = 1; }
      if (o === 1 && this.teslim < 5200) { const ust = kutusu ? kutusu[1] - 20 : by - 22; balon(g, "got your message", renk, bx, ust < 3 ? by + 34 : ust, W, true); }
    } else if (konuk) balon(g, "will read it when free", RENKLER.sirada, this.x - 30, this.y - 40 < 3 ? this.y + 16 : this.y - 40, W);
    return !(this.teslim > 5200 || (this.hal === "donuyor" && vardi));
  }
}

const sehirler = new Map();
function sira(w, h, tohum, renk, isikli) {
  const ad = [w, h, tohum].join(); if (sehirler.has(ad)) return sehirler.get(ad);
  if (sehirler.size > 8) sehirler.clear();
  const c = tuval(w, h), g = c.getContext("2d"), r = zar(tohum);
  for (let x = 0; x < w;) { const e = Math.min(w - x, 11 + Math.floor(r() * 12)), b = Math.round(h * (0.3 + r() * 0.62)); kutu(g, x, h - b, e, b, renk); kutu(g, x, h - b, e, 1, karis(renk, "#a890ff", 0.35)); if (isikli) for (let i = 2; i < e - 2; i += 4) for (let j = 3; j < b; j += 4) if (r() < 0.45) kutu(g, x + i, h - b + j, 2, 2, r() < 0.3 ? "#40f0e0" : r() < 0.4 ? "#ff48b8" : "#ffcc40"); x += e; }
  sehirler.set(ad, c);
  return c;
}

export function yolculuk(g, w, h, t) {
  const G = ["#0e0828", "#24104e", "#54186c", "#a02880"];
  if (g.zeminAd !== w + "x" + h) { g.zeminAd = w + "x" + h; g.zemin = tuval(w, h); const z = g.zemin.getContext("2d"); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = (y / h) * 2.9, i = Math.floor(v); kutu(z, x, y, 1, 1, G[i + (v - i > esik(x, y) ? 1 : 0)]); } for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) if (i * i + j * j < 50) kutu(z, w - 24 + i, 13 + j, 1, 1, i * i + j * j > 36 ? "#ff8cc0" : "#ffe0b8"); }
  g.drawImage(g.zemin, 0, 0);
  for (const [c, v] of [[sira(w, h * 0.6, 5, "#2c1858", false), 0.012], [sira(w, h * 0.46, 9, "#0c0722", true), 0.034]]) { const k = Math.round(t * v) % w; g.drawImage(c, -k, h - c.height); g.drawImage(c, w - k, h - c.height); }
  const poz = Math.floor(t / 85) % 4, x = Math.round(w * 0.42 + Math.sin(t / 900) * w * 0.07), y = Math.round(h * 0.5 + Math.sin(t / 620) * 3 + [1, 0, -1, 0][poz]);
  for (let i = 0; i < 7; i++) { g.globalAlpha = 0.9 - i * 0.12; kutu(g, x - 22 - i * 9 - (Math.floor(t / 40) % 9), y + 3 + Math.sin(t / 620 - i * 0.4) * 2, i % 2 ? 4 : 2, 1, i % 3 ? "#ff48b8" : "#40f0e0"); }
  g.globalAlpha = 1;
  kusCiz(g, x, y, false, poz, true);
}
