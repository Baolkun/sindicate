import { S, tuval, kutu, karis } from "./cizim.js";
import { cevrele, koyult } from "./kisi.js";
import { yaz, genislik } from "./yazi.js";

export const DESTEK = "https://github.com/sponsors/Baolkun";
const X = 122, Y = 3, EN = 24, YUZ = 20, DIP = 3, PAY = 5;
const GRUP = [["muzik", "efekt"], ["uzak", "yakin", "tam"], ["tv", "kur", "duzen", "alim", "tur", "destek"], ["arsiv"]];
const pencerede = () => !!window.webkit?.messageHandlers?.tv;

export function tusYerleri(arsiv = 0) {
  const yer = {}; let x = X + PAY, son = x;
  for (const g of GRUP) {
    const l = g.filter((ad) => (ad === "destek" ? DESTEK : (ad !== "tv" && ad !== "tam") || pencerede()));
    for (const ad of l) { const w = ad === "arsiv" ? EN + genislik(String(arsiv)) + 3 : EN; yer[ad] = [x, Y + 4, w, YUZ + DIP]; if (ad !== "arsiv" || arsiv) son = x + w; x += w + 2; }
    x += 6;
  }
  return { yer, pano: [X, Y, son + PAY - X, YUZ + DIP + 8] };
}

const nota = (r, x, y, k) => { r(x + 1, y, 4, 3, k); r(x, y + 1, 5, 2, k); r(x + 1, y, 2, 1, "#ffffff"); };
const mercek = (r, art, acik) => {
  const c = acik ? "#ffd24a" : "#7c769c", k = acik ? "#b07818" : "#4c4668", cam = acik ? "#1c4a78" : "#2c2848";
  r(3, 0, 7, 1, c); r(1, 1, 3, 2, c); r(9, 1, 3, 2, c); r(0, 3, 2, 7, c); r(11, 3, 2, 7, c); r(1, 10, 3, 2, c); r(9, 10, 3, 2, c); r(3, 12, 7, 1, k); r(12, 4, 1, 6, k);
  r(4, 1, 5, 11, cam); r(2, 3, 9, 7, cam); r(3, 2, 7, 9, cam);
  if (acik) { r(3, 3, 1, 2, "#a8e8ff"); r(4, 2, 2, 1, "#a8e8ff"); }
  const w = acik ? "#ffffff" : "#a39cc9"; r(4, 6, 5, 1, w); r(4, 5, 5, 1, w); if (art) { r(6, 3, 1, 6, w); r(5, 3, 1, 6, w); r(4, 5, 5, 2, w); }
  for (let i = 0; i < 4; i++) r(11 + i, 11 + i, 3, 2, i ? (acik ? "#e06040" : "#5c5678") : k);
};
const SIMGE = {
  muzik: (r, hal) => {
    const c = hal ? "#40f0e0" : "#7c769c";
    if (hal === 1) { nota(r, 4, 12, c); r(8, 1, 2, 12, c); r(10, 2, 2, 2, c); r(11, 4, 2, 3, c); return; }
    nota(r, 1, 12, c); nota(r, 10, 10, c); r(5, 2, 1, 11, c); r(14, 0, 1, 11, c);
    for (let i = 0; i < 10; i++) r(5 + i, 2 - Math.round(i * 0.22), 1, 3, i < 4 && hal ? "#c8fffa" : c);
  },
  efekt: (r, hal) => {
    const c = hal ? "#ff8a3c" : "#7c769c", a = hal ? "#ffc890" : "#a39cc9", k = hal ? "#a84c14" : "#4c4668";
    r(0, 5, 4, 6, c); r(0, 5, 4, 1, a); r(0, 10, 4, 1, k); for (let i = 0; i < 5; i++) { r(4 + i, 5 - i, 1, 6 + 2 * i, c); r(4 + i, 5 - i, 1, 1, a); r(4 + i, 10 + i, 1, 1, k); } r(8, 2, 1, 12, a);
    if (hal) { r(11, 5, 1, 1, "#ffffff"); r(12, 6, 1, 4, "#ffffff"); r(11, 10, 1, 1, "#ffffff"); }
    if (hal > 1) { r(13, 2, 1, 1, "#ffd24a"); r(14, 3, 1, 2, "#ffd24a"); r(15, 5, 1, 6, "#ffd24a"); r(14, 11, 1, 2, "#ffd24a"); r(13, 13, 1, 1, "#ffd24a"); }
  },
  uzak: (r, acik) => mercek(r, false, acik),
  yakin: (r, acik) => mercek(r, true, acik),
  tam: (r, hal) => {
    const c = "#58c8ff", a = "#c8f0ff";
    if (hal !== 2) { r(5, 5, 8, 6, "#1c4a78"); r(5, 5, 8, 1, "#3c80b8"); }
    for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const q = (x, y, w, h, k) => r(sx ? 18 - x - w : x, sy ? 16 - y - h : y, w, h, k);
      if (hal === 2) { q(5, 1, 2, 5, c); q(1, 5, 6, 2, a); q(0, 0, 2, 1, c); q(1, 1, 2, 1, c); q(2, 2, 2, 1, c); q(3, 3, 2, 1, c); q(4, 4, 1, 1, c); } else { q(0, 0, 6, 2, a); q(0, 0, 2, 5, c); q(2, 2, 2, 1, c); q(3, 3, 2, 1, c); q(4, 4, 1, 1, c); }
    }
  },
  tv: (r) => {
    r(5, 0, 1, 1, "#ffffff"); r(6, 1, 1, 1, "#c8bcf4"); r(7, 2, 1, 1, "#c8bcf4"); r(12, 0, 1, 1, "#ffffff"); r(11, 1, 1, 1, "#c8bcf4"); r(10, 2, 1, 1, "#c8bcf4");
    r(0, 3, 18, 11, "#ff70d0"); r(0, 3, 18, 1, "#ffc8f0"); r(0, 13, 18, 1, "#983078"); r(17, 4, 1, 9, "#983078"); r(2, 5, 11, 7, "#14204c"); r(2, 5, 11, 1, "#0a1028");
    r(6, 6, 1, 5, "#ffffff"); r(7, 7, 1, 3, "#ffffff"); r(8, 8, 1, 1, "#ffffff"); r(15, 5, 1, 2, "#ffd24a"); r(15, 9, 1, 1, "#40f0e0"); r(15, 11, 1, 1, "#40f0e0"); r(3, 14, 3, 1, "#983078"); r(12, 14, 3, 1, "#983078");
  },
  kur: (r) => {
    const bina = (x, y, w, h, c, p) => { r(x, y, w, h, c); r(x, y, w, 1, karis(c, "#ffffff", 0.6)); r(x + w - 2, y + 1, 2, h - 1, koyult(c, 0.6)); for (let j = y + 2; j < y + h - 1; j += 3) for (let i = x + 1; i < x + w - 3; i += 2) r(i, j, 1, 2, p); };
    bina(1, 5, 7, 11, "#40b8d8", "#fff4b0"); bina(7, 0, 7, 16, "#a888ff", "#ffd24a"); bina(0, 10, 6, 6, "#ff8a3c", "#fff4b0");
    for (let i = 0; i < 6; i++) { r(16 - i, 5 + i, 2, 2, "#ffd24a"); r(16 - i, 6 + i, 1, 1, "#fff4b0"); } r(16, 4, 2, 2, "#ff70a0"); r(9, 11, 2, 2, "#ffd8b0"); r(9, 12, 1, 1, "#1c1420");
  },
  duzen: (r) => {
    const c = "#40f0e0", a = "#c8fffa", k = "#1c8c88";
    for (const [x, y] of [[8, 0], [8, 14]]) r(x, y, 2, 2, c);
    r(7, 1, 4, 1, c); r(6, 2, 6, 1, c); r(6, 13, 6, 1, k); r(7, 14, 4, 1, k);
    r(0, 7, 1, 2, c); r(1, 6, 1, 4, c); r(2, 5, 1, 6, a); r(17, 7, 1, 2, c); r(16, 6, 1, 4, c); r(15, 5, 1, 6, k);
    r(5, 4, 8, 6, "#ff8a3c"); r(5, 4, 8, 1, "#ffc890"); r(4, 7, 2, 4, "#ff8a3c"); r(12, 7, 2, 4, "#c85c18"); r(4, 7, 2, 1, "#ffc890"); r(12, 7, 2, 1, "#ffc890"); r(6, 8, 6, 2, "#ffb070"); r(6, 10, 6, 1, "#a84c14"); r(5, 11, 1, 1, "#5c3814"); r(12, 11, 1, 1, "#5c3814");
  },
  alim: (r) => {
    r(3, 1, 6, 3, "#6a5a9c"); r(4, 0, 4, 1, "#a898dc"); r(3, 3, 6, 1, "#ff48c8"); r(1, 4, 10, 1, "#a898dc"); r(3, 5, 6, 5, "#ffc8a0"); r(8, 5, 1, 5, "#e08450"); r(4, 6, 1, 1, "#1c0c0c"); r(7, 6, 1, 1, "#1c0c0c"); r(5, 8, 2, 1, "#a03c24");
    r(1, 11, 10, 5, "#4454e0"); r(0, 12, 12, 4, "#4454e0"); r(1, 11, 3, 1, "#8c9cff"); r(10, 12, 2, 4, "#2a2e9c"); r(4, 10, 4, 3, "#ffffff"); r(5, 11, 2, 5, "#ff3c28");
    r(13, 4, 3, 9, "#4ff0b0"); r(10, 7, 9, 3, "#4ff0b0"); r(13, 4, 3, 1, "#d8fff0"); r(10, 7, 3, 1, "#d8fff0"); r(13, 12, 3, 1, "#1c8c60");
  },
  tur: (r) => {
    const c = "#ffd24a", a = "#fff4b0", k = "#b07818";
    r(5, 0, 8, 3, c); r(3, 2, 4, 4, c); r(11, 2, 4, 5, c); r(8, 6, 6, 2, c); r(7, 7, 4, 4, c); r(7, 13, 4, 3, c);
    r(5, 0, 8, 1, a); r(3, 2, 1, 3, a); r(7, 13, 4, 1, a); r(3, 5, 4, 1, k); r(14, 3, 1, 4, k); r(11, 7, 3, 1, k); r(7, 10, 4, 1, k); r(7, 15, 4, 1, k);
  },
  destek: (r) => {
    for (const x of [5, 9]) { r(x, 0, 1, 2, "#ffffff"); r(x + 1, 2, 1, 2, "#c8bcf4"); }
    r(13, 7, 4, 2, "#d8a878"); r(15, 7, 2, 6, "#d8a878"); r(13, 11, 4, 2, "#a87048");
    r(2, 5, 12, 8, "#fff4dc"); r(2, 5, 12, 2, "#7c4424"); r(3, 5, 10, 1, "#b87840"); r(12, 7, 2, 6, "#d8b898"); r(3, 13, 10, 1, "#d8b898"); r(6, 8, 2, 2, "#ff4878"); r(9, 8, 2, 2, "#ff4878"); r(6, 9, 5, 2, "#ff4878"); r(7, 11, 3, 1, "#b01c50");
    r(0, 14, 16, 2, "#ff8a3c"); r(0, 14, 16, 1, "#ffc890");
  },
  arsiv: (r) => {
    r(3, 0, 5, 3, "#fff4dc"); r(7, 1, 7, 4, "#ffd24a"); r(3, 2, 11, 3, "#fff4dc"); r(4, 3, 7, 1, "#b8a888");
    r(0, 5, 18, 3, "#d8a868"); r(0, 5, 18, 1, "#ffdca8"); r(1, 8, 16, 7, "#b07c40"); r(1, 8, 16, 1, "#7c5020"); r(15, 8, 2, 7, "#8c5c28"); r(6, 10, 6, 2, "#5c3814"); r(6, 9, 6, 1, "#3c2408");
  },
};

const kap = new Map();
function simge(ad, hal) {
  const a = ad + "|" + hal;
  if (!kap.has(a)) { const c = tuval(21, 18), g = c.getContext("2d"); SIMGE[ad]((x, y, w, h, k) => kutu(g, x + 1, y + 1, w, h, k), hal); kap.set(a, cevrele(c)); }
  return kap.get(a);
}

function pano(g, [x, y, w, h]) {
  kutu(g, x + 2, y + h, w - 4, 1, S); kutu(g, x + 1, y, w - 2, h, S); kutu(g, x, y + 1, w, h - 2, S);
  kutu(g, x + 1, y + 1, w - 2, h - 2, "#6c60a4"); kutu(g, x + 1, y + 1, w - 2, 1, "#c8bcf4"); kutu(g, x + 1, y + 1, 1, h - 2, "#a89cdc"); kutu(g, x + 1, y + h - 2, w - 2, 1, "#40366c"); kutu(g, x + w - 2, y + 2, 1, h - 3, "#40366c");
  kutu(g, x + 3, y + 3, w - 6, h - 6, "#0e0922");
  for (const i of [x + 1, x + w - 3]) for (const j of [y + 1, y + h - 3]) { kutu(g, i, j, 2, 2, "#ffd24a"); kutu(g, i + 1, j + 1, 1, 1, "#a87418"); }
}

export function tuslariCiz(g, yerler, hal, ustte, basili, arsiv) {
  const { yer, pano: p } = yerler;
  pano(g, p);
  for (const [ad, [x, y, w]] of Object.entries(yer)) {
    if (ad === "arsiv" && !arsiv) continue;
    const parlak = ustte === ad, in_ = basili === ad ? 2 : 0, sonuk = hal[ad] === 0, t = y + in_, z = parlak ? "#7466b4" : sonuk ? "#2c2650" : "#4a3f7c";
    kutu(g, x, y + in_, w, YUZ + DIP - in_, S); kutu(g, x + 1, t + YUZ - 1, w - 2, DIP - in_, "#261d48");
    kutu(g, x + 1, t + 1, w - 2, YUZ - 2, z); kutu(g, x + 1, t + 1, w - 2, 1, karis(z, "#ffffff", 0.4)); kutu(g, x + 1, t + 2, 1, YUZ - 3, karis(z, "#ffffff", 0.18)); kutu(g, x + 1, t + YUZ - 2, w - 2, 1, koyult(z, 0.7));
    g.drawImage(simge(ad, hal[ad]), x + 2, t + 1);
    if (sonuk && (ad === "muzik" || ad === "efekt")) for (let i = 0; i < 14; i++) { kutu(g, x + 4 + i, t + 16 - i, 4, 1, S); kutu(g, x + 5 + i, t + 16 - i, 2, 1, "#ff4860"); }
    if (ad === "arsiv") yaz(g, String(arsiv), x + EN - 1, t + 7, "#ffdca8");
  }
}

export function ipucuCiz(g, [x, y, w, h], metin) {
  const en = genislik(metin) + 12, a = Math.max(2, Math.round(x + w / 2 - en / 2)), b = y + h + 8;
  kutu(g, a - 1, b - 1, en + 2, 16, S); kutu(g, a, b, en, 14, "#a888ff"); kutu(g, a, b, en, 1, "#e0d4ff"); kutu(g, x + w / 2 - 2, b - 3, 5, 2, S); kutu(g, x + w / 2 - 1, b - 2, 3, 2, "#e0d4ff");
  yaz(g, metin, a + 6, b + 4, "#0a0614");
}
