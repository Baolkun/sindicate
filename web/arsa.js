import { S, kutu, yuzey } from "./cizim.js";
import { parke, karo, neonHali } from "./esyalar.js";
import { duvarda } from "./sokak.js";
import { TEMA, BOLUM, ayar, klasorleri } from "./bolumler.js";
import { varlikSec, varlikCiz, varlikBoyu } from "./varlik.js";

const cik = (kx, ky, z, uz, y) => [[kx, y + 39, z], [kx, ky, z], [kx, ky + uz, 0]], yola = (y) => [[225, y, 0], [225, 366, 0]];
const izgara = (xs, ys, sira) => ys.flatMap((y, j) => (sira[j] || sira[0]).map((i) => [xs[i], y]));
const D = {
  x: 246, y: 198, w: 144, d: 150, z: 24, T: { ust: "#5c4030", on: "#8c5038", yan: "#603428" }, isaret: ["x", 256, 198, 78, 142], duvar: [[254, 46], [308, 40]], kapi: [244, 272], merdiven: [247, 20, 348, 4, 14],
  masa: izgara([252, 299, 346], [206, 268], [[0, 2, 1]]), yon: "gb", yol: (y, z) => cik(257, 348, z, 14, y), imza: [356, 313, 34, 34], yer: [[268, 322, 34, 22], [304, 322, 26, 22], [332, 322, 23, 22]], bitki: [], serit: [252, 314, 100, 3],
};
const kaydir = (a, dx, dy, ek) => ({ ...a, x: a.x + dx, y: a.y + dy, isaret: ["x", a.isaret[1] + dx, a.isaret[2] + dy, 78, a.isaret[4]], duvar: a.duvar.map(([x, w]) => [x + dx, w]), kapi: a.kapi.map((x) => x + dx), masa: a.masa.map(([x, y]) => [x + dx, y + dy]), imza: [a.imza[0] + dx, a.imza[1] + dy, ...a.imza.slice(2)], yer: a.yer.map(([x, y, w, d]) => [x + dx, y + dy, w, d]), serit: [a.serit[0] + dx, a.serit[1] + dy, ...a.serit.slice(2)], ...ek });

export const ARSA = {
  A: {
    x: 0, y: 0, w: 204, d: 152, z: 56, T: { ust: "#444460", on: "#7c3848", yan: "#542438" }, isaret: ["x", 52, 0, 78, 150], duvar: [[8, 48], [64, 45], [116, 40], [162, 34]], kapi: [178, 206], merdiven: [181, 21, 152, 7, 24],
    masa: izgara([4, 52, 100, 148], [4, 52, 100], [[0, 2, 1, 3], [0, 2, 1, 3], [0, 1]]), yon: "gb", yol: (y, z) => [...cik(192, 152, z, 24, y), ...yola(176)], imza: [100, 97, 50, 17], yer: [[100, 128, 30, 22], [158, 122, 26, 22], [166, 98, 16, 16]], hali: [100, 98, 84, 50], bitki: [["pasa", 6, 140, 1]],
    pencere: (pen) => { pen("x", [[10, "klima"], [38, "saksi"], [66], [94, "klima"], [122, "saksi"], [150]], 152, 33, 17, 13); pen("y", [[10], [38], [66], [94], [122]], 204, 33, 16, 13); pen("x", [[150], [122]], 152, 9, 17, 13); },
  },
  B: {
    x: 246, y: 0, w: 144, d: 152, z: 40, T: { ust: "#5c3c64", on: "#5c4890", yan: "#40306c" }, isaret: ["y", 146, 246, 70, 140], duvar: [[254, 36], [296, 48]], kapi: [244, 272], merdiven: [247, 20, 152, 6, 20],
    masa: izgara([250, 296, 342], [14, 80], [[0, 1], [0, 1, 2]]), yon: "gb", yol: (y, z) => [...cik(257, 152, z, 20, y), ...yola(174)], imza: [344, 6, 46, 52], yer: [[272, 127, 32, 21], [308, 128, 26, 20], [338, 130, 22, 18]], hali: [252, 122, 80, 26], bitki: [["kaucuk", 252, 66, 1], ["palmiye", 256, 141, 2]],
    pencere: (pen, s, z) => { pen("x", [[282, "saksi"], [312, "klima"], [342, "saksi"]], 152, 19, 18, 12); s.dukkan("y", 8, 62, 390, z - 2, "FLORIST", ["#3ca068", "#f8fff0", "#fff4c0"], "cicek"); s.dukkan("y", 80, 64, 390, z - 2, "BARBER", ["#3868c8", "#ffffff", "#ffffff"], "berber"); },
  },
  C: {
    x: 0, y: 198, w: 204, d: 150, z: 38, T: { ust: "#2c2450", on: "#2c5c5c", yan: "#1c4048" }, isaret: ["x", 10, 198, 70, 150], duvar: [[12, 50], [70, 50]], kapi: [178, 206], merdiven: [181, 21, 348, 5, 16],
    masa: [12, 72].flatMap((x) => [2, 0, 1].map((i) => [x, 201 + i * 48])), yon: "gd", yol: (y, z) => [[191, y + 42, z], [191, 348, z], [191, 364, 0]], imza: [118, 201, 54, 17], yer: [[124, 250, 40, 24], [136, 300, 30, 28], [158, 224, 26, 22], [108, 316, 24, 18]], hali: [112, 232, 72, 60], bitki: [["kaktus", 174, 296, 3], ["deve", 178, 207, 4]],
    pencere: (pen, s, z) => { s.dukkan("x", 5, 78, 348, z - 2, "COFFEE", ["#d85038", "#fff4e0", "#fff0c0"], "kahve"); s.dukkan("x", 92, 78, 348, z - 2, "SOUP", ["#e89028", "#fff8e0", "#ffffff"], "corba"); pen("y", [[210], [238], [266], [294], [322]], 204, 17, 15, 12); },
  },
  D: {
    ...D, z: 30, isaret: ["y", 340, 246, 70, 140], yer: D.yer.map(([x, y, w, d]) => [x, y - 5, w, d]),
    pencere: (pen, s, z) => {
      const K = duvarda(s.zg, s.P, "x", 348); K(352, 14, 0, 18, S); K(353, 12, 0, 17, "#c86038"); K(355, 8, 9, 6, "#ffd880"); K(362, 1, 7, 2, "#ffffff"); K(372, 12, 8, 8, S); K(373, 10, 9, 6, "#ffc850"); K(373, 10, 11, 1, "#5c3820"); K(272, 18, 8, 9, S); K(273, 16, 9, 7, "#ffc850"); K(281, 1, 9, 7, "#2a2438"); K(276, 3, 9, 5, "#5c3820");
      s.dukkan("x", 294, 54, 348, z - 4, "GARAGE", ["#5c6c94", "#ffd040", "#ffffff"], "tamir"); pen("y", [[206], [234], [262], [290], [318]], 390, 7, 16, 10);
    },
  },
  E: kaydir(D, -440, -46, {
    z: 34, T: { ust: "#34506c", on: "#38507c", yan: "#243456" }, merdiven: [-193, 20, 302, 5, 16], yol: (y, z) => cik(-183, 302, z, 16, y),
    pencere: (pen) => { pen("x", [[-160, "klima"], [-130, "saksi"], [-100], [-72, "saksi"]], 302, 13, 17, 12); pen("y", [[160], [188], [216], [244], [272]], -50, 13, 16, 12); },
  }),
  F: {
    x: 214, y: -164, w: 118, d: 120, z: 58, T: { ust: "#3c5048", on: "#8c6040", yan: "#5c3c28" }, isaret: ["x", 220, -164, 78, 112], duvar: [[222, 48], [278, 46]], kapi: [212, 242], merdiven: [216, 20, -44, 7, 24],
    masa: izgara([219, 270], [-160, -114], [[0, 1]]), yon: "gb", yol: (y, z) => [...cik(226, -44, z, 24, y), ...yola(176)], imza: [246, -70, 32, 24], yer: [[280, -70, 26, 24], [308, -70, 22, 24]], bitki: [],
    pencere: (pen) => { pen("x", [[244], [272, "saksi"], [300, "klima"]], -44, 35, 17, 13); pen("y", [[-156], [-128], [-100], [-72]], 332, 35, 16, 13); },
  },
};
export const BOYA_SIRASI = ["F", "A", "E", "B", "C", "D"];
export function arsaBul(P, x, y, dolu) {
  const [ox, oy] = P(0, 0, 0), yer = (z) => { const p = x - ox, q = (y - oy + z) * 2; return [(p + q) / 2, (q - p) / 2]; };
  for (const ad of [...BOYA_SIRASI].reverse()) {
    const a = ARSA[ad];
    if (!dolu[ad] || ![0, a.z / 2, a.z, a.z + 22, a.z + 44].some((z) => { const [i, j] = yer(z); return i >= a.x && i <= a.x + a.w && j >= a.y && j <= a.y + a.d; })) continue;
    const [i, j] = yer(a.z), sinir = (n, b, u) => Math.max(b + 6, Math.min(b + u - 6, n));
    return { id: dolu[ad], x: sinir(i, a.x, a.w), y: sinir(j, a.y, a.d), z: a.z };
  }
  return null;
}
const PAY_SIRASI = ["A", "C", "D", "B", "E", "F"];

export const paylas = () => Object.fromEntries(ayar.bolumler.map((b, i) => [PAY_SIRASI[i], b.id]));

export function zemin(sahne, tema, a) {
  const { zg: g, P, r } = sahne, { x, y, w, d, z } = a, h = a.hali, hali = (renk, tur) => h && sahne.hali(h[0], h[1], z, h[2], h[3], renk, tur);
  if (tema === "yazilim") { parke(g, P, x, y, w, d, z, ["#2c5c6c", "#245060", "#16343f"], r); hali(["#28989c", "#e8f4e8", "#ff9058"], "kilim"); }
  if (tema === "tanitim") { karo(g, P, x, y, w, d, z, ["#8c3478", "#6c2460", "#441440"], 14, r); hali(["#d84898", "#ffd0e8", "#ffd040"], "cizgi"); }
  if (tema === "oyun") neonHali(g, P, x, y, w, d, z, r);
  if (tema === "atolye") { parke(g, P, x, y, w, d, z, ["#8c5430", "#7a4626", "#4a2814"], r); if (a.serit) for (let i = 0; i < 9; i++) yuzey(g, P, x + 6 + i * 15, a.serit[1], z, 8, 3, i % 2 ? "#1c1410" : "#ffc830"); else hali(["#a85c30", "#ffe0b0", "#ffc830"], "cizgi"); }
  if (tema === "tasarim") { karo(g, P, x, y, w, d, z, ["#7c6a9c", "#6c5c8c", "#443860"], 18, r); hali(["#e0a830", "#fff4d0", "#e05080"], "cizgi"); for (let i = 0; i < 26; i++) { const [p, q] = P(x + 6 + r() * (w - 12), y + 6 + r() * (d - 12), z), k = ["#ff5890", "#40d0e8", "#ffd040", "#80e060"][i % 4], n = 1 + r() * 3; kutu(g, p - n, q, 2 * n + 1, 1, k); kutu(g, p - n / 2, q - 1, n + 1, 3, k); } }
  if (tema === "ogrenme") { parke(g, P, x, y, w, d, z, ["#5c4a7c", "#50406c", "#30244c"], r); hali(["#3858b8", "#e8ecff", "#ffd040"], "kilim"); }
  if (tema === "veri") { karo(g, P, x, y, w, d, z, ["#6c3444", "#582838", "#341420"], 12, r); hali(["#b83c4c", "#ffe0d8", "#ff9058"], "cizgi"); }
}

function sigan(liste, w, d, kullanilan) { return liste.find((v) => { if (kullanilan.has(v)) return false; const [a, b] = varlikBoyu(v); return a <= w && b <= d; }); }

export function doseme(id, a) {
  const tema = TEMA[BOLUM[id][2]], l = [], k = new Set(), kendi = varlikSec(klasorleri(id)), koy = (v, [x, y, w, d]) => { const [e, f] = varlikBoyu(v); k.add(v); l.push([v, Math.round(x + (w - e) / 2), Math.round(y + (d - f) / 2)]); };
  const imza = sigan(tema.imza, a.imza[2], a.imza[3], k) || sigan(kendi, a.imza[2], a.imza[3], k) || sigan(tema.esya, a.imza[2], a.imza[3], k); if (imza) koy(imza, a.imza);
  const n = Math.max(1, a.yer.length - 1);
  a.yer.forEach((yer, i) => { const v = (!i && !tema.imza.includes(imza) && sigan(tema.imza, yer[2], yer[3], k)) || (i < n && sigan(kendi, yer[2], yer[3], k)) || sigan(tema.esya, yer[2], yer[3], k) || sigan(kendi, yer[2], yer[3], k); if (v) koy(v, yer); });
  return l;
}
export function dose(sahne, id, a) {
  for (const [v, x, y] of doseme(id, a)) varlikCiz(sahne, v, x, y, a.z, TEMA[BOLUM[id][2]]);
  for (const [tur, x, y, no] of a.bitki) sahne.bitki(tur, x, y, a.z, no);
}

export function duvarlar(sahne, id, a, arsa) {
  const l = TEMA[BOLUM[id][2]].duvar, y = a.y + 0.6, one = arsa === "D" || arsa === "E";
  a.duvar.forEach(([x, w], i) => {
    const [tur, ek] = l[i % l.length].split(":");
    if (tur === "ekran") return sahne.ekran(x, Math.min(w, 48), y, a.z + 17, 22, ek);
    const ciz = () => sahne.pano(x, w, y, a.z + 15, 25, tur);
    if (one) sahne.asili(ciz, x, a.y + 1, a.z, w, 40); else ciz();
  });
}

export function park(sahne, a, no) {
  const { zg: g, P, r } = sahne, { x, y, w, d } = a, mx = x + w / 2, my = y + d / 2;
  yuzey(g, P, x, y, 0, w, d, "#8c88a8"); yuzey(g, P, x + 2, y + 2, 0, w - 4, d - 4, "#28583c", "#2f6444", 0.4);
  for (let i = 0; i < 420; i++) { const [p, q] = P(x + 5 + r() * (w - 10), y + 5 + r() * (d - 10)); kutu(g, p, q, 1, r() < 0.5 ? 2 : 1, r() < 0.6 ? "#48884c" : "#1c442c"); }
  yuzey(g, P, mx - 9, y, 0, 18, d, "#a89c94", "#988c88", 0.4); yuzey(g, P, x, my - 9, 0, w, 18, "#a89c94", "#988c88", 0.4); yuzey(g, P, mx - 30, my - 30, 0, 60, 60, "#a89c94", "#988c88", 0.4);
  for (let i = 0; i < 60; i++) { const [p, q] = P(x + 8 + r() * (w - 16), y + 8 + (r() < 0.5 ? r() * 24 : d - 40 + r() * 24)), k = ["#ff70b0", "#ffd850", "#ffffff", "#a880ff"][i % 4]; kutu(g, p, q, 2, 2, k); kutu(g, p, q + 2, 1, 1, "#58a850"); }
  sahne.isik(mx, my, 0, 50, "#4080c0", 0.5);
  sahne.esya(mx - 20, my - 20, 0, 40, 40, 20, (k) => {
    const [a, b] = P(mx, my), el = (R, h, c) => { for (let j = -Math.round(R / 2); j <= R / 2; j++) { const e = Math.sqrt(Math.max(0, 1 - (j / (R / 2 + 0.4)) ** 2)) * R; kutu(k, a - e, b - h + j, 2 * e, 1, c); } };
    el(30, 0, S); el(29, 1, "#5c5c78"); el(29, 6, "#c8c8dc"); el(25, 6, "#1c3c78"); el(24, 5, "#2c68b8"); kutu(k, a - 3, b - 22, 7, 18, S); kutu(k, a - 2, b - 21, 5, 17, "#a8a8c0"); kutu(k, a - 2, b - 21, 2, 17, "#e0e0f0"); el(10, 22, S); el(9, 23, "#c8c8dc"); el(7, 23, "#58a8e8");
  });
  sahne.oynar(mx + 20, my + 20, (k, t) => { const [a, b] = P(mx, my); for (let i = 0; i < 16; i++) { const u = (t / 1100 + i / 16) % 1, s = i % 2 ? 1 : -1, e = 5 + (i % 5) * 3; k.globalAlpha = 0.9 - u * 0.4; kutu(k, a + s * u * e, b - 26 - Math.sin(u * 3.1) * 9 + u * 18, 1, 2, i % 3 ? "#a8e0ff" : "#ffffff"); } k.globalAlpha = 1; for (let i = 0; i < 5; i++) { const u = (t / 1600 + i * 0.37) % 1; kutu(k, a - 18 + ((i * 53) % 36) - u * 3, b - 6 + ((i * 29) % 9) - 4, 3 + u * 5, 1, "#80c0f0"); } });
  [[14, 16], [w - 16, 20], [18, d - 18], [w - 20, d - 16]].forEach(([i, j], n) => sahne.agac(x + i, y + j, no * 5 + n)); sahne.bank(mx - 60, my - 22); sahne.bank(mx + 30, my + 14);
}
