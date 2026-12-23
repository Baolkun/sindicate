import { S, tuval, kutu, cokgen, cizgi, blok, yuzey, duvarX, duvarY, yapistir, neon, zar, esik, kure, silindir, isik, karis, bitkiResmi, izdusum, konturlu, disk3, boru, donel, ayaklar } from "./cizim.js";
import { koyult, karma } from "./kisi.js";
import { genislik, yaz } from "./yazi.js";

export const AHSAP = ["#e89058", "#9c4a20", "#6c2c10"], CEVIZ = ["#a8643c", "#6c341c", "#48200e"], METAL = ["#c4c4d0", "#80808e", "#56566a"], KOYU = ["#585868", "#363644", "#242432"], BEYAZ = ["#ffffff", "#d0d0dc", "#a0a0b4"], KITAP = ["#e8401c", "#28b8a8", "#ffb020", "#4a58ff", "#a048d8", "#48b838", "#ff60b0", "#f0f0f8"];
const uc = (r) => [r, koyult(r, 0.66), koyult(r, 0.42)];
const nokta = (g, p, r, w = 1, h = 1) => kutu(g, p[0], p[1], w, h, r);

export function kameraCiz(g, P, x, y, z, arka) {
  konturlu(g, (k) => {
    const b = (a, c, e, w, d, h, r, p) => blok(k, P, x + a, y + c, z + e, w, d, h, r, p, null), mercek = (a, e, f) => boru(k, P, "x", x + 2, z + 18, 2.4, y + a, y + e, ["#d0d4e8", "#8c90ac", "#50546c"], f), G = ["#e8ecf8", "#b0b4c8", "#747890"];
    ayaklar(k, P, x, y, z, 14, 7, ["#a0a0b8", "#58586c"]); b(-1, -1, 13, 2, 2, 2, uc("#8888a4")); if (arka) mercek(-6, -2);
    b(-4, -2, 15, 11, 4, 5, ["#585870", "#3c3c50", "#28283a"]); b(-4, -2, 20, 11, 4, 2, G, "#ffffff"); b(0, -2, 22, 4, 3, 2, G, "#ffffff"); b(-3, -1, 22, 2, 2, 1, uc("#ff5048"));
    if (arka) { duvarX(k, P, x - 2, 7, y + 2, z + 16, 3, "#60d8ff"); duvarX(k, P, x - 1, 3, y + 2, z + 17, 1, "#ffffff"); } else mercek(2, 4, (n, i, j) => (n > 1.9 ? "#d8dcf0" : j > i ? "#a8e0ff" : "#3868d0"));
  });
}

export class Esya {
  esya(x, y, z, w, d, h, ciz, { golge = 1, one = 0, pay = 14 } = {}) {
    const P = this.P, k = [];
    if (golge) { const g = this.zg; g.globalAlpha = 0.34 * golge; yuzey(g, P, x - 1, y - 1, z, w + 5, d + 3, S); g.globalAlpha = 0.2 * golge; yuzey(g, P, x - 2, y - 2, z, w + 10, d + 6, S); g.globalAlpha = 1; }
    if (this.duz) return ciz(this.zg, P);
    for (const a of [0, w]) for (const b of [0, d]) for (const c of [0, h]) k.push(P(x + a, y + b, z + c));
    const x0 = Math.min(...k.map((p) => p[0])) - pay, y0 = Math.min(...k.map((p) => p[1])) - pay - 10, x1 = Math.max(...k.map((p) => p[0])) + pay, y1 = Math.max(...k.map((p) => p[1])) + 8;
    const c = tuval(x1 - x0, y1 - y0), g = c.getContext("2d");
    g.translate(-x0, -y0); ciz(g, P);
    this.sabit.push({ s: P.derin(x + w / 2, y + d / 2) + one, c, x: x0, y: y0 });
  }
  blok(x, y, z, w, d, h, renk, parlak, ek, sec) { this.esya(x, y, z, w, d, h, (g, P) => { blok(g, P, x, y, z, w, d, h, renk, parlak); if (ek) ek(g, P); }, sec); }
  oynar(x, y, ciz, one = 0) { this.canli.push({ s: this.P.derin(x, y) + one, ciz }); }
  isik(x, y, z, r, renk, guc) { isik(this.zg, ...this.P(x, y, z), r, renk, guc); }

  bitki(tur, x, y, z = 0, n = 0) {
    const c = bitkiResmi(tur, n), [a, b] = this.P(x, y, z), g = this.zg;
    g.globalAlpha = 0.35; for (let j = -4; j <= 4; j++) { const w = Math.round(Math.sqrt(1 - (j / 4.5) ** 2) * (tur === "cinar" ? 16 : 10)); kutu(g, a - w + 4, b + j - 1, 2 * w, 1, S); } g.globalAlpha = 1;
    if (this.duz) return g.drawImage(c, a - 23, b - 58);
    this.sabit.push({ s: this.P.derin(x, y) + 1, c, x: a - 23, y: b - 58 });
  }
  agac(x, y, n) {
    yuzey(this.zg, this.P, x - 8, y - 8, 0, 16, 16, "#1c1a28"); for (let i = -7; i < 8; i += 3) yuzey(this.zg, this.P, x - 7, y + i, 0, 14, 1, "#4c4a5c"); yuzey(this.zg, this.P, x - 3, y - 3, 0, 6, 6, "#2c1c10");
    this.bitki("cinar", x, y, 0, n);
  }

  masa(b, x, y, z, yon, yol) {
    const n = (this.masalar[b] ||= []).length, h = karma(b + n * 7), yan = yon === "gd", P = this.P;
    const D = (u, v, w, d) => (yan ? [x + v, y + 36 - u - w, d, w] : [x + u, y + v, w, d]), L = (u, v) => (yan ? [x + v, y + 36 - u] : [x + u, y + v]);
    const bl = (g, u, v, zz, w, d, hh, r, p) => { const [a, c, e, f] = D(u, v, w, d); blok(g, P, a, c, z + zz, e, f, hh, r, p); };
    const yu = (g, u, v, zz, w, d, r) => { const [a, c, e, f] = D(u, v, w, d); yuzey(g, P, a, c, z + zz, e, f, r); };
    const on = (g, u, w, v, zz, hh, r) => (yan ? duvarY(g, P, y + 36 - u - w, w, x + v, z + zz, hh, r) : duvarX(g, P, x + u, w, y + v, z + zz, hh, r));
    const [kx, ky, kw, kd] = D(7, 0, 14, 12);
    this.esya(kx, ky, z, kw, kd, 20, (g) => {
      const [a, c] = P(...L(14, 7), z); [[-5, 1], [5, 1], [0, 3], [-3, -2], [3, -2]].forEach(([i, j]) => { cizgi(g, [a, c - 2], [a + i, c + j - 1], "#50505e"); kutu(g, a + i - 1, c + j - 1, 2, 2, S); }); kutu(g, a, c - 5, 1, 4, "#a0a0b0");
      bl(g, 8, 2, 6, 12, 10, 3, uc("#4a4a5c"), "#70708a"); bl(g, 8, 1, 9, 12, 3, 12, uc("#4a4a5c"), "#8888a4"); on(g, 10, 8, 4, 12, 6, "#2a2a3a"); on(g, 10, 8, 4, 18, 1, "#6a6a84");
    }, { golge: 0.7 });
    const [mx, my, mw, md] = D(0, 14, 36, 15);
    this.esya(mx, my, z, mw, md, 26, (g) => {
      bl(g, 1, 15, 0, 34, 12, 10, ["#7c3816", "#7c3816", "#54220a"]);
      on(g, 14, 9, 27, 0, 10, "#30120a"); on(g, 14, 9, 27, 0, 2, "#48200e");
      [2, 24].forEach((u) => { on(g, u, 10, 27, 1, 9, "#b8602c"); on(g, u, 10, 27, 5, 1, "#5c2810"); on(g, u, 10, 27, 9, 1, "#e89058"); on(g, u + 3, 4, 27, 7, 1, "#ffe8a0"); on(g, u + 3, 4, 27, 2, 1, "#ffe8a0"); });
      bl(g, 0, 14, 10, 36, 15, 2, ["#f0a068", "#c87040", "#94481c"], "#ffdcb8");
      for (let i = 0; i < 4; i++) { const u = 3 + ((h >> (i * 3)) % 26); cizgi(g, P(...L(u, 16 + i * 3), z + 12), P(...L(u + 6, 16 + i * 3), z + 12), "#dc8850"); }
      yu(g, 7, 17, 12, 16, 9, "#3c3454"); yu(g, 8, 18, 12, 14, 7, ["#4a4470", "#2c5c60", "#5c2c50", "#44543c"][h % 4]);
      if (h & 128) { const [ax, ay] = P(...L(3, 17), z + 12), [cx, cy] = P(...L(7, 18), z + 20); konturlu(g, (k) => { silindir(k, ax, ay, 2, 1, METAL, "#d8d8e8"); kutu(k, ax, ay - 9, 1, 9, "#a0a0b0"); cizgi(k, [ax, ay - 10], [cx, cy], "#c8c8d8"); donel(k, cx, cy + 2, 4, (j) => 2.6 - j * 0.6, () => ["#ff9878", "#ff5838", "#a83020"]); }); kutu(g, cx - 1, cy + 3, 3, 1, "#fff0a0"); }
      else { const [ax, ay] = P(...L(3, 17), z + 12); kutu(g, ax, ay - 7, 1, 4, "#ffd040"); kutu(g, ax + 1, ay - 8, 1, 5, "#ff5838"); kutu(g, ax - 1, ay - 6, 1, 3, "#40d0c0"); konturlu(g, (k) => silindir(k, ax, ay, 2, 3, ["#78a8f0", "#4880d0", "#285090"], "#a0c8ff")); }
      const kitap = (u, v, zz, w, d, r) => { bl(g, u, v, zz, w, d, 2, [r, "#f4ecd8", "#c8bca0"]); on(g, u, w, v + d, zz, 1, koyult(r, 0.7)); };
      kitap(1, 20, 12, 5, 7, KITAP[(h >>> 0) % 7]); if (h & 64) kitap(1, 21, 14, 5, 5, KITAP[(h >>> 3) % 7]);
      yu(g, 22, 22, 12, 6, 5, "#d8d0c0"); yu(g, 23, 21, 12, 6, 5, "#ffffff"); for (let i = 0; i < 2; i++) cizgi(g, P(...L(24, 22.5 + i * 2), z + 12), P(...L(27, 22.5 + i * 2), z + 12), "#a8a8bc");
      const [bx, by] = P(...L(33.5, 24.5), z + 12), kr = ["#ffffff", "#ff6048", "#40d0c0", "#ffd040"][(h >>> 4) % 4]; konturlu(g, (k) => { silindir(k, bx, by, 1, 3, [kr, koyult(kr, 0.85), koyult(kr, 0.6)], karis(kr, "#ffffff", 0.4)); kutu(k, bx, by - 3, 1, 1, "#4c2410"); kutu(k, bx + 2, by - 2, 1, 1, kr); });
    });
    const ekr = (acik) => { const c = tuval(60, 50), g = c.getContext("2d"), [a, b0] = P(...L(14, 22), z + 12); g.translate(30 - a, 34 - b0); if (acik) { bl(g, 9, 18, 0 + 12, 11, 5, 1, ["#a8a8b8", "#70707e", "#50505e"]); bl(g, 9, 23, 12, 11, 1, 8, ["#f0f0f8", "#b8b8c8", "#80808e"], "#ffffff"); } else bl(g, 9, 19, 12, 11, 7, 1, ["#d8d8e4", "#9090a0", "#60606e"], "#ffffff"); return { c, x: a - 30, y: b0 - 34 }; };
    const [ox, oy] = L(14, 8);
    const m = { z, yon, x: ox, y: oy, acik: ekr(true), kapali: ekr(false), isikYer: P(...L(14, 24), z + 16), ozel: P(...L(30, 17), z + 12), s: P.derin(...L(18, 21)) };
    m.yol = [[...(yan ? [x + 7, y + 42] : [x + 42, y + 7]), z], [...(yan ? [x + 38, y + 42] : [x + 42, y + 38]), z], ...yol(m)];
    this.masalar[b].push(m);
  }

  kitaplik(x, y, z, w = 34, h = 36, renk = CEVIZ) {
    const r = this.r;
    this.blok(x, y, z, w, 10, h, renk, "#dc9464", (g, P) => {
      for (let j = 2; j < h - 5; j += 11) {
        duvarX(g, P, x + 2, w - 4, y + 10, z + j, 9, "#240e06"); duvarX(g, P, x + 2, w - 4, y + 10, z + j + 8, 1, "#140602");
        for (let i = 3; i < w - 5;) { const u = r(); if (u < 0.12) { const [a, b] = P(x + i + 2, y + 10, z + j); kutu(g, a - 1, b - 4, 4, 4, ["#ffd040", "#40d0c0", "#ff70b8"][Math.floor(r() * 3)]); kutu(g, a, b - 6, 2, 2, "#58c040"); i += 6; continue; } const bw = u < 0.6 ? 2 : 3, bh = 5 + Math.floor(r() * 3), k = KITAP[Math.floor(r() * 8)]; duvarX(g, P, x + i, bw, y + 10, z + j, bh, k); duvarX(g, P, x + i, bw, y + 10, z + j + bh - 2, 1, karis(k, "#ffffff", 0.5)); i += bw; }
        duvarX(g, P, x + 1, w - 2, y + 10, z + j - 1, 1, "#c87c50");
      }
    });
  }
  sunucu(x, y, z) {
    this.blok(x, y, z, 15, 15, 38, ["#4c4c60", "#1a1a28", "#10101a"], "#70708a", (g, P) => { for (let j = 3; j < 35; j += 4) { duvarX(g, P, x + 2, 11, y + 15, z + j, 3, "#2c2c40"); duvarX(g, P, x + 2, 11, y + 15, z + j + 2, 1, "#44445c"); duvarY(g, P, y + 3, 9, x + 15, z + j, 1, "#1e1e2c"); } cizgi(g, P(x + 4, y + 15, z + 30), P(x + 11, y + 15, z + 12), "#ff8a3c"); cizgi(g, P(x + 6, y + 15, z + 26), P(x + 9, y + 15, z + 6), "#40a0ff"); });
    this.oynar(x + 15, y + 15, (g, t) => { for (let j = 0; j < 8; j++) { const p = this.P(x + 3 + ((j * 5) % 9), y + 15, z + 5 + j * 4); if ((Math.floor(t / 210) * 7 + j * 3) % 5 < 3) nokta(g, p, j % 3 ? "#58ff70" : "#ffb040"); } });
    this.isik(x + 12, y + 22, z, 18, "#1c6030", 0.35);
  }
  atari(x, y, z, renk, no) {
    const K = uc(renk);
    this.esya(x, y, z, 15, 15, 38, (g, P) => {
      blok(g, P, x, y, z, 15, 12, 16, K); blok(g, P, x, y, z + 16, 15, 6, 20, K); blok(g, P, x - 1, y, z + 32, 17, 9, 6, uc("#ffd830"), "#fff4a0");
      duvarX(g, P, x + 1, 13, y + 6, z + 17, 14, "#080c18"); duvarX(g, P, x + 2, 11, y + 6, z + 19, 11, "#102848");
      yuzey(g, P, x + 1, y + 6, z + 16, 13, 6, "#282838"); nokta(g, P(x + 4, y + 9, z + 19), "#ff3c28", 2, 2); cizgi(g, P(x + 4, y + 9, z + 16), P(x + 4, y + 9, z + 18), "#d0d0d8"); [["#ffd830", 8], ["#40f0e0", 10], ["#ff50c0", 12]].forEach(([r, u]) => nokta(g, P(x + u, y + 9, z + 16), r, 2, 1));
      duvarX(g, P, x + 5, 5, y + 12, z + 4, 6, "#101018"); duvarX(g, P, x + 6, 1, y + 12, z + 6, 2, "#ff5030"); duvarX(g, P, x + 8, 1, y + 12, z + 6, 2, "#ff5030");
      for (let i = 0; i < 5; i++) cizgi(g, P(x + 15, y + 1, z + 3 + i * 2), P(x + 15, y + 11, z + 9 + i * 2), i % 2 ? "#ffffff" : karis(renk, "#ffffff", 0.4));
      const t = tuval(15, 6), k = t.getContext("2d"); [["#e8401c", 0, 1, 3, 1], ["#e8401c", 1, 2, 1, 2], ["#4a58ff", 4, 1, 3, 1], ["#4a58ff", 5, 2, 1, 2], ["#e8401c", 8, 1, 1, 3], ["#4a58ff", 10, 1, 3, 3]].forEach(([r, a, b, w, h]) => kutu(k, a + 1, b, w, h, r)); yapistir(g, P, t, "x", x, y + 9, z + 38);
    });
    this.isik(x + 8, y + 24, z, 22, renk, 0.4);
    this.oynar(x + 15, y + 12, (g, t) => {
      const P = this.P, k = Math.floor(t / 130), q = (a, b, r, w = 1, h = 1) => nokta(g, P(x + 2 + a, y + 6, z + 30 - b), r, w, h);
      if (no === 0) { for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) q(1 + i * 2 + (Math.floor(k / 4) % 3), 1 + j * 2, j ? "#ff50c0" : "#90f040"); q(4 + ((k >> 1) % 5), 9, "#40f0e0", 2, 1); q(5 + ((k >> 2) % 4), 8 - (k % 5), "#ffffff"); }
      else if (no === 1) { q(1, 3 + (k % 10 < 5 ? k % 5 : 5 - (k % 5)), "#ffffff", 1, 3); q(9, 4 + (k % 8 < 4 ? k % 4 : 4 - (k % 4)), "#ffffff", 1, 3); q(2 + Math.abs((k % 14) - 7), 2 + Math.abs((k % 10) - 5), "#ffd830"); }
      else { for (let i = 0; i < 5; i++) q(1 + i * 2, 10 - ((i * 7) % 4), "#58d040", 2, 3); q(3 + ((k >> 1) % 4), 3 + (k % 6 < 3 ? k % 3 : 3 - (k % 3)), "#ffd830", 2, 2); }
    }, 1);
  }
  kanepe(x, y, z, w, renk) {
    const R = [karis(renk, "#ffffff", 0.12), koyult(renk, 0.72), koyult(renk, 0.48)], A = karis(renk, "#ffffff", 0.4);
    this.esya(x, y, z, w, 17, 17, (g, P) => {
      [[1, 1], [w - 3, 1], [1, 14], [w - 3, 14]].forEach(([a, b]) => blok(g, P, x + a, y + b, z, 2, 2, 2, uc("#8c5a30")));
      const kol = (a) => { blok(g, P, x + a, y + 5, z + 2, 5, 12, 10, R, A); blok(g, P, x + a, y + 5, z + 12, 5, 12, 2, [A, R[0], R[1]], null); };
      blok(g, P, x, y, z + 2, w, 5, 15, R, A); kol(0); const n = Math.round((w - 10) / 17), a = (w - 10) / n;
      for (let i = 0; i < n; i++) { blok(g, P, x + 5 + i * a, y + 5, z + 9, a, 2, 6, R, A); blok(g, P, x + 5 + i * a, y + 5, z + 2, a, 12, 4, R); blok(g, P, x + 5 + i * a, y + 7, z + 6, a, 10, 3, R, A); }
      blok(g, P, x + 7, y + 7, z + 9, 7, 3, 5, uc("#ffd040"), "#fff0a0"); kol(w - 5);
    });
  }
  sehpa(x, y, z, w = 20, d = 13) {
    this.esya(x, y, z, w, d, 10, (g, P) => { [[1, 1], [w - 3, 1], [1, d - 3], [w - 3, d - 3]].forEach(([a, b]) => blok(g, P, x + a, y + b, z, 2, 2, 6, uc("#3c3c4c"))); blok(g, P, x, y, z + 6, w, d, 2, ["#c88454", "#7c4020", "#582c14"], "#ffcc98"); yuzey(g, P, x + 3, y + 3, z + 8, 7, 5, "#ff60b0"); yuzey(g, P, x + 4, y + 4, z + 8, 7, 5, "#f8f4ff"); const [a, b] = P(x + w - 5, y + 6, z + 8); kutu(g, a - 2, b - 4, 5, 5, S); kutu(g, a - 1, b - 3, 3, 3, "#ffffff"); kutu(g, a - 1, b - 3, 3, 1, "#5c3018"); });
  }
  puf(x, y, z, renk) { const [a, b] = this.P(x, y, z); this.esya(x - 7, y - 7, z, 14, 14, 10, (g) => { kure(g, a, b - 5, 11, 7, [koyult(renk, 0.4), koyult(renk, 0.6), renk, karis(renk, "#ffffff", 0.3)], 3, 0); kure(g, a - 2, b - 8, 6, 3, [koyult(renk, 0.5), koyult(renk, 0.7), renk], 5, 0); const c = g.canvas; void c; }); }
  hali(x, y, z, w, d, [a, b, c], tur) {
    const g = this.zg, P = this.P; yuzey(g, P, x, y, z, w, d, koyult(a, 0.5)); yuzey(g, P, x + 1, y + 1, z, w - 2, d - 2, a); yuzey(g, P, x + 3, y + 3, z, w - 6, d - 6, b); yuzey(g, P, x + 4, y + 4, z, w - 8, d - 8, a);
    if (tur === "kilim") for (let i = 8; i < w - 8; i += 9) { cokgen(g, [P(x + i, y + d / 2, z), P(x + i + 4, y + d / 2 - 5, z), P(x + i + 8, y + d / 2, z), P(x + i + 4, y + d / 2 + 5, z)], c); cokgen(g, [P(x + i + 2, y + d / 2, z), P(x + i + 4, y + d / 2 - 2, z), P(x + i + 6, y + d / 2, z), P(x + i + 4, y + d / 2 + 2, z)], b); }
    else for (let i = 8; i < d - 6; i += 6) yuzey(g, P, x + 6, y + i, z, w - 12, 2, i % 12 < 6 ? c : b);
    for (let i = 1; i < w; i += 2) { nokta(g, P(x + i, y + d, z), "#e8dcc0"); nokta(g, P(x + i, y - 1, z), "#a89c80"); }
  }
  heykel(x, y, z) {
    this.isik(x + 12, y + 16, z, 26, "#c08020", 0.4);
    this.esya(x, y, z, 22, 14, 52, (g, P) => {
      blok(g, P, x - 3, y - 3, z, 28, 20, 4, ["#686880", "#444458", "#30303f"], "#9898b0"); blok(g, P, x - 1, y - 1, z + 4, 24, 16, 5, ["#8c8ca4", "#5c5c74", "#404054"], "#c8c8dc"); duvarX(g, P, x + 6, 9, y + 15, z + 5, 3, "#ffd040");
      const Z = z + 9; blok(g, P, x + 6, y + 3, Z, 5, 7, 12, uc("#4058e8")); blok(g, P, x + 11, y + 3, Z, 5, 7, 12, uc("#4058e8")); duvarX(g, P, x + 6, 10, y + 10, Z, 2, "#1c1c30");
      blok(g, P, x + 1, y + 3, Z + 12, 5, 7, 12, uc("#ffc830"), "#ffec90"); blok(g, P, x + 6, y + 3, Z + 12, 10, 7, 12, uc("#ff4830"), "#ff9880"); blok(g, P, x + 16, y + 3, Z + 12, 5, 7, 12, uc("#ffc830"), "#ffec90"); duvarX(g, P, x + 9, 4, y + 10, Z + 16, 4, "#ffffff");
      blok(g, P, x + 6, y + 2, Z + 24, 10, 9, 9, uc("#ffd850"), "#fff4b0"); [[8, 5], [12, 5]].forEach(([a, b]) => nokta(g, P(x + a, y + 11, Z + 24 + b), S, 2, 2)); cizgi(g, P(x + 9, y + 11, Z + 26), P(x + 13, y + 11, Z + 26), "#8c4810"); blok(g, P, x + 5, y + 1, Z + 32, 12, 10, 3, uc("#3050d0"), "#80a0ff");
    });
  }
  masaHokey(x, y, z) {
    this.isik(x + 18, y + 14, z, 34, "#2050a0", 0.4);
    this.esya(x, y, z, 38, 22, 16, (g, P) => { [[2, 2], [32, 2], [2, 16], [32, 16]].forEach(([a, b]) => blok(g, P, x + a, y + b, z, 4, 4, 8, uc("#38384c"))); blok(g, P, x, y, z + 8, 38, 22, 5, uc("#e83858"), "#ff98a8"); yuzey(g, P, x + 2, y + 2, z + 13, 34, 18, "#e8f8ff"); yuzey(g, P, x + 18.5, y + 2, z + 13, 1, 18, "#e83858"); yuzey(g, P, x + 2, y + 7, z + 13, 3, 8, "#80b8f0"); yuzey(g, P, x + 33, y + 7, z + 13, 3, 8, "#80b8f0"); nokta(g, P(x + 7, y + 11, z + 15), "#ff3c28", 3, 2); nokta(g, P(x + 30, y + 9, z + 15), "#3058e8", 3, 2); });
    this.oynar(x + 38, y + 22, (g, t) => { const u = (t / 14) % 100, v = (t / 23) % 60; nokta(g, this.P(x + 6 + Math.abs(u - 50) * 0.5, y + 4 + Math.abs(v - 30) * 0.45, z + 13), "#ff8a20", 2, 1); });
  }
  studyo(x, y, z) {
    yuzey(this.zg, this.P, x, y, z, 40, 30, "#28b040", "#30c048", 0.5); this.isik(x + 20, y + 20, z, 40, "#80c060", 0.4);
    this.blok(x, y, z, 40, 2, 38, ["#a0ff90", "#38c850", "#208838"], "#c8ffb8", (g, P) => { duvarX(g, P, x, 40, y + 2, z, 5, "#30b848"); blok(g, P, x - 2, y - 1, z + 37, 44, 4, 4, METAL, "#ffffff"); [8, 21, 33].forEach((i) => duvarX(g, P, x + i, 1, y + 2, z + 5, 31, "#30b848")); });
    const ayak = (k, a, b, h) => { ayaklar(k, this.P, a, b, z, 9, 6, ["#a0a0b8", "#606078"]); const [p, q] = this.P(a, b, z); kutu(k, p - 1, q - h, 1, h - 8, "#d0d0dc"); kutu(k, p, q - h, 1, h - 8, "#80809a"); };
    this.esya(x + 8, y + 44, z, 8, 8, 26, (g, P) => kameraCiz(g, P, x + 12, y + 48, z, true));
    this.esya(x + 32, y + 34, z, 6, 6, 36, (g, P) => konturlu(g, (k) => { const a = x + 35, b = y + 37; ayak(k, a, b, 20); for (const i of [1.5, 1, 0.5]) disk3(k, P, "x", a, b - i, z + 27, 8, (n) => n > 4.6 && "#40405a"); disk3(k, P, "x", a, b, z + 27, 8, (n) => (n < 4.6 ? null : n > 7.6 || n < 5.2 ? "#ffd890" : "#ffffff")); blok(k, P, a - 1, b - 1, z + 24, 3, 1, 5, ["#80d8ff", "#50b8f8", "#2868a0"], null, null); }));
    this.esya(x + 42, y + 10, z, 8, 8, 44, (g, P) => konturlu(g, (k) => { const a = x + 45, b = y + 14; ayak(k, a, b, 28); blok(k, P, a - 6, b - 4, z + 27, 12, 4, 14, ["#50506a", "#38384c", "#28283a"], null, null); duvarX(k, P, a - 5, 10, b, z + 28, 12, "#fff8e0"); duvarX(k, P, a - 3, 6, b, z + 30, 8, "#ffffff"); duvarX(k, P, a - 5, 10, b, z + 34, 1, "#e8d8b0"); }));
  }
  askilik(x, y, z) { this.esya(x, y, z, 30, 6, 28, (g, P) => { blok(g, P, x, y, z, 2, 6, 1, METAL); blok(g, P, x + 28, y, z, 2, 6, 1, METAL); duvarX(g, P, x + 1, 1, y + 3, z, 27, "#c8c8d8"); duvarX(g, P, x + 28, 1, y + 3, z, 27, "#c8c8d8"); duvarX(g, P, x + 1, 28, y + 3, z + 26, 1, "#ffffff"); ["#ff5078", "#ffd040", "#40c8f0", "#f8f8ff", "#a058e0", "#ff8a3c"].forEach((r, i) => { const u = x + 3 + i * 4; duvarX(g, P, u, 4, y + 3, z + 8, 16, S); duvarX(g, P, u, 3, y + 3, z + 9, 15, r); duvarX(g, P, u + 2, 1, y + 3, z + 9, 13, koyult(r, 0.65)); }); }); }
  koli(g, x, y, z, w, d, h, kayma = 0) { const P = this.P; blok(g, P, x, y, z, w, d, h, ["#dca468", "#ac7438", "#7c4c20"], "#ffd8a0"); duvarX(g, P, x + w / 2 - 1.5, 3, y + d, z, h, "#e8c890"); yuzey(g, P, x + w / 2 - 1.5, y, z + h, 3, d, "#f0d8a8"); duvarX(g, P, x + 2, 4, y + d, z + 2, 2, "#f8f4ec"); duvarY(g, P, y + d - 6, 4, x + w, z + 2, 3, "#5c3414"); void kayma; }
  koliler(x, y, z) { this.esya(x, y, z, 34, 32, 38, (g) => { this.koli(g, x, y, z, 17, 15, 14); this.koli(g, x + 18, y + 1, z, 16, 14, 11); this.koli(g, x + 2, y + 1, z + 14, 14, 13, 12); this.koli(g, x + 4, y + 2, z + 26, 10, 10, 8); this.koli(g, x + 19, y + 2, z + 11, 12, 11, 9); this.koli(g, x + 3, y + 17, z, 15, 14, 11); }); }
  yazici(x, y, z) {
    this.esya(x, y, z, 22, 17, 28, (g, P) => { blok(g, P, x, y, z, 22, 17, 12, CEVIZ, "#dc9464"); duvarX(g, P, x + 2, 8, y + 17, z + 2, 8, "#8c4c28"); duvarX(g, P, x + 12, 8, y + 17, z + 2, 8, "#8c4c28"); blok(g, P, x + 1, y + 1, z + 12, 20, 14, 10, BEYAZ, "#ffffff"); blok(g, P, x + 3, y + 1, z + 22, 16, 5, 4, uc("#9090a8")); duvarX(g, P, x + 4, 13, y + 15, z + 15, 3, "#28283a"); yuzey(g, P, x + 5, y + 15, z + 15, 11, 5, "#ffffff"); yuzey(g, P, x + 6, y + 16, z + 15, 8, 1, "#a0a0b4"); duvarX(g, P, x + 17, 2, y + 15, z + 19, 1, "#40ff60"); });
  }
  dosyaDolabi(x, y, z, n = 2) { for (let i = 0; i < n; i++) { const X = x + i * 14; this.blok(X, y, z, 13, 12, 32, ["#90a0b0", "#5c6c80", "#3e4a5c"], "#c0d0e0", (g, P) => { [2, 12, 22].forEach((j) => { duvarX(g, P, X + 1, 11, y + 12, z + j, 9, "#6c7c90"); duvarX(g, P, X + 1, 11, y + 12, z + j, 1, "#38445a"); duvarX(g, P, X + 4, 5, y + 12, z + j + 5, 2, "#d8e0e8"); duvarX(g, P, X + 4, 5, y + 12, z + j + 3, 1, "#303c50"); }); if (i) { blok(g, P, X + 1, y + 12, z + 12, 11, 7, 8, ["#48566a", "#6c7c90", "#4c5a70"], "#c0d0e0"); [0, 2, 4].forEach((k) => yuzey(g, P, X + 2, y + 13 + k, z + 20, 9, 1, "#f8f0d8")); } }); } }
  tezgah(x, y, z) {
    this.esya(x, y, z, 40, 14, 26, (g, P) => { blok(g, P, x + 1, y + 1, z, 4, 12, 11, AHSAP); blok(g, P, x + 35, y + 1, z, 4, 12, 11, AHSAP); blok(g, P, x + 6, y + 3, z + 3, 28, 9, 1, AHSAP); this.koli(g, x + 10, y + 4, z + 4, 10, 7, 5); blok(g, P, x, y, z + 11, 40, 14, 3, ["#c88c5c", "#8c5430", "#603818"], "#f0c090"); blok(g, P, x + 5, y + 4, z + 14, 12, 7, 6, uc("#e84030"), "#ff9080"); blok(g, P, x + 9, y + 6, z + 20, 4, 2, 2, METAL); blok(g, P, x + 28, y + 3, z + 14, 8, 8, 3, uc("#40586c")); blok(g, P, x + 30, y + 5, z + 17, 3, 3, 7, METAL); nokta(g, P(x + 22, y + 7, z + 14), "#ffd040", 5, 1); nokta(g, P(x + 21, y + 10, z + 14), "#c8c8d8", 6, 1); });
  }
  tvler(x, y, z) {
    const bir = (g, a, b, c, w, h, renk) => { const P = this.P; blok(g, P, a, b, c, w, 11, h, uc(renk), karis(renk, "#ffffff", 0.4)); duvarX(g, P, a + 1, w - 5, b + 11, c + 2, h - 3, "#141c28"); duvarX(g, P, a + w - 3, 1, b + 11, c + h - 4, 2, "#ffd040"); duvarX(g, P, a + w - 3, 1, b + 11, c + h - 8, 2, "#d0d0d8"); };
    this.esya(x, y, z, 30, 12, 34, (g, P) => { bir(g, x, y, z, 17, 14, "#8c5c3c"); bir(g, x + 18, y, z, 13, 11, "#606078"); bir(g, x + 3, y, z + 14, 15, 12, "#a84848"); cizgi(g, P(x + 9, y + 5, z + 26), P(x + 5, y + 5, z + 34), "#c8c8d8"); cizgi(g, P(x + 9, y + 5, z + 26), P(x + 14, y + 5, z + 35), "#c8c8d8"); });
    this.isik(x + 16, y + 20, z, 22, "#506090", 0.4);
    const [tx, ty] = this.P(x, y + 11, z + 34), karl = Array.from({ length: 6 }, (_, k) => { const c = tuval(40, 60), g = c.getContext("2d"), R = zar(k + 1); g.translate(-tx, -ty); [[0, 0, 12, 11], [18, 0, 8, 8], [3, 14, 10, 9]].forEach(([a, c, w, h], n) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (R() < 0.55) nokta(g, this.P(x + a + 1 + i, y + 11, z + c + 3 + j), n === 2 ? ["#ff4040", "#ffd040", "#40e060", "#40a0ff", "#ff50c0"][Math.floor(i / 2)] : R() < 0.5 ? "#c8d8e8" : "#50607c"); }); return c; });
    this.oynar(x + 30, y + 12, (g, t) => g.drawImage(karl[Math.floor(t / 90) % 6], tx, ty), 1);
  }
  otomat(x, y, z) {
    this.isik(x + 10, y + 24, z, 30, "#c04060", 0.45);
    this.blok(x, y, z, 20, 14, 40, uc("#e83048"), "#ff90a0", (g, P) => { duvarX(g, P, x + 1, 13, y + 14, z + 10, 28, S); duvarX(g, P, x + 2, 11, y + 14, z + 11, 26, "#d8f0ff"); for (let j = 0; j < 4; j++) { duvarX(g, P, x + 2, 11, y + 14, z + 11 + j * 7, 1, "#7088a0"); for (let i = 0; i < 4; i++) { const r = KITAP[(i * 3 + j * 5) % 7]; duvarX(g, P, x + 2.5 + i * 2.7, 2, y + 14, z + 12 + j * 7, 4, r); duvarX(g, P, x + 2.5 + i * 2.7, 2, y + 14, z + 15 + j * 7, 1, "#ffffff"); } } duvarX(g, P, x + 15, 4, y + 14, z + 22, 6, "#28101c"); duvarX(g, P, x + 16, 2, y + 14, z + 25, 2, "#40ff80"); duvarX(g, P, x + 3, 9, y + 14, z + 3, 5, "#28101c"); });
  }
  kahveBari(x, y, z) {
    this.isik(x + 24, y + 22, z, 34, "#c08040", 0.4);
    this.esya(x, y, z, 48, 14, 34, (g, P) => {
      blok(g, P, x, y, z, 48, 14, 14, ["#e8e8f4", "#6c3c20", "#48240e"], "#ffffff"); for (let i = 3; i < 46; i += 6) duvarX(g, P, x + i, 1, y + 14, z + 1, 11, "#8c5430"); duvarX(g, P, x, 48, y + 14, z + 12, 2, "#f8f8ff");
      blok(g, P, x + 3, y + 2, z + 14, 14, 9, 11, uc("#d83828"), "#ff9080"); duvarX(g, P, x + 4, 12, y + 11, z + 15, 5, "#20202e"); duvarX(g, P, x + 7, 1, y + 11, z + 18, 2, "#d8d8e4"); duvarX(g, P, x + 12, 1, y + 11, z + 18, 2, "#d8d8e4"); duvarX(g, P, x + 5, 2, y + 11, z + 22, 2, "#40ff80"); [5, 9, 13].forEach((i) => nokta(g, P(x + i, y + 6, z + 27), "#ffffff", 2, 2));
      blok(g, P, x + 20, y + 3, z + 14, 15, 8, 1, METAL); [22, 26, 30].forEach((i, k) => { nokta(g, P(x + i, y + 7, z + 17), ["#e8a048", "#c06830", "#ff80a8"][k], 3, 2); nokta(g, P(x + i, y + 7, z + 18), "#ffe0a0", 2, 1); }); g.globalAlpha = 0.3; blok(g, P, x + 20, y + 3, z + 15, 15, 8, 7, ["#ffffff", "#c0e8ff", "#90c0e8"], "#ffffff", null); g.globalAlpha = 1;
      [38, 42].forEach((i) => { const [a, b] = P(x + i, y + 7, z + 14); kutu(g, a - 2, b - 5, 5, 5, S); kutu(g, a - 1, b - 4, 3, 4, "#ffffff"); kutu(g, a - 1, b - 4, 3, 1, "#4c2410"); });
    });
    this.oynar(x + 48, y + 14, (g, t) => { const [a, b] = this.P(x + 8, y + 11, z + 18); for (let i = 0; i < 4; i++) { const u = (t / 900 + i / 4) % 1; g.globalAlpha = 0.5 * (1 - u); nokta(g, [a + Math.round(Math.sin(u * 7 + i) * 2), b - Math.round(u * 14)], "#ffffff", 2, 1); } g.globalAlpha = 1; });
  }
  toplanti(x, y, z) {
    const tab = (a, b) => this.esya(a - 4, b - 4, z, 8, 8, 9, (g, P) => { const [p, q] = P(a, b, z); kutu(g, p, q - 6, 1, 6, "#a0a0b0"); silindir(g, p, q - 6, 5, 2, ["#40c8b8", "#28988c", "#186460"], "#68e8d8"); }, { golge: 0.6 });
    tab(x + 5, y - 3); tab(x + 25, y - 3);
    this.esya(x, y, z, 32, 18, 16, (g, P) => { blok(g, P, x + 12, y + 6, z, 8, 6, 10, uc("#606074")); blok(g, P, x, y, z + 10, 32, 18, 2, ["#f4ece0", "#b0a490", "#807464"], "#ffffff"); yuzey(g, P, x + 4, y + 4, z + 12, 9, 6, "#5cc8ff"); yuzey(g, P, x + 5, y + 5, z + 12, 7, 4, "#ffffff"); yuzey(g, P, x + 17, y + 9, z + 12, 8, 5, "#ffd84c"); yuzey(g, P, x + 19, y + 3, z + 12, 5, 4, "#ff7ab0"); blok(g, P, x + 25, y + 5, z + 12, 4, 3, 4, uc("#ff6040")); });
    tab(x + 5, y + 24); tab(x + 25, y + 24);
  }

  pano(x, w, y, z, h, tur) {
    const g = this.zg, P = this.P, D = (a, b, c, e, r) => duvarX(g, P, x + a, b, y, z + c, e, r), R = this.r;
    if (tur === "cihaz") { D(-1, w + 2, -1, h + 2, S); D(0, w, 0, h, "#2c3c50"); D(0, w, h - 1, 1, "#6890a8"); const n = Math.floor(w / 9); for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const a = 3 + i * 9, b = 3 + j * 13, r = ["#40f0e0", "#ff70b0", "#ffd040", "#6080ff", "#70e060", "#ff8a4c"][(i * 5 + j * 2) % 6]; D(a, 6, b, 10, S); D(a + 1, 4, b + 1, 8, karis(r, "#101020", 0.25)); D(a + 1, 4, b + 6, 3, r); D(a + 2, 2, b + 3, 1, "#ffffff"); } }
    if (tur === "mantar") { D(-1, w + 2, -1, h + 2, "#5c3014"); D(0, w, 0, h, "#c08850"); for (let i = 0; i < w * h * 0.15; i++) D(R() * w, 1, R() * h, 1, "#a87040"); const p = [[4, 14, "#fff8e8"], [15, 5, "#ffd850"], [24, 15, "#ff90b8"], [34, 6, "#90e0ff"], [43, 14, "#fff8e8"]].filter((q) => q[0] < w - 7); p.forEach(([a, b, r]) => { D(a, 7, b, 7, "#7c4c24"); D(a, 6, b + 1, 6, r); D(a + 1, 4, b + 4, 1, "#606078"); D(a + 1, 3, b + 2, 1, "#8888a0"); }); for (let i = 1; i < p.length; i++) cizgi(g, P(x + p[i - 1][0] + 3, y, z + p[i - 1][1] + 7), P(x + p[i][0] + 3, y, z + p[i][1] + 7), "#ff2c20"); p.forEach(([a, b]) => nokta(g, P(x + a + 3, y, z + b + 7), "#ff5040")); }
    if (tur === "ilham") { [[0, 12, 9, 12, "#ffb040", "#e04880"], [12, 6, 8, 10, "#60c0ff", "#ffffff"], [12, 19, 10, 8, "#ff70c0", "#5030a0"], [24, 9, 11, 14, "#ffe060", "#ff6040"], [37, 15, 8, 9, "#80e890", "#206048"], [37, 4, 10, 8, "#c090ff", "#fff0a0"], [49, 8, 9, 13, "#ff8060", "#602060"]].filter((q) => q[0] + q[2] <= w).forEach(([a, b, c, e, r, q]) => { D(a - 1, c + 2, b - 1, e + 2, S); D(a, c, b, e, "#ffffff"); D(a + 1, c - 2, b + 2, e - 3, r); D(a + 2, c - 5, b + 3, e - 7, q); nokta(g, P(x + a + c / 2, y, z + b + e), "#ff3c28"); }); }
    if (tur === "alet") { D(-1, w + 2, -1, h + 2, "#4c2c14"); D(0, w, 0, h, "#e0a868"); for (let i = 2; i < w; i += 3) for (let j = 2; j < h; j += 3) D(i, 1, j, 1, "#a87840"); D(4, 2, 6, 11, "#8c4c24"); D(2, 6, 16, 3, "#b0b0c0"); D(13, 1, 5, 12, "#c8c8d8"); D(12, 3, 4, 5, "#ff5038"); D(20, 2, 6, 12, "#c8c8d8"); D(19, 1, 16, 4, "#c8c8d8"); D(22, 1, 16, 4, "#c8c8d8"); D(28, 9, 9, 6, "#d8d8e4"); D(28, 3, 7, 8, "#3870d0"); }
    if (tur === "beyaztahta") { D(-1, w + 2, -1, h + 2, "#80809a"); D(0, w, 0, h, "#fcfcff"); D(3, 9, h - 12, 9, "#4a90ff"); D(4, 7, h - 11, 7, "#fcfcff"); D(15, 9, h - 12, 9, "#4a90ff"); D(16, 7, h - 11, 7, "#fcfcff"); D(12, 3, h - 8, 1, "#ff4838"); D(5, 5, h - 7, 1, "#303048"); D(17, 5, h - 9, 1, "#303048"); [["#ffe050", 28, h - 8], ["#ff90c0", 34, h - 8], ["#90f0a0", 28, h - 15], ["#ffe050", 34, h - 15]].forEach(([r, a, b]) => { if (a < w - 5) D(a, 5, b, 5, r); }); D(3, 20, 5, 1, "#303048"); D(3, 14, 3, 1, "#30a860"); D(0, w, -2, 1, "#c0c0d0"); }
    if (tur === "afis") { [["#2c1860", "#ff50c0", "#ffd040"], ["#103c48", "#40f0e0", "#ff6040"], ["#481028", "#ffb040", "#ffffff"]].forEach(([a, b, c], i) => { const u = i * 17; if (u + 14 > w) return; D(u - 1, 15, 3, h - 4, S); D(u, 13, 4, h - 6, a); D(u + 2, 9, h - 8, 3, b); D(u + 4, 5, 9, 8, c); D(u + 3, 7, 11, 3, b); D(u + 2, 9, 6, 1, "#ffffff"); }); }
  }
  ekran(x, w, y, z, h, tur) {
    const g = this.zg, P = this.P; duvarX(g, P, x - 2, w + 4, y, z - 2, h + 4, S); duvarX(g, P, x - 1, w + 2, y, z - 1, h + 2, "#50506a"); duvarX(g, P, x, w, y, z, h, "#081020");
    this.isik(x + w / 2, y + 18, z - 14, 34, tur === "oyun" ? "#3080a0" : tur === "video" ? "#a03070" : "#208080", 0.45);
    const c = tuval(w, h), k = c.getContext("2d"), e = tuval(w, h + Math.ceil(w / 2) + 2), ek = e.getContext("2d"), [px, py] = P(x, y, z + h), Q = izdusum(0, 0, P.a, P.b); let son = -1;
    this.oynar(x, y, (gg, t) => {
      const n = Math.floor(t / 140);
      if (n !== son) { son = n; k.clearRect(0, 0, w, h); CIZ[tur](k, w, h, n); ek.clearRect(0, 0, e.width, e.height); yapistir(ek, Q, c, "x", 0, 0, 0); }
      gg.drawImage(e, px, py);
    }, -4);
  }
}

const CIZ = {
  grafik(k, w, h, n) { kutu(k, 0, 0, w, h, "#0a1c2c"); for (let j = 4; j < h; j += 5) kutu(k, 0, j, w, 1, "#143448"); for (let i = 0; i < w - 14; i++) { const v = Math.sin((i + n * 0.5) * 0.22) * 3 + Math.sin(i * 0.09) * 3 + (i / w) * 7; kutu(k, i + 1, h - 5 - v, 1, v + 4, "#145c60"); kutu(k, i + 1, h - 6 - v, 1, 2, "#40f0e0"); } for (let i = 0; i < 4; i++) { const v = 4 + ((i * 5 + (n >> 4)) % 7); kutu(k, w - 11 + i * 3, h - 2 - v, 2, v, ["#ff70b0", "#ffd040", "#70e060", "#6090ff"][i]); } kutu(k, 2, 2, 10, 2, "#ffffff"); },
  oyun(k, w, h, n) { kutu(k, 0, 0, w, h, "#3878d8"); kutu(k, 0, h * 0.5, w, h, "#58a0f0"); for (let i = 0; i < 4; i++) { const x = ((i * 19 - n * 0.5) % (w + 16) + w + 16) % (w + 16) - 12; kutu(k, x, 3 + (i % 2) * 4, 8, 2, "#ffffff"); kutu(k, x + 2, 2 + (i % 2) * 4, 4, 1, "#ffffff"); } for (let i = -8; i < w + 8; i++) { const u = i + n * 2; kutu(k, i, h - 4, 1, 4, u % 40 < 34 ? (u % 4 ? "#a85c28" : "#7c3c14") : "#204888"); if (u % 40 < 34) kutu(k, i, h - 5, 1, 1, "#58d840"); if (u % 40 === 14) { kutu(k, i, h - 10, 5, 5, "#30a848"); kutu(k, i - 1, h - 11, 7, 2, "#70e070"); } if (u % 23 === 5) kutu(k, i, h - 14, 2, 3, "#ffd830"); } const z = (n * 2 + 12) % 40, hop = z > 6 && z < 22 ? Math.sin(((z - 6) / 16) * Math.PI) * 9 : 0, y = h - 10 - Math.round(hop); kutu(k, 11, y, 4, 2, "#e83028"); kutu(k, 11, y + 2, 4, 1, "#ffc090"); kutu(k, 11, y + 3, 4, 2, "#3040c0"); kutu(k, 2, 1, 6, 1, "#ffffff"); },
  video(k, w, h, n) { const s = Math.floor(n / 28) % 3, R = [["#ff5090", "#ffb040"], ["#5040d0", "#40e0f0"], ["#20a070", "#f0f060"]][s]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) kutu(k, x, y, 1, 1, y / h > esik(x, y) ? R[1] : R[0]); const b = n % 6 < 3 ? 0 : 1; kutu(k, w / 2 - 3, h * 0.35 + b, 6, 6, "#ffc090"); kutu(k, w / 2 - 3, h * 0.35 - 1 + b, 6, 2, "#40200c"); kutu(k, w / 2 - 5, h * 0.35 + 6 + b, 10, h, "#ffffff"); kutu(k, 2, h - 6, w - 7, 2, "#ffffff"); kutu(k, 2, h - 3, w - 10, 1, "#ffffff"); [0, 4, 8].forEach((i) => kutu(k, w - 3, h * 0.45 + i, 2, 2, i || n % 8 < 4 ? "#ffffff" : "#ff3050")); },
};

export function parke(g, P, x, y, w, d, z, [a, b, c], r) {
  yuzey(g, P, x, y, z, w, d, a);
  for (let j = 0; j < d; j += 6) for (let i = -Math.floor(r() * 24); i < w; i += 26) { const u = Math.max(0, i), v = Math.min(w, i + 26); if (v <= u) continue; const k = r(); yuzey(g, P, x + u, y + j, z, v - u, Math.min(6, d - j), k < 0.4 ? a : k < 0.75 ? b : karis(a, b, 0.5)); if (v < w) yuzey(g, P, x + v - 1, y + j, z, 1, Math.min(6, d - j), c); if (r() < 0.5) cizgi(g, P(x + u + 4, y + j + 3, z), P(x + Math.min(v, u + 13), y + j + 3, z), karis(a, c, 0.4)); }
  for (let j = 6; j < d; j += 6) cizgi(g, P(x, y + j, z), P(x + w, y + j, z), c);
}
export function karo(g, P, x, y, w, d, z, renkler, boy, r) {
  for (let i = 0; i < w; i += boy) for (let j = 0; j < d; j += boy) { const [a, b] = renkler, k = (i / boy + j / boy) % 2 ? a : b; yuzey(g, P, x + i, y + j, z, Math.min(boy, w - i), Math.min(boy, d - j), karis(k, "#000000", r() * 0.14)); }
  for (let i = 0; i < w; i += boy) cizgi(g, P(x + i, y, z), P(x + i, y + d, z), renkler[2]);
  for (let j = 0; j < d; j += boy) cizgi(g, P(x, y + j, z), P(x + w, y + j, z), renkler[2]);
}
export function neonHali(g, P, x, y, w, d, z, r) {
  yuzey(g, P, x, y, z, w, d, "#1c1440", "#241a50", 0.5);
  const R = ["#ff48c8", "#40f0e0", "#ffd830", "#90f040", "#ff7038"];
  for (let i = 6; i < w - 6; i += 13) for (let j = 6; j < d - 6; j += 13) {
    const a = x + i + r() * 6, b = y + j + r() * 6, k = karis(R[Math.floor(r() * 5)], "#1c1440", 0.35), t = Math.floor(r() * 4), p = (u, v) => P(a + u, b + v, z);
    if (t === 0) { cizgi(g, p(0, 0), p(5, 0), k); cizgi(g, p(5, 0), p(2, 4), k); cizgi(g, p(2, 4), p(0, 0), k); }
    else if (t === 1) { cizgi(g, p(0, 0), p(3, 3), k); cizgi(g, p(3, 3), p(3, 6), k); cizgi(g, p(3, 6), p(6, 8), k); }
    else if (t === 2) yuzey(g, P, a, b, z, 3, 3, k); else { const [m, n] = p(0, 0); for (let q = 0; q < 12; q++) kutu(g, m + Math.cos(q / 1.9) * 4, n + Math.sin(q / 1.9) * 2, 1, 1, k); }
  }
}
export { uc, nokta, genislik, yaz, izdusum, neon };
