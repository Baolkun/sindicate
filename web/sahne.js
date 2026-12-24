import { yaz, genislik, sar, temizle, cogul } from "./yazi.js";
import { karma, koyult } from "./kisi.js";
import { projeEsyasi } from "./parca.js";
import { S, tuval, kutu, cizgi, yuzey, kasali, neon, kisi, zar, isik, karis, izdusum, konturlu, silindir, serme } from "./cizim.js";
import { masaustu } from "./masaustu.js";
import { simgeCiz } from "./islemler.js";
import { karo } from "./esyalar.js";
import { Sokak, duvarda } from "./sokak.js";
import { sehir } from "./sehir.js";
import { BOLUM, TEMA, bolumBul, elle, ayar } from "./bolumler.js";
import { ARSA, BOYA_SIRASI, arsaBul, paylas, zemin, dose, duvarlar, park } from "./arsa.js";
import { varlikCiz } from "./varlik.js";
import { BITKILER, konum, duzeni } from "./yerlesim.js";
import { sokakAgi, odaAgi, rota } from "./rota.js";
import { surprizler } from "./surpriz.js";
import { sunucuOdasi, ODA } from "./sunucuoda.js";
import { tusYerleri, tuslariCiz, ipucuCiz } from "./tuslar.js";

export const RENK = { calisiyor: "#4ff0b0", arkada: "#74bdff", bekliyor: "#ff6b93", bitti: "#ffd24a", bosta: "#a39cc9" };
export const SOZ = { calisiyor: "working", arkada: "in background", bekliyor: "waiting for you", bitti: "done", bosta: "resting" };
export { BOLUM, bolumBul };
const EN = 94, DAR = 80, GOVDE = 36, SERIT = 13, kesis = (a, b, p = 0) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]) + p) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]) + p);
const bolKelime = (k, en) => {
  if (genislik(k) <= en) return [k];
  const e = k.indexOf("/"); if (e > 0 && e < k.length - 1) return [k.slice(0, e + 1), ...bolKelime(k.slice(e + 1), en)];
  let n = Math.ceil(k.length / 2), iyi = 99;
  for (let i = 2; i < k.length - 2; i++) if (!/[aeıioöuü]/i.test(k[i]) && /[aeıioöuü]/i.test(k[i + 1]) && Math.abs(i - k.length / 2) < iyi && genislik(k.slice(0, i) + "-") <= en) { iyi = Math.abs(i - k.length / 2); n = i; }
  return [k.slice(0, n) + "-", ...bolKelime(k.slice(n), en)];
};
const calisir = (o) => o.durum === "calisiyor" || o.durum === "arkada";
const SIRA = { calisiyor: 0, arkada: 1, bekliyor: 2, bitti: 2, bosta: 2 }, ORTA = 546, LAMBA = [[118, 379, 0], [383, 382, 0], [418, 100, 0, true], [418, 268, -1]];

export function sure(ms) {
  const d = Math.floor(ms / 60000);
  return d < 1 ? "just now" : d < 60 ? `${d} min` : d < 1440 ? `${Math.floor(d / 60)} h` : cogul(Math.floor(d / 1440), "day");
}

export class Sahne extends Sokak {
  constructor(W, H, olcek = 1.5) {
    super();
    Object.assign(this, { W, H, olcek, sabit: [], canli: [], masalar: {}, isaretler: [], sular: [], fener: [], kuleler: [], isciler: new Map(), fazla: 0, ilk: true });
    this.r = zar(21); this.z = tuval(W, H); this.zg = this.z.getContext("2d");
    this.P = izdusum(Math.round(W / 2) + 4, 148 + Math.max(-14, Math.round((H - ORTA) * 0.5)), [1, 0.5], [-1, 0.5]);
    this.kur();
    this.surprizler = surprizler(this, Sahne.dis);
    this.sabit.sort((a, b) => a.s - b.s);
    const k = this.kartYeri(); this.isaretler.push([k.x - 4, k.y - 4, k.w + 8, k.h + 8]);
    this.ustler = [this.isaretler.pop(), [0, 0, 452, 38]]; this.kam = { z: 1, x: 0, y: 0 }; this.secim = null; this.ustte = null;
    this.yagmur = Array.from({ length: Math.round((W * H) / 3600) }, () => [Math.random() * W, Math.random() * H, 0.3 + Math.random() * 0.25]);
    this.parla = {};
    for (const [d, r] of Object.entries(RENK)) { const c = tuval(60, 32); isik(c.getContext("2d"), 30, 16, 26, r, 0.5); this.parla[d] = c; }
  }

  kartYeri() { const o = devicePixelRatio || 1, w = Math.round(Math.max(322, 460 / this.olcek, (295 * Math.ceil(1.25 * o)) / o / this.olcek)), h = Math.round(Math.max(112, 168 / this.olcek)); return { x: 12, y: this.H - h - 10, w, h }; }
  dugmeYeri(ad, arsiv = 0) { return tusYerleri(arsiv).yer[ad]; }
  ekranda(x, y) { const { z, x: a, y: b } = this.kam; return [x * z + a, y * z + b]; }
  bak(z, px, py, dx = 0, dy = 0) {
    const k = this.kam, a = (px - k.x) / k.z, b = (py - k.y) / k.z;
    k.z = z; k.x = Math.min(0, Math.max(this.W * (1 - z), px - a * z + dx)); k.y = Math.min(0, Math.max(this.H * (1 - z), py - b * z + dy));
  }

  bina(b, a) {
    const { x, y, w, d, z, T } = a;
    const g = this.zg, P = this.P, renk = BOLUM[b][1], r = this.r;
    g.globalAlpha = 0.35; yuzey(g, P, x - 3, y - 3, 0, w + 12, d + 12, S); g.globalAlpha = 1;
    this.cephe(x, y, w, d, z, T, r);
    zemin(this, BOLUM[b][2], a);
    const parca = BOLUM[b][2] === "atolye";
    this.camDuvar("y", y, d, x, z, 44, renk, parca); this.camDuvar("x", x, w, y, z, 44, renk, parca);
    [[x + w * 0.3, y + d * 0.35], [x + w * 0.72, y + d * 0.62]].forEach(([a, c]) => this.isik(a, c, z, 70, karis(renk, "#ffd8a0", 0.55), 0.22));
  }
  kenar(x, y, w, d, z, bosluk) { for (const [e, b, u, s] of [["x", x, w, y + d], ["y", y, d, x + w]]) for (let i = 0; i < u; i += 24) { const uz = Math.min(24, u - i), a = b + i; if (e === "x" && a < bosluk[1] && a + uz > bosluk[0]) continue; this.esya(...(e === "x" ? [a, s - 1, z, uz, 1] : [s - 1, a, z, 1, uz]), 9, (g) => { const D = duvarda(g, this.P, e, s); g.globalAlpha = 0.18; D(a, uz, z, 8, "#c0e8ff"); g.globalAlpha = 1; D(a, uz, z + 8, 1, "#e8f0ff"); D(a, uz, z, 1, "#383850"); D(a, 1, z, 8, "#a0a8c0"); }, { golge: 0, one: 3 }); } }
  asili(fn, x, y, z, w, h) { this.esya(x, y, z, w, 1, h, (g) => { const e = this.zg; this.zg = g; fn(); this.zg = e; }, { golge: 0, one: 0 }); }
  isaret(b, eksen, bas, sabit, zUst, enCok) {
    const ad = temizle(BOLUM[b][0]), c = neon(ad, BOLUM[b][1], genislik(ad) * 2 + 22 > enCok ? 1 : 2), P = this.P, [px, py] = eksen === "x" ? P(bas, sabit, zUst) : P(sabit, bas, zUst), e = 0.5 * (eksen === "x" ? 1 : -1);
    const w = eksen === "x" ? c.width : 1, d = eksen === "x" ? 1 : c.width;
    this.esya(eksen === "x" ? bas : sabit, eksen === "x" ? sabit : bas - c.width, zUst - c.height, w, d, c.height, (g) => { [0.2, 0.8].forEach((o) => { const u = c.width * o; kutu(g, px + u - 1, py + u * e + c.height - 8, 4, 12, S); kutu(g, px + u, py + u * e + c.height - 8, 1, 11, "#c8c8dc"); kutu(g, px + u + 1, py + u * e + c.height - 8, 1, 11, "#606078"); }); kasali(g, P, c, eksen, bas, sabit, zUst, BOLUM[b][1]); }, { golge: 0, one: -3 });
    for (let i = 6; i < c.width - 6; i += 16) this.isaretler.push([px + i, py + Math.round(i * e) + 5, Math.min(16, c.width - 6 - i), c.height - 10]);
  }

  kur() {
    const { zg: g, P, r, W, H } = this;
    this.arsalar = paylas();
    const ekli = ["E", "F"].filter((a) => this.arsalar[a]).map((a) => ARSA[a]);
    kutu(g, 0, 0, W, H, "#0e0a24");
    const kural = (x, y, r) => {
      if ((x + 58 > -34 && x < 438 && y + 58 > -34 && y < 462) || (y >= 340 && y < 462) || (x + 58 > 440 && x < ODA.x + ODA.w + 14 && y + 58 > ODA.y - 14 && y < 340) || ekli.some((a) => x + 58 > a.x - 8 && x < a.x + a.w + 8 && y + 58 > a.y - 8 && y < a.y + a.d + (a.x < 0 ? 40 : 14))) return null;
      const on = y >= 462 || x >= 438, d = y < 340 && y + 58 > 340 ? 340 - y : 58;
      return on ? (y >= 462 && y < 540 ? { on, arsa: true } : { on, d, alcak: true, h: x < 528 && y < 462 ? 8 + r() * 6 : 10 + r() * 24 }) : { on, d, h: x < -20 && y > 150 ? 40 + r() * 70 : 60 + r() * 150 };
    };
    sehir(this, kural, false);
    const N = W + 200;
    karo(g, P, -36, -36, 472, 420, 0, ["#5c5a74", "#54526c", "#3c3a52"], 12, r);
    for (const a of ekli) karo(g, P, a.x - 10, a.y - 10, a.x < 0 ? -36 - a.x + 10 : a.w + 20, a.x < 0 ? 340 - a.y + 10 : -36 - a.y + 10, 0, ["#5c5a74", "#54526c", "#3c3a52"], 12, r);
    karo(g, P, 436, ODA.y - 14, ODA.x + ODA.w + 14 - 436, 354 - ODA.y, 0, ["#5c5a74", "#54526c", "#3c3a52"], 12, r);
    yuzey(g, P, -N, 340, 0, N - 36, 42, "#54526c"); yuzey(g, P, 436, 340, 0, N, 42, "#54526c");
    for (let x = -N; x < N; x += 14) if (x < -36 || x > 436) cizgi(g, P(x, 340), P(x, 382), "#3c3a52");
    yuzey(g, P, -N, 382, 0, 2 * N, 3, "#c8c4dc"); yuzey(g, P, -N, 384, 0, 2 * N, 1, "#1a1828"); yuzey(g, P, -N, 385, 0, 2 * N, 45, "#24223a", "#1e1c32", 0.4);
    for (let i = 0; i < 500; i++) { const [a, b] = P(-N + r() * 2 * N, 386 + r() * 43); kutu(g, a, b, 1 + r() * 2, 1, r() < 0.5 ? "#34324e" : "#16142a"); }
    for (let x = -N; x < N; x += 30) yuzey(g, P, x, 406, 0, 16, 2, "#ffd040"); yuzey(g, P, -N, 388, 0, 2 * N, 1, "#8c88a8"); yuzey(g, P, -N, 426, 0, 2 * N, 1, "#8c88a8");
    yuzey(g, P, -N, 430, 0, 2 * N, 3, "#a8a4c0"); yuzey(g, P, -N, 433, 0, 2 * N, 28, "#504e68"); for (let x = -N; x < N; x += 14) cizgi(g, P(x, 433), P(x, 461), "#3a3850"); yuzey(g, P, -N, 461, 0, 2 * N, 1, "#1a1828");
    for (let i = 0; i < 6; i++) yuzey(g, P, 206 + i * 7, 388, 0, 4, 39, "#e8e8f4", "#c8c8dc", 0.3);
    yuzey(g, P, 208, -30, 0, 34, 410, "#28263e", "#222036", 0.4); yuzey(g, P, -30, 156, 0, 460, 38, "#28263e", "#222036", 0.4);
    for (let i = 0; i < 260; i++) { const y = r() < 0.5, [a, b] = y ? P(209 + r() * 32, r() * 340) : P(r() * 420, 157 + r() * 36); kutu(g, a, b, 2, 1, r() < 0.5 ? "#38365a" : "#1a182c"); }
    for (let y = 206; y < 340; y += 22) yuzey(g, P, 224, y, 0, 2, 11, "#8884a8");

    const pen = (e, l, s, z, w, h) => l.forEach(([b, ek]) => this.pencere(e, b, s, z, w, h, r, ek));
    for (const a of BOYA_SIRASI) {
      if (a === "C") { this.duz = true; [[24, 172], [66, 168]].forEach(([x, y], i) => (i ? this.cop(x, y) : this.bitki("egrelti", x, y, 0, 1))); this.duz = false; }
      const id = this.arsalar[a], yer = ARSA[a];
      if (id) { this.bina(id, yer); yer.pencere(pen, this, yer.z); } else if (a !== "E" && a !== "F") park(this, yer, a.charCodeAt(0));
    }
    if (!this.arsalar.C) this.su(150, 176, 20, "#40d8d0"); if (!this.arsalar.D) { this.su(300, 176, 18, "#ff58c8"); this.su(225, 262, 14, "#90e048"); }
    for (const [a, id] of Object.entries(this.arsalar)) {
      const yer = ARSA[a], [eksen, bas, sabit, h, enCok] = yer.isaret, [mx, mw, my, adim, uz] = yer.merdiven, elde = Sahne.dis?.duzen ? [] : duzeni(id, yer);
      this.dilim = !!elde; this.masalar[id] = [];
      this.isaret(id, eksen, bas, sabit, yer.z + h, enCok); duvarlar(this, id, yer, a);
      if (elde) for (const p of elde) this.parca(id, yer, p);
      else { for (const [x, y] of yer.masa) this.masa(id, x, y, yer.z, yer.yon); dose(this, id, yer); }
      this.kenar(yer.x, yer.y, yer.w, yer.d, yer.z, yer.kapi); this.merdiven(mx, mw, my, yer.z, adim, uz);
      this.dilim = false;
    }

    this.su(40, 398, 26, "#ff8040"); this.su(130, 418, 22, "#ffb040"); this.su(268, 396, 24, "#ff8a3c"); this.su(360, 414, 20, "#ff58c8"); this.su(412, 180, 14, "#58a0ff"); this.su(400, 40, 12, "#58e890");
    LAMBA.forEach((l) => this.lamba(...l));
    [[424, -8, 5], [420, 196, 6], [428, 296, 7], [-112, 374, 8], [470, 322, 15], [566, 322, 16]].forEach(([x, y, n]) => this.agac(x, y, n));
    [[-40, 446, 14], [60, 446, 9], [160, 446, 10], [262, 446, 11], [362, 446, 12], [462, 446, 13]].forEach(([x, y, n]) => this.agac(x, y, n));
    this.gazete(384, 354); this.posta(424, 352); this.hidrant(334, 378); this.cop(268, 350); this.bank(400, 304); this.bisiklet(300, 440, "#ff5048"); this.cayMasasi(406, 232); this.trafik(244, 381); this.durak(184, 436); this.logar(300, 404); if (!this.arsalar.D) this.logar(226, 220); this.arsalar.D ? this.kedi(398, 362, 33) : this.kedi(300, 300, 0); if (this.arsalar.C) this.menuTahtasi(-6, 350); this.cayMasasi(-92, 360); this.bitki("egrelti", 398, -10, 0, 0);
    if (this.arsalar.B) for (let i = 0; i < 3; i++) this.esya(394, 14 + i * 10, 0, 7, 7, 14, (k) => { const [a, b] = P(398, 18 + i * 10); konturlu(k, (q) => silindir(q, a, b - 1, 4, 5, ["#d0dcec", "#8c98b0", "#586480"], "#2c3448")); for (let j = 0; j < 7; j++) { kutu(k, a - 4 + j * 1.4, b - 12 + (j % 3), 1, 6, "#309048"); kutu(k, a - 4 + j * 1.4, b - 13 + (j % 3), 2, 2, [["#ff5890", "#ffc0d8"], ["#ffd840", "#fff0a0"], ["#c070ff", "#e8c8ff"], ["#ff8038", "#ffd0a0"]][i][j % 2]); } });

    this.oda = sunucuOdasi(this);
    sehir(this, kural, true);
    const SERI = [[["#ffc820", "taksi"], 1, 0.075, 409, 0], [["#e84038", ""], 1, 0.095, 409, 520], [["#5060f0", ""], -1, 0.07, 388, 260], [["#e8e8f8", "van"], -1, 0.06, 388, 800]], TUR = W + 420;
    SERI.forEach(([t0, yon, hiz, y, bas]) => { const c = this.araba(t0, yon), yer = (t) => { const u = (bas + t * hiz) % TUR; return yon > 0 ? u - TUR / 2 + 200 : TUR / 2 + 200 - u; }; this.canli.push({ s: (t) => P.derin(yer(t) + 18, y + 8), ciz: (k, t) => { const [a, b] = P(yer(t), y); k.drawImage(c, a - 40, b - 40); } }); });
  }

  parca(id, a, p) {
    const [tur, , , n] = p, { x, y, w, d, kay } = konum(a, p), r = this.r;
    this.r = zar(7); this.taban = [x, y, a.z, w, d]; this.bakis = n >> 1;
    if (tur === "masa") this.masa(id, x, y, a.z, n & 1 ? "gd" : "gb"); else if (BITKILER.includes(tur)) this.bitki(tur, x + w / 2, y + d / 2, a.z, n); else varlikCiz(this, tur, x, y + kay, a.z, TEMA[BOLUM[id][2]]);
    this.r = r; this.taban = this.bakis = null;
  }

  kuyruk(i) { const s = i % 12; return [...(s < 6 ? [-48 + s * 44, 371] : [[216, 371], [260, 373], [348, 373], [214, 334], [310, 374], [462, 373]][s - 6]), 0]; }

  yazi(o, govde, ek = 0) {
    const en = (govde ? EN : DAR) + ek - 8, kelime = temizle(o.ad.replace(/ *\(.*?\)/g, "")).split(" ").flatMap((k) => bolKelime(k, en));
    const ad = sar(kelime.join(" "), en), met = govde ? sar(temizle(o.ekran), en) : [];
    return { ad, met, en: Math.max(govde ? EN + ek : 0, Math.max(...ad.map(genislik)) + 8) };
  }
  yuz(x, y) { return [x - 7, y - 25, 15, 16]; }

  oturt(liste) {
    const dar = liste.length > Object.values(this.masalar).flat().length, imza = liste.map((o) => [o.id, o.ad, SIRA[o.durum], dar && o.durum === "bosta", bolumBul(o)].join()).join("|");
    if (this.oturma?.imza === imza) return this.oturma.yer;
    const say = {}; for (const o of liste) if (calisir(o)) say[bolumBul(o)] = (say[bolumBul(o)] || 0) + 1;
    const sikisik = new Set(Object.keys(say).filter((b) => say[b] > 4));
    const l = [], hepsi = Object.entries(this.masalar).flatMap(([b, l]) => l.map((m, i) => ({ b, m, i, dolu: null })));
    const otur = (e, k) => {
      const [px, py] = this.P(k.m.x, k.m.y, k.m.z);
      e.k = k; k.dolu = e; e.kutu = [px - e.en / 2, py - 29 - e.boy, e.en, e.boy]; e.yuz = this.yuz(px, py);
      e.kendi = (k.b === e.bolum ? 0 : k.b === ayar.varsayilan ? 1e6 : 2e6) + k.i * (e.govde ? 40 : 1) + Math.max(0, 2 - e.kutu[1]) * 200 + this.isaretler.reduce((a, d) => a + kesis(e.kutu, d) * 0.5, 0);
    };
    const bedel = (e) => l.reduce((a, d) => (d === e ? a : a + kesis(e.kutu, d.yuz) * 6 + kesis(e.yuz, d.kutu) * 6 + kesis(e.kutu, d.kutu, 1) * 2), e.kendi);
    const sirali = [...liste].sort((a, b) => (dar && (a.durum === "bosta") - (b.durum === "bosta")) || SIRA[a.durum] - SIRA[b.durum] || a.acilis - b.acilis), kota = {};
    const sigar = (o) => { const b = bolumBul(o); return (kota[b] = (kota[b] || 0) + 1) <= this.masalar[b].length; };
    const yerli = new Set([...sirali].sort((a, b) => !!elle(b.id) - !!elle(a.id)).filter(sigar)), once = sirali.filter((o) => yerli.has(o));
    for (const o of [...once, ...sirali.filter((o) => !once.includes(o))]) {
      const govde = calisir(o), t = this.yazi(o, govde), e = { o, govde, en: t.en, boy: Math.min(t.ad.length, 3) * 10 + 3 + (!govde ? 0 : sikisik.has(bolumBul(o)) ? SERIT : GOVDE), bolum: bolumBul(o) };
      let en1 = null;
      for (const k of hepsi) { if (k.dolu) continue; otur(e, k); k.dolu = null; const p = bedel(e); if (!en1 || p < en1[0]) en1 = [p, k]; }
      if (en1) { otur(e, en1[1]); l.push(e); }
    }
    for (let tur = 0; tur < 3; tur++) for (const e of l) for (const k of hepsi) {
      const d = k.dolu, eski = e.k;
      if (k === eski || k.b !== eski.b) continue;
      const once = bedel(e) + (d ? bedel(d) : 0);
      eski.dolu = null; otur(e, k); if (d) otur(d, eski);
      if (bedel(e) + (d ? bedel(d) : 0) < once - 1) continue;
      k.dolu = null; otur(e, eski); if (d) otur(d, k);
    }
    const yer = new Map(l.map((e) => [e.o.id, e.k.m]));
    this.oturma = { imza, yer, sikisik };
    return yer;
  }

  cikisX() { return Math.min(-140, 330 - this.W / 2); }
  rota(w, son) {
    const bekleyen = [...this.isciler.values()].filter((d) => d !== w && !d.giden && d.sira >= 0).map((d) => this.kuyruk(d.sira));
    const aglar = (this.aglar ||= {}), sokak = () => (aglar.sokak ||= sokakAgi(this.engeller, this.arsalar, this.cikisX())), oda = (ad) => (aglar[ad] ||= odaAgi(ARSA[ad], this.engeller));
    return rota({ sokak, oda }, this.arsalar, [w.x, w.y, w.z], son, bekleyen);
  }
  hedefi(w) { return w.sira < 0 ? [w.m.x, w.m.y, w.m.z] : this.kuyruk(w.sira); }

  gonder(id) {
    const w = this.isciler.get(id); if (!w) return;
    Object.assign(w, { giden: true, yer: "yol", sira: -1 });
    w.yol = this.rota(w, [this.cikisX(), 371, 0]);
  }

  guncelle(liste) {
    const yer = this.oturt(liste);
    this.fazla = Sahne.dis?.duzen ? 0 : liste.length - yer.size;
    for (const w of this.isciler.values()) if (!w.giden && !yer.has(w.o.id)) this.isciler.delete(w.o.id);
    for (const o of liste) {
      const m = yer.get(o.id); if (!m) continue;
      let w = this.isciler.get(o.id);
      if (!w || w.giden) this.isciler.set(o.id, (w = { o, b: o.kisi, m, x: m.x, y: m.y, z: m.z, yer: "masa", yol: [], h: karma(o.id), sira: -1 }));
      w.o = o;
      if (w.m !== m) { w.m = m; if (w.yer === "masa" && w.yol.length) w.yer = null; else if (w.yer === "masa" && o.durum !== "bekliyor" && o.durum !== "bitti") Object.assign(w, { x: m.x, y: m.y, z: m.z }); }
    }
    const sira = [...this.isciler.values()].filter((w) => !w.giden && (w.o.durum === "bekliyor" || w.o.durum === "bitti")).sort((a, b) => (a.o.durum === "bitti") - (b.o.durum === "bitti") || a.o.beri - b.o.beri);
    const kalan = [...this.isciler.values()].filter((w) => !w.giden);
    for (const w of kalan) w.sira = sira.indexOf(w);
    for (const w of kalan) {
      const yeni = w.sira < 0 ? "masa" : w.sira;
      if (yeni === w.yer) continue;
      if (this.ilk) [w.x, w.y, w.z] = this.hedefi(w); else w.yol = this.rota(w, this.hedefi(w));
      w.yer = yeni;
    }
    this.ilk = false;
  }

  elde(w) { return this.tutulan?.id === w.o.id ? this.tutulan : null; }
  oturur(w) { return w.yer === "masa" && !w.yol.length && !this.elde(w); }
  yeri(w) { const e = this.elde(w); return e ? [e.x, e.y + 16] : this.P(w.x, w.y, w.z); }
  tasi(id, x, y) {
    const w = this.isciler.get(id), h = w && !w.giden ? arsaBul(this.P, x, y, this.arsalar) : null;
    const dolu = !!h && [...this.isciler.keys()].filter((k) => k !== id && elle(k) === h.id).length >= this.masalar[h.id].length;
    this.tutulan = { id, x, y, hedef: h, dolu, ayni: !!h && bolumBul(w.o) === h.id && this.masalar[h.id].includes(w.m) };
  }
  indir(id, h) {
    const w = this.isciler.get(id); if (!w || w.giden) return;
    Object.assign(w, { x: h.x, y: h.y, z: h.z, yuruyor: false });
    w.yol = this.rota(w, this.hedefi(w));
  }
  hedefCiz(g) {
    const { P } = this, h = this.tutulan.hedef;
    for (const [ad, id] of Object.entries(this.arsalar)) {
      const { x, y, w, d, z } = ARSA[ad], ustunde = h?.id === id, r = ustunde && this.tutulan.dolu ? "#ff5c5c" : BOLUM[id][1], k = [P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)];
      if (ustunde) { g.globalAlpha = 0.32; yuzey(g, P, x, y, z, w, d, r); }
      g.globalAlpha = ustunde ? 1 : 0.55;
      for (const i of ustunde ? [0, 1, 2] : [0]) k.forEach(([a, b], n) => { const [c, e] = k[(n + 1) % 4]; cizgi(g, [a, b - i], [c, e - i], r); });
    }
    g.globalAlpha = 1;
  }
  hedefYaz(g) {
    const { hedef: h, dolu, ayni, x, y } = this.tutulan, m = !h ? "drop on a department" : dolu ? `${temizle(BOLUM[h.id][0])} is full` : ayni ? `stay in ${temizle(BOLUM[h.id][0])}` : `move to ${temizle(BOLUM[h.id][0])}`, r = !h ? RENK.bosta : dolu ? "#ff5c5c" : BOLUM[h.id][1];
    this.balon(g, m, r, x, y);
  }
  balon(g, m, r, x, y) {
    const en = genislik(m) + 12, [a, b] = this.ekranda(x, y + 20), i = Math.round(Math.max(2, Math.min(this.W - en - 2, a - en / 2))), j = Math.round(Math.min(this.H - 18, b + 4));
    kutu(g, i - 1, j - 1, en + 2, 16, S); kutu(g, i, j, en, 14, r); kutu(g, i, j, en, 1, karis(r, "#ffffff", 0.5)); yaz(g, m, i + 6, j + 4, "#0a0614");
  }

  yuru(dt) {
    let duz = false, basamak = false;
    this.yuruyen = false;
    for (const w of this.isciler.values()) {
      if (w.yol.length && !w.yuruyor) { let n = w, u = 0; for (const p of w.yol) { const [x, y, z] = p, [a, b, c] = Array.isArray(n) ? n : [n.x, n.y, n.z]; u += Math.hypot(x - a, y - b, z - c); n = p; } w.kos = u > 150; w.adim = 0; }
      let k = (w.kos ? 0.14 : 0.062) * dt;
      w.yuruyor = w.yol.length > 0;
      if (w.yuruyor) { w.adim += k; this.yuruyen = true; }
      while (k > 0 && w.yol.length) {
        const [x, y, z] = w.yol[0], dx = x - w.x, dy = y - w.y, dz = z - w.z, u = Math.hypot(dx, dy, dz);
        if (u) { w.yon = (dx + dy >= -0.01 ? "g" : "k") + (dx - dy >= 0 ? "d" : "b"); if (Math.abs(dz) > 0.5) basamak = true; else duz = true; }
        if (u <= k) { [w.x, w.y, w.z] = [x, y, z]; w.yol.shift(); k -= u; }
        else { w.x += (dx / u) * k; w.y += (dy / u) * k; w.z += (dz / u) * k; k = 0; }
      }
      if (w.giden && !w.yol.length) this.isciler.delete(w.o.id);
    }
    return [duz, basamak];
  }

  masaCiz(g, w, t, parla = true) {
    const o = w.o, m = w.m, acik = calisir(o) && this.oturur(w), e = acik ? m.acik : m.kapali;
    const yan = m.yon === "gd", ozel = () => masaustu(g, projeEsyasi(o.klasor) || (w.h % 3 ? (w.h % 3 === 1 ? "kaktus" : "cerceve") : "bitki"), yan, ...m.ozel);
    if (yan) ozel();
    g.drawImage(e.c, e.x, e.y);
    if (acik && parla) { g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.55 + 0.12 * Math.sin(t / 260 + w.h); g.drawImage(this.parla[o.durum], m.isikYer[0] - 30, m.isikYer[1] - 20); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    if (!yan) ozel();
  }
  isciCiz(g, w, t, golge = true) {
    const o = w.o, m = w.m, el = this.elde(w), [x, y] = this.yeri(w), oturan = this.oturur(w), calis = calisir(o), kare = el ? Math.floor(t / 90) : w.yuruyor ? Math.floor((w.adim / (w.kos ? 33 : 16)) * 8) : Math.floor((t + (w.h % 900)) / 220), X = Math.round(x), Y = y + (w.yuruyor && !el ? (X - x) * (w.yon === "gd" || w.yon === "kb" ? 0.5 : -0.5) : 0);
    if (!oturan && !el && golge) { g.globalAlpha = 0.4; kutu(g, X - 6, Y - 2, 13, 3, S); kutu(g, X - 4, Y - 3, 9, 5, S); g.globalAlpha = 1; }
    kisi(g, w.b, X, Y - (oturan ? 1 : 0), oturan ? m.yon : el ? "gb" : w.yuruyor ? w.yon : "gb", oturan ? (calis ? "otur" : "uyu") : el ? "kos" : w.yuruyor ? (w.kos ? "kos" : "yuru") : "kagit", oturan && !calis ? Math.floor((t + (w.h % 2000)) / 900) : kare);
    if (o.durum === "arkada" && oturan) masaustu(g, "robot" + (Math.floor(t / 500) % 2), m.yon === "gd", ...(m.yon === "gd" ? this.P(m.x - 7, m.y - 11, m.z) : this.P(m.x + 11, m.y - 7, m.z)));
  }
  parlat(g, w, t, renk) {
    const oturan = this.oturur(w), [x, y] = this.yeri(w), e = w.m.kapali, sol = Math.round(oturan ? Math.min(e.x, x - 14) - 4 : x - 16), ust = Math.round(oturan ? Math.min(e.y, y - 32) - 4 : y - 36);
    const en = Math.round(oturan ? Math.max(e.x + e.c.width, x + 14) + 4 - sol : 32), boy = Math.round(oturan ? Math.max(e.y + e.c.height, y + 4) + 4 - ust : 42), c = tuval(en, boy), k = c.getContext("2d");
    k.translate(-sol, -ust);
    if (oturan) this.masaCiz(k, w, t, false);
    this.isciCiz(k, w, t, false);
    this.cevre(g, c, sol, ust, renk);
  }
  cevre(g, c, x, y, renk) {
    const d = tuval(c.width, c.height), n = d.getContext("2d");
    n.drawImage(c, 0, 0); n.globalCompositeOperation = "source-in"; n.fillStyle = renk; n.fillRect(0, 0, c.width, c.height);
    for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]]) g.drawImage(d, x + a, y + b);
    g.drawImage(c, x, y);
  }

  ciz(g, u, t, sesler, arsiv = 0) {
    g.drawImage(this.z, 0, 0);
    const P = this.P, son = [], duzen = Sahne.dis?.duzen;
    if (duzen) { duzen.zemin(g); son.push(...duzen.parcalar()); }
    for (const [x, y, f] of this.fener) if ((t + f) % 3000 < 1500) { kutu(g, x - 1, y, 3, 1, "#ff4830"); kutu(g, x, y - 1, 1, 3, "#ff9080"); }
    this.sular.forEach(([x, y, w, h], i) => { for (let j = 0; j < 2; j++) { const f = (t / 900 + i * 0.37 + j * 0.5) % 1, n = Math.floor(t / 900 + i * 0.37 + j * 0.5) * 7 + i, a = x + (((n * 37) % 100) / 50 - 1) * w * 0.6, b = y + (((n * 53) % 100) / 50 - 1) * h * 0.5, q = 1 + f * 5; g.globalAlpha = 0.7 * (1 - f); kutu(g, a - q, b, 1, 1, "#c8d0ff"); kutu(g, a + q, b, 1, 1, "#c8d0ff"); kutu(g, a - q * 0.6, b - q * 0.4, q * 1.2, 1, "#a0a8e8"); kutu(g, a - q * 0.6, b + q * 0.4, q * 1.2, 1, "#a0a8e8"); } g.globalAlpha = 1; });
    for (const w of this.isciler.values()) {
      if (!w.giden) son.push({ s: w.m.s + 1, ciz: () => this.masaCiz(g, w, t) });
      if (!this.elde(w)) son.push({ s: P.derin(w.x, w.y) + (this.oturur(w) ? 0.5 : 0), ciz: () => this.isciCiz(g, w, t) });
    }
    for (const c of this.canli) son.push({ s: typeof c.s === "function" ? c.s(t) : c.s, ciz: () => c.ciz(g, t) });
    son.sort((a, b) => a.s - b.s);
    let i = 0;
    for (const e of this.sabit) { while (i < son.length && son[i].s < e.s) son[i++].ciz(g, t); serme(g, e); }
    while (i < son.length) son[i++].ciz(g, t);
    for (const s of this.surprizler) s.ciz?.(g, t);
    g.globalAlpha = 0.26; g.fillStyle = "#b8c4ff"; for (const [x, y, v] of this.yagmur) { const b = Math.round((y + t * v) % this.H); g.fillRect(Math.round(x), b, 1, 6); } g.globalAlpha = 1;
    const secilen = this.secim && !this.tutulan ? [...this.isciler.values()].filter((w) => !w.giden && w.o.durum === this.secim) : [], ustte = this.isciler.get(this.ustte);
    if (this.tutulan) this.hedefCiz(g);
    if (secilen.length) { g.globalAlpha = 0.62; kutu(g, 0, 0, this.W, this.H, "#06040f"); g.globalAlpha = 1; for (const w of secilen.sort((a, b) => a.y - b.y)) this.parlat(g, w, t, RENK[this.secim]); }
    else if (ustte && !ustte.giden) this.parlat(g, ustte, t, "#ffffff");
    if (this.odaUstte && !secilen.length) this.oda.cerceve(g, "#ffffff");
    u.clearRect(0, 0, this.W, this.H);
    if (this.odaUstte && !secilen.length) this.odaEtiketi(u);
    this.etiketler(u, t, secilen, ustte);
    if (this.tutulan) this.hedefYaz(u);
    if (duzen) duzen.ustu(g, u, t);
    this.baslik(u, sesler, arsiv);
  }

  etiketler(g, t, secilen, ustte) {
    const { W, H } = this, Z = this.kam.z, isaretler = this.isaretler.map((d) => [...this.ekranda(d[0], d[1]), d[2] * Z, d[3] * Z]), l = [], dolu = [];
    for (const w of this.isciler.values()) {
      const o = w.o, oturan = this.oturur(w), govde = oturan && calisir(o), [px, py] = this.yeri(w), [x, y] = this.ekranda(px, py - (oturan ? 25 : 29)).map(Math.round), a = [o.ad, govde, o.ekran, o.islem?.kisa].join("|");
      w.kutu = null; w.bas = [x, y];
      if (Z > 1 && (x < 0 || x > W || y < 0 || y > H)) continue;
      if (w.metinAd !== a) { w.metinAd = a; w.metin = [0, 26, 52].map((ek) => this.yazi(o, govde, ek)); }
      l.push({ w, x, y, ...w.metin[0], govde, gezen: w.yol.length > 0 || !!this.elde(w), kuyruk: w.sira >= 0, r: RENK[o.durum] });
    }
    l.sort((a, b) => a.gezen - b.gezen || b.govde - a.govde || b.kuyruk - a.kuyruk || a.ad.length - b.ad.length || a.x - b.x);
    const duran = l.filter((e) => !e.gezen), imza = Z + "|" + [...(this.oturma?.sikisik || [])].join() + "|" + this.ustler.join() + duran.map((e) => [e.w.o.id, e.x, e.y, e.en, e.ad.length].join()).join("|"), eski = this.yerler?.imza === imza ? this.yerler : null, yuzler = duran.map((e) => [e, [e.x - 7 * Z, e.y, 15 * Z, 16 * Z]]), yeni = new Map();
    yeni.imza = imza;
    for (const e of l) {
      let en1 = eski?.get(e.w.o.id) || (e.gezen ? [0, Math.min(2, e.ad.length)] : null);
      if (!en1) for (const [v, m] of e.w.metin.entries()) for (let n = m.ad.length; n >= Math.min(2, m.ad.length); n--) for (const gb of !e.govde ? [0] : this.oturma?.sikisik.has(bolumBul(e.w.o)) ? [SERIT] : [GOVDE, SERIT]) for (const dx of [0, -12, 12, -24, 24, -36, 36]) {
        if (Math.abs(dx) > m.en / 2 - 8) continue;
        const boy = n * 10 + 3 + gb, k = [Math.max(2, Math.min(W - m.en - 2, e.x - m.en / 2 + dx)), e.y - 4 - boy, m.en, boy];
        let puan = Math.abs(dx) * 0.6 + (m.ad.length - n) * 1200 + v * 30 + (gb === SERIT ? 90 : 0) + (k[1] < 2 ? 1e4 : 0);
        for (const d of dolu) puan += kesis(k, d, 1) * 2;
        for (const [f, d] of yuzler) if (f !== e) puan += kesis(k, d) * 6;
        for (const d of isaretler) puan += kesis(k, d) * 0.3;
        for (const d of this.ustler) puan += kesis(k, d) * 6;
        if (!en1 || puan < en1[2]) en1 = [dx, n, puan, gb, v];
      }
      const [dx, n, , gb = 0, v = 0] = en1; Object.assign(e, e.w.metin[v]);
      const sayfaAd = Math.ceil(e.ad.length / n), sayfa = Math.max(1, Math.ceil(e.met.length / 2));
      e.na = e.gezen ? 0 : Math.max(0, Math.floor((t % (3500 + sayfaAd * 2500)) / 2500) - 1) % sayfaAd; e.n = Math.floor(t / 3500) % sayfa; e.sayfa = sayfa; e.sayfaAd = sayfaAd; e.satirAd = n;
      e.gb = gb; e.boy = n * 10 + 3 + gb;
      if (!e.gezen) yeni.set(e.w.o.id, en1);
      const x = Math.max(2, Math.min(W - e.en - 2, Math.round(e.x - e.en / 2 + dx)));
      e.w.kutu = [x, Math.max(2, e.y - 4 - e.boy), e.en, e.boy]; dolu.push(e.w.kutu);
    }
    this.yerler = yeni;
    const one = (e) => (e.w === ustte ? 2 : secilen.includes(e.w) ? 1 : 0);
    l.sort((a, b) => one(a) - one(b) || a.govde - b.govde || a.y - b.y);
    for (const e of l) {
      g.globalAlpha = secilen.length && !one(e) ? 0.2 : 1;
      const a = [e.w.metinAd, e.r, e.n, e.na, e.satirAd, e.gb, e.en].join("|"), [x, y] = e.w.kutu, uc = Math.max(x + 5, Math.min(x + e.en - 6, e.x)), alt = y + e.boy, dip = e.govde ? koyult(e.r, 0.14) : e.w.o.durum === "bosta" ? "#2c2844" : e.r;
      if (e.w.resimAd !== a) { e.w.resimAd = a; e.w.resim = this.etiketResmi(e); }
      g.drawImage(e.w.resim, x - 1, y - 1);
      kutu(g, uc - 4, alt, 9, 2, S); kutu(g, uc - 3, alt + 2, 7, 1, S); kutu(g, uc - 2, alt + 3, 5, 1, S); kutu(g, uc - 1, alt + 4, 3, 1, S);
      const ucRenk = e.govde ? e.r : e.w.o.durum === "bosta" ? "#8c84b8" : e.r;
      kutu(g, uc - 3, alt - 1, 7, 2, dip); kutu(g, uc - 3, alt + 1, 7, 1, ucRenk); kutu(g, uc - 2, alt + 2, 5, 1, ucRenk); kutu(g, uc - 1, alt + 3, 3, 1, ucRenk); kutu(g, uc, alt + 4, 1, 1, ucRenk);
    }
    g.globalAlpha = 1;
  }
  etiketResmi(e) {
    const c = tuval(e.en + 2, e.boy + 2), g = c.getContext("2d"), a = e.satirAd * 10 + 3, uyku = e.w.o.durum === "bosta", x = 1, y = 1;
    kutu(g, 0, 0, e.en + 2, e.boy + 2, S);
    kutu(g, x, y, e.en, a, uyku ? "#2c2844" : e.r); kutu(g, x, y, e.en, 1, uyku ? "#8c84b8" : karis(e.r, "#ffffff", 0.5));
    e.ad.slice(Math.min(e.na * e.satirAd, e.ad.length - e.satirAd), Math.min(e.na * e.satirAd, e.ad.length - e.satirAd) + e.satirAd).forEach((s, i) => yaz(g, s, x + 4, y + 3 + i * 10, uyku ? "#e4e0fa" : "#0a0614"));
    if (e.sayfaAd > 1) kutu(g, x, y, Math.max(3, (e.en * (e.na + 1)) / e.sayfaAd), 1, "#ffffff");
    if (e.govde) { kutu(g, x, y + a, e.en, e.gb, koyult(e.r, 0.14)); const i = e.w.o.islem || { tur: "dusun", kisa: "thinking", renk: "#c8a8ff" }; kutu(g, x, y + a, e.en, 13, koyult(i.renk, 0.3)); kutu(g, x, y + a + 12, e.en, 1, koyult(i.renk, 0.6)); simgeCiz(g, i.tur, x + 3, y + a + 2, i.renk); yaz(g, i.kisa, x + 15, y + a + 3, i.renk); if (e.gb === GOVDE) e.met.slice(e.n * 2, e.n * 2 + 2).forEach((s, i) => yaz(g, s, x + 4, y + a + 16 + i * 10, "#f4f4ff")); if (e.sayfa > 1 && e.gb === GOVDE) kutu(g, x, y + e.boy - 1, Math.max(3, (e.en * (e.n + 1)) / e.sayfa), 1, e.r); }
    return c;
  }

  surprizBul(x, y) { return [...this.surprizler].reverse().find((s) => { const k = typeof s.kutu === "function" ? s.kutu() : s.kutu; return k && x >= k[0] && y >= k[1] && x < k[0] + k[2] && y < k[1] + k[3]; }); }
  odaEtiketi(g) {
    const n = this.ag?.dugum.length || 0, m = n ? `${cogul(n, "note")}, open the map` : "no notes found", en = genislik(m) + 12, [a, b] = this.ekranda(...this.oda.merkez), x = Math.round(Math.max(2, Math.min(this.W - en - 2, a - en / 2))), y = Math.max(4, Math.round(b) - 14);
    kutu(g, x - 1, y - 1, en + 2, 16, S); kutu(g, x, y, en, 14, "#a888ff"); kutu(g, x, y, en, 1, "#e0d4ff"); yaz(g, m, x + 6, y + 4, "#0a0614");
  }

  baslik(g, sesler, arsiv) {
    const ad = [this.fazla, sesler.muzik, sesler.efekt, arsiv, this.kam.z > 1, this.kam.z < 4, this.tam, this.tusUstte, this.tusBasili].join();
    if (this.basAd !== ad) { this.basAd = ad; this.bas = tuval(500, 64); this.baslikCiz(this.bas.getContext("2d"), sesler, arsiv); }
    g.drawImage(this.bas, 0, 0);
    const yer = this.tusUstte && this.dugmeYeri(this.tusUstte, arsiv);
    if (yer) ipucuCiz(g, yer, this.tusMetin);
  }
  baslikCiz(g, sesler, arsiv) {
    const c = (this.logo ||= (() => { const t = tuval(120, 14), k = t.getContext("2d"); k.globalAlpha = 0.25; [[-1, 0], [1, 0], [0, 1], [0, -1]].forEach(([a, b]) => yaz(k, "SINDICATE", 2 + a, 5 + b, "#ff48c8")); k.globalAlpha = 1; yaz(k, "SINDICATE", 2, 5, "#ff48c8"); k.globalAlpha = 0.45; yaz(k, "SINDICATE", 2, 5, "#ffffff"); return t; })());
    g.imageSmoothingEnabled = false; g.drawImage(c, 10, 0, 240, 28);
    tuslariCiz(g, tusYerleri(arsiv), { muzik: sesler.muzik, efekt: sesler.efekt, uzak: +(this.kam.z > 1), yakin: +(this.kam.z < 4), tam: +!!this.tam + 1 }, this.tusUstte, this.tusBasili, arsiv);
    if (this.fazla) { const m = `${this.fazla} did not fit`; kutu(g, 12, 34, genislik(m) + 12, 14, S); yaz(g, m, 18, 38, RENK.bosta); }
  }
}

export function sayacCiz(c, d, n, secili) {
  const m = n + " " + SOZ[d], r = RENK[d], g = c.getContext("2d");
  c.width = genislik(m) + 14; c.height = 16;
  kutu(g, 0, 0, c.width, 16, secili && n ? r : S); kutu(g, 0, 0, 4, 16, r); yaz(g, m, 8, 5, secili && n ? "#0a0614" : n ? r : "#a39cc9");
}
