import { S, tuval, kutu, cokgen, cizgi, blok, yuzey, duvarX, duvarY, izdusum, isik, kisi, karis, zar, silindir, kure } from "./cizim.js";
import { koyult } from "./kisi.js";

const D = 11, OX = 6, OY = 48, TEN = ["#ffb888", "#e08450"], uc = (r) => [karis(r, "#ffffff", 0.25), r, koyult(r, 0.65)];
const biri = (kimlik, sac, takim, ek = {}) => ({ kimlik: "dukkan-" + kimlik, sac, ten: TEN, takim: [takim, koyult(takim, 0.68), karis(takim, "#ffffff", 0.35)], kravat: takim, model: 1, sakal: 0, gozluk: false, ...ek });
const KISI = {
  barista: biri("barista", "#5a3018", "#3c8c74", { sakal: 1, model: 6 }), okur: biri("okur", "#d8b058", "#5870c8", { gozluk: true }), alici: biri("alici", "#2c2430", "#b84878", { model: 2 }),
  usta: biri("usta", "#8c8c98", "#f0f0f8", { sakal: 2, kravat: "#e03838", model: 0 }), m1: biri("m1", "#7a4420", "#4868b8"), m2: biri("m2", "#2c2430", "#70903c", { model: 4 }), m3: biri("m3", "#c87830", "#8c50a8", { model: 2 }),
  berber: biri("berber", "#2c2430", "#d8f0f8", { sakal: 2, kravat: "#d83848", model: 6 }), tiras: biri("tiras", "#a85c28", "#f8f8ff", { kravat: "#f8f8ff", model: 4 }), bekleyen: biri("bekleyen", "#b8b8c4", "#8c5c38", { sakal: 1, model: 3 }),
  cicekci: biri("cicekci", "#d87830", "#4c9c58", { kravat: "#ffd040", model: 4 }), asik: biri("asik", "#3c2418", "#c84050", { model: 1, kravat: "#ffffff" }),
};

function buhar(g, x, y, t, renk = "#ffffff", en = 1) {
  for (let i = 0; i < 4; i++) { const u = (t / 1500 + i / 4) % 1; g.globalAlpha = 0.6 * (1 - u); kutu(g, x + Math.sin(u * 7 + i * 2) * 2 * en, y - u * 12, 1 + en * u * 1.6, 2, renk); }
  g.globalAlpha = 1;
}
const lamba = (g, [x, y], renk) => { kutu(g, x, y - 12, 1, 9, "#140c14"); kutu(g, x - 3, y - 3, 7, 1, S); kutu(g, x - 2, y - 4, 5, 1, renk); kutu(g, x - 3, y - 2, 7, 1, karis(renk, "#ffffff", 0.3)); kutu(g, x - 1, y - 1, 3, 2, "#fffbd8"); };

const IC = {
  kahve: {
    arka(g, a, w) {
      a.zemin("#d0b088", "#94583c"); a.duvar("#a4543c", "#6c3428");
      for (let u = -9; u < w; u += 5) a.F(u, 1, 0, 26, "#8c4634"); a.F(-9, w, 0, 6, "#5c2c22"); a.F(-9, w, 6, 1, "#d08858");
      for (const z of [9, 14]) { a.F(-6, 40, z - 1, 1, S); a.F(-6, 40, z, 1, "#f0b470"); }
      for (let i = 0; i < 9; i++) { const u = -5 + i * 4.3; a.F(u, 3, 10, i % 3 ? 2 : 3, ["#ffffff", "#40c8b8", "#f8e0b0", "#ff7058"][i % 4]); a.F(u, 3, 15, 3, ["#7c4a28", "#3c2418", "#c88040"][i % 3]); a.F(u, 3, 17, 1, ["#f8e8c8", "#ffb040", "#ffffff"][i % 3]); }
      a.F(37, 26, 7, 12, "#e0a060"); a.F(38, 24, 8, 10, "#1c2c28"); [["#ffffff", 9], ["#ffd850", 13], ["#ff90a8", 7], ["#90f0d0", 11]].forEach(([r, n], i) => { a.F(40, n, 15.5 - i * 2.2, 1, r); a.F(56, 3, 15.5 - i * 2.2, 1, "#fff0c0"); });
      a.isik(17, 4, 18, 26, "#ffb050", 0.13); a.isik(50, 4, 18, 26, "#ffb050", 0.13);
    },
    canli(g, a, t) {
      const k = Math.floor(t / 260);
      a.K(KISI.barista, 37 + Math.round(Math.sin(t / 1900) * 5), 9, -5, "gd", "otur", k);
    },
    on(g, a) {
      a.B(20, 3, 0, 44, 4, 9, ["#f8e0b8", "#94502c", "#6c3820"], "#fff4d8"); for (let i = 0; i < 5; i++) a.O(23 + i * 5, 3.6, 3, 2, 5, "#7c4024");
      a.B(22, 4, 9, 9, 3, 7, ["#f8f8ff", "#c03838", "#7c2028"], "#ffffff"); a.O(24, 4, 4, 11, 3, "#d8d8e8"); a.O(28, 2, 4, 12, 2, "#ffe060"); a.O(24, 2, 4, 10, 1, "#1c1018");
      a.B(47, 3, 9, 16, 4, 6, ["#e8fcff", "#80c0d0", "#5890a0"], "#ffffff"); [["#ff80b0", "#ffffff"], ["#7c4420", "#fff0c8"], ["#ffd050", "#ff7040"], ["#f8f0e0", "#e83850"]].forEach(([r, s], i) => { a.O(48.5 + i * 3.7, 3, 3, 10, 2, r); a.O(48.5 + i * 3.7, 3, 3, 12, 1, s); });
      a.O(41, 3, 3, 9.6, 2.5, "#ffffff"); a.O(41, 3, 3, 11.6, 0.8, "#6c3820");
    },
    onCanli(g, a, t) {
      const [x, y] = a.N(27, 4, 17); buhar(g, x, y, t); const [p, q] = a.N(42, 3, 13); buhar(g, p, q, t + 600, "#fff0d8", 0.6);
      a.K(KISI.okur, 9, 3, 0, "gd", "uyu", Math.floor(t / 900));
      a.masa(15, 1.5, "#f0c890"); const [m, n] = a.N(15, 2, 11); kutu(g, m - 2, n - 2, 4, 3, "#ffffff"); buhar(g, m, n - 3, t + 300, "#ffffff", 0.5);
      a.K(KISI.alici, 69, 3, -1, "kb", "dur", 0);
      for (const u of [12, 33, 54]) lamba(g, a.N(u, 5, 20), "#e84838");
    },
  },
  corba: {
    arka(g, a, w) {
      a.zemin("#d8c8b0", "#8c7058"); a.duvar("#d8b888", "#a88058");
      for (let z = 0; z < 26; z += 4) a.F(-9, w, z, 0.6, "#bc9868"); for (let u = -9; u < w; u += 6) a.F(u, 1, 0, 26, "#c8a474"); a.F(-9, w, 7, 2, "#e07028");
      a.F(6, 34, 12, 1, "#5c4030"); [0, 1, 2, 3, 4].forEach((i) => { a.F(8 + i * 7, 1, 7, 5, "#a0a0b4"); a.F(7 + i * 7, 3, 5 + (i % 2), 3, i % 2 ? "#e0a050" : "#c0c0d4"); });
      [46, 51, 56].forEach((u, i) => { for (let z = 0; z < 5; z++) a.F(u + (z % 2), 2, 16 - z * 2, 2, i === 1 ? "#f8f0dc" : z % 2 ? "#e02c28" : "#b81c20"); a.F(u, 1, 17, 2, "#48702c"); });
      a.isik(20, 5, 14, 34, "#ff8c30", 0.12); a.isik(56, 5, 14, 24, "#ffc060", 0.09);
    },
    canli(g, a, t) {
      a.K(KISI.usta, 32, 9, -5, "gb", "otur", Math.floor(t / 300));
      const [x, y] = a.N(32, 9, -5); kutu(g, x - 5, y - 23, 10, 5, S); kutu(g, x - 4, y - 22, 8, 3, "#ffffff"); kutu(g, x - 3, y - 19, 7, 2, "#e4e4f0"); kutu(g, x + 2, y - 22, 2, 3, "#d0d0e4");
    },
    on(g, a) {
      a.B(8, 5, 0, 24, 4, 8, ["#5c5c70", "#3c3c4c", "#282834"], "#a0a0b4");
      for (const u of [13, 24]) { const [x, y] = a.N(u, 6.5, 8); silindir(g, x, y, 5, 6, ["#e8e8f4", "#a0a0b8", "#606078"], "#ffffff", u === 13 ? "#ff8838" : "#ffd868"); kutu(g, x - 7, y - 5, 2, 1, "#c0c0d4"); kutu(g, x + 6, y - 5, 2, 1, "#606078"); }
      a.B(37, 5, 0, 34, 3, 9, ["#ffe0a0", "#c86428", "#8c4018"], "#fff4d0"); a.O(37, 34, 5, 2, 1, "#f8b060"); for (let i = 0; i < 6; i++) a.O(39 + i * 5.5, 3, 5, 4, 3, "#a04c1c");
      [[41, "#ff8038"], [52, "#ffd868"], [64, "#e04828"]].forEach(([u, r]) => { const [x, y] = a.N(u, 6, 9); kutu(g, x - 4, y - 3, 8, 1, S); kutu(g, x - 3, y - 3, 6, 1, r); kutu(g, x - 3, y - 2, 6, 1, "#ffffff"); kutu(g, x - 2, y - 1, 4, 1, "#c8d0e8"); }); a.O(46, 2, 5, 9.6, 3, "#e8b060"); a.O(58, 2, 5, 9.6, 3, "#d03030");
    },
    onCanli(g, a, t) {
      for (let i = 0; i < 6; i++) { const [x, y] = a.N(10 + i * 3.4, 5, 2), h = 2 + ((Math.floor(t / 110) * 5 + i * 3) % 4); kutu(g, x, y - h, 2, h, "#ff7020"); kutu(g, x, y - h * 0.5, 1, h * 0.5, "#fff080"); }
      const s = Math.sin(t / 420) * 3, [x, y] = a.N(24, 6.5, 14); cizgi(g, [x + s, y - 1], [x + 7, y - 9], S); cizgi(g, [x + s, y - 2], [x + 6, y - 9], "#e0a050");
      const [p, q] = a.N(13, 6.5, 15); buhar(g, p, q, t, "#fff4e0", 2); buhar(g, x - 2, y - 2, t + 700, "#fff4e0", 1.6);
      [[46, KISI.m1], [57, KISI.m2], [68, KISI.m3]].forEach(([u, b], i) => { const [m, n] = a.N(u, 1.5, 0); kutu(g, m - 1, n - 8, 2, 8, "#3c3040"); kutu(g, m - 3, n - 1, 7, 1, "#3c3040"); kutu(g, m - 4, n - 9, 9, 3, S); kutu(g, m - 3, n - 9, 7, 2, "#e04838"); a.K(b, u, 1.5, 1 + (Math.floor(t / 700 + i * 0.6) % 4 === 0 ? -1 : 0), "kd", "uyu", 0); });
    },
  },
  berber: {
    arka(g, a, w) {
      a.zemin("#c8d0e4", "#4c5680"); a.duvar("#5c9cb8", "#3c6c8c");
      a.F(-9, w, 0, 6, "#b8c8dc"); a.F(-9, w, 6, 1, "#d83848"); for (let u = -9; u < w; u += 7) a.F(u, 1, 0, 6, "#90a4c0");
      for (const u of [8, 28]) { a.F(u - 1, 15, 8, 12, S); a.F(u, 13, 8.5, 11, "#f0c860"); a.F(u + 1, 11, 9.5, 9, "#a8e8f8"); a.F(u + 2, 2, 10.5, 7, "#ffffff"); a.F(u + 5, 1, 10.5, 7, "#e0fcff"); a.F(u + 8, 4, 9.5, 5, "#6ca8c4"); }
      a.F(4, 40, 6, 1.4, "#ffffff"); for (let i = 0; i < 10; i++) a.F(5 + i * 3.8, 2, 7.2, 2 + (i % 3), ["#40d8c0", "#ff5878", "#ffd040", "#7c60e8"][i % 4]);
      a.isik(16, 5, 14, 30, "#c0f0ff", 0.10); a.isik(44, 5, 14, 26, "#c0f0ff", 0.09);
    },
    canli() {},
    on(g, a) {
      const [x, y] = a.N(20, 5, 0); silindir(g, x, y, 5, 1, ["#e8e8f4", "#a0a0b8", "#606078"], "#c8c8dc"); kutu(g, x - 1, y - 6, 3, 6, "#c8c8dc");
      a.B(15, 3, 5, 10, 6, 3, uc("#d83040"), "#ff8c90"); a.B(15, 8, 8, 10, 2, 9, uc("#c02838"), "#ff8c90"); a.O(14, 12, 3, 2.5, 1, "#e0e0f0");
      a.B(46, 5, 0, 14, 4, 5, uc("#b87838"), "#ffd8a0");
    },
    onCanli(g, a, t) {
      a.K(KISI.tiras, 20, 5, 1, "gd", "uyu", 1); const [x, y] = a.N(20, 5, 1); cokgen(g, [[x - 4, y - 11], [x + 5, y - 11], [x + 7, y - 2], [x - 6, y - 2]], "#f4f8ff"); kutu(g, x + 3, y - 10, 2, 8, "#c8d4ec"); kutu(g, x - 3, y - 11, 7, 1, "#d83848");
      const s = Math.floor(t / 200) % 2, yer = Math.floor(t / 2600) % 2, u = yer ? 31 : 30; a.K(KISI.berber, u, 5, 0, "gb", "otur", Math.floor(t / 200)); const [m, n] = a.N(u, 5, 0); kutu(g, m - 9, n - 17 - s, 4, 1, "#ffffff"); kutu(g, m - 9, n - 15 + s, 4, 1, "#c8c8e0"); kutu(g, m - 5, n - 16, 2, 2, "#ffb888");
      for (let i = 0; i < 3; i++) { const v = (t / 1100 + i / 3) % 1; kutu(g, x + i * 3 - 3, y - 14 + v * 14, 1, 1, "#a85c28"); }
      a.K(KISI.bekleyen, 52, 4.5, 0, "gd", "uyu", 0); const [p, q] = a.N(52, 4.5, 0), c = t % 5200 < 300 ? 1 : 0; kutu(g, p - 5, q - 13, 11, 8, S); kutu(g, p - 4, q - 12, 9 - c, 6, "#f4f0e0"); kutu(g, p, q - 12, 1, 6, "#b0a890"); kutu(g, p - 3, q - 11, 3, 2, "#58586c"); kutu(g, p + 2, q - 11, 2, 1, "#58586c"); kutu(g, p - 3, q - 8, 3, 1, "#a09880"); kutu(g, p + 2, q - 8, 2, 1, "#a09880");
      for (const u of [12, 34, 55]) lamba(g, a.N(u, 5, 22), "#3868c8");
    },
  },
  tamir: {
    arka(g, a, w) {
      a.zemin("#8c94ac", "#6c7490"); a.duvar("#4c5878", "#343e5c");
      a.F(-9, w, 0, 3, "#ffd040"); for (let u = -9; u < w; u += 6) a.F(u, 3, 0, 3, "#20202c");
      a.F(-4, 26, 7, 10, "#c89058"); [[-2, 1, "#e0e0f0"], [1, 2, "#f04838"], [5, 1, "#e0e0f0"], [8, 2, "#40c8e0"], [12, 1, "#e0e0f0"], [15, 3, "#ffd040"], [19, 1, "#e0e0f0"]].forEach(([u, n, r], i) => { a.F(u, n, 9, 5 + (i % 2), r); a.F(u - 0.5, n + 1, 14, 1.5, "#30303c"); });
      a.F(26, 12, 8, 8, "#f8f4e8"); a.F(27, 10, 13, 2, "#e84848"); a.F(28, 8, 10, 1, "#6c6c80");
      a.isik(24, 4, 10, 30, "#fff0c0", 0.14);
    },
    canli() {},
    on(g, a) {
      const R = ["#ff7058", "#d83828", "#8c2018"], A = "#ffc0a8";
      a.B(8, 3, 4, 28, 7, 4, R, A); a.B(14, 3.5, 8, 14, 6, 4, R, A); a.O(15, 5, 3.5, 9, 2.5, "#90d8f8"); a.O(21, 6, 3.5, 9, 2.5, "#90d8f8"); a.O(8, 28, 3, 6, 0.8, A); a.O(33, 3, 3, 5.5, 1.5, "#fff8c0"); a.O(8, 2, 3, 5.5, 1.5, "#ff4030");
      for (const u of [12, 31]) { const [x, y] = a.N(u, 3, 3); silindir(g, x, y + 1, 3, 3, ["#50505c", "#30303c", "#1c1c28"], "#a0a0b4"); }
      for (let i = 0; i < 3; i++) { const [x, y] = a.N(42, 4, i * 3); silindir(g, x, y, 5, 3, ["#5c5c6c", "#383844", "#20202c"], "#707084", "#14141c"); }
      a.B(1, 3, 0, 5, 4, 5, uc("#e83838"), "#ff9c90"); a.O(1, 5, 3, 3, 1, "#ffffff");
    },
    onCanli(g, a, t) {
      const [x, y] = a.N(22, 1, 1), k = Math.floor(t / 330) % 2; kutu(g, x - 4, y - 3, 9, 4, S); kutu(g, x - 3, y - 2, 5, 2, "#3868b8"); kutu(g, x + 2, y - 3 + k, 3, 3, "#5a3420"); kutu(g, x - 6, y + 1, 11, 1, "#a87040");
      if (t % 2600 < 900) for (let i = 0; i < 6; i++) { const v = ((t / 260 + i * 0.37) % 1), [m, n] = a.N(14, 2, 4); kutu(g, m + (i - 3) * v * 4, n + v * v * 7 - v * 4, 1, 1, i % 2 ? "#fff8b0" : "#ffa030"); }
      const [p, q] = a.N(26, 5, 19); lamba(g, [p, q - 2], "#ffd040");
    },
  },
  cicek: {
    arka(g, a, w) {
      a.zemin("#c8a070", "#8c6440"); a.duvar("#4c9c74", "#2c6c50");
      for (let u = -9; u < w; u += 4) a.F(u, 1, 0, 26, "#40886a"); const r = zar(44);
      [[0, 7], [1, 3.5]].forEach(([k, v]) => { a.B(-2, v, 0, 34, 3.5, k ? 3 : 9, ["#e8b878", "#a06838", "#6c4424"], "#fff0c8"); });
      const RENK = [["#ff4880", "#ffb0cc"], ["#ffd030", "#fff4a0"], ["#b060ff", "#e4c4ff"], ["#ff7830", "#ffc890"], ["#f8f8ff", "#ffe060"], ["#48a8ff", "#c0e4ff"]];
      [[8.5, 9], [5, 3]].forEach(([v, z], s) => { for (let i = 0; i < 5; i++) { const [x, y] = a.N(1 + i * 6.7, v, z), [p, q] = RENK[(i + s * 3) % 6]; for (let j = 0; j < 9; j++) { const m = x - 3 + (j % 5) * 1.6, n = y - 6 - (j % 3) * 1.7 - r() * 1.5; kutu(g, m, n, 1, y - 4 - n, j % 2 ? "#2c8840" : "#58b850"); kutu(g, m - 0.5, n - 1, 2, 2, j % 3 ? p : q); } kutu(g, x - 3, y - 4, 7, 5, S); kutu(g, x - 2, y - 4, 5, 4, s ? "#d87848" : "#98a8c0"); kutu(g, x - 2, y - 4, 2, 4, s ? "#f8a078" : "#d0dcf0"); } });
      a.isik(18, 4, 14, 32, "#ffe090", 0.10); a.isik(48, 4, 14, 24, "#ffe090", 0.10);
    },
    canli(g, a, t) { a.K(KISI.cicekci, 46, 9, -5, "gd", "otur", Math.floor(t / 420)); },
    on(g, a) {
      a.B(38, 3.5, 0, 20, 4, 9, ["#fff0d0", "#b87840", "#7c4c28"], "#ffffff"); a.O(40, 7, 3.5, 2, 5, "#9c6030"); a.O(49, 7, 3.5, 2, 5, "#9c6030");
      const [x, y] = a.N(54, 5, 9); kutu(g, x - 3, y - 5, 5, 5, "#48b0d8"); kutu(g, x + 2, y - 4, 3, 1, "#48b0d8"); kutu(g, x + 4, y - 6, 2, 2, "#80d8f0"); kutu(g, x - 5, y - 4, 2, 3, "#2c7ca0");
    },
    onCanli(g, a, t) {
      const [x, y] = a.N(45, 5, 10), s = Math.floor(t / 420) % 2; cokgen(g, [[x - 5, y - 6 - s], [x + 5, y - 6 - s], [x + 1, y + 1], [x - 1, y + 1]], "#fff4e4"); kutu(g, x - 1, y - 2, 3, 1, "#ff4880");
      for (let i = 0; i < 9; i++) kutu(g, x - 5 + (i % 5) * 2, y - 8 - s - (i % 3) * 2, 2, 2, ["#ff4880", "#ffffff", "#ffb0cc", "#48b850"][i % 4]);
      for (let i = 0; i < 17; i++) { const [m, n] = a.N(-4 + i * 4, 1.5, 24 + Math.abs((i % 4) - 2)), k = (Math.floor(t / 480) + i) % 3; kutu(g, m, n, 1, 1, "#2c4838"); kutu(g, m, n + 1, 2, 2, k ? ["#ffd040", "#ff70a0", "#70e0ff"][i % 3] : "#5c5848"); }
      for (const u of [6, 30]) { const [m, n] = a.N(u, 3, 21), k = Math.round(Math.sin(t / 1300 + u) * 1); kutu(g, m, n - 8, 1, 6, "#d8c8a0"); kure(g, m, n, 4, 3, ["#1c6c38", "#38a048", "#78d058"], u, 0.3); [[-4, 5], [-2, 8], [1, 6], [3, 9]].forEach(([p, h]) => { kutu(g, m + p + k * (h > 6 ? 1 : 0), n + 1, 1, h - 2, "#38a048"); kutu(g, m + p + k, n + h - 2, 1, 2, "#90e068"); }); }
    },
  },
};

export function dukkanIci(tur, w, h) {
  const en = w + OX + 26, boy = OY + w / 2 + 12, P = izdusum(OX, OY, [1, 0.5], [-1, 0.5]), T = IC[tur];
  const araclar = (g) => ({
    F: (u, n, z, b, r) => duvarX(g, P, u, n, -D, z, b, r),
    O: (u, n, v, z, b, r) => duvarX(g, P, u, n, -v, z, b, r),
    B: (u, v, z, n, d, b, r, p) => blok(g, P, u, -v - d, z, n, d, b, r, p),
    N: (u, v, z) => P(u, -v, z),
    K: (b, u, v, z, yon, poz, kare) => kisi(g, b, ...P(u, -v, z), yon, poz, kare),
    isik: (u, v, z, r, renk, guc) => isik(g, ...P(u, -v, z), r, renk, guc),
    zemin: (r1, r2) => { for (let u = -2; u < w + 4; u += 4) for (let v = 0; v < D; v += 4) yuzey(g, P, u, -Math.min(D, v + 4), 0, 4, Math.min(4, D - v), (u / 4 + v / 4) & 1 ? r1 : r2); },
    duvar: (r1, r2) => { duvarX(g, P, -10, w + 12, -D, 0, 34, r1); duvarY(g, P, -D, D, 0, 0, 34, r2); const [a, b] = P(0, -D, 0), c = P(0, -D, 34); cizgi(g, [a, b], c, koyult(r2, 0.6)); },
    masa: (u, v, r) => { const [x, y] = P(u, -v, 0); kutu(g, x, y - 9, 1, 9, "#2c1c24"); kutu(g, x - 3, y, 7, 1, "#2c1c24"); silindir(g, x, y - 9, 6, 1, uc(r), karis(r, "#ffffff", 0.4)); },
  });
  const katman = (ad) => { const c = tuval(en, boy), g = c.getContext("2d"); T[ad](g, araclar(g), w); return c; }, arka = katman("arka"), on = katman("on"), maske = tuval(en, boy), c = tuval(en, boy), g = c.getContext("2d"), a = araclar(g);
  duvarX(maske.getContext("2d"), P, 2, w - 4, 0, 1, h - 1, "#ffffff");
  let son = -1;
  return { c, ox: OX, oy: OY, kare(t) {
    const n = Math.floor(t / 110); if (n === son) return c; son = n; t = n * 110;
    g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, en, boy);
    g.drawImage(arka, 0, 0); T.canli(g, a, t); g.drawImage(on, 0, 0); T.onCanli(g, a, t);
    g.globalCompositeOperation = "destination-in"; g.drawImage(maske, 0, 0); g.globalCompositeOperation = "source-over";
    return c;
  } };
}

export function berberDiregi(g, x, y, t) {
  const e = [0, 1, 1, 1, 0];
  for (let i = -3; i <= 3; i++) kutu(g, x + i, y - 20 + (Math.abs(i) === 3 ? 1 : 0), 1, Math.abs(i) === 3 ? 18 : 21, S);
  for (let i = 0; i < 5; i++) {
    const u = x - 2 + i, v = y + e[i] - 1;
    for (let j = 0; j < 13; j++) { const k = Math.floor((i + j + t / 130) / 3) % 4; kutu(g, u, v - 15 + j, 1, 1, k === 0 ? "#e83048" : k === 2 ? "#3870e8" : i === 4 ? "#c8d0e8" : "#ffffff"); }
    for (const j of [2, 17]) kutu(g, u, v - j, 1, 2, i === 1 ? "#ffffff" : i > 2 ? "#8888a0" : "#c8c8d8"); kutu(g, u, y - 20 + 1 - e[i], 1, 1 + 2 * e[i], "#f4f4fc");
  }
}
