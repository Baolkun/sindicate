import { S, tuval, kutu, yuzey, duvarX, duvarY, izdusum, kisi, kure, silindir, yapistir, karis } from "./cizim.js";
import { cevrele, koyult } from "./kisi.js";
import { yaz, genislik } from "./yazi.js";
import { Sokak } from "./sokak.js";
import { ODA } from "./sunucuoda.js";

const kayit = new WeakMap(), oyun = new Map(), resimler = new Map(), sonda = { drawImage(c, x, y) { this.c = c; this.x = x; this.y = y; } };
const zincir = { adim: 0, t: 0 }, sevgi = new Map(), sira = { gazete: -1, kule: 0 };

for (const ad of ["hidrant", "gazete", "posta", "kedi", "logar", "agac", "araba", "dukkan", "cephe"]) {
  const ilk = Sokak.prototype[ad];
  if (typeof ilk !== "function") continue;
  Sokak.prototype[ad] = function (...a) {
    const sonuc = ilk.apply(this, a);
    if (!kayit.has(this)) kayit.set(this, {});
    (kayit.get(this)[ad] ||= []).push({ a, sonuc });
    return sonuc;
  };
}

const ara = (e, a, b) => Math.max(0, Math.min(1, (e - a) / (b - a)));
const yumusak = (u) => u * u * (3 - 2 * u);
const karisik = (i, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const disk = (g, x, y, r, ry, renk) => { for (let j = -ry; j <= ry; j++) { const n = Math.round(Math.sqrt(1 - (j / (ry + 0.5)) ** 2) * r); kutu(g, x - n, y + j, 2 * n + 1, 1, renk); } };
function cikart(ad, satirlar, boya) {
  if (!resimler.has(ad)) {
    const c = tuval(satirlar[0].length + 2, satirlar.length + 2), g = c.getContext("2d");
    satirlar.forEach((s, y) => [...s].forEach((h, x) => { if (boya[h]) kutu(g, x + 1, y + 1, 1, 1, boya[h]); }));
    resimler.set(ad, cevrele(c));
  }
  return resimler.get(ad);
}

const KALP = [".al.am.", "alaaaam", "aaaaamm", ".aaamm.", "..amm..", "...m..."], KALP_R = { a: "#ff4878", l: "#ffc0d4", m: "#b01c50" };
const YILDIZ = ["....l....", "....l....", "...lya...", "lllyyyaaa", ".lyyyyya.", "..yyyya..", "..yyayya.", ".yya..aa.", ".a......a"], YILDIZ_R = { l: "#fffbd0", y: "#ffd840", a: "#d88c18" };
const BALIK = ["...bbbb....b", ".bblllbbb.bb", "bwkbbbbbbbbd", "bbbbbdbbbbdd", ".dbbbbddd.dd", "...dddd....d"], BALIK_R = { b: "#58a8e8", l: "#c0ecff", d: "#2c5ca0", w: "#ffffff", k: "#101020" };
const KILCIK = [".www.......w", "wwwwk.k.k.ww", "wkwwwwwwwwww", "wwww.k.k.kww", ".www.......w"], KILCIK_R = { w: "#f4f4e8", k: "#b8b8a8" };
const BAYKUS = {
  on: ["t...........t", "tt.........tt", "tmtttttttttmt", "mcccmttmccccm", "mcyycmmcyyccm", "mcykycbcykycm", "mcyycbbbcyycm", "mmccccbccccmm", ".mmcccccccmm.", "mdmlclclclmdm", "ddmclclclcmdd", "ddmlclclclmdd", "ddmclclclcmdd", ".dmmmmmmmmmd.", "..oo.....oo.."],
  sol: ["t..........t.", "tt........tt.", "tmttttttttmtt", "cccmtmcccmttm", "yycmmcyycmttm", "kycbcykycmmtm", "yybbbcyycmmtm", "cccbcccccmmtm", ".mccccccmmmm.", "mdmlclclclmdm", "ddmclclclcmdd", "ddmlclclclmdd", "ddmclclclcmdd", ".dmmmmmmmmmd.", "..oo.....oo.."],
};
const kirp = (l) => l.map((s, y) => (y === 5 ? s.replace(/[yk]/g, "d") : y === 4 || y === 6 ? s.replace(/y/g, "c") : s));
const BAYKUS_R = { t: "#c88848", m: "#8c5428", d: "#5c3418", c: "#f0d8a8", l: "#a86c38", y: "#ffd830", k: "#101018", b: "#ff9020", o: "#ff9020" };
const HABER = [
  ["CAT", "ELECTED", "MAYOR"], ["RAIN", "RAINS", "AGAIN"], ["SOUP", "SOLD", "OUT"], ["PIGEON", "GETS", "PROMOTED"], ["COFFEE", "TURNS", "GOLD"], ["GULL", "STEALS", "BAGEL"], ["MOON", "TAKES", "DAY OFF"], ["FISH", "GO ON", "STRIKE"],
];
const FOTO = [
  ["..k.k.k.....", "..kgkgk.....", "..kkkkk..k..", "..k.k.k...k.", "..kkgkk...k.", "...kkk...k..", "..kkkkkkkk..", "..kkkkkkkk..", "..k.kk.kkk.."],
  ["....kkkk....", "..kkggggkk..", ".kggggggggk.", ".kkkkkkkkkk.", "............", "..k..k..k...", ".k..k..k..k.", "...k..k..k..", "..k..k..k..."],
  ["....g..g....", "...g..g.....", "....g..g....", "............", "kkkkkkkkkkkk", "kggggggggggk", ".kggggggggk.", "..kggggggk..", "....kkkk...."],
  ["...kkk......", ".kkkkkkk....", "..kgkk......", "gkkkkk......", "...kkkkkkk..", "...kkggggkkk", "....kkkkkkk.", ".....kkkk...", ".....g..g..."],
  ["...g..g.....", "..g..g......", "...g..g.....", "kkkkkkkkk...", "kggggggkkkk.", "kggggggk..k.", "kggggggkkk..", ".kkkkkkk....", "gggggggggg.."],
  ["............", ".kk......kk.", "k..kk..kk..k", ".....kk.....", "....kkkk....", "...kkggkk...", "...kg..gk...", "...kkggkk...", "....kkkk...."],
  ["....kkkk....", "..kkkk......", ".kkkk.......", ".kkkg....k..", ".kkkg...k.k.", ".kkkk....k..", "..kkkk......", "....kkkk....", "............"],
  ["....kkkk...k", "..kkggggk.kk", ".k.kgggggkkk", ".kkkgggggkkk", "..kkggggk.kk", "....kkkk...k", "............", ".kkkkkkkkkk.", ".....kk....."],
];
const HIRSIZ = { kimlik: "surpriz-hirsiz", sac: "#2c2c3c", ten: ["#ffb888", "#e08450"], takim: ["#2c2c3c", "#181824", "#5c5c78"], kravat: "#e8e8f4", model: 1, sakal: 0, gozluk: false };
const POLIS = { kimlik: "surpriz-polis", sac: "#7a4420", ten: ["#ffc8a0", "#e89868"], takim: ["#3058d8", "#1c3490", "#6c98ff"], kravat: "#ffd820", model: 7, sakal: 2, gozluk: false };
const KEL = { kimlik: "surpriz-kel", sac: "#7a4420", ten: ["#ffc8a0", "#e89868"], takim: ["#2c8a50", "#165430", "#5cc080"], kravat: "#ff3c28", model: 0, sakal: 2, gozluk: false }, SAPKALI = { ...KEL, kimlik: "surpriz-sapkali", model: 7 };
const DESEN = [[".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."], ["..X.X..", "..X.X..", ".......", "X.....X", "XX...XX", ".XXXXX."]];

function balon(g, W, metin, x, y, zemin = "#fff4dc", renk = "#201430") {
  const w = genislik(metin) + 9, l = Math.round(Math.max(2, Math.min(W - w - 2, x - w / 2))), u = Math.round(y - 18); x = Math.round(x);
  kutu(g, l, u - 1, w, 15, S); kutu(g, l - 1, u, w + 2, 13, S); kutu(g, l, u, w, 13, zemin); kutu(g, l + 1, u, w - 2, 1, "#ffffff"); kutu(g, l + 1, u + 12, w - 2, 1, koyult(zemin, 0.72));
  kutu(g, x - 3, u + 13, 7, 2, S); kutu(g, x - 2, u + 15, 5, 1, S); kutu(g, x - 1, u + 16, 3, 1, S); kutu(g, x - 2, u + 12, 5, 2, zemin); kutu(g, x - 1, u + 14, 3, 1, zemin); kutu(g, x, u + 15, 1, 1, zemin);
  yaz(g, metin, l + 5, u + 3, renk);
}

function sayfa(n, sag) {
  const c = tuval(60, 70), g = c.getContext("2d"), K = "#2c2430", G = "#8c8474";
  kutu(g, 0, 0, 60, 70, S); kutu(g, 1, 1, 58, 68, sag ? "#e4d8b8" : "#f8f0d8"); kutu(g, 1, 1, 58, 1, "#ffffff"); kutu(g, 1, 67, 58, 2, sag ? "#b8a884" : "#d0c4a0"); kutu(g, sag ? 1 : 56, 2, 3, 65, sag ? "#c4b690" : "#dccfa8");
  if (!sag) { kutu(g, 4, 14, 50, 1, K); kutu(g, 4, 16, 50, 1, K); for (let i = 0; i < 4; i++) kutu(g, 4, 56 + i * 3, i % 2 ? 44 : 50, 1, G); return c; }
  kutu(g, 6, 5, 48, 1, K); kutu(g, 6, 8, 48, 26, K); kutu(g, 7, 9, 46, 24, "#c8bc9c"); for (let j = 0; j < 24; j += 2) for (let i = j % 4 ? 0 : 2; i < 46; i += 4) kutu(g, 7 + i, 9 + j, 1, 1, "#a89c80");
  FOTO[n].forEach((s, y) => [...s].forEach((h, x) => { if (h !== ".") kutu(g, 18 + x * 2, 12 + y * 2, 2, 2, h === "k" ? K : "#ece4cc"); }));
  for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) kutu(g, 6 + k * 25, 38 + i * 3, (i * 7 + k * 5) % 9 === 0 ? 13 : 22, 1, G);
  return c;
}
function sayfaBas(g, c, x, y, en, yon) {
  const w = Math.round(c.width * en);
  for (let i = 0; i < w; i++) g.drawImage(c, Math.floor(i / en), 0, 1, c.height, yon < 0 ? x - w + i : x + i, y + Math.round((yon < 0 ? i - w : -i) * 0.5), 1, c.height);
}
function egikYaz(g, metin, x, y, renk, egim) { let n = 0; for (const h of metin) { const a = genislik(h); yaz(g, h, x + n, y + Math.round((n + a / 2) * egim), renk); n += a + 1; } }

function koni(g, x, y) {
  disk(g, x, y, 6, 3, S); disk(g, x, y - 1, 5, 2, "#c84c10");
  for (let j = 0; j < 11; j++) { const n = Math.round(4 - j * 0.33), r = j > 2 && j < 6 ? ["#ffffff", "#e0e0ec", "#a8a8bc"] : ["#ffa050", "#ff7020", "#b84410"]; kutu(g, x - n - 1, y - 2 - j, 2 * n + 3, 1, S); kutu(g, x - n, y - 2 - j, n, 1, r[0]); kutu(g, x, y - 2 - j, Math.max(1, n), 1, r[1]); kutu(g, x + n, y - 2 - j, 1, 1, r[2]); }
  kutu(g, x - 1, y - 13, 3, 1, S);
}

function sapka(g, x, y) { const [f, k, a] = SAPKALI.takim; kutu(g, x - 6, y - 1, 13, 3, S); kutu(g, x - 4, y - 5, 9, 5, S); kutu(g, x - 5, y, 11, 1, f); kutu(g, x - 5, y, 4, 1, a); kutu(g, x - 3, y - 4, 7, 3, f); kutu(g, x - 3, y - 4, 2, 2, a); kutu(g, x + 3, y - 4, 1, 3, k); kutu(g, x - 3, y - 1, 7, 1, SAPKALI.kravat); }

function kuleler(sahne) {
  const { zg, W, H } = sahne, v = zg.getImageData(0, 0, zg.canvas.width, zg.canvas.height), oku = ([x, y]) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : (v.data[(y * v.width + x) * 4] << 16) | (v.data[(y * v.width + x) * 4 + 1] << 8) | v.data[(y * v.width + x) * 4 + 2]);
  return sahne.fener.flatMap(([fx, fy]) => {
    const Q = izdusum(fx - 38, fy - 4, [1, 0.5], [-1, 0.5]), yuz = ["x", "y"].map((e) => {
      const N = (u, d) => (e === "x" ? Q(u, 58, -d) : Q(58, u, -d)), renk = oku(N(2, 9));
      if (renk < 0) return { e, d: 0 };
      const derin = [2, 56].map((u) => { let d = 9, fark = 0; while (d < 150 && fark < 3) { fark = oku(N(u, d)) === renk ? 0 : fark + 1; d++; } return d - fark; });
      return { e, d: Math.min(...derin), renk: "#" + renk.toString(16).padStart(6, "0") };
    }), en = yuz[0].d >= yuz[1].d ? 0 : 1;
    return yuz[en].d < 54 ? [] : [{ Q, yuz, en, kutu: [fx - 78, fy - 2, 80, 44] }];
  });
}

function kuleCiz(g, { Q, yuz, en }, e, no) {
  const kapan = ara(e, 0, 1000), don = ara(e, 4600, 5600), desen = DESEN[no % 2];
  yuz.forEach(({ e: eksen, d: dip, renk }, y) => {
    const kat = Math.floor((dip - 7) / 7); if (kat < 1) return;
    const D = (b, u, z, h, r) => (eksen === "x" ? duvarX(g, Q, b, u, 58, z, h, r) : duvarY(g, Q, b, u, 58, z, h, r)), cam = karis(renk, "#000000", 0.42), kenar = karis(renk, "#ffffff", 0.1);
    for (let j = 0; j < kat; j++) {
      if (j >= kapan * kat || j < don * kat) continue;
      const z = -14 - j * 7; D(0, 58, z, 7, renk); D(0, 58, z, 1, kenar);
      for (let i = 0; i < 7; i++) {
        const sut = eksen === "x" ? i : 6 - i, yanar = y === en && desen[j]?.[sut] === "X", bas = 1500 + j * 130 + Math.abs(sut - 3) * 60, ac = yanar && e > bas && e < 4400, b = 5 + i * 7;
        D(b, 5, z + 1, 5, ac ? (e < bas + 160 ? "#ffffff" : no % 2 ? "#ffc848" : "#ff5c90") : cam);
        if (ac) D(b, 5, z + 4, 2, no % 2 ? "#fff4b8" : "#ffc8dc");
      }
    }
  });
}

export function surprizler(sahne, dis) {
  const { P, W, H, canli } = sahne, k = kayit.get(sahne) || {}, l = [], simdi = () => performance.now(), hepsi = (ad) => (k[ad] || []).map((e) => e.a);
  const sahnede = ([x, y, w, h]) => x + w > 4 && y + h > 4 && x < W - 4 && y < H - 4;
  const oynuyor = (ad) => { const o = oyun.get(ad); return !!o && simdi() - o.t0 < o.sure; };
  const basla = (ad, sure, don, sesler, ek) => { oyun.set(ad, { t0: simdi(), sure: dis.sakin.matches ? 1500 : sure, don: dis.sakin.matches ? don : null, sesler, ses: 0, ...ek }); };
  const cizer = (ad, f) => (g) => {
    const o = oyun.get(ad); if (!o) return;
    const e = simdi() - o.t0; if (e >= o.sure) { oyun.delete(ad); return; }
    while (o.ses < o.sesler.length && o.sesler[o.ses][0] <= e) dis.efekt(o.sesler[o.ses++][1]);
    f(g, o.don ?? e, o); g.globalAlpha = 1;
  };
  const ekle = (ad, yer, tik, katmanlar, hava) => {
    if (Array.isArray(yer) && !sahnede(yer)) return;
    for (const [s, f] of katmanlar) canli.push({ s, ciz: cizer(ad, f) });
    l.push({ ad, kutu: yer, tik, oynuyor: () => oynuyor(ad), ciz: hava && cizer(ad, hava) });
  };
  const DIP = -1e9;

  const yildizCiz = (ad, x, y) => { l.push({ ad: ad + "-yildiz", kutu: null, tik() {}, oynuyor: () => oynuyor(ad + "-yildiz"), ciz: cizer(ad + "-yildiz", (g, e) => { const u = ara(e, 0, 250), c = cikart("yildiz", YILDIZ, YILDIZ_R), b = Math.max(1, Math.round(c.width * u)); if (e > 900) g.globalAlpha = 1 - ara(e, 900, 1200); g.drawImage(c, Math.round(x - b / 2), Math.round(y - 8 * u - c.height / 2), b, c.height); }) }); };
  const ilerle = (ad, no) => {
    const t = simdi();
    if (no === 0) Object.assign(zincir, { adim: 1, t }); else if (zincir.adim === no && t - zincir.t < 12000) zincir.adim++; else { zincir.adim = 0; return; }
    basla(ad + "-yildiz", 1200, 500, no ? [[0, "tus"]] : []);
    if (zincir.adim === 3) { zincir.adim = 0; if (!oynuyor("devriye")) basla("devriye", 6400, 2900, [[500, "vcrdur"], [900, "adim"], [6000, "tamam"]]); }
  };

  kuleler(sahne).forEach((K, i) => {
    const ad = "kule" + (i + 1);
    ekle(ad, K.kutu, () => { if (!oynuyor(ad)) basla(ad, 5600, 3500, [[0, "kapat"], [1500, "ulasti"], [4600, "ac"]], { no: sira.kule++ }); }, [[DIP, (g, e, o) => kuleCiz(g, K, e, o.no)]]);
  });

  hepsi("agac").forEach(([x, y, n = 0], i) => {
    const ad = "agac" + (i + 1), [a, b] = P(x, y);
    ekle(ad, [a - 15, b - 56, 31, 34], () => { if (!oynuyor(ad)) basla(ad, 4600, 1500, [[0, "kanat"], [4100, "kanat"]]); }, [[P.derin(x, y) + 1.5, (g, e, o) => {
      const G = ["#0e3c30", "#185c3c", "#309048", "#78c858"], cik = yumusak(ara(e, 400, 900)) * (1 - yumusak(ara(e, 3900, 4300))), yuz = e < 1300 ? "on" : e < 1900 ? "sol" : e < 2100 ? "on" : e < 2700 ? "sag" : "on", goz = (e > 2900 && e < 3050) || (e > 3400 && e < 3550), h = Math.round(cik * 15);
      if (h > 0) {
        const c = cikart("baykus" + yuz + goz, (goz ? kirp : (v) => v)(yuz === "on" ? BAYKUS.on : yuz === "sol" ? BAYKUS.sol : BAYKUS.sol.map((s) => [...s].reverse().join(""))), BAYKUS_R);
        disk(g, a, b - 33, 9, 4, "#061814"); g.drawImage(c, 0, 0, c.width, h + 1, a - 7, b - 31 - h, c.width, h + 1);
      }
      if (e < 4500) { kure(g, a - 6, b - 30, 6, 4, G, n + 21, 0.7); kure(g, a + 6, b - 30, 6, 4, G, n + 25, 0.7); kure(g, a, b - 28, 7, 4, G, n + 29, 0.7); }
      for (let j = 0; j < 11; j++) { const u = o.don === null ? ara(e, j * 90, 1500 + j * 130) : (j + 1) / 12; if (u <= 0 || u >= 1) continue; const px = a + (karisik(j, n) - 0.5) * 34 + Math.sin(u * 9 + j) * 4, py = b - 44 + karisik(j, 3) * 16 + u * (30 + karisik(j, 5) * 14), d = Math.floor(u * 8 + j) % 2; kutu(g, px - 1, py - 1, 4 - d, 3 + d, S); kutu(g, px, py, 2 - d, 1 + d, G[2 + (j % 2)]); }
    }]], (g, e, o) => { if (o.don === null && e > 2300 && e < 3800) balon(g, W, "hoo hoo", a, b - 48); });
  });

  hepsi("logar").forEach(([x, y], i) => {
    const ad = "logar" + (i + 1), [a, b] = P(x, y);
    if (hepsi("cephe").some(([bx, by, w, d, h]) => Math.max(0, bx - x, by - y) <= Math.min(h, bx + w - x, by + d - y))) return;
    ekle(ad, [a - 12, b - 9, 24, 18], () => { if (!oynuyor(ad)) basla(ad, 5000, 2700, [[0, "ac"], [1900, "tus"], [3300, "kapat"], [3900, "ac"], [4700, "kapat"]]); }, [[P.derin(x, y) + 3.5, (g, e) => {
      const kalk = Math.round(13 * (yumusak(ara(e, 0, 350)) * (1 - yumusak(ara(e, 3000, 3300))) + yumusak(ara(e, 3900, 4100)) * (1 - yumusak(ara(e, 4500, 4800))))), el = yumusak(ara(e, 1500, 1950)) * (1 - ara(e, 2150, 2500)) + yumusak(ara(e, 4000, 4200)) * (1 - ara(e, 4300, 4550)), tut = (e > 1500 && e < 1950) || (e > 4200 && e < 4550), kx = a - 18, ky = b + 4;
      if (e >= 1950 && e <= 4200) koni(g, kx, ky);
      if (!kalk) return;
      disk(g, a, b, 10, 5, S); disk(g, a, b, 8, 3, "#0a0814");
      for (let j = -6; j <= 6; j++) { const alt = b + Math.round(Math.sqrt(1 - (j / 8.5) ** 2) * 3); kutu(g, a + j, b - kalk, 1, alt - b + kalk, j < -3 ? "#4c4468" : j > 3 ? "#1c1830" : "#342e50"); }
      if (kalk > 11) { const bak = e < 750 ? 1 : e < 1150 ? -1 : e < 1500 ? 0 : -1, kir = e > 2600 && e < 2750; for (const s of [-4, 1]) { kutu(g, a + s, b - 6 + (kir ? 2 : 0), 4, kir ? 1 : 4, kir ? "#1c1830" : "#ffffff"); if (!kir) kutu(g, a + s + 1 + bak, b - 5, 2, 2, "#101018"); } }
      disk(g, a, b - kalk, 10, 5, S); disk(g, a, b - kalk - 2, 10, 5, S); disk(g, a, b - kalk - 1, 9, 4, "#30304a"); disk(g, a, b - kalk - 2, 9, 4, "#8c8ca8"); for (let j = -3; j <= 3; j++) { const n = Math.round(Math.sqrt(1 - (j / 4.5) ** 2) * 7); kutu(g, a - n, b - kalk - 2 + j, 2 * n, 1, j % 2 ? "#30304a" : "#58586c"); }
      if (el > 0) { const ex = Math.round(a - 8 - el * 7), ey = Math.round(b - 2 + el * 2), en = a - 4 - ex; if (tut) koni(g, ex - 3, ey + 4); kutu(g, ex + 1, b - 2, en, 5, S); kutu(g, ex + 2, b - 1, en - 2, 3, "#ff8c28"); kutu(g, ex + 2, b - 1, en - 2, 1, "#ffc070"); kutu(g, ex - 3, ey - 2, 5, 5, S); kutu(g, ex - 2, ey - 1, 3, 3, "#ffb888"); kutu(g, ex - 2, ey + 1, 3, 1, "#e08450"); }
    }]]);
  });

  {
    const d = hepsi("dukkan").find((v) => v[7] === "berber");
    if (!d) l.push({ ad: "berber", kutu: null, tik() {}, oynuyor: () => false });
    else {
      const [eksen, bas, w, sabit, h] = d, X = eksen === "x", yer = (c, z = 0) => (X ? P(bas + w / 2, sabit + c, z) : P(sabit + c, bas + w / 2, z)), derin = (c) => (X ? P.derin(bas + w / 2, sabit + c) : P.derin(sabit + c, bas + w / 2)), uclar = [P(X ? bas : sabit, X ? sabit : bas), P(X ? bas + w : sabit, X ? sabit : bas + w)], sol = Math.min(uclar[0][0], uclar[1][0]), ust = Math.min(uclar[0][1], uclar[1][1]) - h, cik = X ? "gb" : "gd", gir = X ? "kd" : "kb", yon = X ? -1 : 1;
      ekle("berber", [sol + 6, ust, w - 12, h + 6], () => { if (!oynuyor("berber")) basla("berber", 6200, 3900, [[0, "kart"], [450, "kart"], [900, "kart"], [2950, "dondu"], [3700, "tamam"]]); }, [[derin(16) + 2, (g, e) => {
        for (let j = 0; j < 26; j++) { const u = ara(e, j * 45, j * 45 + 900), [px, py] = yer(3 + u * (8 + karisik(j) * 16), 14 * (1 - u) + Math.sin(u * Math.PI) * 12 + 1), kx = px + (karisik(j, 2) - 0.5) * 34 * u; if (u <= 0 || e > 5600 + j * 20) continue; const r = ["#7a4420", "#b8702c", "#4c2810"][j % 3]; kutu(g, kx, py, 3, 1, r); kutu(g, kx + (j % 2 ? 3 : -1), py + (u < 1 ? 1 : 0), 1, 1, r); }
        if (e < 1500 || e > 6000) return;
        const c = 14 * yumusak(ara(e, 1500, 2300)) - 14 * ara(e, 5100, 6000), [px, py] = yer(1 + c), yuruyor = e < 2300 || e > 5100, sapkali = e > 3700;
        g.globalAlpha = ara(e, 1500, 1700) * (1 - ara(e, 5800, 6000)); kutu(g, px - 6, py - 2, 13, 3, "#0c0a1c");
        kisi(g, sapkali ? SAPKALI : KEL, px, py, e > 5100 ? gir : cik, yuruyor ? "yuru" : "dur", Math.floor(e / 95)); g.globalAlpha = 1;
        if (!sapkali && e > 2350) { const p = Math.floor(e / 180) % 4; if (p < 2) { const m = px - yon * 1; kutu(g, m, py - 28 - p, 1, 5, "#ffffff"); kutu(g, m - 2, py - 26 - p, 5, 1, "#ffffff"); } }
        if (e > 3100 && !sapkali) { const u = ara(e, 3100, 3700), [qx, qy] = yer(2, 20); sapka(g, Math.round(qx + (px - qx) * u), Math.round(qy + (py - 24 - qy) * u - Math.sin(u * Math.PI) * 16)); }
      }]], (g, e) => { const [px, py] = yer(15); if (e > 2450 && e < 3200) balon(g, W, "my hair?", px, py - 27); if (e > 3950 && e < 5000) balon(g, W, "phew!", px, py - 29, "#ffe48c"); });
    }
  }

  if (dis.destek) hepsi("dukkan").filter((v) => v[7] === "kahve").forEach(([, bas, w, sabit, h]) => {
    const [x, y] = P(bas, sabit), [x2, y2] = P(bas + w, sabit);
    ekle("kahve", [x, Math.min(y, y2) - h, x2 - x, h + Math.abs(y2 - y)], dis.destek, []);
  });

  hepsi("kedi").forEach(([x, y, z], i) => {
    const ad = "kedi" + (i + 1), [a, b] = P(x, y, z);
    ekle(ad, [a - 11, b - 14, 21, 18], () => {
      const o = oyun.get(ad), t = simdi(), s = sevgi.get(ad), n = s && t - s.t < 4000 ? s.n + 1 : 1;
      if (oynuyor(ad) && o.n === 5) return;
      sevgi.set(ad, { n: n % 5, t: n === 5 ? 0 : t });
      if (n === 5) basla(ad, 4200, 1300, [[0, "ac"], [1500, "tus"], [1950, "tus"], [2400, "tus"], [3000, "tamam"]], { n });
      else basla(ad, n === 3 ? 1900 : 1500, 700, [[0, n === 3 ? "arkada" : "tus"]], { n });
    }, [], (g, e, o) => {
      const kalp = cikart("kalp", KALP, KALP_R), koy = (bas, dx) => { const u = ara(e, bas, bas + 1300); if (u <= 0 || u >= 1) return; g.globalAlpha = 1 - ara(u, 0.75, 1); g.drawImage(kalp, Math.round(a - 6 + dx + Math.sin(u * 7 + dx) * 3), Math.round(b - 16 - u * 20)); g.globalAlpha = 1; };
      if (o.n === 3) { balon(g, W, "purr", a - 2, b - 9, "#ffe0ec", "#a01c50"); return; }
      if (o.n < 5) { for (let i = 0; i < Math.min(3, o.n); i++) koy(i * 90, [0, -9, 8][i]); return; }
      const in1 = yumusak(ara(e, 0, 700)) * (1 - yumusak(ara(e, 2700, 3300))), isirik = e < 1500 ? 0 : e < 1950 ? 1 : e < 2400 ? 2 : 3, py = Math.round(b - 8 - (1 - in1) * 70), px = a - 20 + (o.don === null && e < 1500 ? Math.round(Math.sin(e / 160) * 1.5) : 0), c = cikart("balik", BALIK, BALIK_R), q = cikart("kilcik", KILCIK, KILCIK_R);
      kutu(g, a - 13, 0, 1, Math.max(0, py), "#d0d0e8"); kutu(g, a - 14, py - 1, 3, 2, "#a0a0b8");
      g.drawImage(q, px, py); if (isirik < 3) { const n = c.width - isirik * 5; g.drawImage(c, 0, 0, n, c.height, px, py, n, c.height); if (isirik) for (let j = 0; j < c.height; j += 2) kutu(g, px + n - 1, py + j, 1, 1, S); }
      koy(2800, 0); koy(2900, 9);
    });
  });

  hepsi("gazete").slice(0, 1).forEach(([x, y]) => {
    const [a, b] = P(x + 14, y + 14), tepe = Math.max(74, b - 48), mx = Math.max(64, Math.min(W - 64, a));
    ekle("gazete", [a - 19, b - 46, 40, 56], () => { ilerle("gazete", 1); if (!oynuyor("gazete")) { sira.gazete = sira.gazete < 0 ? Math.floor(Math.random() * 8) : (sira.gazete + 1 + Math.floor(Math.random() * 7)) % 8; basla("gazete", 5600, 2500, [[0, "kart"], [650, "kart"], [4700, "kart"]], { n: sira.gazete, sol: sayfa(sira.gazete, false), sag: sayfa(sira.gazete, true) }); } }, [], (g, e, o) => {
      const git = yumusak(ara(e, 0, 650)) * (1 - yumusak(ara(e, 4950, 5600))), acil = yumusak(ara(e, 650, 1000)) * (1 - yumusak(ara(e, 4650, 4950))), X = Math.round(a + (mx - a) * git), Y = Math.round(b - 12 + (tepe - b + 12) * git - Math.sin(git * Math.PI) * 14);
      if (!acil) { const f = Math.floor((e < 1000 ? e : e - 4950) / 75) % 4, [w, h] = [[17, 11], [11, 9], [5, 13], [11, 9]][f], m = f === 1 ? 0.5 : f === 3 ? -0.5 : 0; for (let i = 0; i < w; i++) { const q = Y + Math.round((i - w / 2) * m); kutu(g, X - w / 2 + i, q - h, 1, h, S); if (i && i < w - 1) { kutu(g, X - w / 2 + i, q - h + 1, 1, h - 2, f % 2 ? "#dccfa8" : "#f8f0d8"); if (f !== 2) { kutu(g, X - w / 2 + i, q - h + 3, 1, 1, "#2c2430"); kutu(g, X - w / 2 + i, q - h + 6, 1, 1, "#8c8474"); } } } return; }
      const s = Y - 38 + (o.don === null ? Math.round(Math.sin(e / 420)) : 0);
      sayfaBas(g, o.sol, X, s, acil, -1); sayfaBas(g, o.sag, X, s, acil, 1); kutu(g, X - 1, s, 2, 70, "#a89c78"); kutu(g, X - 1, s - 1, 2, 1, S); kutu(g, X - 1, s + 69, 2, 1, S);
      if (acil === 1) { const bas = "NIGHT", y0 = s - 30; egikYaz(g, bas, X - 60 + Math.round((57 - genislik(bas)) / 2), y0 + 4 + Math.round((57 - genislik(bas)) / 4), "#b01c30", 0.5); HABER[o.n].forEach((m, i) => { const p = Math.round((57 - genislik(m)) / 2); egikYaz(g, m, X - 60 + p, y0 + 20 + i * 12 + Math.round(p / 2), "#201820", 0.5); }); }
    });
    yildizCiz("gazete", a, b - 56);
  });

  hepsi("hidrant").slice(0, 1).forEach(([x, y]) => {
    const [a, b] = P(x, y), nok = (u) => { const [p, q] = P(x + 4 + u * 32, y + u * 21); return [p, q - 5 * (1 - u) - Math.sin(u * Math.PI) * 17]; }, [ha, hb] = P(x + 36, y + 22);
    ekle("hidrant", [a - 10, b - 18, 20, 22], () => { ilerle("hidrant", 0); if (!oynuyor("hidrant")) basla("hidrant", 5600, 1500, [[0, "ac"], [300, "kanat"], [1100, "kanat"], [1900, "kanat"]]); }, [
      [DIP, (g, e) => { const r = Math.round(17 * yumusak(ara(e, 550, 1700))); if (r < 2) return; g.globalAlpha = 0.9 * (1 - ara(e, 4300, 5600)); const ry = Math.round(r * 0.42); disk(g, ha, hb, r, ry, "#182c60"); disk(g, ha, hb, r - 1, Math.max(0, ry - 1), "#2c58a8"); disk(g, ha - 2, hb - 1, Math.round(r * 0.6), Math.round(ry * 0.5), "#4c88d8"); kutu(g, ha - r * 0.5, hb - ry * 0.5, r * 0.6, 1, "#b8e4ff"); if (e < 3400) for (let j = 0; j < 2; j++) { const u = (e / 700 + j / 2) % 1; for (let i = 0; i < 24; i++) { const t = (i / 24) * 6.283; kutu(g, ha + Math.cos(t) * r * u, hb + Math.sin(t) * ry * u, 1, 1, "#a8dcff"); } } }],
      [P.derin(x, y) + 0.6, (g, e) => {
        const ku = ara(e, 0, 800), kx = Math.round(a - 12 * ku), ky = Math.round(b - 13 * (1 - ku) + 2 * ku - Math.sin(ku * Math.PI) * 24);
        if (e < 5000) { g.globalAlpha = 1 - ara(e, 4700, 5000); kutu(g, kx - 3, ky - 3, 7, 5, S); kutu(g, kx - 2, ky - 1, 5, 2, "#d83828"); kutu(g, kx - 2, ky - 1, 2, 1, "#ff8068"); kutu(g, kx - 1, ky - 2, 3, 1, "#ffd040"); g.globalAlpha = 1; }
        if (e < 4700) { kutu(g, a - 2, b - 14, 4, 3, "#581414"); if (e > 200 && e < 3000) { const s = Math.floor(e / 110) % 2; kutu(g, a - 3, b - 16 - s, 6, 4 + s, "#2c68c0"); kutu(g, a - 2, b - 17 - s, 4, 4 + s, "#78c4ff"); kutu(g, a - 1, b - 17 - s, 2, 2, "#f0fcff"); } }
      }],
      [P.derin(x + 12, y + 10), (g, e) => {
        const bas = ara(e, 250, 600), son = ara(e, 2700, 3050);
        for (const [kal, renk, kay] of [[7, "#163a80", 0], [5, "#3c84e0", 0], [3, "#88d0ff", -1], [1, "#f4fdff", -1]]) for (let i = 0; i <= 44; i++) { const u = i / 44; if (u > bas || (son && u <= son)) continue; const [p, q] = nok(u), n = kal * (0.55 + u * 0.55), tit = Math.sin(i * 0.9 - e / 60) * 0.7; if (kal === 1 && Math.floor(i - e / 28) % 5 > 2) continue; kutu(g, p - n / 2, q - n / 2 + kay + tit, Math.max(1, n), Math.max(1, n), renk); }
        if (bas === 1 && e < 3200) for (let i = 0; i < 14; i++) { const u = (e / 520 + i / 14) % 1, s = (karisik(i) - 0.5) * 34; kutu(g, ha + s * u, hb - Math.sin(u * Math.PI) * (6 + karisik(i, 4) * 9) + (karisik(i, 6) - 0.5) * 8 * u, i % 3 ? 1 : 2, 2, i % 2 ? "#c8ecff" : "#68b4f8"); }
        if (e > 2950 && e < 4300) { const u = ((e - 2950) % 450) / 450; kutu(g, a + 4, b - 5 + u * u * 7, 2, 2, "#78c4ff"); kutu(g, a + 4, b - 5 + u * u * 7, 1, 1, "#f4fdff"); }
      }],
    ]);
    yildizCiz("hidrant", a, b - 26);

    const X0 = -30 - P(0, y + 4)[0], hiz = 0.135, kos = (e, geri) => X0 + (e - 500) * hiz - geri, biten = (X) => P(X, y + 4)[1] > H + 34 || P(X, y + 4)[0] > W + 24;
    const kosan = (geri, f) => canli.push({ s: () => { const o = oyun.get("devriye"); return o ? P.derin(kos(o.don ?? simdi() - o.t0, geri), y + 4) : 0; }, ciz: cizer("devriye", (g, e, o) => { const X = kos(e, geri); if (e < 500 || biten(X)) return; const [p, q] = P(X, y + 4), kare = o.don === null ? Math.floor((((e - 500) * hiz) / 33) * 8) : 2, z = [0, -1, -2, -1][kare % 4]; kutu(g, p - 6, q - 2, 13, 3, "#0c0a1c"); f(g, p, q, kare, z, e, X); }) });
    kosan(0, (g, p, q, kare, z, e) => {
      const cx = p - 10, cy = q - 18 + z; kure(g, cx, cy, 8, 7, [S], 0, 0); kure(g, cx, cy, 7, 6, ["#6c4418", "#a87030", "#d8a050", "#f8d080"], 3, 0.25); kutu(g, cx + 4, cy - 8, 5, 4, S); kutu(g, cx + 5, cy - 7, 3, 2, "#d8a050"); kutu(g, cx - 2, cy - 2, 4, 1, "#5c3810"); kutu(g, cx - 2, cy + 1, 4, 1, "#5c3810"); kutu(g, cx, cy - 4, 1, 8, "#5c3810");
      kisi(g, HIRSIZ, p, q, "gd", "kos", kare);
      const R = (u, v, w, h, r) => kutu(g, p - 8 + u, q - 25 + v + z, w, h, r); for (const v of [9, 11, 13]) R(8, v, 4, 1, "#e8e8f4"); R(8, 8, 3, 1, "#2c2c3c"); R(9, 10, 1, 1, "#2c2c3c"); R(9, 12, 1, 1, "#2c2c3c"); R(6, 4, 6, 1, "#101018"); R(8, 4, 1, 1, "#ffffff"); R(11, 4, 1, 1, "#ffffff"); R(5, 1, 7, 1, "#70708c");
      for (let i = 0; i < 3; i++) { const u = (e / 620 + i / 3) % 1, m = cx - 4 - u * 26, n = cy + 5 - u * 13 + u * u * 26; kutu(g, m - 1, n - 1, 4, 4, S); kutu(g, m, n, 2, 2, "#ffd840"); kutu(g, m, n, 1, 1, "#fff8c0"); }
    });
    kosan(66, (g, p, q, kare, z) => { kisi(g, POLIS, p, q, "gd", "kos", kare); kutu(g, p - 1, q - 14 + z, 2, 2, "#ffd840"); kutu(g, p + 4, q - 19 + z, 3, 2, S); kutu(g, p + 4, q - 19 + z, 2, 1, "#e8e8f4"); });
    l.push({ ad: "devriye", kutu: null, tik() {}, oynuyor: () => oynuyor("devriye"), ciz: cizer("devriye", (g, e) => { const X = kos(e, 66), [p, q] = P(X, y + 4); if (e > 500 && p > 10 && !biten(X) && (e < 2600 || e > 3600)) balon(g, W, e < 2600 ? "STOP!" : "tweet!", p, q - 31, "#c8e0ff"); }) });
  });

  hepsi("posta").slice(0, 1).forEach(([x, y]) => {
    const [a, b] = P(x + 5, y + 5);
    ekle("posta", [a - 9, b - 23, 19, 26], () => { ilerle("posta", 2); if (!oynuyor("posta")) basla("posta", 1900, 900, [[0, "ac"], [1500, "kapat"]]); }, [[P.derin(x + 5, y + 5) + 2, (g, e) => {
      const u = yumusak(ara(e, 150, 500)) * (1 - yumusak(ara(e, 1300, 1600))), n = Math.round(9 * u), t = e > 500 && e < 1300 ? Math.round(Math.sin(e / 70)) : 0;
      duvarX(g, P, x + 1, 8, y + 9, 12, 4, S); if (n) { duvarX(g, P, x + 1.5, 7, y + 9 + n, 13 + t, 2, S); yuzey(g, P, x + 1, y + 9, 15 + t, 8, n + 1, S); yuzey(g, P, x + 2, y + 9, 15 + t, 6, n, "#fff4dc"); const [p, q] = P(x + 5, y + 9 + n * 0.55, 15 + t); if (n > 5) { kutu(g, p - 1, q - 1, 3, 1, "#e83048"); kutu(g, p, q, 1, 1, "#b01c30"); } }
      yuzey(g, P, x + 1, y + 9, 17, 8, 3 * (1 - ara(e, 1600, 1900)) * ara(e, 0, 150) + 0.5, "#ffe880");
    }]]);
    yildizCiz("posta", a, b - 32);
  });

  if (sahne.oda) {
    const { x, y, w, d, z } = ODA, kx = x + 95, ky = y + 93, [a, b] = P(kx, ky, z + 12), [ma, mb] = sahne.oda.merkez, orta = [x + w * 0.58, y + d * 0.57], renkler = ["#ff48c8", "#40f0e0", "#ffd840", "#90f040", "#8c78ff"];
    sahne.esya(kx - 3, ky + 1, z + 12, 7, 7, 4, (g) => { const [p, q] = P(kx + 0.5, ky + 4.5, z + 13); disk(g, p, q, 7, 4, S); disk(g, p, q, 6, 3, "#a87010"); disk(g, p, q - 1, 6, 3, "#ffd840"); disk(g, p, q - 2, 4, 2, S); silindir(g, p, q - 2, 3, 3, ["#ff8070", "#e02c30", "#8c1420"], "#ff5048"); kutu(g, p - 1, q - 6, 2, 1, "#ffd0c8"); }, { golge: 0, one: 6 });
    ekle("dugme", [a - 12, b - 9, 25, 24], () => {
      const o = oyun.get("dugme"), acik = oynuyor("dugme");
      if (acik && o.disko) return;
      if (acik && simdi() - o.t0 < 350) return;
      if (acik) basla("dugme", 6000, 2500, [[0, "tus"], [250, "vcroynat"], [1500, "calisiyor"], [3000, "arkada"], [5300, "tamam"]], { disko: true });
      else basla("dugme", 4000, 1500, [[0, "ac"], [3700, "kapat"]]);
    }, [[DIP, (g, e, o) => {
      if (!o.disko) return;
      const guc = ara(e, 500, 900) * (1 - ara(e, 5300, 5800));
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < 7; i++) { const t = e / 1500 + (i / 7) * 6.283, [p, q] = P(orta[0] + Math.cos(t) * (24 + (i % 2) * 12), orta[1] + Math.sin(t) * (22 + (i % 2) * 12), z), r = renkler[i % 5]; g.globalAlpha = 0.28 * guc; disk(g, p, q, 13, 6, r); g.globalAlpha = 0.42 * guc; disk(g, p, q, 9, 4, r); }
      g.globalCompositeOperation = "source-over";
    }], [P.derin(kx, ky) + 12, (g, e, o) => {
      if (o.disko) return;
      const u = ara(e, 0, 260), yay = u < 1 ? u * 1.25 : 1 + 0.25 * Math.max(0, 1 - (e - 260) / 160), h = Math.round(20 * yay * (1 - yumusak(ara(e, 3700, 4000)))); if (h < 2) return;
      const [p, q] = [a - 6, b], m = "DON'T!", en = genislik(m) + 12, c = resimler.get("levha") || (() => { const t = tuval(en, 21), k = t.getContext("2d"); kutu(k, 0, 0, en, 21, S); kutu(k, 1, 1, en - 2, 19, "#ffd840"); kutu(k, 1, 1, en - 2, 1, "#fff8c0"); for (let i = 1; i < en - 1; i++) for (const j of [2, 3, 17, 18]) if ((i + j) % 8 < 4) kutu(k, i, j, 1, 1, "#201820"); kutu(k, 1, 19, en - 2, 1, "#b88410"); resimler.set("levha", t); return t; })();
      kutu(g, p - 2, q - h, 4, h, S); kutu(g, p - 1, q - h, 1, h, "#d8d8e8"); kutu(g, p, q - h, 1, h, "#80809c");
      const sx = Math.round(p - en / 2), sy = q - h - 21 - Math.round(en / 4), n = [sx, sy];
      yapistir(g, Object.assign(() => n, { a: P.a, b: P.b }), c, "x", 0, 0, 0); egikYaz(g, m, sx + 6, sy + 10, "#201820", 0.5);
    }]], (g, e, o) => {
      if (!o.disko) return;
      const in1 = yumusak(ara(e, 0, 600)) * (1 - yumusak(ara(e, 5400, 6000))), guc = ara(e, 500, 900) * (1 - ara(e, 5300, 5700)), top = Math.max(16, mb - 14), cy = Math.round(top - (1 - in1) * (top + 14)), R = 11;
      g.globalCompositeOperation = "lighter";
      if (guc > 0) for (let i = 0; i < 5; i++) { const t = Math.sin(e / 1100 + i * 1.3) * 0.85, r = renkler[i], hx = ma + t * 80, hy = mb + 92 + Math.cos(t) * 10; g.fillStyle = r; g.globalAlpha = 0.13 * guc; for (let j = 0; j < hy - cy - R; j += 1) { const u = j / (hy - cy), n = 1 + u * 11; g.fillRect(Math.round(ma + (hx - ma) * u - n), cy + R + j, Math.round(2 * n), 1); } }
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
      kutu(g, ma, 0, 1, Math.max(0, cy - R), "#9090b0"); kutu(g, ma - 2, cy - R - 2, 5, 3, S); kutu(g, ma - 1, cy - R - 1, 3, 2, "#a0a0bc");
      disk(g, ma, cy, R + 1, R + 1, S);
      for (let j = -R; j <= R; j++) { const n = Math.round(Math.sqrt(1 - (j / (R + 0.5)) ** 2) * R); for (let i = -n; i <= n; i++) { const boylam = (Math.asin(i / (n + 0.6)) + e / 900) * 4, kare = Math.floor(boylam), sat = Math.floor((j + R) / 3), h = karisik(kare, sat), ton = 0.62 - i / R * 0.3 - j / R * 0.32; let r = ton > 0.72 ? "#f0f4ff" : ton > 0.45 ? "#b0b4d8" : "#686c98"; if (h > 0.74) r = karis(renkler[Math.abs(kare + sat) % 5], "#ffffff", ton > 0.6 ? 0.55 : 0.1); if ((j + R) % 3 === 2 || boylam - kare < 0.2) r = "#484c74"; kutu(g, ma + i, cy + j, 1, 1, r); } }
      kutu(g, ma - 6, cy - 7, 3, 2, "#ffffff"); kutu(g, ma - 7, cy - 5, 1, 2, "#ffffff");
      if (guc > 0) for (let i = 0; i < 46; i++) { const u = o.don === null ? (e / 2600 + karisik(i, 7)) % 1 : karisik(i, 7), p = ma + (karisik(i) - 0.5) * 170 + Math.sin(u * 8 + i) * 5, q = mb - 6 + u * 118 - Math.abs(p - ma) * 0.1, f = Math.floor(u * 10 + i) % 3; g.globalAlpha = guc * (u > 0.85 ? (1 - u) / 0.15 : 1); kutu(g, p, q, f ? 3 : 4, f === 1 ? 4 : 2, renkler[i % 5]); kutu(g, p, q, 1, 1, "#ffffff"); }
    });
  }

  canli.filter((c) => typeof c.s === "function" && (k.araba || []).length).forEach((c) => {
    const ilk = c.ciz; sonda.c = null;
    try { ilk(sonda, 0); } catch { return; }
    const tur = k.araba.findIndex((v) => v.sonuc === sonda.c); if (tur < 0) return;
    const [[, cesit], yon] = k.araba[tur].a, ad = "araba" + (tur + 1), son = [0, 0];
    c.ciz = (g, t) => {
      const o = oyun.get(ad); if (!o) return ilk(g, t);
      const e = simdi() - o.t0, zip = o.don !== null ? 0 : e < 220 ? Math.round(Math.sin((e / 220) * Math.PI) * 3) : e > 500 && e < 720 ? Math.round(Math.sin(((e - 500) / 220) * Math.PI) * 3) : 0;
      ilk(sonda, t); son[0] = sonda.x; son[1] = sonda.y;
      g.save(); g.translate(0, -zip); ilk(g, t); g.restore();
      if (o.don === null && e < 750 && (e < 250 || e > 500)) { const r = yon > 0 ? "#fff0a0" : "#ff5040"; g.globalCompositeOperation = "lighter"; for (const [p, q] of [[74, 53], [65, 58]]) { g.globalAlpha = 0.35; disk(g, son[0] + p, son[1] + q - zip, 7, 5, r); g.globalAlpha = 0.8; disk(g, son[0] + p, son[1] + q - zip, 3, 2, r); } g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; }
    };
    l.unshift({
      ad, oynuyor: () => oynuyor(ad),
      kutu: () => { ilk(sonda, dis.sakin.matches ? 0 : Date.now() % 1e8); const v = [sonda.x + 26, sonda.y + 24, 50, 40]; return sahnede(v) ? v : null; },
      tik: () => { if (!oynuyor(ad) || simdi() - oyun.get(ad).t0 > 600) basla(ad, 1500, 300, [[0, "vcrdur"]]); },
      ciz: cizer(ad, (g) => { if (son[0]) balon(g, W, cesit === "taksi" ? "TAXI!" : cesit === "van" ? "HOOONK!" : "BEEP!", son[0] + 52, son[1] + 25, cesit === "taksi" ? "#ffe070" : "#fff4dc"); }),
    });
  });
  return l;
}
