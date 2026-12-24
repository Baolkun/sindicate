import { S, tuval, kutu, cokgen, cizgi, blok, yuzey, duvarX, duvarY, kure, silindir, karis, konturlu, disk3, boru, donel, levha, ayaklar, yapistir } from "./cizim.js";
import { uc, nokta, kameraCiz, METAL, KOYU, AHSAP, CEVIZ, BEYAZ } from "./esyalar.js";
import { karma, koyult, cevrele } from "./kisi.js";

const kur = (s, x, y, z, w, d, h, ciz, sec) => s.esya(x, y, z, w, d, h, (g, P) => {
  const B = (a, b, c, e, f, i, r, p, cer) => blok(g, P, x + a, y + b, z + c, e, f, i, Array.isArray(r) ? r : uc(r), p, cer), X = (a, e, b, c, i, r) => duvarX(g, P, x + a, e, y + b, z + c, i, r), Y = (b, e, a, c, i, r) => duvarY(g, P, y + b, e, x + a, z + c, i, r), U = (a, b, c, e, f, r) => yuzey(g, P, x + a, y + b, z + c, e, f, r), N = (a, b, c) => P(x + a, y + b, z + c);
  ciz({ g, P, B, X, Y, U, N });
}, sec);
const cam = (g, fn, o = 0.3) => { g.globalAlpha = o; fn(); g.globalAlpha = 1; };

const LASTIK = (n) => (n > 2.4 ? "#14141e" : n > 1.2 ? "#8888a0" : "#e8e8f4");
const tekerlek = (g, P, x, y, z, r = 4) => { disk3(g, P, "x", x, y - 1, z, r, S); disk3(g, P, "x", x, y, z, r, LASTIK); };
const KITA = [[0.3, 0.75, 0.75, 0.4], [0.9, -0.35, 0.36, 0.6], [2.3, 0.85, 0.95, 0.42], [2.2, 0, 0.42, 0.6], [3.5, 0.6, 0.55, 0.55], [4.1, -0.45, 0.42, 0.3], [5.3, 0.25, 0.3, 0.35]];
const kureler = [];
function kureKaresi(n) {
  if (kureler[n]) return kureler[n];
  const c = tuval(21, 21), g = c.getContext("2d");
  for (let q = -8; q <= 8; q++) for (let p = -8; p <= 8; p++) {
    const u = Math.hypot(p, q) / 8.4; if (u > 1) continue;
    const a = p / 8.4, b = -q / 8.4, d = Math.sqrt(1 - u * u), enlem = Math.asin(b * 0.87 + d * 0.5), boylam = Math.atan2(a, d * 0.87 - b * 0.5) - (n / 48) * 6.283;
    const kara = KITA.some(([m, k, e, f]) => { const v = Math.atan2(Math.sin(boylam - m), Math.cos(boylam - m)); return (v / e) ** 2 + ((enlem - k) / f) ** 2 < 1; }), i = 0.62 - a * 0.4 + b * 0.45 - u * u * 0.3;
    const r = enlem > 1.25 ? ["#a8c8e0", "#e8f8ff", "#ffffff"] : kara ? ["#1c6034", "#38a048", "#88e060"] : ["#1c4898", "#3888e0", "#80d0ff"];
    kutu(g, 10 + p, 10 + q, 1, 1, r[i > 0.78 ? 2 : i > 0.36 ? 1 : 0]);
  }
  return (kureler[n] = cevrele(c));
}

const V = {
  akvaryum: [30, 14, (s, x, y, z) => {
    s.isik(x + 15, y + 20, z, 30, "#2080c0", 0.5);
    kur(s, x, y, z, 30, 14, 34, ({ g, B, X, Y, U, N }) => {
      B(0, 0, 0, 30, 14, 11, CEVIZ, "#dc9464"); for (const a of [2, 16]) { X(a, 12, 14, 2, 7, "#8c4c28"); X(a + 5, 2, 14, 6, 1, "#ffd890"); } Y(2, 10, 30, 2, 7, "#54281a");
      B(1, 1, 11, 28, 12, 18, ["#5cc8f0", "#2878c0", "#1c5898"], "#b8f0ff"); X(1, 28, 13, 22, 6, "#3c98d8"); Y(1, 12, 29, 22, 6, "#2870b4"); X(1, 28, 13, 27, 1, "#a8ecff"); Y(1, 12, 29, 27, 1, "#70b8e8");
      X(1, 28, 13, 11, 4, "#e0c080"); X(1, 28, 13, 14, 1, "#fff0b8"); Y(1, 12, 29, 11, 4, "#a88850"); Y(1, 12, 29, 14, 1, "#d0b070");
      const mercan = (F, a, k, r, h) => { F(a, 2, k, 14, h, r); F(a - 1, 1, k, 16, h - 3, karis(r, "#ffffff", 0.3)); F(a + 2, 1, k, 15, h - 2, koyult(r, 0.7)); };
      [[5, "#ff5890", 6], [9, "#ff8a3c", 4], [21, "#c070ff", 7], [25, "#50e090", 5]].forEach(([a, r, h]) => mercan(X, a, 13, r, h)); [[3, "#38b070", 9], [6, "#b83c70", 5], [10, "#c06428", 4]].forEach(([a, r, h]) => mercan(Y, a, 29, r, h));
      X(1, 1, 13, 11, 17, "#c8f4ff"); Y(12, 1, 29, 11, 17, "#90d0f0"); Y(1, 1, 29, 11, 17, "#144470"); Y(8, 1, 29, 17, 9, "#5098d0"); X(14, 2, 13, 18, 9, "#58b0e8"); B(0, 0, 29, 30, 14, 3, "#38384c", "#8888a4"); U(6, 4, 32, 18, 6, "#24243a"); U(7, 5, 32, 16, 4, "#a8ecff"); X(3, 24, 14, 30, 1, "#e8ffff"); Y(3, 8, 30, 30, 1, "#90a8c0"); void N; void g;
    });
    s.oynar(x + 30, y + 14, (g, t) => {
      const P = s.P, balik = (F, u, h, r, yon) => { const q = (i, j, w, k) => nokta(g, F(u + i * yon, h + j), k, w); for (const i of [-1, 0, 1]) { q(i, 0, 1, r); q(i, 1, 1, karis(r, "#ffffff", 0.35)); } q(-2, 0, 1, koyult(r, 0.7)); for (const j of [-1, 0, 1]) q(-3, j, 1, koyult(r, 0.7)); q(1, 1, 1, S); };
      [[0, "#ffb020", 21, 900], [1, "#ff5048", 24, 1300], [2, "#f8f8ff", 18, 1100]].forEach(([i, r, h, v]) => balik((u, k) => P(x + u, y + 13, z + k), 15 + Math.round(Math.sin(t / v + i * 2) * 9), h, r, Math.cos(t / v + i * 2) > 0 ? 1 : -1));
      balik((u, k) => P(x + 29, y + u, z + k), 7 + Math.round(Math.sin(t / 1500) * 3), 21, "#d89030", Math.cos(t / 1500) > 0 ? 1 : -1);
      const k = (t / 60) % 12; nokta(g, P(x + 13, y + 13, z + 15 + k), "#e0ffff"); nokta(g, P(x + 29, y + 5, z + 15 + ((k + 6) % 12)), "#a8dcf8");
    }, 1);
  }],
  teraryum: [28, 14, (s, x, y, z) => {
    s.isik(x + 14, y + 20, z, 26, "#a07020", 0.45);
    kur(s, x, y, z, 28, 14, 32, ({ g, B, X, Y, U, N }) => {
      B(0, 0, 0, 28, 14, 9, AHSAP, "#ffc890"); X(2, 24, 14, 3, 1, "#7c3816"); Y(2, 10, 28, 3, 1, "#54220a");
      B(1, 1, 9, 26, 12, 18, ["#8cc870", "#3c6838", "#2c4c2c"], "#d8ffc0"); X(1, 26, 13, 20, 7, "#54884c"); Y(1, 12, 27, 20, 7, "#3c6438"); X(1, 26, 13, 9, 5, "#b87840"); Y(1, 12, 27, 9, 5, "#7c4c28"); X(1, 26, 13, 13, 1, "#e0a868"); Y(1, 12, 27, 13, 1, "#a87040");
      for (const [a, r] of [[4, "#8c5830"], [12, "#e8c890"], [19, "#8c5830"]]) X(a, 2, 13, 11, 1, r); for (const [a, r] of [[4, "#58341c"], [9, "#a87c50"]]) Y(a, 2, 27, 11, 1, r);
      const ot = (F, a, k, h, r) => { F(a, 1, k, 13, h, r); F(a - 1, 3, k, 13 + Math.round(h * 0.45), 2, r); F(a - 1, 3, k, 12 + h, 1, karis(r, "#ffffff", 0.3)); F(a - 2, 1, k, 14 + h * 0.6, 1, r); F(a + 2, 1, k, 13 + h * 0.8, 1, karis(r, "#ffffff", 0.2)); };
      [[4, 9, "#48c050"], [8, 6, "#80e060"], [21, 10, "#38a048"], [24, 6, "#70d858"]].forEach(([a, h, r]) => ot(X, a, 13, h, r)); [[4, 10, "#2c8c40"], [7, 5, "#50a848"], [10, 8, "#38983c"]].forEach(([a, h, r]) => ot(Y, a, 27, h, r));
      X(10, 9, 13, 14, 2, "#8c5830"); X(10, 9, 13, 16, 1, "#c08850"); X(1, 1, 13, 9, 18, "#c8f0c0"); Y(12, 1, 27, 9, 18, "#88b880"); Y(1, 1, 27, 9, 18, "#1c3420"); X(16, 1, 13, 18, 8, "#78a870"); Y(8, 1, 27, 17, 8, "#5c8454");
      B(0, 0, 27, 28, 14, 3, "#3c3c4c", "#80809c"); for (let i = 3; i < 15; i += 2) U(i, 3, 30, 1, 8, "#20202e"); B(18, 4, 30, 6, 6, 3, "#ff8a3c", "#ffd0a0"); void g; void N;
    });
    s.oynar(x + 28, y + 14, (g, t) => { const u = x + 11 + (t % 6000 < 3000 ? 0 : 2), q = (i, h, r) => nokta(g, s.P(u + i, y + 13, z + 17 + h), r); for (let i = 0; i < 6; i++) { q(i, 1, "#c8ff80"); q(i, 0, "#a0f048"); } q(-1, 0, "#a0f048"); q(-2, 0, "#70c030"); q(-3, 1, "#70c030"); q(1, -1, "#70c030"); q(4, -1, "#70c030"); q(6, 2, "#c8ff80"); q(5, 2, "#c8ff80"); q(6, 1, "#a0f048"); q(5, 2, S); if (t % 2300 < 160) { q(7, 1, "#ff5070"); q(8, 1, "#ff5070"); } }, 1);
  }],
  muzik: [28, 20, (s, x, y, z) => {
    kur(s, x, y, z, 28, 20, 34, ({ g, P, B, X, Y, N }) => {
      B(0, 0, 0, 16, 12, 18, ["#3c3440", "#241c2c", "#18121e"], "#6c6078"); X(1, 14, 12, 1, 12, "#4c4456"); for (let i = 0; i < 14; i += 2) for (let j = 0; j < 12; j += 2) X(1 + i, 1, 12, 1 + j, 1, "#746880"); X(1, 14, 12, 14, 3, "#d8a048"); [3, 6, 9, 12].forEach((i) => X(i, 1, 12, 15, 1, S)); Y(4, 4, 16, 9, 2, "#4c4456"); B(5, 5, 18, 6, 2, 1, "#58485c");
      const c = tuval(11, 34), k = c.getContext("2d"), G = [3, 4, 5, 5, 5, 4, 3, 3, 4, 4, 4, 3, 2];
      G.forEach((w, j) => { kutu(k, 5 - w, 33 - j, 2 * w + 1, 1, "#e84830"); kutu(k, 5 - w, 33 - j, 1, 1, "#ff8868"); kutu(k, 5 + w, 33 - j, 1, 1, "#a02818"); }); kutu(k, 2, 23, 2, 7, "#ff8868"); kutu(k, 4, 24, 3, 3, "#201018"); kutu(k, 3, 30, 5, 1, "#f8e0b0"); kutu(k, 4, 4, 3, 19, "#8c5430"); kutu(k, 3, 0, 5, 4, "#3c2418"); kutu(k, 3, 1, 1, 1, "#ffffff"); kutu(k, 7, 1, 1, 1, "#ffffff"); kutu(k, 5, 4, 1, 26, "#ffe8c0");
      konturlu(g, (q) => { for (const i of [18, 26]) { cizgi(q, N(22, 11, 12), N(i, 16, 0), "#8888a4"); } cizgi(q, N(22, 11, 12), N(22, 8, 0), "#606078"); levha(q, P, c, "x", x + 17, y + 14, z + 35, 1, "#7c2418"); });
    });
    s.oynar(x + 28, y + 20, (g, t) => { for (let i = 0; i < 2; i++) { const u = (t / 2600 + i * 0.5) % 1, [a, b] = s.P(x + 8, y + 10, z + 20 + u * 16); g.globalAlpha = 1 - u; const r = i ? "#40f0e0" : "#ff70d0", p = a + Math.round(Math.sin(u * 6 + i) * 4); kutu(g, p, b, 2, 2, r); kutu(g, p + 1, b - 4, 1, 4, r); kutu(g, p + 2, b - 4, 2, 1, r); } g.globalAlpha = 1; }, 1);
  }],
  teleskop: [20, 20, (s, x, y, z) => kur(s, x, y, z, 20, 20, 38, ({ g, P }) => konturlu(g, (k) => {
    ayaklar(k, P, x + 10, y + 10, z, 19, 8, ["#e0a060", "#8c5028"]); blok(k, P, x + 8, y + 8, z + 17, 4, 4, 3, uc("#8888a4"), null, null);
    const T = ["#ffffff", "#c8c8e0", "#7c7ca0"], A = ["#fff0a0", "#ffd040", "#b07818"], b = (r, a, e, R, f) => boru(k, P, "y", y + 10, z + 13 + a, r, x + a, x + e, R, f, 1);
    b(1, -2, 1, ["#70708c", "#48485c", "#2c2c3c"]); b(2, 1, 9, T); b(3, 9, 10, A); b(3, 10, 18, T); b(3, 18, 19, A, (n, i, j) => (n > 2.3 ? "#b07818" : i + j > 0 ? "#d8ffff" : "#58b0e8"));
  }))],
  roket: [22, 22, (s, x, y, z) => {
    s.isik(x + 11, y + 14, z, 24, "#ff7030", 0.45);
    kur(s, x, y, z, 22, 22, 52, ({ g, P, B, X, Y, U, N }) => {
      B(0, 0, 0, 22, 22, 3, ["#686880", "#444458", "#30303f"], "#a0a0bc"); U(2, 2, 3, 18, 18, "#585870"); U(3, 3, 3, 16, 16, "#48485c"); for (let i = 1; i < 21; i += 4) { X(i, 2, 22, 1, 1, "#ffd040"); Y(i, 2, 22, 1, 1, "#b08020"); }
      konturlu(g, (k) => {
        const [a, b] = N(11, 11, 4), kanat = (i, j, r) => { const p = (u, h) => N(11 + i * u, 11 + j * u, h); cokgen(k, [p(3, 19), p(10, 8), p(10, 3), p(3, 8)], r); cizgi(k, p(3, 19), p(10, 8), karis(r, "#ffffff", 0.4)); };
        kanat(-1, 0, "#d83040"); kanat(0, -1, "#902030");
        donel(k, a, b, 45, (j) => (j < 2 ? 3 : j < 4 ? 4 : j < 7 ? 5 : j < 30 ? 6 : 6 * Math.sqrt(Math.max(0, 1 - ((j - 29) / 16) ** 2))), (j) => (j < 4 ? ["#9898b0", "#606078", "#38384c"] : j > 31 || j === 9 || j === 10 ? ["#ff7868", "#e83848", "#981c30"] : j === 31 ? ["#7c2030", "#701828", "#501020"] : ["#ffffff", "#d0d0e4", "#8080a4"]));
        for (const j of [15, 26]) for (let i = -5; i <= 5; i += 2) kutu(k, a + i, b - j + Math.round(Math.sqrt(1 - (i / 6.3) ** 2) * 3), 1, 1, "#9090b0");
        disk3(k, P, "x", x + 12, y + 14, z + 25, 3, (n, i, j) => (n > 2.3 ? "#50506c" : j > i ? "#c8f4ff" : "#48b0f0"));
        kanat(1, 0, "#e83848"); kanat(0, 1, "#a82438");
      });
    });
    s.oynar(x + 22, y + 22, (g, t) => { const [a, b] = s.P(x + 11, y + 11, z + 3); for (let i = 0; i < 6; i++) { const u = (t / 1700 + i / 6) % 1, k = i * 1.05 + 0.4; g.globalAlpha = 0.45 * (1 - u); kutu(g, a - 2 + Math.cos(k) * (5 + u * 9), b - 1 + Math.sin(k) * (3 + u * 4) - u * 3, 3 + u * 3, 2 + u, "#e0d8f0"); } g.globalAlpha = 1; }, 1);
  }],
  kasa: [22, 20, (s, x, y, z) => kur(s, x, y, z, 22, 20, 26, ({ g, P, B, X, N }) => {
    B(0, 0, 0, 20, 14, 24, ["#7c88a8", "#48546c", "#343e54"], "#b0bcd8"); X(2, 16, 14, 3, 18, "#2c3648"); X(3, 14, 14, 4, 16, "#5c6884"); for (const h of [6, 17]) X(1, 2, 14, h, 3, "#a0acc8"); disk3(g, P, "x", x + 9, y + 14, z + 13, 4, (n) => (n > 3.2 ? "#ffd860" : "#38445c")); X(8, 2, 14, 12, 2, "#fff0a0"); X(15, 1, 14, 8, 8, "#c0ccdc");
    const para = (k, p, q, r, ust) => { for (let i = -4; i <= 4; i++) { const e = Math.round(Math.sqrt(1 - (i / 4.3) ** 2) * 2); kutu(k, p + i, q - e, 1, 2 * e + 1, r); } if (ust) for (let i = -2; i <= 2; i++) kutu(k, p + i, q - 1, 1, 1, "#fff4b0"); };
    konturlu(g, (k) => [[9, 17, 3], [18, 16.5, 2]].forEach(([i, j, n]) => { const [p, q] = N(i, j, 0); for (let h = 0; h < n; h++) { para(k, p, q - h * 2, "#a87010"); para(k, p, q - h * 2 - 1, "#e8a820"); } para(k, p, q - n * 2, "#ffd850", 1); }));
  })],
  veri: [26, 12, (s, x, y, z) => {
    s.isik(x + 13, y + 18, z, 28, "#208878", 0.45);
    kur(s, x, y, z, 26, 12, 38, ({ B, X }) => { B(3, 2, 0, 20, 8, 3, KOYU, "#8888a4"); B(11, 4, 3, 4, 4, 10, METAL); B(0, 3, 13, 26, 4, 23, "#383850", "#8888a8"); X(1.5, 23, 7, 15, 19, "#06141c"); });
    s.oynar(x + 26, y + 12, (g, t) => { const P = s.P, n = Math.floor(t / 260); for (let i = 0; i < 10; i++) { const h = 3 + (karma("v" + (i + n)) % 9), r = i % 3 === 2 ? "#ff70b0" : "#40f0c0"; duvarX(g, P, x + 2.5 + i * 2.1, 1.4, y + 7, z + 16, h, r); } let o = null; for (let i = 0; i < 11; i++) { const p = P(x + 2.5 + i * 2.05, y + 7, z + 27 + (karma("w" + (i + n)) % 5)); if (o) cizgi(g, o, p, "#ffd040"); o = p; } }, 1);
  }],
  robot: [20, 16, (s, x, y, z) => {
    s.isik(x + 10, y + 16, z, 22, "#4080e0", 0.4);
    kur(s, x, y, z, 20, 16, 40, ({ g, P, B, X, Y, N }) => {
      const G = ["#f4f4ff", "#c0c4e0", "#8c90b8"], E = ["#a4a8cc", "#6c7098", "#4a4e74"], K = ["#4a4e74", "#30345a", "#20243c"];
      const eklem = (k, p, q) => { kutu(k, p - 1, q - 2, 3, 5, K[1]); kutu(k, p - 2, q - 1, 5, 3, K[1]); kutu(k, p - 1, q - 1, 1, 1, E[0]); };
      const uzuv = (k, p, q, w, h) => { kutu(k, p, q, w, h, G[1]); kutu(k, p, q, 1, h, G[0]); kutu(k, p + w - 1, q, 1, h, G[2]); };
      konturlu(g, (k) => { const [p, q] = N(3, 11, 20); for (let i = 0; i < 4; i++) uzuv(k, p - 3 - i, q - 3 - i, 3, 2); eklem(k, p - 6, q - 7); uzuv(k, p - 8, q - 13, 4, 4); kutu(k, p - 8, q - 14, 4, 1, E[1]); kutu(k, p - 7, q - 15, 2, 1, K[1]); kutu(k, p - 8, q - 16, 4, 1, E[1]); kutu(k, p - 8, q - 19, 1, 3, E[0]); kutu(k, p - 5, q - 19, 1, 3, E[1]); eklem(k, p - 1, q - 1); });
      for (const a of [5, 11]) { B(a, 5, 0, 4, 7, 3, E, "#d4d8f4"); B(a + 1, 6, 3, 2, 4, 5, G); X(a + 1, 2, 10, 5, 1, K[1]); Y(6, 4, a + 3, 5, 1, K[2]); }
      B(5, 5, 8, 10, 7, 2, K);
      B(4, 4, 10, 12, 8, 12, G, "#ffffff"); X(4, 12, 12, 10, 1, G[2]); Y(4, 8, 16, 10, 1, E[2]); X(6, 8, 12, 13, 7, "#283058"); X(7, 2, 12, 17, 2, "#50e8a0"); X(9, 2, 12, 17, 2, "#ffd040"); X(11, 2, 12, 17, 2, "#ff6080"); X(7, 6, 12, 15, 1, "#58a8ff"); X(7, 3, 12, 14, 1, "#3c6cb0");
      B(8, 6, 22, 4, 4, 2, K);
      B(5, 4, 24, 10, 8, 10, ["#ffffff", "#d0d4ec", "#989cc4"], "#ffffff"); X(6, 8, 12, 27, 5, "#141830"); X(8, 4, 12, 25, 1, E[1]); disk3(g, P, "y", y + 8, x + 15, z + 29, 2, (n) => (n > 1.2 ? K[1] : E[0]));
      const [a, b] = N(10, 8, 34); kutu(g, a, b - 4, 1, 4, "#8888a4");
      konturlu(g, (k) => { const [p, q] = N(17, 9, 20); eklem(k, p, q); uzuv(k, p - 1, q + 3, 3, 4); kutu(k, p - 1, q + 7, 3, 2, K[1]); kutu(k, p - 1, q + 7, 1, 1, E[0]); uzuv(k, p - 2, q + 9, 4, 3); kutu(k, p - 2, q + 11, 4, 1, E[1]); kutu(k, p - 1, q + 12, 2, 1, K[1]); kutu(k, p - 2, q + 13, 4, 1, E[1]); kutu(k, p - 2, q + 14, 1, 2, E[0]); kutu(k, p + 1, q + 14, 1, 2, E[1]); });
    }, { iz: [[4, 4, 12, 9]] });
    s.oynar(x + 20, y + 16, (g, t) => { const P = s.P, k = t % 3400 < 130 ? 1 : 3; for (const i of [7, 11]) duvarX(g, P, x + i, 2, y + 12, z + 28, k, "#58f0ff"); const [a, b] = P(x + 10, y + 8, z + 38); kutu(g, a - 1, b - 1, 3, 3, t % 900 < 450 ? "#ff5070" : "#802838"); }, 1);
  }],
  beyin: [18, 18, (s, x, y, z) => {
    s.isik(x + 9, y + 12, z, 26, "#c040a0", 0.55);
    kur(s, x, y, z, 18, 18, 42, ({ g, B, N }) => { B(1, 1, 0, 16, 16, 9, ["#606080", "#40405c", "#2c2c44"], "#9c9cc0"); const [a, b] = N(9, 9, 9); silindir(g, a, b, 9, 2, METAL, "#d8d8e8"); cam(g, () => { kutu(g, a - 8, b - 27, 17, 26, "#80f0d0"); }, 0.4); kure(g, a, b - 14, 7, 6, ["#a83870", "#d85898", "#ff90c0", "#ffc8e0"], 4, 0.4); cizgi(g, [a, b - 19], [a, b - 9], "#a83870"); kutu(g, a - 1, b - 8, 3, 4, "#d85898"); cam(g, () => { kutu(g, a - 6, b - 26, 2, 22, "#ffffff"); }, 0.5); kutu(g, a - 9, b - 27, 1, 26, "#c0fff0"); kutu(g, a + 9, b - 27, 1, 26, "#60b0a0"); silindir(g, a, b - 27, 9, 3, METAL, "#e8e8f8"); });
    s.oynar(x + 18, y + 18, (g, t) => { const [a, b] = s.P(x + 9, y + 9, z + 9); for (let i = 0; i < 3; i++) { const u = (t / 2400 + i / 3) % 1; kutu(g, a - 5 + i * 4, b - 3 - u * 22, 1, 1, "#f0fffa"); } }, 1);
  }],
  deney: [30, 16, (s, x, y, z) => {
    s.isik(x + 15, y + 22, z, 26, "#40a060", 0.4);
    kur(s, x, y, z, 30, 16, 32, ({ g, P, B, X, N }) => { B(0, 0, 0, 30, 14, 12, ["#f0f4ff", "#a8b0cc", "#7c84a4"], "#ffffff"); [2, 11, 20].forEach((i) => { X(i, 8, 14, 2, 8, "#8890b0"); X(i + 3, 2, 14, 7, 1, "#ffffff"); });
      const cam3 = (r) => [karis(r, "#ffffff", 0.45), r, koyult(r, 0.65)], C = ["#ffffff", "#c8e8f4", "#88b0c8"], T = uc("#c08850"), m = (k, a, b, c, w, d, h, r) => blok(k, P, x + a, y + b, z + c, w, d, h, r, null, null);
      konturlu(g, (k) => { const [a, b] = N(5, 7, 13); donel(k, a, b, 14, (j) => (j < 8 ? 4 - j * 0.35 : j < 13 ? 1.2 : 2), (j) => (j < 5 ? cam3("#50f090") : C)); });
      konturlu(g, (k) => { m(k, 10, 5, 12, 14, 5, 1, T); m(k, 10, 7, 13, 1, 1, 6, T); m(k, 23, 7, 13, 1, 1, 6, T); });
      [[13, "#ff70c0", 6], [17, "#ffd040", 3], [21, "#b078ff", 5]].forEach(([i, r, n]) => konturlu(g, (k) => { const [a, b] = N(i, 8, 14); donel(k, a, b, 12, () => 1.2, (j) => (j < n ? cam3(r) : C)); kutu(k, a - 2, b - 12, 5, 1, "#e8f8ff"); }));
      konturlu(g, (k) => m(k, 10, 9, 18, 14, 1, 1, T));
      konturlu(g, (k) => { const [a, b] = N(26.5, 8, 13); donel(k, a, b, 14, (j) => (j < 8 ? Math.sqrt(Math.max(1.4, 13 - (j - 3.5) ** 2)) : j < 13 ? 1.2 : 2), (j) => (j < 4 ? cam3("#58b8ff") : C)); });
    });
    s.oynar(x + 30, y + 16, (g, t) => { for (const [i, r] of [[5, "#90ffb8"], [26.5, "#a0dcff"]]) for (let k = 0; k < 2; k++) { const u = (t / 1900 + k / 2 + i) % 1, [a, b] = s.P(x + i, y + 7, z + 27); g.globalAlpha = 1 - u; kutu(g, a + Math.sin(u * 7 + k) * 2, b - u * 10, 2, 2, r); } g.globalAlpha = 1; }, 1);
  }],
  spor: [30, 14, (s, x, y, z) => kur(s, x, y, z, 30, 14, 26, ({ g, P, B }) => {
    const ray = (b, h) => blok(g, P, x + 4, y + b, z + h, 22, 1, 1, METAL, null, null);
    [1, 26].forEach((i) => B(i, 2, 0, 3, 10, 2, KOYU, "#8888a4")); B(1, 5, 2, 3, 3, 21, KOYU, "#8888a4");
    [[6, 2.5, ["#ff5048", "#40c8f0"]], [15, 2, ["#ffd040", "#80e060"]]].forEach(([h, r, renkler]) => { ray(4, h); renkler.forEach((c, n) => konturlu(g, (k) => { const i = 5 + n * 11, d = [karis(c, "#ffffff", 0.45), c, koyult(c, 0.6)], b = (q, a, e, R, f) => boru(k, P, "y", y + 7, z + h + 1 + r, q, x + a, x + e, R, f); b(r, i, i + 2, d); b(0.8, i + 2, i + 7, METAL); b(r, i + 7, i + 9, d, (m) => (m < 0.9 ? "#ffffff" : m > r - 0.7 ? koyult(c, 0.75) : c)); })); ray(9, h); });
    B(26, 5, 2, 3, 3, 21, KOYU, "#8888a4");
  })],
  mutfak: [30, 14, (s, x, y, z) => {
    s.isik(x + 20, y + 20, z, 24, "#c07030", 0.4);
    kur(s, x, y, z, 30, 14, 38, ({ g, B, X, N }) => { B(0, 0, 0, 13, 12, 36, ["#ff9cb0", "#e05870", "#a83c54"], "#ffd0d8"); X(1, 11, 12, 21, 1, "#8c3048"); X(2, 1, 12, 24, 6, "#ffffff"); X(2, 1, 12, 12, 6, "#ffffff"); X(7, 3, 12, 29, 3, "#ffd040"); X(6, 4, 12, 14, 4, "#fff4d8"); B(14, 0, 0, 16, 13, 17, BEYAZ, "#ffffff"); X(16, 12, 13, 2, 9, "#28283a"); X(17, 10, 13, 3, 6, "#c86020"); X(16, 12, 13, 13, 2, "#50506a"); const [a, b] = N(21, 6, 17); konturlu(g, (k) => { kutu(k, a - 7, b - 5, 15, 1, "#38405c"); silindir(k, a, b, 5, 5, ["#a0d0ff", "#4890e0", "#2c60a8"], "#d8e4f8"); kutu(k, a - 1, b - 8, 2, 1, "#38405c"); }); });
    s.oynar(x + 30, y + 14, (g, t) => { const [a, b] = s.P(x + 21, y + 6, z + 27); for (let i = 0; i < 3; i++) { const u = (t / 1500 + i / 3) % 1; g.globalAlpha = 0.55 * (1 - u); kutu(g, a - 3 + i * 3 + Math.sin(u * 8) * 2, b - u * 14, 2, 2, "#ffffff"); } g.globalAlpha = 1; }, 1);
  }],
  kamera: [20, 20, (s, x, y, z) => { s.isik(x + 10, y + 12, z, 20, "#c0a060", 0.35); s.esya(x + 3, y + 3, z, 14, 14, 24, (g, P) => kameraCiz(g, P, x + 10, y + 10, z), { iz: [[4, 4, 6, 6]] }); }],
  yumak: [22, 18, (s, x, y, z) => kur(s, x, y, z, 22, 18, 22, ({ g, N }) => konturlu(g, (k) => {
    const [a, b] = N(9, 8, 1), top = (i, j, r, renk) => { kure(k, a + i, b + j, r, r, [koyult(renk, 0.5), koyult(renk, 0.75), renk, karis(renk, "#ffffff", 0.35)], 2, 0); for (let u = -r + 2; u < r - 1; u++) { kutu(k, a + i + u, b + j + Math.round(u * 0.5) - 1, 1, 1, koyult(renk, 0.6)); if (u % 2) kutu(k, a + i + u, b + j - Math.round(u * 0.6) + 1, 1, 1, karis(renk, "#ffffff", 0.5)); } };
    donel(k, a, b, 9, (j) => 8 + j * 0.25, (j) => (j > 7 ? ["#f8d090", "#d89858", "#945c2c"] : j % 3 ? ["#e0a060", "#b87838", "#74441c"] : ["#a86c34", "#845020", "#542c10"]));
    for (let j = 1; j < 8; j++) for (let i = -8; i <= 8; i++) if ((i + (j > 3 ? 2 : 0) + 20) % 4 === 0) kutu(k, a + i, b - j + Math.round(Math.sqrt(1 - (i / 9.6) ** 2) * 4.4), 1, 1, "#ffd8a0");
    for (let j = -3; j <= 3; j++) { const w = Math.round(Math.sqrt(1 - (j / 3.6) ** 2) * 8); kutu(k, a - w, b - 9 + j, 2 * w + 1, 1, "#40200c"); }
    cizgi(k, [a - 9, b - 26], [a, b - 11], "#ffe8c0"); cizgi(k, [a - 8, b - 26], [a + 1, b - 11], "#b08850"); cizgi(k, [a + 10, b - 25], [a + 2, b - 11], "#ffe8c0"); cizgi(k, [a + 11, b - 25], [a + 3, b - 11], "#b08850"); kutu(k, a - 10, b - 28, 3, 3, "#ff5048"); kutu(k, a + 9, b - 27, 3, 3, "#ff5048");
    top(-1, -14, 4, "#ffd040"); top(-4, -11, 4, "#ff70b0"); top(4, -11, 4, "#40d0c0");
    for (let i = -10; i <= 10; i++) { const e = Math.round(Math.sqrt(1 - (i / 10.4) ** 2) * 5); kutu(k, a + i, b - 9 + e, 1, 2, i < 1 ? "#f8d090" : "#c88848"); }
    const [p, q] = N(19, 12, 4); kure(k, p, q, 4, 4, ["#6828a0", "#9848d8", "#c080ff"], 2, 0); cizgi(k, [p - 3, q - 1], [p + 2, q + 2], "#6828a0"); cizgi(k, [p - 1, q - 3], [p + 3, q], "#e0b8ff"); cizgi(k, [p - 2, q + 4], N(15, 17, 0), "#c080ff");
  }))],
  kure: [18, 18, (s, x, y, z) => {
    const [a, b] = s.P(x + 9, y + 9, z), Y = b - 18, halka = (k, on) => { for (let i = -11; i <= 11; i++) { const e = Math.round(Math.sqrt(1 - (i / 11.4) ** 2) * 5.5) * (on ? 1 : -1); kutu(k, a + i, Y + e, 1, 2, on ? (i < 2 ? "#ffd890" : "#d08848") : "#b06c34"); kutu(k, a + i, Y + e + 2, 1, 1, on ? "#8c4c24" : "#6c3818"); } };
    const bacak = (k, i, j) => { kutu(k, a + i, Y + j + 2, 1, 17, "#d08848"); kutu(k, a + i + 1, Y + j + 2, 1, 17, "#7c4420"); };
    s.esya(x, y, z, 18, 18, 28, (g) => konturlu(g, (k) => { bacak(k, 0, -5); bacak(k, -10, 0); bacak(k, 9, 0); cizgi(k, [a - 9, b - 5], [a, b - 1], "#a86430"); cizgi(k, [a + 9, b - 5], [a, b - 1], "#7c4420"); cizgi(k, [a, b - 9], [a, b - 1], "#8c5028"); halka(k, false); }));
    const on = tuval(27, 34), k = on.getContext("2d"); k.translate(13 - a, 6 - Y); konturlu(k, (q) => { halka(q, true); bacak(q, 0, 5); });
    s.oynar(x + 18, y + 18, (g, t) => { g.drawImage(kureKaresi(Math.floor(t / 210) % 48), a - 10, Y - 12); g.drawImage(on, a - 13, Y - 6); }, 1);
  }],
  uretici: [22, 20, (s, x, y, z) => {
    kur(s, x, y, z, 22, 20, 36, ({ g, P, B, X, U, N }) => { const T = "#ff8a3c", A = "#ffd0a0", M = ["#e0e0ec", "#9898b0", "#686880"];
      B(0, 0, 0, 22, 18, 8, ["#50506c", "#343448", "#242434"], "#8888ac"); X(3, 8, 18, 2, 4, "#40e0c0"); X(4, 4, 18, 4, 1, "#0c5c50"); X(14, 3, 18, 3, 2, T); X(18, 1, 18, 3, 2, "#e8e8f4");
      B(4, 5, 8, 14, 11, 1, ["#34344a", "#20202e", "#181824"], "#6c6c8c"); for (let i = 6; i < 18; i += 3) U(i, 6, 9, 1, 9, "#4c4c68");
      B(0, 2, 8, 3, 3, 26, T, A);
      B(3, 3, 20, 16, 2, 2, M, "#ffffff");
      B(8, 7, 9, 7, 6, 4, "#50e090", "#b0ffd0"); B(9, 8, 13, 5, 4, 3, "#50e090", "#b0ffd0"); for (const h of [11, 15]) { X(8 + (h > 13), h > 13 ? 5 : 7, h > 13 ? 12 : 13, h, 1, "#2c9c5c"); }
      B(19, 2, 8, 3, 3, 26, T, A); B(0, 2, 32, 22, 3, 3, T, A); void N; void g; void P;
    });
    s.oynar(x + 22, y + 20, (g, t) => { const u = Math.abs(((t / 1100) % 2) - 1) * 7, P = s.P; blok(g, P, x + 5 + u, y + 3, z + 19, 5, 4, 5, ["#6c6c8c", "#444460", "#2c2c40"], "#9c9cc0"); blok(g, P, x + 6 + u, y + 7, z + 18, 3, 3, 5, uc("#d8d8e8"), "#ffffff"); duvarX(g, P, x + 6 + u, 3, y + 10, z + 21, 1, "#ff8a3c"); const [a, b] = P(x + 7.5 + u, y + 8.5, z + 18); kutu(g, a - 1, b, 3, 1, "#50506c"); kutu(g, a, b + 1, 1, 1, "#ffd040"); }, 1);
  }],
  devre: [34, 14, (s, x, y, z) => {
    s.isik(x + 17, y + 20, z, 26, "#30a050", 0.4);
    kur(s, x, y, z, 34, 14, 30, ({ g, P, B, X, U, N }) => {
      [1, 30].forEach((i) => [1, 11].forEach((j) => B(i, j, 0, 2, 2, 11, METAL))); B(0, 0, 11, 34, 14, 2, ["#c88c5c", "#8c5430", "#603818"], "#f0c090"); B(2, 2, 13, 14, 8, 12, ["#c8d0e0", "#8c98b0", "#606c84"], "#ffffff"); X(3, 8, 10, 15, 8, "#04180c"); X(3, 8, 10, 19, 1, "#0c3018"); X(7, 1, 10, 15, 8, "#0c3018"); [13, 13].forEach((i, k) => X(i, 2, 10, 15 + k * 5, 2, k ? "#ffd040" : "#ff5048"));
      B(18, 4, 13, 13, 8, 1, ["#1ea058", "#0e6c38", "#0a4c28"], "#60d890"); const iz = (p, q) => cizgi(g, N(...p, 14), N(...q, 14), "#64dc94");
      iz([19, 6], [21, 6]); iz([19, 9], [21, 9]); iz([26, 7], [28, 7]); iz([26, 9], [30, 9]); iz([30, 9], [30, 6]); iz([23, 10], [23, 11]); iz([25, 10], [25, 11]);
      blok(g, P, x + 21, y + 6, z + 14, 5, 4, 1, ["#484860", "#2c2c40", "#1c1c2c"], "#8080a0", null); for (let i = 21.5; i < 26; i += 1.5) { nokta(g, N(i, 10.5, 14), "#e8e8f8"); nokta(g, N(i, 5.5, 14), "#b8b8d0"); } nokta(g, N(22, 7, 15), "#e8e8f8");
      const [a, b] = N(28.5, 7, 14); silindir(g, a, b, 1, 2, ["#90c8ff", "#3878d0", "#204890"], "#c8e4ff"); U(26, 5, 14, 3, 1, "#e8c890"); U(27, 5, 14, 1, 1, "#c04030"); U(29, 5, 14, 2, 1, "#802020");
      for (let i = 19; i < 31; i += 2) U(i, 11, 14, 1, 1, "#ffd860"); cizgi(g, N(16, 6, 16), N(19, 5, 15), "#ff5048"); cizgi(g, N(16, 8, 15), N(19, 8, 15), "#58c8ff");
    });
    s.oynar(x + 34, y + 14, (g, t) => { let o = null; for (let i = 0; i <= 14; i++) { const p = s.P(x + 3.6 + i * 0.47, y + 10, z + 19 + Math.sin(i * 0.9 + t / 180) * 2.2); if (o) cizgi(g, o, p, "#50ff80"); o = p; } if (t % 800 < 400) nokta(g, s.P(x + 29, y + 5, z + 14), "#ff4040", 2, 1); }, 1);
  }],
  kitaplik: [34, 10, (s, x, y, z) => s.kitaplik(x, y, z)],
  saat: [14, 12, (s, x, y, z) => { kur(s, x, y, z, 14, 12, 46, ({ g, P, B, X }) => { B(0, 0, 0, 14, 11, 7, CEVIZ, "#dc9464"); B(1, 1, 7, 12, 9, 22, CEVIZ); X(3, 8, 10, 9, 17, "#240e06"); B(0, 0, 29, 14, 11, 15, CEVIZ, "#dc9464"); const c = tuval(11, 11), r = c.getContext("2d"); for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const n = Math.hypot(i, j); if (n < 5.4) kutu(r, i + 5, j + 5, 1, 1, n > 4.4 ? (i + j > 1 ? "#c88c20" : "#ffd040") : (!i || !j) && Math.abs(i + j) === 4 ? "#8c6030" : "#fff8e0"); } yapistir(g, P, c, "x", x + 2, y + 11, z + 41); }); s.oynar(x + 14, y + 12, (g, t) => { const d = new Date(), P = s.P, k = (u, r) => cizgi(g, P(x + 7, y + 11, z + 36), P(x + 7 + Math.sin(u) * r, y + 11, z + 36 + Math.cos(u) * r), "#30180c"); k((d.getHours() + d.getMinutes() / 60) * 0.5236, 2.2); k(d.getMinutes() * 0.10472, 3.3); const [p, q] = P(x + 7 + Math.sin(t / 480) * 2.4, y + 10, z + 13); cizgi(g, P(x + 7, y + 10, z + 25), [p, q], "#e0a030"); kutu(g, p - 1, q - 1, 3, 3, "#ffe070"); }, 1); }],
  magaza: [26, 18, (s, x, y, z) => kur(s, x, y, z, 26, 18, 28, ({ g, P, N }) => konturlu(g, (k) => {
    const L = (p, q, r) => cizgi(k, N(...p), N(...q), r), b = (a, c, e, w, d, h, r) => blok(k, P, x + a, y + c, z + e, w, d, h, uc(r), karis(r, "#ffffff", 0.5), null), teker = (a, c) => { const [p, q] = N(a, c, 0); L([a, c, 3], [a, c, 7], "#8890a8"); kutu(k, p - 1, q - 3, 3, 3, "#30303c"); kutu(k, p, q - 2, 1, 1, "#b0b0c4"); };
    teker(4, 6); teker(18, 6); L([3, 5, 16], [1, 5, 21], "#a8b0c8");
    duvarX(k, P, x + 3, 16, y + 5, z + 7, 9, "#4c5270"); duvarY(k, P, y + 5, 10, x + 3, z + 7, 9, "#3c4260"); for (let i = 5; i < 19; i += 2) L([i, 5, 8], [i, 5, 16], "#6c7498"); for (let j = 7; j < 15; j += 2) L([3, j, 8], [3, j, 16], "#565e80"); yuzey(k, P, x + 3, y + 5, z + 7, 16, 10, "#687094");
    b(4, 6, 7, 5, 4, 9, "#ff5078"); b(10, 6, 7, 4, 4, 13, "#ffd040"); b(14, 7, 7, 4, 6, 8, "#40c8f0"); b(5, 10, 7, 7, 4, 6, "#80e060");
    for (let i = 3; i <= 19; i += 2) L([i, 15, 7], [i, 15, 16], "#e0e4f4"); for (let j = 5; j <= 15; j += 2) L([19, j, 7], [19, j, 16], "#a8b0c8");
    for (const h of [7, 11.5, 16]) { L([3, 15, h], [19, 15, h], h === 16 ? "#ffffff" : "#c8d0e4"); L([19, 15, h], [19, 5, h], h === 16 ? "#d0d8ec" : "#8890a8"); }
    L([3, 5, 16], [19, 5, 16], "#a8b0c8"); L([3, 5, 16], [3, 15, 16], "#c8d0e4"); L([4, 14, 3], [18, 14, 3], "#a8b0c8"); L([18, 6, 3], [18, 14, 3], "#8890a8"); teker(4, 14); teker(18, 14);
    L([3, 15, 16], [1, 15, 21], "#e0e4f4"); L([1, 5, 21], [1, 15, 21], "#ff5048"); L([1, 5, 22], [1, 15, 22], "#ff9080");
  }))],
  telefon: [16, 16, (s, x, y, z) => { s.isik(x + 8, y + 16, z, 22, "#d04040", 0.45); kur(s, x, y, z, 16, 16, 46, ({ g, B, X, Y }) => { B(0, 0, 0, 16, 16, 4, "#b82030"); B(1, 1, 4, 14, 14, 34, ["#ffe8b0", "#ffe0a0", "#d8a860"]); for (const i of [1, 7, 13]) { X(i, 2, 15, 4, 34, "#e83040"); Y(i, 2, 15, 4, 34, "#a81c2c"); } for (const h of [4, 14, 24, 33]) { X(1, 14, 15, h, 2, "#e83040"); Y(1, 14, 15, h, 2, "#a81c2c"); } X(3, 10, 15, 6, 8, "#e83040"); X(5, 6, 15, 8, 4, "#c42636"); X(5, 6, 15, 11, 1, "#8c1826"); X(5, 6, 15, 8, 1, "#ff7080"); X(3, 1, 15, 4, 32, "#7c1420"); X(12, 1, 15, 4, 32, "#7c1420"); X(3, 10, 15, 35, 1, "#7c1420"); X(9, 3, 15, 23, 1, "#5c1018"); X(9, 3, 15, 24, 2, "#ffd860"); X(9, 3, 15, 25, 1, "#fff4b0"); X(3, 1, 15, 9, 2, "#ffd860"); X(3, 1, 15, 29, 2, "#ffd860"); B(0, 0, 38, 16, 16, 5, "#e83040", "#ff90a0"); X(2, 12, 16, 39, 3, "#fff8e0"); for (let i = 3; i < 13; i += 2) X(i, 1, 16, 40, 1, "#38283c"); B(3, 3, 43, 10, 10, 2, "#e83040", "#ff90a0"); void g; }); }],
  sovale: [22, 18, (s, x, y, z) => kur(s, x, y, z, 22, 18, 40, ({ g, P, N }) => konturlu(g, (k) => {
    const bacak = (p, q) => { cizgi(k, p, q, "#a86830"); cizgi(k, [p[0] - 1, p[1]], [q[0] - 1, q[1]], "#e8a868"); }, c = tuval(18, 17), r = c.getContext("2d");
    bacak(N(10, 5, 32), N(10, 0, 0)); bacak(N(9, 6, 33), N(2, 12, 0)); bacak(N(11, 6, 33), N(18, 12, 0));
    kutu(r, 0, 0, 18, 17, "#5038a8"); kutu(r, 0, 4, 18, 13, "#a04898"); kutu(r, 0, 7, 18, 10, "#ff6090"); kutu(r, 0, 11, 18, 6, "#ff9850"); kure(r, 11, 8, 3, 3, ["#ffd040", "#fff0a0"], 1, 0); kutu(r, 0, 13, 18, 4, "#28184c"); kutu(r, 2, 11, 6, 2, "#28184c"); kutu(r, 4, 10, 2, 1, "#28184c"); kutu(r, 9, 14, 5, 1, "#ffb860"); kutu(r, 10, 16, 3, 1, "#ffb860");
    blok(k, P, x, y + 6, z + 11, 20, 2, 19, ["#ffffff", "#fff4dc", "#b0a088"], null, null); yapistir(k, P, c, "x", x + 1, y + 8, z + 29); blok(k, P, x - 1, y + 7, z + 9, 22, 3, 2, uc("#d89050"), null, null);
    [["#ff5048", 15, 15], ["#40c8f0", 19, 14], ["#ffd040", 19, 18]].forEach(([r, i, j]) => { const [p, q] = N(i, j, 0); silindir(k, p, q, 2, 4, METAL, r); });
    const [p, q] = N(12, 18, 0); silindir(k, p, q, 2, 4, ["#a0d8ff", "#58a0e0", "#2c68a8"], "#c8ecff"); for (const [e, r, n] of [[-0.2, "#ff5090", 5], [0.5, "#40d0c0", 3]]) { for (let j = 0; j < n; j++) kutu(k, p + Math.round(e * j), q - 5 - j, 1, 1, "#f0c070"); const u = p + Math.round(e * n); kutu(k, u, q - 5 - n, 1, 1, "#d8d8e8"); kutu(k, u, q - 6 - n, 1, 1, "#7c4820"); kutu(k, u, q - 8 - n, 1, 2, r); }
  }))],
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
  kediAgaci: [18, 18, (s, x, y, z) => { kur(s, x, y, z, 18, 18, 38, ({ B, X, N, g }) => { B(0, 0, 0, 18, 18, 3, "#c89868", "#f0d0a0"); B(3, 3, 3, 4, 4, 14, "#e0c090"); B(12, 10, 3, 4, 4, 24, "#e0c090"); for (let i = 5; i < 26; i += 3) { X(12, 4, 14, i, 1, "#a87840"); if (i < 16) X(3, 4, 7, i, 1, "#a87840"); } B(0, 0, 17, 11, 11, 3, "#e87898", "#ffb8c8"); B(8, 6, 27, 11, 11, 3, "#e87898", "#ffb8c8"); const [a, b] = N(4, 11, 17); kutu(g, a, b, 1, 6, "#d8d8e8"); konturlu(g, (k) => kutu(k, a - 1, b + 6, 3, 3, "#ffd040")); kutu(g, a - 1, b + 6, 1, 1, "#fff4b0"); }); s.kedi(x + 14, y + 12, z + 30); }],
  tvler: [30, 12, (s, x, y, z) => s.tvler(x, y, z)],
  sunucu: [15, 15, (s, x, y, z) => s.sunucu(x, y, z)],
  otomat: [20, 14, (s, x, y, z) => s.otomat(x, y, z)],
  yazici: [22, 17, (s, x, y, z) => s.yazici(x, y, z)],
  dosya: [27, 12, (s, x, y, z) => s.dosyaDolabi(x, y, z)],
  ev: [26, 20, (s, x, y, z) => { s.isik(x + 13, y + 18, z, 22, "#c09040", 0.4); kur(s, x, y, z, 26, 20, 30, ({ g, B, X, Y, N }) => { B(0, 0, 0, 26, 20, 9, CEVIZ, "#dc9464"); B(2, 2, 9, 22, 16, 1, "#58b048", "#a0e080"); B(6, 5, 10, 13, 9, 8, ["#fff0d8", "#f0d0a8", "#b89068"]); X(8, 3, 14, 12, 3, "#ffc850"); X(14, 3, 14, 10, 6, "#8c4c28"); Y(7, 4, 19, 12, 3, "#ffc850"); cokgen(g, [N(5, 15, 18), N(20, 15, 18), N(20, 9.5, 25), N(5, 9.5, 25)], "#e84838"); cokgen(g, [N(20, 15, 18), N(20, 4, 18), N(20, 9.5, 25)], "#a02c28"); cizgi(g, N(5, 9.5, 25), N(20, 9.5, 25), "#ff9080"); const [a, b] = N(22, 13, 10); kutu(g, a, b - 3, 1, 3, "#7c4c24"); kure(g, a, b - 6, 3, 3, ["#287830", "#48b048", "#80e060"], 1, 0); }); }],
  araba: [30, 16, (s, x, y, z) => kur(s, x, y, z, 30, 16, 20, ({ g, P, B, X, Y }) => { const K = "#e03830", D = "#a02420", C = "#d0d4e4";
    B(0, 1, 3, 30, 14, 6, ["#ff7060", K, D], "#ffb0a0"); B(8, 2, 9, 13, 12, 6, ["#ff7060", "#a0e0ff", "#60a0d0"], "#ffb0a0");
    for (const a of [8, 14, 20]) X(a, 1, 14, 9, 6, K); X(8, 13, 14, 14, 1, K); X(8, 13, 14, 9, 1, K); for (const b of [2, 13]) Y(b, 1, 21, 9, 6, D); Y(2, 12, 21, 14, 1, D); Y(2, 12, 21, 9, 1, D); cizgi(g, P(x + 10, y + 14, z + 14), P(x + 12, y + 14, z + 11), "#ffffff"); cizgi(g, P(x + 16, y + 14, z + 14), P(x + 18, y + 14, z + 11), "#ffffff"); cizgi(g, P(x + 21, y + 5, z + 14), P(x + 21, y + 8, z + 11), "#d0f0ff");
    X(14, 1, 15, 4, 5, D); X(16, 2, 15, 7, 1, "#ffd0c8"); X(9, 2, 15, 7, 1, "#ffd0c8"); X(0, 30, 15, 3, 1, C); Y(1, 14, 30, 3, 1, "#9498ac"); Y(6, 4, 30, 5, 2, "#38384c");
    X(1, 2, 15, 6, 2, "#fff0a0"); X(27, 2, 15, 6, 2, "#ff9040"); Y(2, 3, 30, 5, 2, "#ffe080"); Y(11, 3, 30, 5, 2, "#ffe080"); [6, 23].forEach((i) => tekerlek(g, P, x + i, y + 15, z + 4)); })],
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
