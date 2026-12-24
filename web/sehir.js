import { S, kutu, cizgi, cokgen, blok, yuzey, duvarX, duvarY, yapistir, neon, zar, kure, silindir, karis } from "./cizim.js";
import { koyult } from "./kisi.js";
import { duvarda } from "./sokak.js";

const A = 78, I = 58;
const TON = [["#4a3a8c", "#2a1e58", "#1a1240"], ["#40367c", "#241a50", "#150f38"], ["#5c3480", "#381c50", "#240f38"], ["#345080", "#1c3058", "#101e40"], ["#2c6470", "#173c48", "#0e2630"], ["#7c3c58", "#4a2038", "#2e1226"], ["#5a5e80", "#34374f", "#1f2134"], ["#7c4c44", "#4c2a2c", "#2e181c"]];
const KIREMIT = [["#c0584c", "#8c3840", "#5c2430"], ["#5c7cb0", "#3c5484", "#283a5c"], ["#8c6cc0", "#604890", "#403060"], ["#4c9c8c", "#307068", "#1c4c44"]];
const ARABA = ["#e84038", "#5060f0", "#ffc820", "#e8e8f8", "#40c890", "#c060e0"];
const YESIL = ["#0c3028", "#185840", "#309058", "#68c070"], BETON = ["#8c8aa8", "#5c5a7c", "#403e5c"], ASFALT = ["#34324e", "#24223a", "#1a182c"], CELIK = ["#8c84b8", "#5c5488", "#403864"];
const dizi = (u, adim, en) => { const n = Math.max(1, Math.floor((u - 4 + adim - en) / adim)), bas = Math.round((u - (n - 1) * adim - en) / 2); return Array.from({ length: n }, (_, k) => bas + k * adim); };
const sec = (r, l) => l[Math.floor(r() * l.length)];
const elips = (g, x, y, rx, ry, renk) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.3)) ** 2))); kutu(g, x - w, y + j, 2 * w + 1, 1, renk); } };

function cephe(g, P, r, H, x, y, z0, w, d, h, T, tip, oran) {
  [["x", x, y + d, w, T[1]], ["y", y, x + w, d, T[2]]].forEach(([e, b, s, u, renk], yan) => {
    const D = duvarda(g, P, e, s), ac = karis(renk, "#ffffff", 0.13), ko = karis(renk, "#000000", 0.35), sari = yan ? "#d89828" : "#ffc848", alt = (z) => P(...(e === "x" ? [b, s, z0 + z] : [s, b, z0 + z]))[1] > H + 40;
    const yanan = () => { const c = r(); return c < 0.72 ? [sari, "#fff0a8"] : c < 0.88 ? [yan ? "#3c98a0" : "#60d8d8", "#e8ffff"] : [yan ? "#b04c80" : "#ff80b8", "#ffd8ec"]; };
    D(b, u, z0 + h - 4, 1, ko);
    if (tip === 0) for (let i = 4; i < u; i += 10) D(b + i, 2, z0, h - 5, ac);
    if (tip < 2) for (let z = h - 13; z > 3; z -= 10) {
      if (alt(z)) break;
      if (tip && (h - 13 - z) % 40 === 30) D(b, u, z0 + z - 3, 1, ac);
      for (const i of dizi(u, 10, 5)) { if (r() < oran) { const [c1, c2] = yanan(); D(b + i, 5, z0 + z, 6, c1); D(b + i, 5, z0 + z + 4, 2, c2); } else D(b + i, 5, z0 + z, 6, ko); }
    }
    else if (tip === 2) for (let z = h - 13; z > 3; z -= 8) { if (alt(z)) break; D(b + 3, u - 6, z0 + z, 4, ko); for (let i = 3; i < u - 8; i += 6) if (r() < oran) D(b + i, 6, z0 + z, 4, yan ? "#c08828" : "#ffc848"); }
    else if (tip === 3) {
      const cam = karis(renk, yan ? "#2c8ca0" : "#48c0d0", 0.32), parlak = karis(cam, "#ffffff", 0.28);
      D(b + 1, u - 2, z0 + 2, h - 7, cam);
      for (let z = h - 11; z > 2; z -= 7) { if (alt(z)) break; const kay = ((Math.round((h - z) * 0.5) + (yan ? 20 : 0)) % (u + 30)) - 16; for (let i = 2; i < u - 6; i += 7) { if (r() < oran * 0.5) D(b + i, 6, z0 + z, 5, sari); else if (i > kay && i < kay + 18) D(b + i, 6, z0 + z, 5, parlak); } D(b + 1, u - 2, z0 + z - 2, 1, ko); }
      for (let i = 1; i < u; i += 7) D(b + i, 1, z0 + 2, h - 7, ko);
    }
    else if (tip === 4) for (const i of dizi(u, 8, 3)) { D(b + i, 3, z0 + 5, h - 13, ko); for (let z = h - 16; z > 5; z -= 9) { if (alt(z)) break; if (r() < oran) D(b + i, 3, z0 + z, 7, yanan()[0]); } }
    else if (tip === 5) {
      for (let z = 3; z < h - 5; z += 4) D(b, u, z0 + z, 1, karis(renk, "#000000", 0.16));
      for (let z = h - 13; z > 3; z -= 11) { if (alt(z)) break; for (const i of dizi(u, 12, 4)) { const yanik = r() < oran * 0.8; D(b + i, 4, z0 + z, 6, yanik ? sari : ko); if (yanik) D(b + i, 4, z0 + z + 4, 2, "#fff0a8"); D(b + i - 1, 6, z0 + z - 1, 1, ac); } }
    }
    else for (let z = h - 13; z > 3; z -= 10) { if (alt(z)) break; for (const i of dizi(u, 14, 7)) { const yanik = r() < oran, [c1, c2] = yanik ? yanan() : [ko, ko]; D(b + i, 7, z0 + z, 6, c1); if (yanik) D(b + i, 7, z0 + z + 4, 2, c2); D(b + i - 2, 11, z0 + z - 2, 2, ac); D(b + i - 2, 11, z0 + z - 3, 1, ko); } }
  });
}

const araba = (g, P, x, y, z, renk) => { blok(g, P, x, y, z, 6, 11, 3, [renk, koyult(renk, 0.7), koyult(renk, 0.5)]); blok(g, P, x + 1, y + 3, z + 3, 4, 5, 2, ["#b8e0f0", "#6c98b0", "#48708c"], null, null); };
const semsiye = (g, a, b, renk) => { kutu(g, a, b - 7, 1, 7, "#d8d8e8"); kutu(g, a - 2, b - 10, 5, 1, karis(renk, "#ffffff", 0.3)); kutu(g, a - 4, b - 9, 9, 1, renk); kutu(g, a - 5, b - 8, 11, 1, koyult(renk, 0.7)); };
const agac = (g, a, b, n, boy = 7) => { kutu(g, a, b - 5, 2, 5, "#5c3820"); kure(g, a + 1, b - 5 - boy + 2, boy + 1, boy, YESIL, n, 0.6); };

const CATI = [
  [50, 42, (g, P, r, x, y, z, w, d) => { const a = x + (w - 38) / 2, b = y + (d - 26) / 2; blok(g, P, a, b, z, 38, 26, 4, ["#d8d4f0", "#8c88b0", "#605c84"], "#ffffff"); yuzey(g, P, a + 3, b + 3, z + 4, 32, 20, "#28a8d8", "#58d8f0", 0.35); yuzey(g, P, a + 5, b + 5, z + 4, 12, 2, "#c0f8ff"); yuzey(g, P, a + 19, b + 15, z + 4, 9, 2, "#c0f8ff"); }],
  [26, 26, (g, P, r, x, y, z, w, d) => { const [a, b] = P(x + w * 0.35, y + d * 0.4, z); [[-6, 1], [6, 1], [0, 4]].forEach(([i, j]) => kutu(g, a + i, b + j - 9, 1, 9, "#8c7cc0")); silindir(g, a, b - 7, 8, 12, ["#a87058", "#744838", "#482c28"], "#c89070"); for (let i = 0; i < 6; i++) { const n = 8 - i * 1.5; kutu(g, a - n, b - 22 - i, 2 * n + 1, 1, i ? "#584878" : S); } }],
  [26, 22, (g, P, r, x, y, z, w, d) => { [[8, 8], [24, 9]].forEach(([a, b]) => { if (a + 16 < w) { blok(g, P, x + a, y + b, z, 13, 11, 6, CELIK, "#b8b0e0"); const [p, q] = P(x + a + 6, y + b + 5, z + 6); for (let j = -2; j <= 2; j++) kutu(g, p - 5 + Math.abs(j), q + j, 10 - 2 * Math.abs(j), 1, j ? "#2c2648" : "#6c64a0"); } }); if (d > 38 && r() < 0.6) blok(g, P, x + 10, y + 30, z, Math.min(22, w - 18), 4, 3, ["#7068a0", "#48407c", "#342c5c"]); }],
  [40, 34, (g, P, r, x, y, z, w, d) => { const a = x + (w - 26) / 2, b = y + (d - 20) / 2; blok(g, P, a, b, z, 26, 20, 5, ["#ffd870", "#a87030", "#7c4c20"], "#fff0b0"); [6, 12, 18].forEach((i) => cizgi(g, P(a + i, b, z + 5), P(a + i, b + 20, z + 5), "#8c5828")); cizgi(g, P(a, b + 10, z + 5), P(a + 26, b + 10, z + 5), "#8c5828"); }],
  [30, 30, (g, P, r, x, y, z, w, d) => { for (let i = 8; i < w - 10; i += 12) for (let j = 8; j < d - 10; j += 13) { yuzey(g, P, x + i, y + j, z, 10, 9, "#583820"); const [a, b] = P(x + i + 5, y + j + 4, z); kure(g, a, b - 3, 6, 4, YESIL, i + j, 0.6); } }],
  [46, 46, (g, P, r, x, y, z, w, d) => { const [a, b] = P(x + w / 2, y + d / 2, z); elips(g, a, b, 25, 12, "#ffd040"); elips(g, a, b, 23, 11, "#34324e"); elips(g, a, b, 15, 7, "#e8e8f8"); elips(g, a, b, 13, 6, "#34324e"); kutu(g, a - 4, b - 3, 2, 7, "#ffffff"); kutu(g, a + 3, b - 3, 2, 7, "#ffffff"); kutu(g, a - 2, b - 1, 5, 2, "#ffffff"); [[-25, 0], [25, 0], [0, -12], [0, 12]].forEach(([i, j]) => kutu(g, a + i, b + j, 1, 1, "#58e890")); }],
  [34, 30, (g, P, r, x, y, z, w, d) => { for (let j = 6; j + 10 < d - 3; j += 13) for (let i = 6; i + 12 < w - 3; i += 15) { blok(g, P, x + i, y + j, z, 12, 9, 2, ["#3c68c8", "#203c7c", "#162a58"], "#8cc0ff"); cizgi(g, P(x + i + 6, y + j + 1, z + 2), P(x + i + 6, y + j + 8, z + 2), "#1c3470"); cizgi(g, P(x + i + 1, y + j + 4, z + 2), P(x + i + 11, y + j + 4, z + 2), "#1c3470"); } }],
  [42, 42, (g, P, r, x, y, z, w, d) => { yuzey(g, P, x + 6, y + 6, z, w - 12, d - 12, "#7c5038", "#6c4430", 0.4); blok(g, P, x + 8, y + 8, z, 14, 5, 4, ["#c89060", "#8c5c38", "#603c24"], "#e8b888"); const u = P(x + 8, y + d - 8, z + 10), v = P(x + w - 8, y + 8, z + 10); kutu(g, u[0], u[1], 1, 10, "#48405c"); kutu(g, v[0], v[1], 1, 10, "#48405c"); for (let t = 0; t <= 1; t += 0.09) kutu(g, u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t + Math.sin(t * Math.PI) * 3, 1, 1, t * 11 % 2 < 1 ? "#ffe890" : "#ff80b8"); [[0.3, 0.62], [0.62, 0.4], [0.72, 0.76]].forEach(([i, j], k) => semsiye(g, ...P(x + w * i, y + d * j, z), ["#ff5890", "#40d8d0", "#ffd040"][k])); }],
  [38, 32, (g, P, r, x, y, z, w, d) => { const a = x + (w - 24) / 2, b = y + (d - 16) / 2; blok(g, P, a, b, z, 24, 16, 7, ["#b8f0e0", "#5cb0a4", "#3c8078"], "#ffffff"); [6, 12, 18].forEach((i) => { cizgi(g, P(a + i, b, z + 7), P(a + i, b + 16, z + 7), "#5ca8a0"); cizgi(g, P(a + i, b + 16, z + 7), P(a + i, b + 16, z), "#2c6860"); }); for (let i = 3; i < 22; i += 5) { const [p, q] = P(a + i, b + 16, z + 2); kutu(g, p, q - 2, 2, 2, "#48c070"); } }],
  [36, 30, (g, P, r, x, y, z, w, d, T) => { blok(g, P, x + w - 24, y + 6, z, 18, 14, 9, T.map((c) => karis(c, "#ffffff", 0.1)), karis(T[0], "#ffffff", 0.4)); duvarX(g, P, x + w - 20, 5, y + 20, z + 2, 5, "#ffc848"); duvarX(g, P, x + w - 12, 3, y + 20, z, 7, "#14102a"); blok(g, P, x + 7, y + d - 12, z, 14, 3, 2, ["#7068a0", "#48407c", "#342c5c"]); const [a, b] = P(x + 10, y + 10, z); kutu(g, a, b - 5, 1, 5, "#8c84b8"); elips(g, a + 1, b - 7, 4, 3, "#d8d8ec"); elips(g, a + 2, b - 7, 2, 2, "#8c8cac"); }],
  [50, 42, (g, P, r, x, y, z, w, d) => { const a = x + 8, b = y + 9, u = w - 16, v = d - 18; yuzey(g, P, a, b, z, u, v, "#2c7c64"); yuzey(g, P, a + 4, b + 4, z, u - 8, v - 8, "#3c9c7c"); [[a + 4, b + 4, u - 8, 0], [a + 4, b + v - 4, u - 8, 0], [a + 4, b + 4, 0, v - 8], [a + u - 4, b + 4, 0, v - 8], [a + 4, b + v / 2, u - 8, 0]].forEach(([p, q, i, j]) => cizgi(g, P(p, q, z), P(p + i, q + j, z), "#e8f8f0")); cizgi(g, P(a + u / 2, b + 2, z + 2), P(a + u / 2, b + v - 2, z + 2), "#ffffff"); cizgi(g, P(a + u / 2, b + 2, z), P(a + u / 2, b + v - 2, z), "#1c4c40"); }],
];
function cati(g, P, r, x, y, z, w, d, T) {
  if (w < 14 || d < 14) return;
  yuzey(g, P, x + 3, y + 3, z, w - 6, d - 6, koyult(T[0], 0.62), koyult(T[0], 0.52), 0.35); cizgi(g, P(x + 3, y + 3, z), P(x + w - 3, y + 3, z), S); cizgi(g, P(x + 3, y + 3, z), P(x + 3, y + d - 3, z), S);
  const uyan = CATI.filter(([a, b]) => a <= w && b <= d);
  if (uyan.length) sec(r, uyan)[2](g, P, r, x, y, z, w, d, T);
  if (r() < 0.35) { const [a, b] = P(x + w - 10, y + 10, z); kutu(g, a, b - 24, 1, 24, "#9c8cd8"); [8, 13, 18].forEach((i, k) => kutu(g, a - 4 + k, b - i - 4, 9 - 2 * k, 1, "#9c8cd8")); return [a, b - 25]; }
}

function egikCati(g, P, x, y, z, w, d, K, boyuna, duvar) {
  const rh = Math.max(4, Math.round((boyuna ? d : w) * 0.2)), a = P(x, y, z), b = P(x + w, y, z), c = P(x + w, y + d, z), e = P(x, y + d, z), m = boyuna ? P(x, y + d / 2, z + rh) : P(x + w / 2, y, z + rh), n = boyuna ? P(x + w, y + d / 2, z + rh) : P(x + w / 2, y + d, z + rh);
  if (boyuna) { cokgen(g, [a, b, n, m], K[2]); cokgen(g, [m, n, c, e], K[0]); cokgen(g, [b, n, c], duvar[1]); for (const t of [0.3, 0.6]) cizgi(g, [e[0] + (m[0] - e[0]) * t, e[1] + (m[1] - e[1]) * t], [c[0] + (n[0] - c[0]) * t, c[1] + (n[1] - c[1]) * t], K[1]); [[a, b], [b, n], [n, c], [c, e], [e, m], [m, a]].forEach(([p, q]) => cizgi(g, p, q, S)); kutu(g, (b[0] + c[0]) / 2 - 1, (b[1] + c[1]) / 2 - rh / 2, 2, 2, "#ffc848"); }
  else { cokgen(g, [a, m, n, e], K[2]); cokgen(g, [m, b, c, n], K[1]); cokgen(g, [e, n, c], duvar[0]); for (const t of [0.35, 0.7]) cizgi(g, [m[0] + (b[0] - m[0]) * t, m[1] + (b[1] - m[1]) * t], [n[0] + (c[0] - n[0]) * t, n[1] + (c[1] - n[1]) * t], K[2]); [[a, m], [m, b], [b, c], [c, n], [n, e], [e, a]].forEach(([p, q]) => cizgi(g, p, q, S)); kutu(g, (e[0] + c[0]) / 2 - 1, (e[1] + c[1]) / 2 - rh / 2, 2, 2, "#ffc848"); }
  cizgi(g, m, n, karis(K[0], "#ffffff", 0.4));
  return rh;
}

export function sehir(sahne, kural, on) {
  const { zg: g, P, W, H } = sahne, l = [], N = Math.ceil((W + H) / A) + 1;
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) l.push([i * A - 18, j * A - 6]);
  l.sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach(([x, y]) => {
    const [px, py] = P(x, y);
    if (px < -80 || px > W + 80 || py < -40) return;
    const r = zar(Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ 834927910), k = kural(x, y, r);
    if (!k || !k.on !== !on) return;
    const D = k.d || I, h = Math.round(k.h || 0), T = sec(r, TON), oran = 0.24 + r() * 0.3, tip = sec(r, [0, 0, 1, 1, 1, 2, 2, 3, 3, 4, 5, 6]), acik = karis(T[0], "#ffffff", 0.35);
    if (py - h * 1.3 - 40 > H + 70) return;
    const fener = (p) => { if (p) sahne.fener.push([...p, r() * 3000]); };
    const sis = (X, Y, w, d, hk) => { g.globalAlpha = 0.16; for (let i = 0; i < 3; i++) { duvarX(g, P, X, w, Y + d, 0, Math.min(hk, 7 + i * 8), "#e060c0"); duvarY(g, P, Y, d, X + w, 0, Math.min(hk, 7 + i * 8), "#8048d0"); } g.globalAlpha = 1; };
    const kat = (X, Y, z, w, d, hk, t = tip, R = T) => { blok(g, P, X, Y, z, w, d, hk, R, karis(R[0], "#ffffff", 0.35)); cephe(g, P, r, H, X, Y, z, w, d, hk, R, t, oran); if (!z) sis(X, Y, w, d, hk); };
    const direk = (X, Y, z, boy) => { const [a, b] = P(X, Y, z); kutu(g, a, b - boy, 1, boy, "#9c8cd8"); kutu(g, a - 1, b - Math.round(boy * 0.5), 3, 1, "#9c8cd8"); kutu(g, a - 2, b - Math.round(boy * 0.25), 5, 1, "#9c8cd8"); fener([a, b - boy - 1]); };
    const taban = (R, parlak) => blok(g, P, x, y, 0, I, D, 2, R, parlak);
    const ev = (X, Y, w, d, hk, R, K, boyuna) => { blok(g, P, X, Y, 0, w, d, hk, R, null); for (const i of dizi(w, 9, 4)) duvarX(g, P, X + i, 4, Y + d, Math.max(2, hk - 8), 5, r() < 0.55 ? "#ffc848" : karis(R[1], "#000000", 0.4)); for (const j of dizi(d, 9, 4)) duvarY(g, P, Y + j, 4, X + w, Math.max(2, hk - 8), 5, r() < 0.4 ? "#d89828" : karis(R[2], "#000000", 0.4)); const rh = egikCati(g, P, X, Y, hk, w, d, K, boyuna, [karis(R[1], "#ffffff", 0.08), karis(R[2], "#ffffff", 0.08)]); if (r() < 0.6) blok(g, P, X + w * 0.25, Y + d * 0.2, hk + rh * 0.4, 3, 3, rh * 0.6 + 4, ["#8c6c7c", "#5c4454", "#3c2c3c"]); };
    for (let i = 6; i < D; i += 14) yuzey(g, P, x + I + 10, y + i, 0, 1, 6, "#2c2a4c"); if (D === I) for (let i = 6; i < I; i += 14) yuzey(g, P, x + i, y + I + 10, 0, 6, 1, "#2c2a4c");
    for (let i = 0; i < A; i += 6) { const a = P(x + I + 8, y + i), b = P(x + i, y + I + 8); if (i < D && r() < 0.4) kutu(g, a[0], a[1], 2, 1, r() < 0.5 ? "#ff5038" : "#ffd890"); if (D === I && r() < 0.4) kutu(g, b[0], b[1], 2, 1, r() < 0.5 ? "#ff8a3c" : "#fff0c0"); }

    const B = {
      kutu() { const e = D === I && r() < 0.15 ? 6 : 0; kat(x + e, y + e, 0, I - 2 * e, D - 2 * e, h); fener(cati(g, P, r, x + e, y + e, h, I - 2 * e, D - 2 * e, T)); if (!e && D === I) sahne.kuleler.push(P(x, y, h)); if (r() < 0.12 && h > 34) { const c = neon(sec(r, ["HOTEL", "BAR", "CINEMA", "TAXI", "TEA", "VINYL", "BOOKS"]), sec(r, ["#ff48c8", "#40f0e0", "#ff8a3c", "#ffd820"]), 1); if (c.width < I - 2 * e - 4) yapistir(g, P, c, "x", x + e + 2, y + D - e, h - 5); } },
      kademe() {
        const n = h > 110 ? 3 : 2, pay = n === 3 ? [0.5, 0.3, 0.2] : [0.62, 0.38]; let z = 0, e = 0, f = 0;
        for (let i = 0; i < n; i++) { e = i * 7; f = D === I ? e : i * 3; const hk = Math.round(h * pay[i]); kat(x + e, y + f, z, I - 2 * e, D - 2 * f, hk); z += hk; if (!i && D === I) sahne.kuleler.push(P(x, y, z)); }
        const p = cati(g, P, r, x + e, y + f, z, I - 2 * e, D - 2 * f, T);
        if (n === 3) direk(x + I / 2, y + D / 2, z, 20); else fener(p);
      },
      ikiz() {
        const hp = 12 + Math.round(r() * 8), yan = r() < 0.5, h2 = Math.round(h * (0.62 + r() * 0.25)), ilk = r() < 0.5, R = r() < 0.5 ? T : sec(r, TON);
        kat(x, y, 0, I, I, hp, 2);
        [[yan ? [x + 4, y + 7, 22, 44] : [x + 7, y + 4, 44, 22], ilk ? h : h2, T], [yan ? [x + 32, y + 7, 22, 44] : [x + 7, y + 32, 44, 22], ilk ? h2 : h, R]].forEach(([[X, Y, w, d], hk, Q]) => { kat(X, Y, hp, w, d, hk - hp, tip, Q); fener(cati(g, P, r, X, Y, hk, w, d, Q)); });
      },
      yuvarlak() {
        const hp = 10 + Math.round(r() * 6), rs = 33, hk = h - hp, np = 13, [cx, cy] = P(x + I / 2, y + I / 2, hp), e = (i, q = rs) => Math.round(Math.sqrt(Math.max(0, 1 - (i / (q + 0.3)) ** 2)) * q * 0.5);
        kat(x, y, 0, I, I, hp, 2);
        const ton = (i) => { const o = (i + rs) / (2 * rs); return o < 0.1 ? karis(T[1], "#000000", 0.22) : o < 0.48 ? karis(T[1], "#ffffff", 0.07) : o < 0.76 ? karis(T[1], T[2], 0.6) : T[2]; };
        for (let i = -rs; i <= rs; i++) { kutu(g, cx + i, cy - hk, 1, hk + e(i), ton(i)); kutu(g, cx + i, cy + e(i), 1, 1, S); }
        for (let z = hk - 11; z > 3; z -= 8) { const yanik = Array.from({ length: np }, () => r() < oran); for (let i = 2 - rs; i <= rs - 2; i++) { const p = (j) => Math.min(np - 1, Math.floor((Math.asin(j / rs) / Math.PI + 0.5) * np)), q = p(i); if (p(i + 1) !== q) continue; kutu(g, cx + i, cy + e(i) - z - 5, 1, 5, yanik[q] ? (i < 0 ? "#ffc848" : "#d89828") : karis(ton(i), "#000000", 0.38)); } }
        for (let i = -rs; i <= rs; i++) { kutu(g, cx + i, cy - hk - e(i) - 1, 1, 2 * e(i) + 2, S); kutu(g, cx + i, cy - hk - e(i), 1, 2 * e(i) + 1, T[0]); kutu(g, cx + i, cy - hk + e(i), 1, 1, acik); }
        for (let i = 5 - rs; i <= rs - 5; i++) { const q = e(i, rs - 5); kutu(g, cx + i, cy - hk - q, 1, 2 * q + 1, koyult(T[0], 0.6)); }
        kutu(g, cx - rs - 1, cy - hk, 1, hk + 1, S); kutu(g, cx + rs + 1, cy - hk, 1, hk + 1, S);
        if (r() < 0.5) { elips(g, cx, cy - hk, 14, 7, "#ffd040"); elips(g, cx, cy - hk, 12, 6, "#34324e"); kutu(g, cx - 3, cy - hk - 2, 1, 5, "#ffffff"); kutu(g, cx + 3, cy - hk - 2, 1, 5, "#ffffff"); kutu(g, cx - 2, cy - hk, 5, 1, "#ffffff"); } else { silindir(g, cx, cy - hk, 6, 5, CELIK, "#b8b0e0"); direk(x + I / 2, y + I / 2, h + 5, 22); }
      },
      kanatli() {
        const sag = r() < 0.5, hw = Math.round(h * (0.28 + r() * 0.22)), X = sag ? x + 28 : x;
        kat(x, y, 0, I, 30, h); fener(cati(g, P, r, x, y, h, I, 30, T));
        kat(X, y + 30, 0, 30, 28, hw, sec(r, [1, 2, 6])); cati(g, P, r, X, y + 30, hw, 30, 28, T);
      },
      sivri() {
        const w = 32, X = x + 13, Y = y + 13, hk = Math.round(h * 1.1), t = sec(r, [3, 4, 4, 1]);
        taban(["#4c4a68", "#34324e", "#24223a"], "#6c6a8c");
        [[5, 6], [50, 8], [6, 50]].forEach(([a, b], n) => agac(g, ...P(x + a, y + b, 2), n + x, 5));
        kat(X, Y, 2, w, w, hk, t); sis(X, Y, w, w, hk);
        let z = 2 + hk; for (let i = 1; i <= 3; i++) { blok(g, P, X + i * 4, Y + i * 4, z, w - i * 8, w - i * 8, 5, T, acik); z += 5; }
        direk(X + w / 2, Y + w / 2, z, 18); agac(g, ...P(x + 52, y + 52, 2), x + 3, 5);
      },
      hangar() { const hk = Math.min(h, 30), K = sec(r, KIREMIT), R = TON[7]; blok(g, P, x, y, 0, I, D, hk, R, null); cephe(g, P, r, H, x, y, 0, I, D, hk + 3, R, 5, oran); sis(x, y, I, D, hk); egikCati(g, P, x, y, hk, I, D, K, D < I || r() < 0.5, [karis(R[1], "#ffffff", 0.08), karis(R[2], "#ffffff", 0.08)]); },
      mahalle() { for (const [a, b] of D === I ? [[2, 2], [31, 2], [2, 31], [31, 31]] : [[2, 4], [31, 4]]) { if (r() < 0.14) { agac(g, ...P(x + a + 8, y + b + 10, 0), a + b + x, 6); agac(g, ...P(x + a + 17, y + b + 17, 0), a + x, 5); continue; } ev(x + a, y + b, 25, 25, 8 + Math.round(r() * Math.min(10, h)), sec(r, TON), sec(r, KIREMIT), r() < 0.5); } },
      insaat() {
        const X = x + 6, Y = y + 6, w = I - 12, d = D - 12, n = Math.max(2, Math.floor(h / 11)), zt = n * 11, zv = zt + 28, [a, b] = P(x + 3, y + 3, 0), Dx = duvarda(g, P, "x", Y + d), Dy = duvarda(g, P, "y", X + w);
        for (let q = 0; q < zv; q++) { kutu(g, a - 1, b - q, 1, 1, "#b07818"); kutu(g, a + 1, b - q, 1, 1, "#ffc820"); if (q % 4 === 0) kutu(g, a - 1, b - q, 3, 1, "#ffc820"); else if (q % 4 === 2) kutu(g, a, b - q, 1, 1, "#b07818"); }
        blok(g, P, X, Y, 0, w, d, zt, [BETON[0], "#16142a", "#100e20"], "#b8b6d0");
        for (let i = 0; i <= n; i++) { Dx(X, w, i * 11 - (i ? 2 : 0), 2, BETON[1]); Dy(Y, d, i * 11 - (i ? 2 : 0), 2, BETON[2]); }
        for (let i = 0; i <= w; i += 15) Dx(X + Math.min(i, w - 2), 2, 0, zt, BETON[1]); for (let j = 0; j <= d; j += 14) Dy(Y + Math.min(j, d - 2), 2, 0, zt, BETON[2]);
        for (let i = 0; i < n; i++) { if (r() < 0.35) { g.globalAlpha = 0.6; Dx(X + 2, w - 4, i * 11 + 2, 7, "#ff8a3c"); g.globalAlpha = 1; } if (r() < 0.5) Dx(X + 4 + Math.floor(r() * (w - 12)), 2, i * 11 + 4, 2, "#fff0a8"); if (r() < 0.4) Dy(Y + 4 + Math.floor(r() * (d - 12)), 2, i * 11 + 4, 2, "#d89828"); }
        for (let i = 2; i < w; i += 15) for (let j = 2; j < d; j += 14) { const [p, q] = P(X + i, Y + j, zt); kutu(g, p, q - 6, 1, 6, "#c06848"); }
        blok(g, P, X + w - 16, Y + 4, zt, 10, 8, 4, ["#c8b090", "#8c7458", "#5c4c3c"]);
        const u = P(x + 3, y + 3, zv), v = P(x + 55, y + 3, zv), t = P(x - 13, y + 3, zv);
        [0, 3].forEach((o) => cizgi(g, [t[0], t[1] + o], [v[0], v[1] + o], o ? "#b07818" : "#ffc820")); for (let i = 0; i <= 1; i += 0.125) kutu(g, u[0] + (v[0] - u[0]) * i, u[1] + (v[1] - u[1]) * i, 1, 4, "#ffc820");
        kutu(g, t[0] - 1, t[1], 5, 5, "#48405c"); kutu(g, u[0] - 2, u[1] - 1, 5, 5, "#e8e8f8"); kutu(g, u[0] - 1, u[1], 3, 2, "#58d8f0"); cizgi(g, u, [u[0], u[1] - 7], "#ffc820"); cizgi(g, [u[0], u[1] - 7], v, "#b07818");
        const c = P(x + 36, y + 3, zv - 3); kutu(g, c[0], c[1], 1, 18, "#c8c8dc"); kutu(g, c[0] - 1, c[1] + 18, 3, 2, "#ffc820"); fener([u[0], u[1] - 8]);
      },
      otopark() {
        const n = Math.max(2, Math.floor(h / 9)), hk = n * 9 + 3, Dx = duvarda(g, P, "x", y + D), Dy = duvarda(g, P, "y", x + I);
        blok(g, P, x, y, 0, I, D, hk, BETON, "#b8b6d0"); sis(x, y, I, D, hk);
        for (let i = 0; i < n; i++) { Dx(x + 2, I - 4, i * 9 + 4, 5, "#14122a"); Dy(y + 2, D - 4, i * 9 + 4, 5, "#0c0a1e"); for (let j = 4; j < I - 10; j += 9) if (r() < 0.55) Dx(x + j, 6, i * 9 + 4, 2, sec(r, ARABA)); for (let j = 4; j < D - 10; j += 9) if (r() < 0.4) Dy(y + j, 6, i * 9 + 4, 2, koyult(sec(r, ARABA), 0.7)); for (let j = 11; j < I - 4; j += 12) Dx(x + j, 1, i * 9 + 4, 5, BETON[1]); if (r() < 0.5) Dx(x + 3, I - 6, i * 9 + 8, 1, "#ffe890"); }
        yuzey(g, P, x + 3, y + 3, hk, I - 6, D - 6, ASFALT[0], ASFALT[1], 0.3);
        for (let i = 6; i < I - 6; i += 8) { cizgi(g, P(x + i, y + 4, hk), P(x + i, y + 16, hk), "#a8a4c0"); if (r() < 0.55 && i + 8 < I - 6) araba(g, P, x + i + 1, y + 5, hk, sec(r, ARABA)); }
        if (D === I) for (let i = 6; i < I - 6; i += 8) { cizgi(g, P(x + i, y + D - 17, hk), P(x + i, y + D - 5, hk), "#a8a4c0"); if (r() < 0.45 && i + 8 < I - 6) araba(g, P, x + i + 1, y + D - 17, hk, sec(r, ARABA)); }
        const [a, b] = P(x + 5, y + D, hk - 4); kutu(g, a - 1, b - 1, 9, 8, S); kutu(g, a, b, 7, 6, "#3868e0"); kutu(g, a + 2, b + 1, 1, 4, "#ffffff"); kutu(g, a + 3, b + 1, 2, 1, "#ffffff"); kutu(g, a + 4, b + 2, 1, 1, "#ffffff"); kutu(g, a + 3, b + 3, 1, 1, "#ffffff");
      },
      fabrika() {
        const hk = Math.min(h, 18), R = sec(r, [TON[6], TON[7], TON[4]]), u = 19;
        blok(g, P, x, y, 0, I, D, hk, R, karis(R[0], "#ffffff", 0.3)); cephe(g, P, r, H, x, y, 0, I, D, hk, R, 2, oran); sis(x, y, I, D, hk);
        [10, D - 14].forEach((j) => { const [a, b] = P(x + 9, y + j, hk); silindir(g, a, b, 3, 30, ["#c8b8c8", "#8c7890", "#5c4c64"], "#3c3040"); kutu(g, a - 3, b - 26, 7, 2, "#e84038"); kutu(g, a - 3, b - 20, 7, 2, "#e8e8f8"); kutu(g, a - 4, b - 31, 1, 31, S); kutu(g, a + 4, b - 31, 1, 31, S); fener([a, b - 33]); });
        for (let i = 0; i < 2; i++) { const X = x + 18 + i * u, w = u, p = P(X, y + 2, hk), q = P(X + w, y + 2, hk + 7), s = P(X + w, y + D - 2, hk + 7), t = P(X, y + D - 2, hk), v = P(X + w, y + D - 2, hk), o = P(X + w, y + 2, hk); cokgen(g, [p, q, s, t], "#6c6a8c", "#5c5a7c", 0.4); cokgen(g, [t, s, v], R[1]); cokgen(g, [[q[0] + 1, q[1]], [s[0] + 1, s[1]], [v[0] + 1, v[1]], [o[0] + 1, o[1]]], "#d8c088", "#b09058", 0.45); for (const m of [0.25, 0.5, 0.75]) cizgi(g, [q[0] + (s[0] - q[0]) * m, q[1] + (s[1] - q[1]) * m], [o[0] + (v[0] - o[0]) * m, o[1] + (v[1] - o[1]) * m], "#6c5838"); [[p, q], [q, s], [s, t], [t, p], [s, v], [q, o], [o, v]].forEach(([c, e]) => cizgi(g, c, e, S)); }
      },
      park() {
        taban(["#2c6444", "#1c4430", "#143424"], "#4c9c64"); yuzey(g, P, x + 1, y + 1, 2, I - 2, I - 2, "#2c6444", "#347450", 0.4);
        const tur = r(), [a, b] = P(x + 29, y + 29, 2), yol = (X, Y, w, d) => yuzey(g, P, X, Y, 2, w, d, "#8c88a8", "#7c7898", 0.4);
        if (tur < 0.4) { yol(x + 26, y + 1, 6, I - 2); yol(x + 1, y + 26, I - 2, 6); elips(g, a, b, 11, 5, "#b8b8d0"); elips(g, a, b, 9, 4, "#38b8e0"); elips(g, a - 2, b - 1, 4, 1, "#a0f0ff"); kutu(g, a, b - 7, 1, 7, "#c8f4ff"); kutu(g, a - 1, b - 4, 3, 1, "#c8f4ff"); }
        else if (tur < 0.75) { yol(x + 1, y + 46, I - 2, 5); elips(g, a - 3, b - 2, 19, 9, "#1c4430"); elips(g, a - 3, b - 2, 18, 8, "#2880b8"); elips(g, a - 8, b - 4, 7, 2, "#68c8f0"); [[4, 2], [-12, 1], [2, -5]].forEach(([i, j]) => { kutu(g, a + i, b + j, 3, 1, "#58c070"); kutu(g, a + i + 1, b + j - 1, 1, 1, "#ff80b8"); }); }
        else { yol(x + 1, y + 46, I - 2, 5); yuzey(g, P, x + 14, y + 14, 2, 30, 26, "#c8a870", "#b89860", 0.4); blok(g, P, x + 18, y + 18, 2, 5, 5, 8, ["#ffc820", "#b07818", "#7c5410"]); cokgen(g, [P(x + 23, y + 18, 10), P(x + 35, y + 18, 2), P(x + 35, y + 23, 2), P(x + 23, y + 23, 10)], "#e84038"); const u = P(x + 22, y + 34, 11), v = P(x + 38, y + 34, 11); kutu(g, u[0], u[1], 1, 9, "#58a0ff"); kutu(g, v[0], v[1], 1, 9, "#58a0ff"); cizgi(g, u, v, "#58a0ff"); for (const m of [0.35, 0.7]) { const p = Math.round(u[0] + (v[0] - u[0]) * m), q = Math.round(u[1] + (v[1] - u[1]) * m); kutu(g, p, q, 1, 6, "#c8c8dc"); kutu(g, p - 1, q + 6, 3, 1, "#ff8a3c"); } }
        [[9, 9], [46, 10], [10, 46], [47, 47], [40, 20], [18, 40]].forEach(([i, j], n) => { if (r() < 0.8) agac(g, ...P(x + i, y + j, 2), n + x + y, 5 + (n % 3)); });
        [[22, 20], [36, 38]].forEach(([i, j]) => { const [p, q] = P(x + i, y + j, 2); kutu(g, p - 2, q - 2, 5, 1, "#c89060"); kutu(g, p - 2, q - 1, 1, 2, "#5c3820"); kutu(g, p + 2, q - 1, 1, 2, "#5c3820"); });
        [[24, 36], [36, 22]].forEach(([i, j]) => { const [p, q] = P(x + i, y + j, 2); kutu(g, p, q - 8, 1, 8, "#48405c"); kutu(g, p - 1, q - 10, 3, 2, "#fff0a8"); });
      },
      otoparkArsa() {
        taban(ASFALT, "#5c5a78");
        for (const j of [4, I - 17]) for (let i = 5; i < I - 6; i += 8) { cizgi(g, P(x + i, y + j, 2), P(x + i, y + j + 12, 2), "#a8a4c0"); if (r() < 0.6 && i + 8 < I - 4) araba(g, P, x + i + 1, y + j + 1, 2, sec(r, ARABA)); }
        for (let i = 8; i < I - 10; i += 12) yuzey(g, P, x + i, y + 28, 2, 6, 1, "#ffd040");
        blok(g, P, x + I - 11, y + 23, 2, 8, 9, 8, ["#e8e8f8", "#a0a0c0", "#6c6c90"], "#ffffff"); duvarX(g, P, x + I - 9, 4, y + 32, 5, 3, "#ffc848");
        const [a, b] = P(x + 4, y + 30, 2); kutu(g, a, b - 12, 1, 12, "#48405c"); kutu(g, a - 1, b - 14, 4, 2, "#fff0a8");
      },
      saha() {
        const renk = sec(r, [["#a85438", "#346898"], ["#348c6c", "#286c58"], ["#505cb0", "#a84c70"]]), a = x + 6, b = y + 11, u = I - 12, v = I - 22;
        taban(["#3c3a55", "#2a2840", "#1e1c30"], "#5c5a78"); yuzey(g, P, a, b, 2, u, v, renk[0]); yuzey(g, P, a, b + v / 2 - 7, 2, 11, 14, renk[1]); yuzey(g, P, a + u - 11, b + v / 2 - 7, 2, 11, 14, renk[1]);
        [[a, b, u, 0], [a, b + v, u, 0], [a, b, 0, v], [a + u, b, 0, v], [a + u / 2, b, 0, v]].forEach(([p, q, i, j]) => cizgi(g, P(p, q, 2), P(p + i, q + j, 2), "#f0f0ff"));
        const [c, e] = P(a + u / 2, b + v / 2, 2); for (let t = 0; t < 6.3; t += 0.25) kutu(g, c + Math.cos(t) * 9, e + Math.sin(t) * 4.5, 1, 1, "#f0f0ff");
        [[a + 1, 1], [a + u - 1, -1]].forEach(([p, yon]) => { const [i, j] = P(p, b + v / 2, 2); kutu(g, i, j - 11, 1, 11, "#9c98b8"); kutu(g, i - 1, j - 15, 3, 5, "#f0f0ff"); kutu(g, i + yon, j - 11, 2, 1, "#ff8a3c"); });
        [[x + 3, y + 3], [x + I - 3, y + 3]].forEach(([p, q]) => { const [i, j] = P(p, q, 2); kutu(g, i, j - 13, 1, 13, "#48405c"); kutu(g, i - 2, j - 15, 5, 2, "#fff8d0"); });
      },
      meydan() {
        const Z = r() < 0.5 ? ["#7c6c88", "#4c4058", "#342c40"] : ["#6c6a8c", "#44425c", "#302e48"], [a, b] = P(x + 29, y + 29, 2);
        taban(Z, karis(Z[0], "#ffffff", 0.3));
        for (let i = 8; i < I; i += 8) { cizgi(g, P(x + i, y + 1, 2), P(x + i, y + I - 1, 2), koyult(Z[0], 0.85)); cizgi(g, P(x + 1, y + i, 2), P(x + I - 1, y + i, 2), koyult(Z[0], 0.85)); }
        if (r() < 0.5) { blok(g, P, x + 22, y + 22, 2, 14, 14, 4, ["#c8c8dc", "#8c8cac", "#5c5c80"], "#ffffff"); blok(g, P, x + 26, y + 26, 6, 6, 6, 16, ["#d8c078", "#a08040", "#6c5428"], "#fff0b0"); blok(g, P, x + 28, y + 28, 22, 2, 2, 4, ["#fff0b0", "#d8c078", "#a08040"]); }
        else { elips(g, a, b + 1, 15, 7, S); silindir(g, a, b, 13, 3, ["#c8c8dc", "#8c8cac", "#5c5c80"], "#b8b8d0", "#38b8e0"); elips(g, a - 3, b - 4, 4, 1, "#a0f0ff"); silindir(g, a, b - 3, 3, 5, ["#c8c8dc", "#8c8cac", "#5c5c80"], "#d8d8ec"); kutu(g, a, b - 15, 1, 7, "#c8f4ff"); kutu(g, a - 2, b - 12, 5, 1, "#c8f4ff"); kutu(g, a - 3, b - 10, 1, 3, "#c8f4ff"); kutu(g, a + 3, b - 10, 1, 3, "#c8f4ff"); }
        [[7, 7], [50, 7], [7, 50], [50, 50]].forEach(([i, j], n) => { blok(g, P, x + i - 3, y + j - 3, 2, 7, 7, 3, ["#8c6c58", "#5c4438", "#3c2c28"]); const [p, q] = P(x + i, y + j, 5); kure(g, p, q - 3, 4, 3, YESIL, n + x, 0.6); });
        [[29, 8], [8, 29]].forEach(([i, j]) => { const [p, q] = P(x + i, y + j, 2); kutu(g, p, q - 10, 1, 10, "#48405c"); kutu(g, p - 1, q - 12, 3, 2, "#fff0a8"); });
      },
      pazar() {
        taban(["#4c4a68", "#34324e", "#24223a"], "#6c6a8c");
        for (const j of [6, 34]) for (let i = 5; i < I - 14; i += 17) { const renk = sec(r, [["#e84038", "#f8f0e0"], ["#40a8d8", "#f8f0e0"], ["#ffc820", "#ff8a3c"], ["#58c070", "#f8f0e0"]]); blok(g, P, x + i, y + j + 6, 2, 13, 9, 4, ["#c89060", "#8c5c38", "#603c24"]); for (let n = 0; n < 4; n++) { const [p, q] = P(x + i + 2 + n * 3, y + j + 15, 5); kutu(g, p, q - 1, 2, 2, sec(r, ["#ff5038", "#ffd040", "#58c070", "#ff80b8"])); } [[0, 3], [13, 3], [0, 15], [13, 15]].forEach(([p, q]) => { const [c, e] = P(x + i + p, y + j + q, 2); kutu(g, c, e - 9, 1, 9, "#d8d8e8"); }); blok(g, P, x + i - 1, y + j + 2, 11, 15, 14, 2, [renk[0], koyult(renk[0], 0.7), koyult(renk[0], 0.5)]); for (let n = 2; n < 15; n += 5) yuzey(g, P, x + i - 1 + n, y + j + 2, 13, 2, 14, renk[1]); }
        const u = P(x + 3, y + 30, 14), v = P(x + I - 3, y + 30, 14); for (let t = 0; t <= 1; t += 0.07) kutu(g, u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t + Math.sin(t * Math.PI) * 3, 1, 1, "#ffe890");
      },
    };
    const dar = D < I, say = (o) => Object.entries(o).flatMap(([ad, n]) => Array(n).fill(ad));
    const bicim = sec(r, say(k.arsa ? { park: 4, otoparkArsa: 2, meydan: 2, saha: 1, pazar: 1 }
      : k.alcak ? (dar ? { kutu: 1, mahalle: 1, hangar: 1 } : h < 16 ? { kutu: 2, mahalle: 2, hangar: 1, otoparkArsa: 1, pazar: 1, park: 1 } : { kutu: 5, mahalle: 3, hangar: 2, otopark: 2, kanatli: 2, fabrika: 1, park: 2, meydan: 1, otoparkArsa: 1, pazar: 1 })
      : dar ? { kutu: 2, kademe: 1, otopark: 1 }
      : h < 70 ? { kutu: 4, kademe: 2, kanatli: 2, otopark: 1, ikiz: 1 } : { kutu: 9, kademe: 5, ikiz: 3, sivri: 3, kanatli: 3, yuvarlak: 1, insaat: 1 }));
    B[bicim]();
  });
}
