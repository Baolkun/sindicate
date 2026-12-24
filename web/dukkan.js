import { S, tuval, kutu, cokgen, cizgi, blok, yuzey, duvarX, duvarY, izdusum, isik, kisi, karis, zar, silindir, kure } from "./cizim.js";
import { koyult } from "./kisi.js";

const D = 11, OX = 6, OY = 48, TEN = ["#ffb888", "#e08450"], uc = (r) => [karis(r, "#ffffff", 0.25), r, koyult(r, 0.65)];
const biri = (kimlik, sac, takim, ek = {}) => ({ kimlik: "dukkan-" + kimlik, sac, ten: TEN, takim: [takim, koyult(takim, 0.68), karis(takim, "#ffffff", 0.35)], kravat: takim, model: 1, sakal: 0, gozluk: false, ...ek });
const KISI = {
  barista: biri("barista", "#5a3018", "#3c8c74", { sakal: 1, model: 6, onluk: "#4c2c1c" }), okur: biri("okur", "#d8b058", "#5870c8", { gozluk: true }), alici: biri("alici", "#2c2430", "#b84878", { model: 2 }),
  usta: biri("usta", "#8c8c98", "#f0f0f8", { sakal: 2, kravat: "#e03838", model: 0 }), m1: biri("m1", "#7a4420", "#4868b8"), m2: biri("m2", "#2c2430", "#70903c", { model: 4 }), m3: biri("m3", "#c87830", "#8c50a8", { model: 2 }),
  berber: biri("berber", "#2c2430", "#d8f0f8", { sakal: 2, kravat: "#d83848", model: 6 }), tiras: biri("tiras", "#a85c28", "#f8f8ff", { kravat: "#f8f8ff", model: 4 }), bekleyen: biri("bekleyen", "#b8b8c4", "#8c5c38", { sakal: 1, model: 3 }),
  cicekci: biri("cicekci", "#d87830", "#4c9c58", { kravat: "#ffd040", model: 4, onluk: "#f8e4c8" }), tamirci: biri("tamirci", "#3c2418", "#3868b8", { model: 2, kravat: "#3868b8" }), asik: biri("asik", "#3c2418", "#c84050", { model: 1, kravat: "#ffffff" }),
};

function buhar(g, x, y, t, renk = "#ffffff", en = 1) {
  for (let i = 0; i < 4; i++) { const u = (t / 1500 + i / 4) % 1; g.globalAlpha = 0.6 * (1 - u); kutu(g, x + Math.sin(u * 7 + i * 2) * 2 * en, y - u * 12, 1 + en * u * 1.6, 2, renk); }
  g.globalAlpha = 1;
}
const lamba = (g, [x, y], renk) => { kutu(g, x, y - 12, 1, 9, "#140c14"); kutu(g, x - 3, y - 3, 7, 1, S); kutu(g, x - 2, y - 4, 5, 1, renk); kutu(g, x - 3, y - 2, 7, 1, karis(renk, "#ffffff", 0.3)); kutu(g, x - 1, y - 1, 3, 2, "#fffbd8"); };

const tabure = (g, [x, y], h, renk) => { kutu(g, x, y - h, 1, h, "#2c1c24"); kutu(g, x - 2, y, 5, 1, "#2c1c24"); silindir(g, x, y - h, 3, 1, uc(renk), karis(renk, "#ffffff", 0.4)); };
const CELIK = ["#e8e8f4", "#a0a0b8", "#606078"];

const IC = {
  kahve: {
    arka(g, a, w) {
      a.zemin("#c8a880", "#bc9870"); a.duvar("#a4543c", "#6c3428");
      for (let u = -9; u < w; u += 5) a.F(u, 1, 0, 26, "#8c4634"); a.F(-9, w, 0, 6, "#5c2c22"); a.F(-9, w, 6, 1, "#d08858");
      for (const z of [9, 14]) { a.F(-6, 40, z - 1, 1, S); a.F(-6, 40, z, 1, "#f0b470"); }
      for (let i = 0; i < 9; i++) { const u = -5 + i * 4.3; a.F(u, 3, 10, i % 3 ? 2 : 3, ["#ffffff", "#40c8b8", "#f8e0b0", "#ff7058"][i % 4]); a.F(u, 3, 15, 3, ["#7c4a28", "#3c2418", "#c88040"][i % 3]); a.F(u, 3, 17, 1, ["#f8e8c8", "#ffb040", "#ffffff"][i % 3]); }
      a.F(37, 26, 7, 12, "#e0a060"); a.F(38, 24, 8, 10, "#1c2c28"); [["#ffffff", 9], ["#ffd850", 13], ["#ff90a8", 7], ["#90f0d0", 11]].forEach(([r, n], i) => { a.F(40, n, 15.5 - i * 2.2, 1, r); a.F(56, 3, 15.5 - i * 2.2, 1, "#fff0c0"); });
      a.isik(17, 4, 18, 26, "#ffb050", 0.13); a.isik(50, 4, 18, 26, "#ffb050", 0.13);
    },
    canli(g, a, t) { a.K(KISI.barista, 33 + Math.round(Math.sin(t / 1900)), 7, -5, "gd", "is", Math.floor(t / 260)); },
    on(g, a) {
      a.B(20, 2, 0, 40, 3, 7, ["#f8e0b8", "#94502c", "#6c3820"], "#fff4d8"); for (let i = 0; i < 6; i++) a.O(22.5 + i * 6.3, 3.5, 2, 1.5, 4, "#7c4024");
      a.B(22, 2.3, 7, 8, 2.7, 6, ["#f8f8ff", "#c03838", "#7c2028"], "#ffffff"); a.O(23.5, 5, 2.3, 9, 2, "#d8d8e8"); a.O(23, 2, 2.3, 11.5, 1, "#ffe060"); a.O(27, 2, 2.3, 11.5, 1, "#1c1018");
      a.B(46, 2, 7, 12, 3, 5, ["#e8fcff", "#80c0d0", "#5890a0"], "#ffffff"); [["#ff80b0", "#ffffff"], ["#7c4420", "#fff0c8"], ["#ffd050", "#ff7040"]].forEach(([r, s], i) => { a.O(47.2 + i * 3.6, 2.6, 2, 8, 2, r); a.O(47.2 + i * 3.6, 2.6, 2, 10, 1, s); });
      a.O(41, 2.5, 2, 7.6, 2.4, "#ffffff"); a.O(41, 2.5, 2, 9.4, 0.8, "#6c3820");
      tabure(g, a.N(7, 4, 0), 5, "#c84838");
    },
    onCanli(g, a, t) {
      const [x, y] = a.N(26, 3.5, 14), d = Math.floor(t / 1400) % 2, [m, n] = a.N(7, 4, 0); buhar(g, x, y, t);
      a.K(KISI.okur, 7, 4, 0, "gd", "tabureis", d); kutu(g, m + 1, n - 13 - d, 6, 5, S); kutu(g, m + 2, n - 12 - d, 4, 3, "#f4f0e0"); kutu(g, m + 4, n - 12 - d, 1, 3, "#b0a890");
      a.K(KISI.alici, 66, 1, 0, "kb", "dur", 0);
      for (const u of [22, 50]) lamba(g, a.N(u, 5, 19), "#e84838");
    },
  },
  corba: {
    arka(g, a, w) {
      a.zemin("#d4c4ac", "#c8b8a0"); a.duvar("#d8b888", "#a88058");
      for (let z = 0; z < 26; z += 4) a.F(-9, w, z, 0.6, "#bc9868"); for (let u = -9; u < w; u += 6) a.F(u, 1, 0, 26, "#c8a474"); a.F(-9, w, 7, 2, "#e07028");
      a.F(6, 34, 12, 1, "#5c4030"); [0, 1, 2, 3, 4].forEach((i) => { a.F(8 + i * 7, 1, 7, 5, "#a0a0b4"); a.F(7 + i * 7, 3, 5 + (i % 2), 3, i % 2 ? "#e0a050" : "#c0c0d4"); });
      [46, 51, 56].forEach((u, i) => { for (let z = 0; z < 5; z++) a.F(u + (z % 2), 2, 16 - z * 2, 2, i === 1 ? "#f8f0dc" : z % 2 ? "#e02c28" : "#b81c20"); a.F(u, 1, 17, 2, "#48702c"); });
      a.isik(20, 5, 14, 34, "#ff8c30", 0.12); a.isik(56, 5, 14, 24, "#ffc060", 0.09);
    },
    canli(g, a, t) {
      a.K(KISI.usta, 23, 8, -8, "gb", "is", Math.floor(t / 300));
      const [x, y] = a.N(23, 8, -8); kutu(g, x - 5, y - 27, 9, 4, S); kutu(g, x - 4, y - 26, 7, 2, "#ffffff"); kutu(g, x + 1, y - 26, 2, 2, "#d0d0e4"); kutu(g, x - 4, y - 24, 7, 1, "#e4e4f0");
    },
    on(g, a) {
      a.B(6, 2, 0, 26, 4, 6, ["#5c5c70", "#3c3c4c", "#282834"], "#a0a0b4"); for (let i = 0; i < 4; i++) a.O(9 + i * 6, 2, 2, 3.5, 1.5, i % 2 ? "#e0a050" : "#c0c0d4");
      const [x, y] = a.N(13, 4, 6), [p, q] = a.N(27, 4, 6);
      silindir(g, x, y, 5, 6, CELIK, "#ffffff", "#ff8838"); kutu(g, x - 7, y - 5, 2, 1, "#c0c0d4"); kutu(g, x + 6, y - 5, 2, 1, "#606078");
      silindir(g, p, q, 4, 2, ["#70707c", "#484854", "#2c2c38"], "#8c8c9c", "#ffd868"); kutu(g, p + 4, q - 3, 4, 1, "#2c2c38");
      a.B(40, 2, 0, 34, 3, 8, ["#ffe0a0", "#c86428", "#8c4018"], "#fff4d0"); for (let i = 0; i < 6; i++) a.O(42 + i * 5.5, 3, 2, 2, 4, "#a04c1c");
      [[51, "#ff8038"], [61, "#ffd868"], [71, "#e04828"]].forEach(([u, r]) => { const [m, n] = a.N(u, 3.5, 8); kutu(g, m - 4, n - 3, 8, 1, S); kutu(g, m - 3, n - 3, 6, 1, r); kutu(g, m - 3, n - 2, 6, 1, "#ffffff"); kutu(g, m - 2, n - 1, 4, 1, "#c8d0e8"); });
      for (const u of [46, 56, 66]) tabure(g, a.N(u, 1, 0), 6, "#e04838");
    },
    onCanli(g, a, t) {
      const [x, y] = a.N(13, 4, 6), [p, q] = a.N(27, 4, 6), [c, d] = a.N(23, 8, -8), s = Math.round(Math.sin(t / 420) * 2);
      for (let i = 0; i < 4; i++) { const [m, n] = a.N(9.5 + i * 2.4, 2.4, 6), h = 1 + ((Math.floor(t / 110) * 5 + i * 3) % 3); kutu(g, m, n - h, 1, h, "#ff7020"); kutu(g, m, n - 1, 1, 1, "#fff080"); }
      cizgi(g, [c - 7, d - 12], [x + 2 + s, y - 7], S); cizgi(g, [c - 7, d - 13], [x + 2 + s, y - 8], "#e0a050");
      buhar(g, x, y - 8, t, "#fff4e0", 1.2); buhar(g, p, q - 4, t + 700, "#fff4e0", 0.8);
      [[46, KISI.m1], [66, KISI.m3]].forEach(([u, b], i) => a.K(b, u, 1, Math.floor(t / 700 + i * 0.6) % 4 === 0 ? -1 : 0, "kd", "tabure", 0));
      for (const u of [3, 52]) lamba(g, a.N(u, 5, 19), "#e04838");
    },
  },
  berber: {
    arka(g, a, w) {
      a.zemin("#c8d0e4", "#bcc4dc"); a.duvar("#5c9cb8", "#3c6c8c");
      a.F(-9, w, 0, 6, "#b8c8dc"); a.F(-9, w, 6, 1, "#d83848"); for (let u = -9; u < w; u += 7) a.F(u, 1, 0, 6, "#90a4c0");
      for (const u of [8, 28]) { a.F(u - 1, 15, 8, 12, S); a.F(u, 13, 8.5, 11, "#f0c860"); a.F(u + 1, 11, 9.5, 9, "#a8e8f8"); a.F(u + 2, 2, 10.5, 7, "#ffffff"); a.F(u + 5, 1, 10.5, 7, "#e0fcff"); a.F(u + 8, 4, 9.5, 5, "#6ca8c4"); }
      a.F(4, 40, 6, 1.4, "#ffffff"); for (let i = 0; i < 10; i++) a.F(5 + i * 3.8, 2, 7.2, 2 + (i % 3), ["#40d8c0", "#ff5878", "#ffd040", "#7c60e8"][i % 4]);
      a.isik(16, 5, 14, 30, "#c0f0ff", 0.10); a.isik(44, 5, 14, 26, "#c0f0ff", 0.09);
    },
    canli() {},
    on(g, a) {
      const [x, y] = a.N(18, 4.5, 0); silindir(g, x, y, 4, 1, CELIK, "#c8c8dc"); kutu(g, x - 1, y - 5, 3, 5, "#a0a0b8"); kutu(g, x - 1, y - 5, 1, 5, "#e0e0f0");
      a.B(13, 2.5, 7, 2, 4, 9, uc("#c02838"), "#ff8c90"); a.B(14, 2, 5, 8, 5, 2, uc("#d83040"), "#ff8c90"); a.B(22.5, 3.5, 2, 3, 2, 1, CELIK);
      a.B(38, 5, 0, 15, 4, 5, uc("#b87838"), "#ffd8a0");
    },
    onCanli(g, a, t) {
      const s = Math.floor(t / 200) % 2, [x, y] = a.N(18.5, 4.5, 2), [m, n] = a.N(33, 3, 0), [p, q] = a.N(45, 5.5, 0), c = t % 5200 < 300 ? 1 : 0, B = KISI.berber.takim;
      a.K(KISI.tiras, 18.5, 4.5, 2, "gd", "tabure", 0);
      for (let j = 0; j < 8; j++) { const l = x - 3 - (j > 3 ? 1 : 0), r = x + 3 + Math.floor(j * 0.6); kutu(g, l, y - 14 + j, r - l + 1, 1, j ? "#f4f8ff" : "#d83848"); if (j) kutu(g, r - 1, y - 14 + j, 2, 1, "#c8d4ec"); }
      for (let i = 0; i < 3; i++) { const v = (t / 1100 + i / 3) % 1; kutu(g, x + 3 + i * 2, y - 19 + v * 15, 1, 1, "#a85c28"); }
      a.K(KISI.berber, 33, 3, 0, "gb", "dur", 0);
      [[-7, -18, 4, 4], [-8, -20, 4, 4], [-9, -22, 4, 4], [-12, -23 - s, 5, 3], [-12, -21 + s, 5, 3]].forEach(([i, j, w, h]) => kutu(g, m + i, n + j, w, h, S));
      kutu(g, m - 6, n - 17, 2, 2, B[0]); kutu(g, m - 7, n - 19, 2, 2, B[1]); kutu(g, m - 8, n - 21, 2, 2, "#ffb888"); kutu(g, m - 11, n - 22 - s, 3, 1, "#ffffff"); kutu(g, m - 11, n - 20 + s, 3, 1, "#c8c8e0");
      a.K(KISI.bekleyen, 45, 5.5, 0, "gb", "tabure", 0); kutu(g, p - 8, q - 15, 9, 9, S); kutu(g, p - 7, q - 14, 7 - c, 7, "#f4f0e0"); kutu(g, p - 4, q - 14, 1, 7, "#b0a890"); kutu(g, p - 6, q - 13, 2, 1, "#58586c"); kutu(g, p - 2, q - 13, 1, 1, "#58586c"); kutu(g, p - 6, q - 10, 2, 1, "#a09880"); kutu(g, p - 2, q - 10, 1, 1, "#a09880");
      for (const u of [7, 52]) lamba(g, a.N(u, 5, 20), "#3868c8");
    },
  },
  tamir: {
    arka(g, a, w) {
      a.zemin("#8c94ac", "#848ca4"); a.duvar("#4c5878", "#343e5c");
      a.F(-9, w, 0, 2, "#ffd040"); for (let u = -9; u < w; u += 6) a.F(u, 3, 0, 2, "#20202c");
      a.F(-4, 24, 3, 8, "#c89058"); [[-2, 1, "#e0e0f0"], [1, 2, "#f04838"], [5, 1, "#e0e0f0"], [8, 2, "#40c8e0"], [12, 1, "#e0e0f0"], [15, 2, "#ffd040"]].forEach(([u, n, r], i) => { a.F(u, n, 4.5, 4 + (i % 2), r); a.F(u - 0.5, n + 1, 9, 1.2, "#30303c"); });
      a.F(24, 12, 3, 8, "#f8f4e8"); a.F(25, 10, 8, 2, "#e84848"); a.F(26, 8, 5, 1, "#6c6c80");
      a.isik(24, 4, 8, 28, "#fff0c0", 0.12);
    },
    canli() {},
    on(g, a) {
      const R = ["#ff7058", "#d83828", "#8c2018"], A = "#ffc0a8";
      a.B(6, 4, 3, 28, 6, 4, R, A); a.B(12, 5, 7, 14, 4, 4, R, A); a.O(13, 5.5, 5, 8, 2.5, "#90d8f8"); a.O(19.5, 5.5, 5, 8, 2.5, "#90d8f8"); a.O(6, 28, 4, 5.6, 0.8, A); a.O(32, 2, 4, 4, 1.5, "#fff8c0"); a.O(6, 2, 4, 4, 1.5, "#ff4030");
      for (const u of [11, 29]) { const [x, y] = a.N(u, 4, 3); for (let j = -3; j <= 3; j++) { const w = Math.round(Math.sqrt(10 - j * j)); kutu(g, x - w, y + j, 2 * w + 1, 1, "#20202c"); } kutu(g, x - 1, y - 1, 3, 3, "#a0a0b4"); kutu(g, x, y, 1, 1, "#50505c"); }
      for (let i = 0; i < 2; i++) { const [x, y] = a.N(1.5, 2.5, i * 3); silindir(g, x, y, 4, 3, ["#5c5c6c", "#383844", "#20202c"], "#707084", "#14141c"); }
      tabure(g, a.N(40, 1, 0), 5, "#585868"); a.B(46, 1.5, 0, 5, 3, 4, uc("#e83838"), "#ff9c90"); a.O(46, 5, 1.5, 2.4, 0.8, "#ffffff");
    },
    onCanli(g, a, t) {
      const k = Math.floor(t / 330) % 2, [x, y] = a.N(40, 1, 0), [p, q] = a.N(31, 3.5, 5);
      a.K(KISI.tamirci, 40, 1, 0, "kb", "tabure", 0);
      kutu(g, x - 9, y - 15 - k, 5, 4, S); kutu(g, x - 8, y - 14 - k, 3, 2, "#e0e0f0"); kutu(g, x - 6, y - 12, 3, 3, S); kutu(g, x - 5, y - 12, 1, 2, "#ffb888");
      if (t % 2600 < 900) for (let i = 0; i < 5; i++) { const v = (t / 260 + i * 0.37) % 1; kutu(g, p + (i - 2) * v * 4, q + v * v * 6 - v * 3, 1, 1, i % 2 ? "#fff8b0" : "#ffa030"); }
    },
  },
  cicek: {
    arka(g, a, w) {
      a.zemin("#c8a070", "#bc9464"); a.duvar("#4c9c74", "#2c6c50");
      for (let u = -9; u < w; u += 4) a.F(u, 1, 0, 26, "#40886a");
      a.B(-2, 7, 0, 34, 3.5, 9, ["#e8b878", "#a06838", "#6c4424"], "#fff0c8");
      const RENK = [["#ff4880", "#ffb0cc"], ["#ffd030", "#fff4a0"], ["#b060ff", "#e4c4ff"], ["#ff7830", "#ffc890"], ["#f8f8ff", "#ffe060"], ["#48a8ff", "#c0e4ff"]];
      for (let i = 0; i < 4; i++) {
        const [x, y] = a.N(2 + i * 8.3, 8.5, 9), [p, q] = RENK[(i * 2) % 6], s = i % 2;
        kutu(g, x - 4, y - 8, 9, 4, "#1c6c38"); kutu(g, x - 3, y - 9, 7, 2, "#2c8840"); kutu(g, x - 2, y - 11, 5, 2, "#2c8840"); [[-5, -6], [4, -7], [-2, -5]].forEach(([i, j]) => kutu(g, x + i, y + j, 2, 1, "#58b850"));
        [[-4, -9], [-1, -9], [2, -9], [-3, -11], [1, -11], [-1, -13]].forEach(([i, j], n) => { kutu(g, x + i, y + j, 2, 2, n % 3 === 1 ? q : p); kutu(g, x + i, y + j, 1, 1, q); });
        kutu(g, x - 3, y - 4, 7, 5, S); kutu(g, x - 2, y - 4, 5, 4, s ? "#d87848" : "#98a8c0"); kutu(g, x - 2, y - 4, 2, 4, s ? "#f8a078" : "#d0dcf0");
      }
      a.isik(18, 4, 14, 32, "#ffe090", 0.10); a.isik(48, 4, 14, 24, "#ffe090", 0.10);
    },
    canli(g, a, t) { a.K(KISI.cicekci, 44, 7, -5, "gd", "is", Math.floor(t / 420)); },
    on(g, a) {
      a.B(35, 2, 0, 21, 3, 7, ["#fff0d0", "#b87840", "#7c4c28"], "#ffffff"); a.O(37, 7, 2, 1.5, 4, "#9c6030"); a.O(46, 7, 2, 1.5, 4, "#9c6030");
      const [x, y] = a.N(38, 3.5, 7); kutu(g, x - 4, y - 6, 9, 7, S); kutu(g, x - 3, y - 5, 5, 5, "#48b0d8"); kutu(g, x - 3, y - 5, 2, 5, "#80d8f0"); kutu(g, x + 2, y - 4, 2, 1, "#48b0d8"); kutu(g, x + 3, y - 5, 1, 1, "#80d8f0");
    },
    onCanli(g, a, t) {
      const [x, y] = a.N(49, 4, 8), s = Math.floor(t / 420) % 2;
      cokgen(g, [[x - 4, y - 5 - s], [x + 4, y - 5 - s], [x + 1, y + 1], [x - 1, y + 1]], "#fff4e4"); kutu(g, x - 1, y - 2, 3, 1, "#ff4880");
      for (let i = 0; i < 7; i++) kutu(g, x - 4 + (i % 4) * 2, y - 7 - s - (i > 3 ? 2 : 0), 2, 2, ["#ff4880", "#ffffff", "#ffb0cc", "#48b850"][i % 4]);
      for (let i = 0; i < 17; i++) { const [m, n] = a.N(-4 + i * 4, 1.5, 27 + Math.abs((i % 4) - 2)), k = (Math.floor(t / 480) + i) % 3; kutu(g, m, n, 1, 1, "#2c4838"); kutu(g, m, n + 1, 2, 2, k ? ["#ffd040", "#ff70a0", "#70e0ff"][i % 3] : "#5c5848"); }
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
