import { S, tuval, kutu, cizgi, blok, yuzey, duvarX, duvarY, kasali, neon, karis, silindir } from "./cizim.js";
import { karma, koyult } from "./kisi.js";
import { karo } from "./esyalar.js";
import { Isik } from "./ag.js";
import { cogul } from "./yazi.js";

export const ODA = { x: 464, y: 114, w: 112, d: 114, z: 20 };
const RENK = "#a888ff", M = [ODA.x + 66, ODA.y + 64], KARE = 96, EN = 104, BOY = 82;
const DOLAP = [...[0, 1, 2, 3, 4].map((i) => ["x", ODA.x + 24 + i * 17, ODA.y + 2]), ...[0, 1, 2, 3, 4].map((i) => ["y", ODA.x + 2, ODA.y + 20 + i * 17])];

const yaprak = { ag: null, yapi: -1, kareler: [], dagilim: [] };

function dagit(gruplar) {
  if (!gruplar.length) return [];
  const l = gruplar.slice(0, DOLAP.length).map((g, i) => ({ g: i, n: 1, pay: g.n }));
  for (let i = l.length; i < DOLAP.length; i++) l.reduce((a, b) => (b.pay / (b.n + 1) > a.pay / (a.n + 1) ? b : a)).n++;
  return l.flatMap((e) => Array.from({ length: e.n }, () => e.g));
}

function hazirla(ag) {
  if (yaprak.ag === ag && yaprak.yapi === ag.yapi) return;
  const sec = [...ag.dugum].sort((p, q) => q.derece - p.derece).slice(0, 600), kume = new Set(sec), say = ag.gruplar.map((_, g) => sec.filter((n) => n.g === g).length), pay = say.map((n) => Math.sqrt(n)), top = pay.reduce((a, b) => a + b, 0) || 1, bas = pay.map((_, i) => pay.slice(0, i).reduce((a, b) => a + b, 0) / top), sira = {};
  Object.assign(yaprak, { ag, yapi: ag.yapi, kareler: [], dagilim: dagit(ag.gruplar) });
  yaprak.nokta = sec.map((n) => { const i = (sira[n.g] = (sira[n.g] ?? -1) + 1), o = (i + 0.5) / say[n.g], v = 1 - 2 * ((i * 0.618034 + 0.31) % 1), a = (bas[n.g] + (pay[n.g] / top) * ((i * 0.754878) % 1) * 0.92) * 6.28318, u = 0.45 + 0.55 * Math.sqrt(o), r = Math.sqrt(1 - v * v) * u; return { n, u: Math.cos(a) * r, z: Math.sin(a) * r, v: v * u }; });
  const yer = new Map(yaprak.nokta.map((p) => [p.n, p]));
  yaprak.bag = ag.bag.filter(([p, q]) => kume.has(p) && kume.has(q)).slice(0, 700).map(([p, q]) => [yer.get(p), yer.get(q)]);
}

function hologram(i) {
  if (yaprak.kareler[i]) return yaprak.kareler[i];
  const c = tuval(EN, BOY), g = c.getContext("2d"), k = new Isik(EN, BOY, g), a = (i / KARE) * Math.PI * 2, s = Math.sin(a), o = Math.cos(a);
  for (const p of yaprak.nokta) { const x = p.u * o + p.z * s, z = p.z * o - p.u * s; p.X = Math.round(EN / 2 + x * (EN / 2 - 6)); p.Y = Math.round(BOY / 2 + p.v * 27 + z * 10); p.Z = 0.45 + (z + 1) * 0.3; }
  for (const [p, q] of yaprak.bag) k.cizgi(p.X, p.Y, q.X, q.Y, p.n.renk, q.n.renk, 0.07 * (p.Z + q.Z), true);
  for (const p of [...yaprak.nokta].sort((p, q) => p.Z - q.Z)) {
    if (p.n.derece > 6) k.hale(p.X, p.Y, 4.5, p.n.renk, 0.4 * p.Z, true);
    k.koy(p.X, p.Y, p.n.renk.map((v) => v * p.Z + 30));
    if (p.n.derece > 6) for (const [x, y] of [[1, 0], [0, 1], [1, 1]]) k.koy(p.X + x, p.Y + y, p.n.renk.map((v) => (v + (255 - v) * 0.3) * p.Z));
  }
  k.bas();
  return (yaprak.kareler[i] = c);
}

export function sunucuOdasi(sahne) {
  const { zg: g, P, r } = sahne, { x, y, w, d, z } = ODA;
  karo(g, P, 436, y - 14, x + w + 14 - 436, d + 34, 0, ["#5c5a74", "#54526c", "#3c3a52"], 12, r);
  g.globalAlpha = 0.35; yuzey(g, P, x - 3, y - 3, 0, w + 12, d + 12, S); g.globalAlpha = 1;
  sahne.cephe(x, y, w, d, z, { ust: "#2c2a48", on: "#3c3a5c", yan: "#28264a" }, r);
  for (let i = 0; i < 4; i++) { duvarX(g, P, x + 40 + i * 17, 12, y + d, 7, 7, S); for (let j = 0; j < 3; j++) duvarX(g, P, x + 41 + i * 17, 10, y + d, 8 + j * 2, 1, "#6c6894"); }
  for (let i = 0; i < 6; i++) { duvarY(g, P, y + 8 + i * 17, 11, x + w, 7, 7, S); duvarY(g, P, y + 9 + i * 17, 9, x + w, 8, 5, i % 3 ? "#141230" : "#5038a8"); if (i % 3 === 0) duvarY(g, P, y + 9 + i * 17, 9, x + w, 11, 2, RENK); }
  karo(g, P, x, y, w, d, z, ["#282450", "#221e46", "#100c2c"], 14, r);
  for (let i = 0; i < 5; i++) { yuzey(g, P, x + 46 + i * 14, y + d - 12, z, 9, 9, "#100c2c"); for (let j = 1; j < 9; j += 2) yuzey(g, P, x + 46 + i * 14, y + d - 12 + j, z, 9, 1, "#443c80"); }
  sahne.camDuvar("y", y, d, x, z, 44, RENK); sahne.camDuvar("x", x, w, y, z, 44, RENK);
  const yollar = DOLAP.map(([e, a, b]) => (e === "x" ? [[a + 7, b + 14], [a + 7, M[1] - 30 + (a - ODA.x) * 0.08], [M[0], M[1] - 12]] : [[a + 14, b + 7], [M[0] - 34, b + 7], [M[0] - 12, M[1]]]));
  for (const l of yollar) for (let i = 0; i < 2; i++) for (const k of [1, 0]) cizgi(g, P(l[i][0], l[i][1], z).map((v, j) => v + j * k), P(l[i + 1][0], l[i + 1][1], z).map((v, j) => v + j * k), k ? "#0c0820" : "#5048a0");
  sahne.isik(M[0], M[1], z, 58, "#5838c8", 0.55);

  for (const [e, a, b] of DOLAP) {
    const [en, der] = e === "x" ? [15, 13] : [13, 15];
    sahne.blok(a, b, z, en, der, 40, ["#50507c", e === "x" ? "#12101f" : "#26243c", e === "x" ? "#26243c" : "#12101f"], "#7c78b0", (g) => {
      yuzey(g, P, a + 3, b + 3, z + 40, en - 6, der - 6, "#302e50"); for (let i = 4; i < en - 4; i += 2) yuzey(g, P, a + i, b + 4, z + 40, 1, der - 8, "#6864a0");
      for (let j = 3; j < 36; j += 4) if (e === "x") { duvarX(g, P, a + 1, 13, b + der, z + j, 3, "#2a2844"); duvarX(g, P, a + 1, 13, b + der, z + j + 2, 1, "#46426c"); } else { duvarY(g, P, b + 1, 13, a + en, z + j, 3, "#242240"); duvarY(g, P, b + 1, 13, a + en, z + j + 2, 1, "#3c3860"); }
    });
  }
  sahne.kedi(ODA.x + 50, ODA.y + 9, z + 40);
  sahne.esya(M[0] - 15, M[1] - 15, z, 30, 30, 9, (g) => {
    const [a, b] = P(M[0], M[1], z);
    silindir(g, a, b, 23, 4, ["#6c68a0", "#4c4880", "#2c2858"], "#58548c", "#1c183c"); silindir(g, a, b - 4, 16, 4, ["#8c88c0", "#605ca0", "#383470"], "#7874b0", "#e0d8ff");
  });
  sahne.blok(x + 88, y + 84, z, 14, 18, 12, ["#484474", "#302c54", "#242044"], "#8c88c0", (g) => { yuzey(g, P, x + 90, y + 86, z + 12, 10, 14, "#0c1a2c"); for (let i = 0; i < 4; i++) yuzey(g, P, x + 91, y + 88 + i * 3, z + 12, 4 + ((i * 3) % 5), 1, i % 2 ? "#58f0e0" : RENK); });
  sahne.kenar(x, y, w, d, z, [x + 5, x + 29]); sahne.merdiven(x + 7, 20, y + d, z, 4, 14);

  const c = neon("SERVER", RENK), bas = x + w - c.width, [px, py] = P(bas, y, z + 84);
  sahne.esya(bas, y, z + 84 - c.height, c.width, 1, c.height, (g) => { [0.2, 0.8].forEach((o) => { const u = c.width * o; kutu(g, px + u - 1, py + u * 0.5 + c.height - 8, 4, 14, S); kutu(g, px + u, py + u * 0.5 + c.height - 8, 1, 13, "#c8c8dc"); kutu(g, px + u + 1, py + u * 0.5 + c.height - 8, 1, 13, "#606078"); }); kasali(g, P, c, "x", bas, y, z + 84, RENK); }, { golge: 0, one: -3 });
  for (let i = 6; i < c.width - 6; i += 16) sahne.isaretler.push([px + i, py + Math.round(i * 0.5) + 5, Math.min(16, c.width - 6 - i), c.height - 10]);
  const [ha, hb] = P(M[0], M[1], z + 8);
  sahne.isaretler.push([ha - 44, hb - 74, 88, 70]);

  let led = null, ledZaman = -1;
  const ledCiz = (t, ag) => {
    const n = Math.floor(t / 260), [sx, sy] = [P(x, y + d)[0] - 4, P(x, y)[1] - z - 60];
    if (ledZaman === n) return led;
    ledZaman = n; led ||= { c: tuval(P(x + w, y)[0] - sx + 8, 180), x: sx, y: sy };
    const k = led.c.getContext("2d"); k.clearRect(0, 0, led.c.width, led.c.height); k.save(); k.translate(-sx, -sy);
    DOLAP.forEach(([e, a, b], i) => {
      const grup = ag?.gruplar[yaprak.dagilim[i]], renk = grup?.renk, F = (u, h) => (e === "x" ? P(a + u, b + 13, z + h) : P(a + 13, b + u, z + h));
      if (e === "x") duvarX(k, P, a, 15, b + 13, z + 37, 2, renk || "#38345c"); else duvarY(k, P, b, 15, a + 13, z + 37, 2, renk || "#38345c");
      for (let j = 0; j < 8; j++) for (let u = 0; u < 5; u++) {
        const h = karma(i + "." + j + "." + u) % 100, [p, q] = F(2.5 + u * 2.3, 5 + j * 4);
        if (!renk) { if (u === 0) kutu(k, p, q, 1, 1, "#5c2838"); continue; }
        if (h < 34) kutu(k, p, q, 1, 1, koyult(renk, 0.45)); else kutu(k, p, q, h > 82 ? 2 : 1, 1, (n * 7 + h * 3) % 11 < 3 ? "#ffffff" : renk);
      }
    });
    k.restore();
    return led;
  };
  sahne.oynar(M[0] - 24, M[1] - 24, (g, t) => { const c = ledCiz(t, sahne.ag); g.drawImage(c.c, c.x, c.y); });
  sahne.oynar(M[0] - 23, M[1] - 23, (g, t) => {
    if (!sahne.ag?.dugum.length) return;
    yollar.forEach((l, i) => { const grup = sahne.ag.gruplar[yaprak.dagilim[i]]; if (!grup) return; for (let j = 0; j < 2; j++) { const u = (t / 1900 + i * 0.37 + j * 0.5) % 1, k = u < 0.6 ? 0 : 1, o = k ? (u - 0.6) / 0.4 : u / 0.6, [a, b] = P(l[k][0] + (l[k + 1][0] - l[k][0]) * o, l[k][1] + (l[k + 1][1] - l[k][1]) * o, z); kutu(g, a - 1, b - 1, 3, 3, karis(grup.renk, "#000000", 0.45)); kutu(g, a, b, 1, 1, "#ffffff"); kutu(g, a - 1, b, 1, 1, grup.renk); kutu(g, a + 1, b, 1, 1, grup.renk); } });
  });
  sahne.oynar(M[0] + 16, M[1] + 16, (g, t) => {
    const ag = sahne.ag;
    if (!ag?.dugum.length) { if (t % 1600 < 800) kutu(g, ha - 1, hb - 1, 3, 1, "#ff5c86"); return; }
    hazirla(ag);
    const merkez = hb - 48, i = Math.floor(t / 110) % KARE;
    g.globalCompositeOperation = "lighter";
    for (let j = 0; j < 40; j++) { g.globalAlpha = 0.05 + 0.09 * (1 - j / 40); const u = 10 + j * 0.85; kutu(g, ha - u, hb - 2 - j, 2 * u, 1, "#7858ff"); }
    for (let k = 0; k < 2; k++) { const u = (t / 3200 + k * 0.5) % 1, e = 12 + u * 34; g.globalAlpha = 0.4 * (1 - u); kutu(g, ha - e, hb - 3 - u * 42, 2 * e, 1, "#c0a8ff"); }
    g.globalAlpha = t % 4700 < 90 ? 0.55 : 1;
    g.drawImage(hologram(i), ha - EN / 2, merkez - BOY / 2);
    const taze = ag.dugum.some((n) => n.yeni && Date.now() - n.yeni < 9e4);
    if (taze) { const u = (t % 1400) / 1400; g.globalAlpha = 0.8 * (1 - u); for (let k = 0; k < 40; k++) { const a = (k / 40) * 6.283; kutu(g, ha + Math.cos(a) * (8 + u * 46), merkez + Math.sin(a) * (4 + u * 26), 1, 1, "#ffffff"); } }
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  });

  const kose = [P(x, y, z + 44), P(x + w, y, z + 44), P(x + w, y + d, z), P(x + w, y + d), P(x, y + d), P(x, y + d, z + 44)];
  return {
    ...alan(kose), merkez: [ha, merkezY(hb)], renk: RENK, etiket: () => { const n = sahne.ag?.dugum.length || 0; return n ? `${cogul(n, "note")}, open the map` : "no notes found"; },
    kutu: [P(x, y + d)[0], P(x, y, z + 84)[1] + 20, w + d, P(x + w, y + d)[1] - P(x, y, z + 84)[1] - 20],
  };
}
const merkezY = (hb) => hb - 84;
export const alan = (kose) => ({
  icinde: (a, b) => { let v = false; for (let i = 0, j = kose.length - 1; i < kose.length; j = i++) { const [p, q] = kose[i], [e, f] = kose[j]; if (q > b !== f > b && a < ((e - p) * (b - q)) / (f - q) + p) v = !v; } return v; },
  cerceve: (g, renk) => { for (const o of [0, 1]) kose.forEach((p, i) => { const q = kose[(i + 1) % kose.length]; cizgi(g, [p[0], p[1] - o], [q[0], q[1] - o], renk); }); },
});
