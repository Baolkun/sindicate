import { cevrele } from "./kisi.js";
import { tuval, kutu, izdusum, blok, yuzey, duvarX, duvarY, cizgi, kure, silindir } from "./cizim.js";

const OX = 20, OY = 30, kap = new Map();
const BOYA = { k: "#101018", w: "#ffffff", g: "#c8c8d4", d: "#6e6e7c", r: "#f05030", o: "#ff9040", y: "#ffd840", n: "#50c848", e: "#187038", t: "#30b8a8", c: "#90f0f8", u: "#4870ff", i: "#2838a8", b: "#8a5028", f: "#ff58c0", s: "#fff0c8", l: "#58c0f0", m: "#2878c8" };

function kalem(yan) {
  const c = tuval(40, 40), g = c.getContext("2d"), P = izdusum(OX, OY, [1, 0.5], [-1, 0.5]);
  const D = (u, v, w, d) => (yan ? [v, -u - w, d, w] : [u, v, w, d]), L = (u, v) => (yan ? [v, -u] : [u, v]);
  const nokta = (u, v, z, r) => { const [a, b] = P(...L(u, v), z); kutu(g, a, b, 1, 1, r); };
  return {
    c, g, nokta,
    yer: (u, v, z = 0) => P(...L(u, v), z),
    bl: (u, v, z, w, d, h, r, p) => { const [a, b, e, f] = D(u, v, w, d); blok(g, P, a, b, z, e, f, h, r, p, null); },
    ust: (u, v, z, w, d, r) => { const [a, b, e, f] = D(u, v, w, d); yuzey(g, P, a, b, z, e, f, r); },
    on: (u, w, v, z, h, r) => (yan ? duvarY(g, P, -u - w, w, v, z, h, r) : duvarX(g, P, u, w, v, z, h, r)),
    yanal: (u, w, v, d, z, h, r) => (yan ? duvarX(g, P, v, d, -u, z, h, r) : duvarY(g, P, v, d, u + w, z, h, r)),
    desen: (u, v, z, l) => l.forEach((s, j) => [...s].forEach((h, i) => { if (BOYA[h]) nokta(u + i + (yan ? 1 : 0), v, z + l.length - j, BOYA[h]); })),
    halka: (u, v, z, r, renk) => { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (i * i + j * j <= r * r + r * 0.6) nokta(u + i, v, z + j, renk); },
  };
}

function cam(k, taban, desen, yan, ust) {
  k.bl(-4, -2, 0, 8, 4, 1, taban); k.desen(-4, 2, 0, desen);
  yan.forEach((l, j) => [...l].forEach((h, i) => k.yanal(-4, 8, -2 + i, 1, yan.length - j, 1, BOYA[h])));
  k.ust(-4, -2, 6, 8, 4, "#e8f0f8"); k.ust(-3, -1, 6, 6, 2, ust);
}

const CIZ = {
  akvaryum: (k) => cam(k, ["#50505e", "#3c3c48", "#26262e"], ["llllllll", "looclnll", "looollnl", "mmmmfmnm", "yyyyyyyy"], ["mmmm", "mimm", "minm", "mini", "dddd"], "#90e0ff"),
  teraryum: (k) => { cam(k, ["#a86838", "#8a5028", "#5c3014"], ["cccccccc", "cncccccc", "nnccynnc", "cncyyync", "bbbbbbbb"], ["tttt", "tett", "eett", "tetn", "bbbb"], "#b0ecd8"); k.ust(-2, -1, 6, 2, 2, "#409848"); },
  televizyon: (k) => {
    k.bl(-2, -1, 0, 4, 3, 1, ["#50505e", "#38383f", "#26262e"]);
    k.bl(-5, 0, 1, 10, 2, 7, ["#70707e", "#2c2c36", "#1a1a22"], "#8c8c9c");
    k.desen(-4, 2, 1, ["uuulllll", "uuuuylll", "luuulnll", "llnnnnul", "eennnnee"]);
  },
  yumak: (k) => {
    const [a, b] = k.yer(0, 0);
    silindir(k.g, a, b, 4, 3, ["#d8985c", "#b87440", "#7c4820"], "#e8b078", "#5c3014");
    cizgi(k.g, [a, b - 6], [a - 4, b - 12], "#e8e0d0"); cizgi(k.g, [a + 1, b - 6], [a + 5, b - 11], "#c8bca8");
    kure(k.g, a - 2, b - 5, 2, 2, ["#a82870", "#e048a0", "#ff80c8"], 1, 0); kure(k.g, a + 2, b - 5, 2, 2, ["#107068", "#28b0a0", "#78e8d8"], 2, 0);
  },
  lens: (k) => {
    const [a, b] = k.yer(1, -1), [p, q] = k.yer(-3, 2), D = ["#585868", "#30303c", "#18181f"];
    silindir(k.g, a, b, 3, 2, D, "#30303c"); silindir(k.g, a, b - 2, 3, 1, ["#f0f0f8", "#b8b8c8", "#80808e"], "#d8d8e4"); silindir(k.g, a, b - 3, 3, 3, D, "#101018", "#2858c8"); kutu(k.g, a - 3, b - 5, 7, 1, "#f05030"); kutu(k.g, a - 1, b - 7, 2, 1, "#90d8ff"); kutu(k.g, a + 1, b - 6, 1, 1, "#ffffff");
    silindir(k.g, p, q, 2, 1, D, "#484858"); kutu(k.g, p - 1, q - 1, 2, 1, "#c8c8d4");
  },
  kamera: (k) => {
    const D = ["#484858", "#26262e", "#141418"];
    k.bl(-4, -1, 0, 8, 3, 4, D); k.bl(-4, -1, 4, 8, 3, 1, ["#a0a0b0", "#70707e", "#484852"], "#d8d8e4"); k.bl(-1, -1, 5, 3, 2, 1, ["#d8d8e4", "#a8a8b8", "#70707e"]); k.bl(-4, -1, 5, 1, 1, 1, ["#f05030", "#c03820", "#802010"]);
    for (let v = 2; v <= 4; v++) k.halka(1, v, 2, 2, v < 4 ? "#50505e" : "#e8e8f0"); k.halka(1, 4, 2, 1, "#2858c8"); k.nokta(1, 4, 3, "#c8f0ff"); k.nokta(-3, 2, 3, "#ffd840");
  },
  beyin: (k) => {
    const [a, b] = k.yer(0, 0);
    silindir(k.g, a, b, 3, 1, ["#c8c8d8", "#9898a8", "#606070"], "#e8e8f4"); kutu(k.g, a, b - 3, 1, 3, "#9898a8");
    kure(k.g, a, b - 6, 4, 3, ["#a83c70", "#d86898", "#ff98c0", "#ffc8dc"], 3, 0); cizgi(k.g, [a - 1, b - 9], [a + 1, b - 4], "#a83c70"); [[-3, -6], [-2, -7], [2, -7], [3, -5]].forEach(([i, j]) => kutu(k.g, a + i, b + j, 1, 1, "#b84880"));
  },
  cerceve: (k) => {
    k.bl(-1, -2, 0, 2, 2, 3, ["#8a5a18", "#6c4410", "#4c2e08"]);
    k.bl(-4, 0, 0, 8, 1, 7, ["#ffe890", "#e0a828", "#8c5c10"], "#fff4c0");
    k.desen(-3, 1, 0, ["llllss", "lwllls", "lldlll", "ldddnn", "nnnnee"]);
  },
  bitki: (k) => {
    const [a, b] = k.yer(0, 0);
    silindir(k.g, a, b, 2, 3, ["#ff9468", "#d8603c", "#943820"], "#ffb890", "#3a2014");
    kure(k.g, a, b - 7, 4, 3, ["#0c4a2c", "#1c8040", "#48b850", "#a8e070"], 4, 0.6);
    [[-2, -8], [2, -9], [1, -6]].forEach(([i, j]) => kutu(k.g, a + i, b + j, 1, 1, "#ff80c0"));
  },
  kaktus: (k) => {
    const [a, b] = k.yer(0, 0), Y = ["#78d878", "#38a050", "#186038"];
    silindir(k.g, a, b, 2, 3, ["#78e8e0", "#30a8a4", "#146468"], "#b0f8f0", "#3a2014");
    silindir(k.g, a, b - 3, 1, 7, Y, "#90e890"); kutu(k.g, a - 3, b - 8, 1, 3, Y[0]); kutu(k.g, a - 3, b - 6, 2, 1, Y[1]); kutu(k.g, a + 3, b - 7, 1, 2, Y[1]); kutu(k.g, a + 2, b - 6, 2, 1, Y[2]);
    kutu(k.g, a, b - 11, 1, 1, "#ff60b0"); kutu(k.g, a, b - 6, 1, 1, "#f0ffc0"); kutu(k.g, a, b - 8, 1, 1, "#f0ffc0");
  },
  robot0: (k) => robotCiz(k, 0), robot1: (k) => robotCiz(k, 1),
};

function robotCiz(k, a) {
  const D = ["#606070", "#3c3c48", "#1c1c22"], G = ["#58c8d8", "#2c8ca0", "#186070"];
  for (const u of [-3, 1]) k.bl(u, -1, 0, 2, 3, 1, D);
  k.bl(-3, 0, 2 + a, 1, 1, 3, D); k.bl(-2, -1, 1, 4, 3, 4, G); k.on(-1, 2, 2, 2, 2, "#ffd840"); k.bl(2, 0, 2 + a, 1, 1, 3, D);
  k.bl(-3, -2, 5, 6, 4, 4, ["#ffffff", "#d0d0dc", "#8c8c9c"], "#ffffff"); k.on(-2, 4, 2, 6, 2, "#101018"); k.on(-2, 1, 2, 6, 2 - a, "#90f0f8"); k.on(1, 1, 2, 6, 2 - a, "#90f0f8");
  const [x, y] = k.yer(0, 0, 9); kutu(k.g, x, y - 2, 1, 2, "#8c8c9c"); kutu(k.g, x - 1, y - 4, 2, 2, a ? "#ffd840" : "#f05030");
}

export function masaustu(g, ad, yan, x, y) {
  const a = ad + (yan ? "|yan" : "");
  if (!kap.has(a)) { const k = kalem(yan); CIZ[ad](k); kap.set(a, cevrele(k.c)); }
  g.drawImage(kap.get(a), Math.round(x) - OX, Math.round(y) - OY);
}
