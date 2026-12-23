import { S, kutu, cokgen, cizgi, blok, yuzey, duvarX, duvarY, kure, silindir, karis } from "./cizim.js";
import { uc, nokta, METAL, KOYU, AHSAP, CEVIZ, BEYAZ } from "./esyalar.js";
import { karma, koyult } from "./kisi.js";

const kur = (s, x, y, z, w, d, h, ciz, sec) => s.esya(x, y, z, w, d, h, (g, P) => {
  const B = (a, b, c, e, f, i, r, p, cer) => blok(g, P, x + a, y + b, z + c, e, f, i, Array.isArray(r) ? r : uc(r), p, cer), X = (a, e, b, c, i, r) => duvarX(g, P, x + a, e, y + b, z + c, i, r), Y = (b, e, a, c, i, r) => duvarY(g, P, y + b, e, x + a, z + c, i, r), U = (a, b, c, e, f, r) => yuzey(g, P, x + a, y + b, z + c, e, f, r), N = (a, b, c) => P(x + a, y + b, z + c);
  ciz({ g, P, B, X, Y, U, N });
}, sec);
const cam = (g, fn, o = 0.3) => { g.globalAlpha = o; fn(); g.globalAlpha = 1; };

const V = {
  akvaryum: [30, 14, (s, x, y, z) => {
    s.isik(x + 15, y + 20, z, 30, "#2080c0", 0.5);
    kur(s, x, y, z, 30, 14, 34, ({ g, B, X, N }) => {
      B(0, 0, 0, 30, 14, 11, CEVIZ, "#dc9464"); X(2, 12, 14, 2, 7, "#8c4c28"); X(16, 12, 14, 2, 7, "#8c4c28"); B(1, 1, 11, 28, 12, 18, ["#5cc8f0", "#2878c0", "#1c5898"], "#b8f0ff"); X(2, 26, 13, 12, 3, "#e0c080");
      [[5, "#ff5890", 6], [9, "#ff8a3c", 4], [21, "#c070ff", 7], [25, "#50e090", 5]].forEach(([a, r, h]) => { X(a, 2, 13, 14, h, r); X(a - 1, 1, 13, 16, h - 3, karis(r, "#ffffff", 0.3)); X(a + 2, 1, 13, 15, h - 2, koyult(r, 0.7)); });
      X(2, 1, 13, 14, 13, "#a8e8ff"); B(0, 0, 29, 30, 14, 3, "#38384c", "#8888a4"); X(3, 24, 14, 30, 1, "#e8ffff"); void N; void g;
    });
    s.oynar(x + 30, y + 14, (g, t) => { [[0, "#ffb020", 20, 900], [1, "#ff5048", 24, 1300], [2, "#f8f8ff", 17, 1100]].forEach(([i, r, h, v]) => { const u = Math.sin(t / v + i * 2), p = s.P(x + 14 + u * 9, y + 13, z + h), yon = Math.cos(t / v + i * 2) > 0 ? 1 : -1; nokta(g, [p[0] - 1, p[1]], r, 3, 2); nokta(g, [p[0] - 2 * yon, p[1]], koyult(r, 0.7), 1, 2); }); const k = (t / 60) % 14; nokta(g, s.P(x + 7, y + 13, z + 15 + k), "#e0ffff"); }, 1);
  }],
  teraryum: [28, 14, (s, x, y, z) => {
    s.isik(x + 14, y + 20, z, 26, "#a07020", 0.45);
    kur(s, x, y, z, 28, 14, 32, ({ g, P, B, X, N }) => {
      B(0, 0, 0, 28, 14, 9, AHSAP, "#ffc890"); B(1, 1, 9, 26, 12, 18, ["#8cc870", "#3c6838", "#2c4c2c"], "#d8ffc0"); X(2, 24, 13, 10, 4, "#b87840"); X(2, 24, 13, 14, 1, "#d8a060");
      [[4, 9, "#48c050"], [7, 6, "#80e060"], [20, 10, "#38a048"], [23, 6, "#70d858"]].forEach(([a, h, r]) => { X(a, 1, 13, 14, h, r); X(a - 1, 3, 13, 15 + h * 0.5, 2, r); X(a - 1, 3, 13, 13 + h, 1, karis(r, "#ffffff", 0.3)); });
      X(10, 9, 13, 14, 2, "#8c5830"); cizgi(g, N(10, 13, 16), N(18, 13, 19), "#a86c3c"); B(0, 0, 27, 28, 14, 3, "#3c3c4c", "#80809c"); B(18, 4, 30, 6, 6, 3, "#ff8a3c", "#ffd0a0"); void P;
    });
    s.oynar(x + 28, y + 14, (g, t) => { const [a, b] = s.P(x + 13 + (t % 6000 < 3000 ? 0 : 2), y + 13, z + 19); kutu(g, a - 2, b, 5, 2, "#a0f048"); kutu(g, a + 3, b - 1, 2, 2, "#c8ff80"); kutu(g, a + 4, b - 1, 1, 1, S); kutu(g, a - 5, b + 1, 3, 1, "#70c030"); if (t % 2300 < 160) kutu(g, a + 5, b, 2, 1, "#ff5070"); }, 1);
  }],
  muzik: [28, 20, (s, x, y, z) => {
    kur(s, x, y, z, 28, 20, 34, ({ g, B, X, N }) => {
      B(0, 0, 0, 16, 12, 18, ["#3c3440", "#241c2c", "#18121e"], "#6c6078"); X(1, 14, 12, 1, 12, "#4c4456"); for (let i = 0; i < 14; i += 2) for (let j = 0; j < 12; j += 2) X(1 + i, 1, 12, 1 + j, 1, "#746880"); X(1, 14, 12, 14, 3, "#d8a048"); [3, 6, 9, 12].forEach((i) => X(i, 1, 12, 15, 1, S));
      const [a, b] = N(23, 14, 0), govde = (h, w, r) => kutu(g, a - w, b - h, 2 * w + 1, 1, r);
      for (let j = 0; j < 13; j++) { const w = [3, 4, 5, 5, 5, 4, 3, 3, 4, 4, 4, 3, 2][j]; govde(j + 1, w + 1, S); govde(j + 1, w, w > 4 && j < 3 ? "#a02818" : "#e84830"); } kutu(g, a - 3, b - 12, 2, 9, "#ff8868"); kutu(g, a - 1, b - 10, 3, 3, "#201018"); kutu(g, a - 2, b - 4, 5, 1, "#f8e0b0"); kutu(g, a - 1, b - 31, 3, 19, S); kutu(g, a, b - 30, 1, 20, "#c88850"); kutu(g, a - 2, b - 35, 5, 5, S); kutu(g, a - 1, b - 34, 3, 3, "#3c2418"); for (const i of [-2, 2]) kutu(g, a + i, b - 33, 1, 1, "#ffffff"); kutu(g, a, b - 28, 1, 24, "#ffe8c0");
    });
    s.oynar(x + 28, y + 20, (g, t) => { for (let i = 0; i < 2; i++) { const u = (t / 2600 + i * 0.5) % 1, [a, b] = s.P(x + 8, y + 10, z + 20 + u * 16); g.globalAlpha = 1 - u; const r = i ? "#40f0e0" : "#ff70d0", p = a + Math.round(Math.sin(u * 6 + i) * 4); kutu(g, p, b, 2, 2, r); kutu(g, p + 1, b - 4, 1, 4, r); kutu(g, p + 2, b - 4, 2, 1, r); } g.globalAlpha = 1; }, 1);
  }],
  teleskop: [20, 20, (s, x, y, z) => kur(s, x, y, z, 20, 20, 40, ({ g, N }) => {
    const [a, b] = N(10, 11, 0); [[-8, 1], [7, 3], [1, -5]].forEach(([i, j]) => { cizgi(g, [a, b - 18], [a + i, b + j], S); cizgi(g, [a + 1, b - 18], [a + i + 1, b + j], "#c88850"); }); kutu(g, a - 3, b - 22, 7, 5, S); kutu(g, a - 2, b - 21, 5, 3, "#8888a4");
    for (let i = -11; i <= 13; i++) { const y0 = b - 25 - Math.round(i * 0.62), h = i > 6 ? 5 : i > -4 ? 4 : 3; kutu(g, a + i, y0 - h, 1, 2 * h, S); kutu(g, a + i, y0 - h + 1, 1, 2 * h - 2, i > 11 ? "#a8f0ff" : i === 6 || i === -4 ? "#ffd040" : "#f0f0fc"); kutu(g, a + i, y0 + h - 3, 1, 2, i > 11 ? "#60b8e0" : "#9890c8"); } kutu(g, a - 14, b - 17, 4, 4, S); kutu(g, a - 13, b - 16, 2, 2, "#585870");
  })],
  roket: [22, 22, (s, x, y, z) => {
    s.isik(x + 11, y + 14, z, 24, "#ff7030", 0.45);
    kur(s, x, y, z, 22, 22, 56, ({ g, B, N }) => {
      B(0, 0, 0, 22, 22, 3, ["#686880", "#444458", "#30303f"], "#a0a0bc"); const [a, b] = N(11, 11, 3); [[-10, -7], [9, 6]].forEach(([i, k]) => cokgen(g, [[a + (i > 0 ? 4 : -4), b - 16], [a + i, b - 3], [a + k, b + 1], [a + (i > 0 ? 4 : -4), b - 5]], "#e83848"));
      for (let j = 3; j < 46; j++) { const w = j < 30 ? 6 : Math.round(6 * Math.sqrt(Math.max(0, 1 - ((j - 30) / 16) ** 2))); kutu(g, a - w - 1, b - j, 2 * w + 3, 1, S); for (let i = -w; i <= w; i++) kutu(g, a + i, b - j, 1, 1, j > 35 ? (i < 0 ? "#ff6050" : "#c02838") : j === 34 || j === 12 ? "#e83848" : i < -w * 0.4 ? "#ffffff" : i < w * 0.4 ? "#dcdcec" : "#9898b8"); }
      kutu(g, a - 3, b - 29, 7, 7, S); kutu(g, a - 2, b - 28, 5, 5, "#58c8ff"); kutu(g, a - 2, b - 28, 2, 2, "#e0ffff"); kutu(g, a - 4, b - 3, 9, 4, S); kutu(g, a - 3, b - 2, 7, 2, "#707088"); cokgen(g, [[a - 1, b - 16], [a + 2, b - 16], [a + 2, b], [a - 1, b]], "#b02030");
    });
    s.oynar(x + 22, y + 22, (g, t) => { const [a, b] = s.P(x + 11, y + 11, z + 3); for (let i = 0; i < 4; i++) { const u = (t / 1700 + i / 4) % 1; g.globalAlpha = 0.45 * (1 - u); kutu(g, a - 4 - u * 9 + i * 4, b - u * 5, 4 + u * 4, 3, "#e0d8f0"); } g.globalAlpha = 1; }, 1);
  }],
  kasa: [22, 20, (s, x, y, z) => kur(s, x, y, z, 22, 20, 26, ({ g, B, X, N }) => {
    B(0, 0, 0, 20, 14, 24, ["#7c88a8", "#48546c", "#343e54"], "#b0bcd8"); X(2, 16, 14, 3, 18, "#2c3648"); X(3, 14, 14, 4, 16, "#5c6884"); const [a, b] = N(10, 14, 12); for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const u = Math.hypot(i, j); if (u < 4.4) kutu(g, a + i, b + j, 1, 1, u > 3.2 ? "#ffd860" : u < 1.3 ? "#ffd860" : "#38445c"); } X(15, 1, 14, 8, 8, "#c0ccdc");
    [[2, 16], [8, 17], [14, 16]].forEach(([i, j], k) => { for (let h = 0; h < 3 - (k % 2); h++) { const [p, q] = N(i + 2, j + 1, h * 2); kutu(g, p - 4, q - 3, 9, 4, S); kutu(g, p - 3, q - 2, 7, 2, "#ffc830"); kutu(g, p - 3, q - 2, 3, 1, "#fff0a0"); } });
  })],
  veri: [26, 12, (s, x, y, z) => {
    s.isik(x + 13, y + 18, z, 28, "#208878", 0.45);
    kur(s, x, y, z, 26, 12, 38, ({ B, X }) => { B(3, 2, 0, 20, 8, 3, KOYU, "#8888a4"); B(11, 4, 3, 4, 4, 10, METAL); B(0, 3, 13, 26, 4, 23, "#383850", "#8888a8"); X(1.5, 23, 7, 15, 19, "#06141c"); });
    s.oynar(x + 26, y + 12, (g, t) => { const P = s.P, n = Math.floor(t / 260); for (let i = 0; i < 10; i++) { const h = 3 + (karma("v" + (i + n)) % 9), r = i % 3 === 2 ? "#ff70b0" : "#40f0c0"; duvarX(g, P, x + 2.5 + i * 2.1, 1.4, y + 7, z + 16, h, r); } let o = null; for (let i = 0; i < 11; i++) { const p = P(x + 2.5 + i * 2.05, y + 7, z + 27 + (karma("w" + (i + n)) % 5)); if (o) cizgi(g, o, p, "#ffd040"); o = p; } }, 1);
  }],
  robot: [20, 16, (s, x, y, z) => {
    s.isik(x + 10, y + 16, z, 22, "#4080e0", 0.4);
    kur(s, x, y, z, 20, 16, 40, ({ g, B, X, N }) => { B(3, 4, 0, 5, 8, 5, KOYU); B(12, 4, 0, 5, 8, 5, KOYU); B(2, 3, 5, 16, 10, 14, ["#f4f4ff", "#c0c4e0", "#8c90b8"], "#ffffff"); X(5, 10, 13, 9, 7, "#283058"); X(6, 2, 13, 13, 2, "#50e8a0"); X(9, 2, 13, 13, 2, "#ffd040"); X(12, 2, 13, 13, 2, "#ff6080"); X(6, 8, 13, 10, 1, "#58a8ff"); B(-1, 5, 7, 3, 5, 11, "#9498c0"); B(18, 5, 7, 3, 5, 11, "#9498c0"); B(4, 2, 20, 12, 10, 11, ["#ffffff", "#d0d4ec", "#989cc4"], "#ffffff"); X(5, 10, 12, 22, 6, "#141830"); const [a, b] = N(10, 7, 31); kutu(g, a, b - 6, 1, 6, "#8888a4"); });
    s.oynar(x + 20, y + 16, (g, t) => { const P = s.P, k = t % 3400 < 130 ? 1 : 3; for (const i of [6.5, 11]) duvarX(g, P, x + i, 2, y + 12, z + 24, k, "#58f0ff"); const [a, b] = P(x + 10, y + 7, z + 38); kutu(g, a - 1, b - 1, 3, 3, t % 900 < 450 ? "#ff5070" : "#802838"); }, 1);
  }],
  beyin: [18, 18, (s, x, y, z) => {
    s.isik(x + 9, y + 12, z, 26, "#c040a0", 0.55);
    kur(s, x, y, z, 18, 18, 42, ({ g, B, N }) => { B(1, 1, 0, 16, 16, 9, ["#606080", "#40405c", "#2c2c44"], "#9c9cc0"); const [a, b] = N(9, 9, 9); silindir(g, a, b, 9, 2, METAL, "#d8d8e8"); cam(g, () => { kutu(g, a - 8, b - 27, 17, 26, "#80f0d0"); }, 0.4); kure(g, a, b - 14, 7, 6, ["#a83870", "#d85898", "#ff90c0", "#ffc8e0"], 4, 0.4); cizgi(g, [a, b - 19], [a, b - 9], "#a83870"); kutu(g, a - 1, b - 8, 3, 4, "#d85898"); cam(g, () => { kutu(g, a - 6, b - 26, 2, 22, "#ffffff"); }, 0.5); kutu(g, a - 9, b - 27, 1, 26, "#c0fff0"); kutu(g, a + 9, b - 27, 1, 26, "#60b0a0"); silindir(g, a, b - 27, 9, 3, METAL, "#e8e8f8"); });
    s.oynar(x + 18, y + 18, (g, t) => { const [a, b] = s.P(x + 9, y + 9, z + 9); for (let i = 0; i < 3; i++) { const u = (t / 2400 + i / 3) % 1; kutu(g, a - 5 + i * 4, b - 3 - u * 22, 1, 1, "#f0fffa"); } }, 1);
  }],
  deney: [30, 16, (s, x, y, z) => {
    s.isik(x + 15, y + 22, z, 26, "#40a060", 0.4);
    kur(s, x, y, z, 30, 16, 32, ({ g, B, X, N }) => { B(0, 0, 0, 30, 14, 12, ["#f0f4ff", "#a8b0cc", "#7c84a4"], "#ffffff"); [2, 11, 20].forEach((i) => { X(i, 8, 14, 2, 8, "#8890b0"); X(i + 3, 2, 14, 7, 1, "#ffffff"); }); [[5, "#50f090", 0], [13, "#ff70c0", 1], [25, "#58b8ff", 0]].forEach(([i, r, k]) => { const [a, b] = N(i, 7, 12); if (k) { kutu(g, a - 2, b - 14, 5, 14, S); kutu(g, a - 1, b - 13, 3, 12, "#d8f4ff"); kutu(g, a - 1, b - 8, 3, 7, r); } else { for (let j = 0; j < 9; j++) { const w = 5 - Math.floor(j / 2); kutu(g, a - w - 1, b - j - 1, 2 * w + 3, 1, S); kutu(g, a - w, b - j - 1, 2 * w + 1, 1, j < 5 ? r : "#d8f4ff"); } kutu(g, a - 2, b - 14, 5, 6, S); kutu(g, a - 1, b - 14, 3, 6, "#d8f4ff"); kutu(g, a - 3, b - 4, 1, 2, "#ffffff"); } }); const [a, b] = N(19, 7, 12); kutu(g, a - 3, b - 2, 7, 2, S); kutu(g, a + 1, b - 13, 2, 12, "#38384c"); kutu(g, a - 3, b - 14, 3, 7, S); kutu(g, a - 2, b - 13, 1, 5, "#a0a8c8"); });
    s.oynar(x + 30, y + 16, (g, t) => { for (const [i, r] of [[5, "#90ffb8"], [25, "#a0dcff"]]) for (let k = 0; k < 2; k++) { const u = (t / 1900 + k / 2 + i) % 1, [a, b] = s.P(x + i, y + 7, z + 27); g.globalAlpha = 1 - u; kutu(g, a + Math.sin(u * 7 + k) * 2, b - u * 10, 2, 2, r); } g.globalAlpha = 1; }, 1);
  }],
  spor: [30, 14, (s, x, y, z) => kur(s, x, y, z, 30, 14, 26, ({ g, B, N }) => { [1, 26].forEach((i) => B(i, 3, 0, 3, 8, 22, KOYU, "#8888a4")); [6, 16].forEach((h) => { B(1, 4, h, 28, 6, 1, METAL); [["#ff5048", 6], ["#40c8f0", 15], ["#ffd040", 24]].forEach(([r, i]) => { const [a, b] = N(i, 8, h + 2); kutu(g, a - 4, b - 3, 9, 5, S); kutu(g, a - 3, b - 2, 7, 3, "#a0a0b8"); kutu(g, a - 4, b - 4, 3, 7, S); kutu(g, a - 3, b - 3, 1, 5, r); kutu(g, a + 2, b - 4, 3, 7, S); kutu(g, a + 3, b - 3, 1, 5, r); }); }); })],
  mutfak: [30, 14, (s, x, y, z) => {
    s.isik(x + 20, y + 20, z, 24, "#c07030", 0.4);
    kur(s, x, y, z, 30, 14, 38, ({ g, B, X, N }) => { B(0, 0, 0, 13, 12, 36, ["#ff9cb0", "#e05870", "#a83c54"], "#ffd0d8"); X(1, 11, 12, 21, 1, "#8c3048"); X(2, 1, 12, 24, 6, "#ffffff"); X(2, 1, 12, 12, 6, "#ffffff"); X(7, 3, 12, 29, 3, "#ffd040"); X(6, 4, 12, 14, 4, "#fff4d8"); B(14, 0, 0, 16, 13, 17, BEYAZ, "#ffffff"); X(16, 12, 13, 2, 9, "#28283a"); X(17, 10, 13, 3, 6, "#c86020"); X(16, 12, 13, 13, 2, "#50506a"); const [a, b] = N(21, 6, 17); kutu(g, a - 6, b - 8, 13, 8, S); kutu(g, a - 5, b - 7, 11, 6, "#4890e0"); kutu(g, a - 5, b - 7, 4, 6, "#a0d0ff"); kutu(g, a - 6, b - 9, 13, 2, "#c8d8f0"); });
    s.oynar(x + 30, y + 14, (g, t) => { const [a, b] = s.P(x + 21, y + 6, z + 27); for (let i = 0; i < 3; i++) { const u = (t / 1500 + i / 3) % 1; g.globalAlpha = 0.55 * (1 - u); kutu(g, a - 3 + i * 3 + Math.sin(u * 8) * 2, b - u * 14, 2, 2, "#ffffff"); } g.globalAlpha = 1; }, 1);
  }],
  kamera: [20, 20, (s, x, y, z) => { s.isik(x + 10, y + 12, z, 20, "#c0a060", 0.35); kur(s, x, y, z, 20, 20, 36, ({ g, N }) => { const [a, b] = N(10, 11, 0); [[-8, 2], [8, 3], [0, -4]].forEach(([i, j]) => { cizgi(g, [a, b - 17], [a + i, b + j], S); cizgi(g, [a + 1, b - 17], [a + i + 1, b + j], "#8888a4"); }); kutu(g, a - 10, b - 31, 21, 15, S); kutu(g, a - 9, b - 30, 19, 13, "#3c3c50"); kutu(g, a - 9, b - 30, 19, 4, "#c8ccdc"); kutu(g, a - 9, b - 27, 19, 1, "#80849c"); kutu(g, a - 4, b - 34, 9, 4, S); kutu(g, a - 3, b - 33, 7, 3, "#a8acc4"); for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const u = Math.hypot(i, j); if (u < 6.4) kutu(g, a + i, b - 22 + j, 1, 1, u > 5.3 ? S : u > 4 ? "#70708c" : u > 2.6 ? "#182848" : i + j < -1 ? "#a8e0ff" : "#4070c8"); } kutu(g, a + 6, b - 29, 2, 1, "#ff4040"); }); }],
  yumak: [22, 18, (s, x, y, z) => kur(s, x, y, z, 22, 18, 20, ({ g, N }) => { const [a, b] = N(11, 10, 0), top = (i, j, r, renk) => kure(g, a + i, b + j, r, r, [koyult(renk, 0.5), koyult(renk, 0.75), renk, karis(renk, "#ffffff", 0.35)], 2, 0.3); top(-6, -13, 6, "#ff70b0"); top(6, -14, 6, "#40d0c0"); top(0, -17, 6, "#ffd040"); cizgi(g, [a - 12, b - 28], [a + 2, b - 13], "#f0d8a8"); cizgi(g, [a + 12, b - 29], [a - 1, b - 14], "#f0d8a8"); silindir(g, a, b, 13, 8, ["#d89858", "#a86830", "#744418"], "#00000000"); for (let j = 0; j < 8; j += 2) for (let i = -12; i < 12; i += 4) kutu(g, a + i + (j % 4), b - j + 2, 2, 1, "#f0c080"); kure(g, a + 15, b + 2, 5, 4, ["#6828a0", "#9848d8", "#c080ff"], 2, 0.3); cizgi(g, [a + 11, b + 4], [a + 4, b + 8], "#c080ff"); })],
  kure: [18, 18, (s, x, y, z) => { kur(s, x, y, z, 18, 18, 34, ({ g, N }) => { const [a, b] = N(9, 9, 0); [[-7, 1], [7, 1], [0, 4]].forEach(([i, j]) => { cizgi(g, [a, b - 9], [a + i, b + j], S); cizgi(g, [a, b - 10], [a + i, b + j - 1], "#c87840"); }); kutu(g, a - 1, b - 12, 3, 5, "#8c4c28"); for (let i = 0; i < 40; i++) { const u = (i / 40) * 6.283; kutu(g, a + Math.cos(u) * 13, b - 21 + Math.sin(u) * 13, 2, 2, i % 2 ? "#ffd860" : "#c89030"); } kure(g, a, b - 21, 10, 10, ["#183c80", "#2868c0", "#48a0f0", "#90d8ff"], 1, 0); }); s.oynar(x + 18, y + 18, (g, t) => { const [a, b] = s.P(x + 9, y + 9, z), m = [[2, -5, 6, 4], [8, 1, 5, 5], [16, -3, 7, 6], [21, 4, 4, 3], [29, -6, 6, 4]]; for (const [i, j, w, h] of m) for (let u = 0; u < w; u++) for (let v = 0; v < h; v++) { const p = ((i + u + t / 260) % 36) - 10, q = j + v; if (Math.hypot(p, q) < 9.4 && (u || v) && (u < w - 1 || v < h - 1)) kutu(g, a + p, b - 21 + q, 1, 1, p > 3 ? "#389038" : "#70d850"); } }, 1); }],
  uretici: [22, 20, (s, x, y, z) => {
    kur(s, x, y, z, 22, 20, 36, ({ B, X, U, N, g }) => { B(0, 0, 0, 22, 18, 8, ["#50506c", "#343448", "#242434"], "#8888ac"); X(3, 8, 18, 2, 4, "#40e0c0"); X(14, 3, 18, 3, 2, "#ff8a3c"); U(3, 3, 8, 16, 12, "#181824"); for (let i = 4; i < 18; i += 3) U(i, 3, 8, 1, 12, "#383850"); B(0, 2, 8, 3, 3, 26, "#ff8a3c", "#ffd0a0"); B(19, 2, 8, 3, 3, 26, "#ff8a3c", "#ffd0a0"); B(0, 2, 32, 22, 3, 3, "#ff8a3c", "#ffd0a0"); B(8, 7, 8, 7, 6, 5, "#50e090", "#b0ffd0"); B(9, 8, 13, 5, 4, 3, "#50e090", "#b0ffd0"); void N; void g; });
    s.oynar(x + 22, y + 20, (g, t) => { const u = Math.abs(((t / 1100) % 2) - 1), P = s.P; blok(g, P, x + 4 + u * 10, y + 4, z + 20, 5, 4, 6, uc("#d8d8e8"), "#ffffff"); const [a, b] = P(x + 6.5 + u * 10, y + 8, z + 18); kutu(g, a, b, 1, 2, "#ffd040"); }, 1);
  }],
  devre: [34, 14, (s, x, y, z) => {
    s.isik(x + 17, y + 20, z, 26, "#30a050", 0.4);
    kur(s, x, y, z, 34, 14, 30, ({ g, B, X, U, N }) => { [1, 30].forEach((i) => [1, 11].forEach((j) => B(i, j, 0, 2, 2, 11, METAL))); B(0, 0, 11, 34, 14, 2, ["#c88c5c", "#8c5430", "#603818"], "#f0c090"); B(2, 2, 13, 14, 8, 12, ["#c8d0e0", "#8c98b0", "#606c84"], "#ffffff"); X(3, 8, 10, 15, 8, "#04180c"); [13, 13].forEach((i, k) => X(i, 2, 10, 15 + k * 5, 2, k ? "#ffd040" : "#ff5048")); U(18, 4, 13, 13, 8, "#188848"); [[20, 5], [24, 8], [28, 6]].forEach(([i, j]) => B(i, j, 13, 3, 3, 1, "#20202c")); for (let i = 19; i < 31; i += 2) U(i, 11, 13, 1, 1, "#ffd860"); cizgi(g, N(16, 6, 16), N(20, 7, 14), "#ff5048"); cizgi(g, N(16, 8, 15), N(21, 10, 13), "#58c8ff"); });
    s.oynar(x + 34, y + 14, (g, t) => { let o = null; for (let i = 0; i <= 14; i++) { const p = s.P(x + 3.5 + i * 0.52, y + 10, z + 19 + Math.sin(i * 0.9 + t / 180) * 2.6); if (o) cizgi(g, o, p, "#50ff80"); o = p; } if (t % 800 < 400) nokta(g, s.P(x + 29, y + 5, z + 14), "#ff4040", 2, 1); }, 1);
  }],
  kitaplik: [34, 10, (s, x, y, z) => s.kitaplik(x, y, z)],
  saat: [14, 12, (s, x, y, z) => { kur(s, x, y, z, 14, 12, 46, ({ g, B, X, N }) => { B(0, 0, 0, 14, 11, 7, CEVIZ, "#dc9464"); B(1, 1, 7, 12, 9, 22, CEVIZ); X(3, 8, 10, 9, 17, "#240e06"); B(0, 0, 29, 14, 11, 15, CEVIZ, "#dc9464"); const [a, b] = N(7, 11, 36); for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const u = Math.hypot(i, j); if (u < 6.2) kutu(g, a + i, b + j, 1, 1, u > 5 ? "#ffd040" : "#fff8e0"); } }); s.oynar(x + 14, y + 12, (g, t) => { const d = new Date(), P = s.P, [a, b] = P(x + 7, y + 11, z + 36), k = (u, r, c) => cizgi(g, [a, b], [Math.round(a + Math.sin(u) * r), Math.round(b - Math.cos(u) * r)], c); k((d.getHours() + d.getMinutes() / 60) * 0.5236, 2.6, "#201018"); k(d.getMinutes() * 0.10472, 4.2, "#c02030"); const [p, q] = P(x + 7 + Math.sin(t / 480) * 2.4, y + 10, z + 13); cizgi(g, P(x + 7, y + 10, z + 25), [p, q], "#e0a030"); kutu(g, p - 1, q - 1, 3, 3, "#ffe070"); }, 1); }],
  magaza: [26, 18, (s, x, y, z) => kur(s, x, y, z, 26, 18, 28, ({ g, B, X, N }) => { [6, 14].forEach((i) => { const [a, b] = N(i + 2, 15, 0); kutu(g, a - 2, b - 3, 4, 4, S); kutu(g, a - 1, b - 2, 2, 2, "#8888a0"); }); [["#ff5078", 4, 9], ["#ffd040", 9, 13], ["#40c8f0", 13, 8], ["#80e060", 7, 7]].forEach(([r, i, h]) => B(i, 6, 7, 5, 6, h, r, karis(r, "#ffffff", 0.5))); for (let i = 2; i <= 20; i += 3) cizgi(g, N(i, 15, 5), N(i, 15, 15), "#e0e4f4"); for (const h of [5, 10, 15]) { cizgi(g, N(2, 15, h), N(20, 15, h), h === 15 ? "#ffffff" : "#a8b0c8"); cizgi(g, N(20, 15, h), N(20, 4, h), "#8890a8"); } cizgi(g, N(2, 15, 5), N(0, 15, 21), "#e0e4f4"); cizgi(g, N(0, 15, 21), N(0, 5, 21), "#ff5048"); cizgi(g, N(0, 15, 22), N(0, 5, 22), "#ff9080"); void X; })],
  telefon: [16, 16, (s, x, y, z) => { s.isik(x + 8, y + 16, z, 22, "#d04040", 0.45); kur(s, x, y, z, 16, 16, 46, ({ g, B, X, Y }) => { B(0, 0, 0, 16, 16, 4, "#b82030"); B(1, 1, 4, 14, 14, 34, ["#ffe8b0", "#ffe0a0", "#d8a860"]); for (const i of [1, 7, 13]) { X(i, 2, 15, 4, 34, "#e83040"); Y(i, 2, 15, 4, 34, "#a81c2c"); } for (const h of [4, 14, 24, 33]) { X(1, 14, 15, h, 2, "#e83040"); Y(1, 14, 15, h, 2, "#a81c2c"); } X(4, 2, 15, 17, 6, "#38384c"); B(0, 0, 38, 16, 16, 5, "#e83040", "#ff90a0"); X(2, 12, 16, 39, 3, "#fff8e0"); for (let i = 3; i < 13; i += 2) X(i, 1, 16, 40, 1, "#38283c"); B(3, 3, 43, 10, 10, 2, "#e83040", "#ff90a0"); void g; }); }],
  sovale: [22, 18, (s, x, y, z) => kur(s, x, y, z, 22, 18, 42, ({ g, N, B }) => { const [a, b] = N(9, 10, 0); [[-9, 2], [9, 3], [2, -5]].forEach(([i, j]) => { cizgi(g, [a, b - 38], [a + i, b + j], S); cizgi(g, [a + 1, b - 38], [a + i + 1, b + j], "#d89050"); }); kutu(g, a - 11, b - 34, 23, 21, S); kutu(g, a - 10, b - 33, 21, 19, "#fff8e8"); kutu(g, a - 9, b - 32, 19, 17, "#5038a8"); kutu(g, a - 9, b - 24, 19, 9, "#ff6090"); kutu(g, a - 9, b - 20, 19, 5, "#ff9850"); kure(g, a + 2, b - 24, 4, 4, ["#ffd040", "#fff0a0"], 1, 0); kutu(g, a - 9, b - 18, 8, 3, "#28184c"); kutu(g, a - 6, b - 20, 4, 2, "#28184c"); kutu(g, a - 11, b - 13, 23, 2, "#a86830"); [["#ff5048", 17], ["#40c8f0", 14]].forEach(([r, j], i) => { const [p, q] = N(18 + i, j - 3 * i, 0); silindir(g, p, q, 3, 4, METAL, r); }); void B; })],
  kahveBari: [48, 14, (s, x, y, z) => s.kahveBari(x, y, z)],
  studyo: [46, 52, (s, x, y, z) => s.studyo(x, y, z)],
  atariler: [51, 15, (s, x, y, z) => ["#8c48e0", "#e84038", "#2888d8"].forEach((r, i) => s.atari(x + i * 18, y, z, r, i))],
  masaHokey: [38, 22, (s, x, y, z) => s.masaHokey(x, y, z)],
  heykel: [28, 20, (s, x, y, z) => s.heykel(x + 3, y + 3, z)],
  koliler: [34, 32, (s, x, y, z) => s.koliler(x, y, z)],
  tezgah: [40, 14, (s, x, y, z) => s.tezgah(x, y, z)],
  askilik: [30, 6, (s, x, y, z) => s.askilik(x, y, z)],
  kanepe: [34, 17, (s, x, y, z, tema) => s.kanepe(x, y, z, 34, tema?.puf || "#ff8048")],
  sehpa: [20, 13, (s, x, y, z) => s.sehpa(x, y, z)],
  puf: [14, 14, (s, x, y, z, tema) => s.puf(x + 7, y + 7, z, tema?.puf || "#ff8048")],
  toplanti: [32, 22, (s, x, y, z) => s.toplanti(x, y + 2, z)],
  arcade: [15, 15, (s, x, y, z) => s.atari(x, y, z, "#8c48e0", 0)],
  kediAgaci: [18, 18, (s, x, y, z) => { kur(s, x, y, z, 18, 18, 38, ({ B, X, N, g }) => { B(0, 0, 0, 18, 18, 3, "#c89868", "#f0d0a0"); B(3, 3, 3, 4, 4, 14, "#e0c090"); B(12, 10, 3, 4, 4, 24, "#e0c090"); for (let i = 5; i < 26; i += 3) { X(12, 4, 14, i, 1, "#a87840"); if (i < 16) X(3, 4, 7, i, 1, "#a87840"); } B(0, 0, 17, 11, 11, 3, "#e87898", "#ffb8c8"); B(8, 6, 27, 11, 11, 3, "#e87898", "#ffb8c8"); const [a, b] = N(4, 11, 12); kutu(g, a, b, 1, 5, "#d8d8e8"); kutu(g, a - 1, b + 5, 3, 3, "#ffd040"); }); s.kedi(x + 14, y + 12, z + 30); }],
  tvler: [30, 12, (s, x, y, z) => s.tvler(x, y, z)],
  sunucu: [15, 15, (s, x, y, z) => s.sunucu(x, y, z)],
  otomat: [20, 14, (s, x, y, z) => s.otomat(x, y, z)],
  yazici: [22, 17, (s, x, y, z) => s.yazici(x, y, z)],
  dosya: [27, 12, (s, x, y, z) => s.dosyaDolabi(x, y, z)],
  ev: [26, 20, (s, x, y, z) => { s.isik(x + 13, y + 18, z, 22, "#c09040", 0.4); kur(s, x, y, z, 26, 20, 30, ({ g, B, X, Y, N }) => { B(0, 0, 0, 26, 20, 9, CEVIZ, "#dc9464"); B(2, 2, 9, 22, 16, 1, "#58b048", "#a0e080"); B(6, 5, 10, 13, 9, 8, ["#fff0d8", "#f0d0a8", "#b89068"]); X(8, 3, 14, 12, 3, "#ffc850"); X(14, 3, 14, 10, 6, "#8c4c28"); Y(7, 4, 19, 12, 3, "#ffc850"); cokgen(g, [N(5, 15, 18), N(20, 15, 18), N(20, 9.5, 25), N(5, 9.5, 25)], "#e84838"); cokgen(g, [N(20, 15, 18), N(20, 4, 18), N(20, 9.5, 25)], "#a02c28"); cizgi(g, N(5, 9.5, 25), N(20, 9.5, 25), "#ff9080"); const [a, b] = N(22, 13, 10); kutu(g, a, b - 3, 1, 3, "#7c4c24"); kure(g, a, b - 6, 3, 3, ["#287830", "#48b048", "#80e060"], 1, 0); }); }],
  araba: [30, 16, (s, x, y, z) => kur(s, x, y, z, 30, 16, 20, ({ B, X, Y, N, g }) => { [4, 21].forEach((i) => { const [a, b] = N(i + 2, 16, 3); kure(g, a, b, 4, 4, ["#101018", "#30303c"], 1, 0); kutu(g, a - 1, b - 1, 3, 3, "#c8c8d8"); }); B(0, 1, 3, 30, 14, 6, ["#ff7060", "#e03830", "#a02420"], "#ffb0a0"); B(8, 2, 9, 13, 12, 6, ["#ff7060", "#a0e0ff", "#60a0d0"], "#ffb0a0"); X(14, 1, 14, 9, 6, "#e03830"); X(1, 2, 15, 5, 2, "#fff0a0"); X(27, 2, 15, 5, 2, "#ff9040"); Y(3, 3, 30, 5, 2, "#ffe080"); Y(10, 3, 30, 5, 2, "#ffe080"); [6, 23].forEach((i) => { const [a, b] = N(i, 16, 3); kure(g, a, b, 4, 4, ["#101018", "#30303c"], 1, 0); kutu(g, a - 1, b - 1, 3, 3, "#c8c8d8"); }); })],
};

const ESLES = [
  ["akvaryum", /reef|aqua|akvaryum|bal[ıi]k|fish|mercan|coral|ocean|okyanus|deniz|\bsea/i], ["teraryum", /vivar|terra|teraryum|s[üu]r[üu]ngen|reptile|lizard|gecko|plant|bitki|garden|bah[çc]e|b[öo]cek|insect|bug|kar[ıi]nca|^ant/i],
  ["arcade", /roblox|zomb|robo(?!t)|oyun|game|unity|godot|unreal|arcade|minecraft|\bmc\b/i], ["beyin", /brain|beyin|mind|zihin|psik|psych|focus|odak|second|memory|haf[ıi]za|meditat/i], ["robot", /robot|\bai\b|\bbot|yapay|gpt|llm|agent|asistan|assistant|claude|\bml\b|model/i],
  ["muzik", /m[üu]zi[kc]|\bmusic|ses(?!s)|sound|audio|zil|ring|podcast|guitar|gitar|song|radio|radyo|spotify|synth/i], ["teleskop", /astro|space|uzay|star|y[ıi]ld[ıi]z|moon|\bay\b|nasa|planet|gezegen|orbit/i], ["roket", /launch|startup|deploy|rocket|roket|ship|landing|yay[ıi]n|mvp|atis|h[ıi]z/i],
  ["kasa", /bank|para|money|finan|pay|[öo]deme|crypto|coin|wallet|c[üu]zdan|b[üu]t[çc]e|budget|fatura|invoice|tax|vergi|auth|security|g[üu]venlik|vpn|password|[şs]ifre/i], ["veri", /data|veri|analy|analiz|stat|chart|grafik|dashboard|sql|trade|borsa|stock|metric|aso|scout|rapor|report/i],
  ["deney", /lab|deney|chem|kimya|bio|biyo|research|ara[şs]t[ıi]rma|science|bilim|experiment|test/i], ["spor", /fit|gym|spor|sport|workout|antrenman|health|sa[ğg]l[ıi]k|run|ko[şs]u|yoga|kalori/i], ["mutfak", /food|yemek|recipe|tarif|cook|mutfak|kitchen|restoran|restaurant|cafe|kahve|coffee|diyet|diet/i],
  ["kamera", /foto|photo|camera|kamera|^len|lens|exif|image|resim|g[öo]rsel|reel|video|film|vlog|clip/i], ["yumak", /[öo]rg[üu]|yarn|knit|craft|crochet|diki[şs]|sew|kuma[şs]|fashion|moda/i], ["araba", /car\b|araba|araç|oto|vehicle|motor|yak[ıi]t|fuel|karavan|race|yar[ıi][şs]|taxi|taksi|parking|otopark|g[öo]sterge/i], ["kure", /map|harita|travel|gezi|seyahat|trip|road|\byol|geo|gps|world|d[üu]nya|language|dil|translate|[çc]eviri|web|www|site|html|browser|hava|weather|don-/i],
  ["uretici", /3d|print|cad|blender|stl|maker|donanım|hardware/i], ["devre", /arduino|micro|mikro|chip|iot|embedded|elektronik|circuit|devre|sens[öo]r|firmware|raspberry|esp32|anten|signal/i], ["tvler", /\btv|kumanda|remote|television|stream|yay[ıi]n|film|dizi/i],
  ["kitaplik", /book|kitap|read|oku|note|\bnot|docs|dok[üu]man|ders|school|okul|study|course|kurs|vault|obsidian|wiki|blog|write|yaz[ıi]|essay|tez|thesis|hoca|sunum|exam|s[ıi]nav/i], ["saat", /calend|takvim|time|zaman|saat|clock|todo|habit|al[ıi][şs]kanl[ıi]k|plan|schedule|uyku|sleep|alarm|kalk|remind/i],
  ["magaza", /shop|store|ma[ğg]aza|market|cart|sepet|ecom|e-?ticaret|sat[ıi][şs]|sales|order|sipari[şs]|product/i], ["telefon", /chat|mesaj|messag|mail|posta|social|sosyal|phone|telefon|call|friend|arkada[şs]|kanka|whats|telegram|discord|slack|apk|android|ios|mobile/i], ["sovale", /design|tasar[ıi]m|\bart|sanat|draw|[çc]iz|logo|paint|boya|ressam|icon|simge|brand|figma|color|renk|pixel|piksel|\bui\b|css|theme|tema/i],
  ["kediAgaci", /\bcat|kedi|\bdog|k[öo]pek|\bpet|hayvan|animal|veteriner/i], ["ev", /home|\bev\b|house|emlak|estate|rent|kira|mimar|architect|decor|room|oda|building/i], ["sunucu", /server|sunucu|api|backend|cloud|bulut|docker|infra|devops|\bdb\b|database|kube|proxy|network|host/i], ["dosya", /file|dosya|ar[şs]iv|archive|backup|yedek|convert|d[öo]n[üu][şs]t|sort|csv|pdf|doc|office|law|hukuk/i],
];
const GENEL = ["otomat", "yazici", "dosya", "saat", "kure", "kitaplik", "roket", "robot", "sovale", "veri"];

export const varlikBul = (ad) => ESLES.find(([, r]) => r.test(ad))?.[0] || null;
export function varlikSec(klasorler) {
  const l = [], al = (v) => { if (v && !l.includes(v)) l.push(v); };
  for (const k of klasorler) al(varlikBul(k));
  for (const k of klasorler) if (!varlikBul(k)) { const h = karma(k) % GENEL.length; al(GENEL.find((_, i) => !l.includes(GENEL[(h + i) % GENEL.length])) && GENEL[(h + GENEL.findIndex((_, i) => !l.includes(GENEL[(h + i) % GENEL.length]))) % GENEL.length]); }
  return l;
}
export const varlikBoyu = (v) => V[v].slice(0, 2);
export const varlikCiz = (sahne, v, x, y, z, tema) => V[v][2](sahne, x, y, z, tema);
export const VARLIKLAR = Object.keys(V);
