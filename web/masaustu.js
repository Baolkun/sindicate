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

function cam(k, taban, desen, yanRenk, yanDip, suUst) {
  k.bl(-6, -3, 0, 12, 7, 1, taban);
  k.on(-6, 12, 4, 1, 8, yanRenk[0]); k.yanal(-6, 12, -3, 7, 1, 8, yanRenk[1]);
  k.yanal(-6, 12, -3, 7, 1, 2, yanDip);
  k.desen(-6, 4, 1, desen);
  k.ust(-6, -3, 9, 12, 7, "#e8f0f8"); k.ust(-5, -2, 9, 10, 5, suUst);
}

const CIZ = {
  akvaryum: (k) => {
    cam(k, ["#50505e", "#3c3c48", "#26262e"], ["llllllllllll", "lclllllllnll", "llloollllnll", "lnooolullnml", "lnmoolllunnl", "mnmmmmmmmnnm", "ynyyfyyyynyy", "yyyyyyyyyyyy"], ["#58c0f0", "#2878c8"], "#c8a040", "#a8ecff");
    const [a, b] = k.yer(2, 0, 9); kutu(k.g, a - 2, b, 3, 1, "#ffffff");
  },
  teraryum: (k) => {
    cam(k, ["#a86838", "#8a5028", "#5c3014"], ["cccccccccccc", "cccccncccccc", "cncccnnccecc", "nnncnnncceec", "cnnncnccynec", "cenccnyyyyec", "bebbebbbbbeb", "bbbbbbbbbbbb"], ["#a8e8d8", "#58b0a0"], "#6c3c1c", "#d0f8e8");
    k.ust(-4, -1, 9, 3, 3, "#409848"); k.ust(2, 0, 9, 3, 2, "#60b858");
  },
  televizyon: (k) => {
    k.bl(-3, -1, 0, 6, 4, 1, ["#50505e", "#38383f", "#26262e"]); k.bl(-1, 0, 1, 2, 2, 1, ["#38383f", "#38383f", "#1c1c22"]);
    k.bl(-7, 0, 2, 14, 2, 10, ["#70707e", "#2c2c36", "#1a1a22"], "#8c8c9c");
    k.desen(-6, 2, 3, ["uuuuulllllll", "uuuuuuylllll", "luuuuuuullll", "lllnnluuulll", "llnnnnnlluul", "nnnnennnnnll", "eeennneeeenn", "eeeeeeeeeeee"]);
    k.nokta(5, 2.6, 3, "#ff4030");
  },
  yumak: (k) => {
    const [a, b] = k.yer(0, 1);
    silindir(k.g, a, b - 1, 7, 5, ["#d8985c", "#b87440", "#7c4820"], "#e8b078", "#5c3014");
    for (let i = -6; i <= 6; i += 2) { kutu(k.g, a + i, b - 3 + Math.round(Math.sqrt(49 - i * i) * 0.4), 1, 1, "#7c4820"); kutu(k.g, a + i + 1, b - 1 + Math.round(Math.sqrt(49 - i * i) * 0.35) - 3, 1, 1, "#f0c090"); }
    cizgi(k.g, [a - 2, b - 9], [a - 6, b - 20], "#e8e0d0"); cizgi(k.g, [a + 2, b - 9], [a + 7, b - 19], "#c8bca8"); kutu(k.g, a - 7, b - 21, 2, 2, "#ff5040"); kutu(k.g, a + 7, b - 20, 2, 2, "#ff5040");
    kure(k.g, a - 3, b - 9, 4, 4, ["#a82870", "#e048a0", "#ff80c8", "#ffc0e4"], 1, 0); kure(k.g, a + 4, b - 8, 3, 3, ["#107068", "#28b0a0", "#78e8d8"], 2, 0);
    [[-5, -10], [-4, -9], [-3, -8], [-2, -7], [-3, -11], [-2, -10], [-1, -9]].forEach(([i, j]) => kutu(k.g, a + i, b + j, 1, 1, "#a82870")); [[3, -9], [4, -8], [5, -7]].forEach(([i, j]) => kutu(k.g, a + i, b + j, 1, 1, "#107068"));
  },
  lens: (k) => {
    const [a, b] = k.yer(2, -1), [p, q] = k.yer(-4, 3);
    silindir(k.g, a, b, 3, 10, ["#e8fcfc", "#88dce0", "#3c98a4"], "#c8f4f4"); kutu(k.g, a - 3, b - 6, 7, 4, "#189890"); kutu(k.g, a - 3, b - 6, 2, 4, "#38c0b4"); kutu(k.g, a - 1, b - 5, 3, 2, "#ffffff");
    silindir(k.g, a, b - 11, 2, 3, ["#ff8060", "#f04830", "#a02818"], "#ffa088");
    silindir(k.g, p - 3, q - 1, 3, 2, ["#ffffff", "#d8d8e4", "#9898a8"], "#ffffff", "#80e8f0"); silindir(k.g, p + 4, q + 2, 3, 2, ["#ffffff", "#d8d8e4", "#9898a8"], "#ffffff", "#6088ff");
  },
  kamera: (k) => {
    k.bl(-6, -2, 0, 12, 5, 5, ["#f0a058", "#d87830", "#984c18"], null); k.bl(-6, -2, 5, 12, 5, 3, ["#e8e8f0", "#b8b8c8", "#80808e"], "#ffffff");
    k.bl(-2, -1, 8, 5, 3, 2, ["#d8d8e4", "#a8a8b8", "#70707e"]); k.on(-1, 3, 2, 8, 1, "#fff0a0"); k.bl(3, 0, 8, 2, 2, 1, ["#ff6048", "#d83820", "#902010"]);
    for (let v = 3; v <= 5; v++) k.halka(0, v, 4, 3, v === 5 ? "#50505e" : "#26262e");
    k.halka(0, 5, 4, 2, "#182060"); k.halka(0, 5, 4, 1, "#4870ff"); k.nokta(-1, 5, 5, "#e0f8ff");
  },
  beyin: (k) => {
    const [a, b] = k.yer(0, 1);
    silindir(k.g, a, b, 6, 2, ["#c8c8d8", "#9898a8", "#606070"], "#e8e8f4", "#50505e"); kutu(k.g, a - 1, b - 5, 2, 4, "#9898a8");
    kure(k.g, a, b - 10, 7, 5, ["#a83c70", "#d86898", "#ff98c0", "#ffc8dc"], 3, 0);
    cizgi(k.g, [a - 1, b - 15], [a + 2, b - 6], "#a83c70");
    [[-5, -10], [-4, -11], [-3, -11], [-3, -10], [-4, -8], [-3, -7], [-2, -8], [-3, -13], [-2, -13], [3, -13], [4, -12], [4, -11], [3, -9], [4, -8], [5, -9]].forEach(([i, j]) => kutu(k.g, a + i, b + j, 1, 1, "#b84880"));
  },
  cerceve: (k) => {
    k.bl(-1, -3, 0, 2, 4, 5, ["#8a5a18", "#6c4410", "#4c2e08"]);
    k.bl(-6, 0, 0, 12, 2, 11, ["#ffe890", "#e0a828", "#8c5c10"], "#fff4c0");
    k.desen(-5, 2, 1, ["lllllllssl", "llllllllss", "lllwllllll", "lldwdlllll", "ldddddlnnl", "ddddddnnnn", "nnnnnnnnen", "nnennnnnnn", "eeeeeeeeee"]);
  },
  bitki: (k) => {
    const [a, b] = k.yer(0, 1);
    silindir(k.g, a, b, 4, 5, ["#ff9468", "#d8603c", "#943820"], "#ffb890", "#3a2014");
    kure(k.g, a, b - 11, 6, 5, ["#0c4a2c", "#1c8040", "#48b850", "#a8e070"], 4, 0.8); kure(k.g, a - 4, b - 8, 3, 3, ["#0c4a2c", "#1c8040", "#48b850"], 6, 0.6); kure(k.g, a + 4, b - 8, 3, 2, ["#0c4a2c", "#1c8040", "#48b850"], 7, 0.6);
    [[-3, -13], [2, -14], [4, -10], [-1, -9]].forEach(([i, j]) => { kutu(k.g, a + i, b + j, 2, 2, "#ff80c0"); kutu(k.g, a + i, b + j, 1, 1, "#ffe0f0"); });
  },
  kaktus: (k) => {
    const [a, b] = k.yer(0, 1);
    silindir(k.g, a, b, 4, 4, ["#78e8e0", "#30a8a4", "#146468"], "#b0f8f0", "#3a2014");
    silindir(k.g, a, b - 4, 2, 11, ["#78d878", "#38a050", "#186038"], "#90e890"); silindir(k.g, a - 5, b - 9, 1, 4, ["#78d878", "#38a050", "#186038"], "#90e890"); kutu(k.g, a - 5, b - 9, 4, 2, "#38a050"); silindir(k.g, a + 5, b - 8, 1, 3, ["#78d878", "#38a050", "#186038"], "#90e890"); kutu(k.g, a + 2, b - 8, 4, 2, "#186038");
    [[-1, -7], [1, -9], [-1, -11], [1, -13]].forEach(([i, j]) => kutu(k.g, a + i, b + j, 1, 1, "#f0ffc0")); kutu(k.g, a - 1, b - 18, 3, 2, "#ff60b0"); kutu(k.g, a, b - 18, 1, 1, "#ffd0f0");
  },
  robot0: (k) => robotCiz(k, 0), robot1: (k) => robotCiz(k, 1),
};

function robotCiz(k, a) {
  k.bl(-4, -2, 0, 2, 5, 2, ["#50505e", "#38383f", "#1c1c22"]); k.bl(2, -2, 0, 2, 5, 2, ["#50505e", "#38383f", "#1c1c22"]);
  k.bl(-3, -2, 2, 6, 4, 4 + a, ["#ffffff", "#d8d8e4", "#9090a0"]); k.on(-2, 4, 2, 3 + a, 2, "#30b8a8");
  k.bl(-5, -3, 6 + a, 10, 6, 7, ["#ffffff", "#d0d0dc", "#8c8c9c"], "#ffffff"); k.on(-4, 8, 3, 7 + a, 5, "#101018");
  k.desen(-4, 3, 8 + a, ["..c..c..", "..c..c..", "...cc..."]);
  const [x, y] = k.yer(0, 0, 13 + a); kutu(k.g, x, y - 3, 1, 3, "#8c8c9c"); kutu(k.g, x - 1, y - 5, 3, 2, a ? "#ffd840" : "#f05030");
}

export function masaustu(g, ad, yan, x, y) {
  const a = ad + (yan ? "|yan" : "");
  if (!kap.has(a)) { const k = kalem(yan); CIZ[ad](k); kap.set(a, cevrele(k.c)); }
  g.drawImage(kap.get(a), Math.round(x) - OX, Math.round(y) - OY);
}
