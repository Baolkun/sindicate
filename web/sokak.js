import { S, tuval, kutu, cokgen, cizgi, blok, yuzey, duvarX, duvarY, yapistir, kasali, neon, zar, isik, kure, silindir, karis, resim, izdusum, kisi, konturlu, disk3, esik } from "./cizim.js";
import { Esya, uc, nokta, METAL, KOYU } from "./esyalar.js";
import { koyult, gorunus } from "./kisi.js";
import { genislik, yaz } from "./yazi.js";
import { dukkanIci, berberDiregi } from "./dukkan.js";

export const duvarda = (g, P, eksen, sabit) => (eksen === "x" ? (b, u, z, h, r, r2, o) => duvarX(g, P, b, u, sabit, z, h, r, r2, o) : (b, u, z, h, r, r2, o) => duvarY(g, P, b, u, sabit, z, h, r, r2, o));
const KEDI = (k) => ["h...h....", "hhhhh....", "hyhyh" + (k ? "..h." : "...h"), "hhphh..h.", ".hhhh..h.", ".hhhhh.h.", ".hhhhhhh.", ".hwhwhh.."];

export class Sokak extends Esya {
  camDuvar(eksen, bas, uz, sabit, z, h, renk, parca) {
    const n = Math.max(1, Math.round(uz / 29)), a = uz / n;
    const ciz = (g, i) => {
      const D = duvarda(g, this.P, eksen, sabit), b = bas + i * a, k = karis(renk, "#141028", 0.55);
      g.globalAlpha = 0.42; D(b, a, z, h, koyult(renk, 0.2)); g.globalAlpha = 0.1; D(b, a, z, h * 0.55, renk);
      g.globalAlpha = 0.16; for (let j = 0; j < 3; j++) D(b + a * 0.25 + j * 3, 2, z + 13 + j * 4, h - 26, "#ffffff"); g.globalAlpha = 1;
      D(b, a, z, 11, koyult(renk, 0.3)); D(b + 2, a - 4, z + 2, 6, koyult(renk, 0.42)); D(b + 2, a - 4, z + 7, 1, koyult(renk, 0.62)); D(b, a, z, 1, "#0a0816"); D(b, a, z + 10, 1, k); D(b, a, z + 11, 1, "#0a0816");
      D(b, 2, z + 11, h - 11, k); D(b, 1, z + 11, h - 11, karis(renk, "#ffffff", 0.25)); D(b, a, z + h * 0.68, 1, k);
      D(b, a, z + h - 4, 4, "#6c6c80"); D(b, a, z + h - 1, 1, "#f4f4fc"); D(b, a, z + h - 5, 1, "#12101e"); D(b + 4, a - 8, z + h - 3, 1, renk);
      if (i === n - 1) D(bas + uz - 2, 2, z, h, karis(renk, "#141028", 0.45));
    };
    for (let i = 0; i < n; i++) if (parca) { const b = bas + i * a; this.esya(...(eksen === "x" ? [b, sabit, z, a, 1] : [sabit, b, z, 1, a]), h, (g) => ciz(g, i), { golge: 0, one: -2 }); } else ciz(this.zg, i);
  }

  cephe(x, y, w, d, h, T, r) {
    const g = this.zg, P = this.P;
    blok(g, P, x, y, 0, w, d, h, [T.ust, T.on, T.yan], null);
    [["x", x, w, y + d, T.on], ["y", y, d, x + w, T.yan]].forEach(([e, b, u, s, renk]) => {
      const D = duvarda(g, P, e, s), a1 = karis(renk, "#000000", 0.25), a2 = karis(renk, "#ffffff", 0.1);
      for (let z = 5; z < h - 6; z += 3) for (let i = (z % 2) * 4; i < u - 5; i += 8) if (r() < 0.55) D(b + i, 6, z, 1, r() < 0.5 ? a1 : a2);
      D(b, u, 0, 5, karis(renk, "#8888a0", 0.35)); D(b, u, 4, 1, karis(renk, "#c0c0d8", 0.4));
      D(b, u, h - 5, 5, "#74748a"); D(b, u, h - 1, 1, "#f0f0fc"); D(b, u, h - 6, 1, S); for (let i = 3; i < u; i += 12) D(b + i, 1, h - 5, 4, "#50506a");
    });
    const [a, b] = [P(x + w, y + d, 0), P(x + w, y + d, h)]; cizgi(g, a, b, "#b0a8c8");
  }

  pencere(eksen, b, sabit, z, w, h, r, ek) {
    const D = duvarda(this.zg, this.P, eksen, sabit), yanik = r() < 0.72, s = r(), I = yanik ? (s < 0.5 ? ["#ffc850", "#ffeaa0", "#b87420"] : s < 0.75 ? ["#58d0d8", "#b8fff8", "#207078"] : ["#ff80b8", "#ffd0e4", "#8c2c60"]) : ["#1c2444", "#2c3a64", "#10162c"];
    D(b - 1, w + 2, z - 1, h + 2, S); D(b, w, z, h, I[0]); D(b, w, z + h * 0.6, h * 0.4, I[1], I[0], 0.5); D(b, w, z, h * 0.25, I[2]);
    if (yanik) { if (s < 0.3) { D(b + 2, 3, z, h * 0.6, "#4c2c1c"); D(b + 2, 3, z + h * 0.6, 3, "#4c2c1c"); } else if (s < 0.6) { D(b, 3, z, h, "#d05878"); D(b + w - 3, 3, z, h, "#d05878"); } else D(b, w, z + h - 4, 4, "#e8dcc0"); }
    D(b + w / 2 - 0.5, 1, z, h, "#2a2438"); D(b, w, z + h * 0.5, 1, "#2a2438"); D(b - 2, w + 4, z - 2, 2, "#a8a0bc");
    if (ek === "klima") { const e = eksen === "x"; blok(this.zg, this.P, e ? b + 2 : sabit, e ? sabit : b + 2, z - 9, e ? 10 : 5, e ? 5 : 10, 7, ["#e8e8f4", "#b0b0c4", "#8888a0"], "#ffffff"); }
    if (ek === "saksi") { const e = eksen === "x"; blok(this.zg, this.P, e ? b : sabit, e ? sabit : b, z - 4, e ? w : 4, e ? 4 : w, 4, uc("#b05838")); for (let i = 0; i < w; i += 2) { const p = e ? this.P(b + i, sabit + 3, z + 1) : this.P(sabit + 3, b + i, z + 1); kutu(this.zg, p[0], p[1] - (i % 4 ? 2 : 0), 2, 3, i % 4 ? "#38a048" : "#1c6c34"); if (i % 3 === 0) kutu(this.zg, p[0], p[1] - 2, 1, 1, ["#ff60a0", "#ffd840", "#ffffff"][i % 9 / 3]); } }
  }

  dukkan(eksen, b, w, sabit, h, ad, [ana, cizik, zemin], tur) {
    const g = this.zg, P = this.P, D = duvarda(g, P, eksen, sabit), e = eksen === "x", kepenk = tur === "tamir", acik = kepenk ? h - 3 : h - 5, ic = dukkanIci(tur, w, acik), [ox, oy] = e ? P(b, sabit) : P(sabit, b);
    D(b, w, 0, h + 1, S); D(b + 1, w - 2, 0, h, koyult(ana, 0.55)); D(b + 1, w - 2, acik + 1, h - acik - 1, koyult(ana, 0.75)); D(b, w, 0, 1, "#c8c0d8");
    D(b, 2, 0, h, ana); D(b + w - 2, 2, 0, h, ana); D(b, 1, 0, h, karis(ana, "#ffffff", 0.35)); D(b + w - 1, 1, 0, h, koyult(ana, 0.6)); D(b + 2, w - 4, 1, acik - 1, "#181020");
    this.canli.push({ s: P.derin(e ? b : sabit, e ? sabit : b) - 2, ciz: (k, t) => { const c = ic.kare(t); if (e) return k.drawImage(c, ox - ic.ox, oy - ic.oy); k.save(); k.translate(ox + ic.ox, oy - ic.oy); k.scale(-1, 1); k.drawImage(c, 0, 0); k.restore(); } });
    const orta = e ? [b + w / 2, sabit + 9, 0] : [sabit + 9, b + w / 2, 0]; this.isik(...orta, 44, karis(ana, "#ffb850", 0.7), 0.55);
    yuzey(g, P, ...(e ? [b + w / 2 - 9, sabit + 2, 0, 18, 6] : [sabit + 2, b + w / 2 - 9, 0, 6, 18]), koyult(ana, 0.45)); yuzey(g, P, ...(e ? [b + w / 2 - 8, sabit + 3, 0, 16, 4] : [sabit + 3, b + w / 2 - 8, 0, 4, 16]), koyult(ana, 0.7));
    const q = (u, v, z) => (e ? P(b + u, sabit + v, z) : P(sabit + v, b + u, z));
    if (kepenk) this.esya(b, sabit, h - 3, w, 2, 3, (k) => { blok(k, P, b, sabit, h - 2, w, 2, 2, ["#c8ccdc", "#8890a8", "#586078"], "#f0f4ff"); for (let i = 0; i < w - 3; i += 6) duvarX(k, P, b + i, 3, sabit + 2, h - 2, 1, i % 12 ? "#20202c" : "#ffd040"); }, { golge: 0, one: -5 });
    else this.esya(...(e ? [b, sabit, h - 8, w, 5] : [sabit, b, h - 8, 5, w]), 8, (k) => {
      const n = Math.round(w / 6), a = w / n;
      cokgen(k, [q(-1, 0, h), q(w + 1, 0, h), q(w + 1, 5, h - 3), q(-1, 5, h - 3)], S);
      for (let i = 0; i < n; i++) { const r = i % 2 ? cizik : ana; cokgen(k, [q(i * a, 0, h), q((i + 1) * a, 0, h), q((i + 1) * a, 4, h - 2), q(i * a, 4, h - 2)], r); cokgen(k, [q(i * a, 4, h - 2), q((i + 1) * a, 4, h - 2), q((i + 1) * a, 4, h - 5), q(i * a, 4, h - 5)], koyult(r, 0.75)); const [x, y] = q((i + 0.5) * a, 4, h - 5); kutu(k, x - 2, y, 3, 1, koyult(r, 0.6)); }
      cizgi(k, q(0, 4, h - 2), q(w, 4, h - 2), "#ffffff");
    }, { golge: 0, one: -5 });
    const m = Math.min(w, Math.max(genislik(ad) + 21, 46)), u = Math.round((w - m) / 2), bas = e ? b + u : b + w - u - 1, on = sabit + 4, c = tabelaYuzu(ad, m, ana, tur), T = (i, j) => (e ? P(bas + i, on, h + 17 - j) : P(on, bas - i, h + 17 - j));
    this.esya(...(e ? [b, sabit + 1, h, w, 4] : [sabit + 1, b, h, 4, w]), 20, (k) => {
      kasali(k, P, c, e ? "x" : "y", bas, on, h + 17, ana, 3, [0, 0]); let n = Math.round((m + 11 - genislik(ad)) / 2); for (const harf of ad) { const a = genislik(harf), [x, y] = T(n, 5), v = y + Math.round((e ? 0.25 : -0.25) * a); yaz(k, harf, x + 1, v + 1, S); yaz(k, harf, x, v, zemin); n += a + 1; }
      konturlu(k, (n) => [0.25, 0.75].forEach((o) => { const [x, y] = T(Math.round(m * o), 0), yon = e ? -1 : 1; kutu(n, x - yon * 2, y - 5, 1, 4, "#a0a0b8"); cizgi(n, [x - yon * 2, y - 5], [x + yon * 2, y - 4], "#c8c8d8"); kutu(n, x + yon * 2 - 1, y - 3, 4, 1, karis(ana, "#ffffff", 0.3)); kutu(n, x + yon * 2 - 1, y - 2, 4, 1, "#fff8d0"); }));
    }, { golge: 0, one: w * 0.25 + 4 });
    const ampul = []; for (let i = 2; i < m - 1; i += 4) ampul.push(T(i, 1)); for (let i = m - 3 - ((m - 5) % 4); i > 1; i -= 4) ampul.push(T(i, 15));
    this.canli.push({ s: this.sabit[this.sabit.length - 1].s + 0.1, ciz: (k, t) => { const n = Math.floor(t / 260); ampul.forEach(([x, y], i) => kutu(k, x, y, 1, 1, (i + n) % 3 ? "#ffd860" : "#ffffff")); } });
    if (tur === "berber") this.oynar(sabit + 3, b + w - 1, (k, t) => { const [x, y] = P(sabit + 3, b + w - 1, 9); berberDiregi(k, x, y, t); }, 1);
  }

  merdiven(x, w, y, z1, adim, uz) {
    for (let i = 0; i < adim; i++) { const h = (z1 * (adim - i - 0.5)) / adim, Y = y + (i * uz) / adim; this.esya(x, Y, 0, w, uz / adim, h, (g, P) => { blok(g, P, x, Y, 0, w, uz / adim, h, ["#d0d0e0", "#70708a", "#50506a"], "#ffffff"); duvarX(g, P, x + 2, w - 4, Y + uz / adim, h - 2, 1, "#ffd040"); }, { golge: 0, one: -4 }); }
    this.esya(x + w, y, 0, 1, uz, z1 + 12, (g, P) => { const u = P(x + w, y, z1 + 11), v = P(x + w, y + uz, 13); cizgi(g, u, v, "#e8e8f8"); cizgi(g, [u[0], u[1] + 1], [v[0], v[1] + 1], "#606078"); for (let i = 0; i <= 3; i++) cizgi(g, P(x + w, y + (uz * i) / 3, z1 * (1 - i / 3) + 11 + i * 0.6), P(x + w, y + (uz * i) / 3, z1 * (1 - i / 3)), "#a0a0b8"); }, { golge: 0, one: 2 });
  }

  lamba(x, y, yon = 1, afis) {
    const P = this.P, [a, b] = P(x, y), kol = (n, z) => (yon > 0 ? P(x + n, y, z) : yon < 0 ? P(x, y + n, z) : P(x, y, z)), [u, v] = kol(11, 0); this.isik(...(yon > 0 ? [x + 11, y] : yon < 0 ? [x, y + 11] : [x, y + 4]), 0, 46, "#e0a850", 0.55);
    this.esya(x - 2, y - 2, 0, 4, 4, 58, (g) => {
      g.globalAlpha = 0.1; for (let j = 0; j < 50; j++) kutu(g, u - 3 - j * 0.3, v - 51 + j, 7 + j * 0.6, 1, "#ffe8a8"); g.globalAlpha = 0.12; for (let j = 0; j < 50; j++) kutu(g, u - 2 - j * 0.14, v - 51 + j, 5 + j * 0.28, 1, "#fff4d0"); g.globalAlpha = 1;
      konturlu(g, (k) => {
        silindir(k, a, b, 3, 4, ["#8888a0", "#5c5c74", "#38384c"], "#a8a8c0"); silindir(k, a, b - 4, 2, 2, ["#8888a0", "#5c5c74", "#38384c"], "#a8a8c0"); kutu(k, a - 1, b - 55, 1, 50, "#a8a8c0"); kutu(k, a, b - 55, 1, 50, "#58586c"); for (const h of [24, 40]) { kutu(k, a - 2, b - h, 4, 2, "#8888a4"); kutu(k, a + 1, b - h, 1, 2, "#50506a"); }
        cizgi(k, [a, b - 55], kol(7, 55), "#a8a8c0"); cizgi(k, [a, b - 54], kol(7, 54), "#58586c");
        const B = (z, h, e, r) => (yon > 0 ? blok(k, P, x + 7 - e, y - 2 - e, z, 8 + 2 * e, 4 + 2 * e, h, r, null, null) : yon < 0 ? blok(k, P, x - 2 - e, y + 7 - e, z, 4 + 2 * e, 8 + 2 * e, h, r, null, null) : blok(k, P, x - 3 - e, y - 3 - e, z, 6 + 2 * e, 6 + 2 * e, h, r, null, null)); B(51, 1, 0, ["#fff8d0", "#fff8d0", "#ffe090"]); B(52, 2, 0.5, ["#9c9cb8", "#6c6c88", "#484860"]);
        if (afis) { blok(k, P, x - 9, y, 28, 8, 1, 12, uc("#e03860"), null, null); duvarX(k, P, x - 8, 6, y + 1, 36, 1, "#ffffff"); duvarX(k, P, x - 7, 4, y + 1, 30, 4, "#ffd040"); }
      });
    }, { pay: 24 });
  }
  cop(x, y) { this.esya(x, y, 0, 18, 12, 16, (q, P) => konturlu(q, (g) => { const [a, b] = P(x + 5, y + 6); silindir(g, a, b, 6, 13, ["#a8b8c0", "#6c7c88", "#404c58"], "#c8d8e0", "#1c2028"); for (let i = -4; i < 6; i += 3) kutu(g, a + i, b - 11, 1, 11, "#50606c"); kutu(g, a - 3, b - 17, 5, 4, "#e8e0c8"); kutu(g, a + 1, b - 16, 3, 3, "#ff6048"); const [c, d] = P(x + 15, y + 8); kure(g, c, d - 4, 6, 5, ["#0c0c18", "#1c1c30", "#30304c", "#6c6c94"], 3, 0.3); kutu(g, c - 1, d - 10, 2, 2, "#30304c"); })); }
  hidrant(x, y) { this.esya(x - 3, y - 3, 0, 6, 6, 14, (q, P) => konturlu(q, (g) => { const [a, b] = P(x, y); silindir(g, a, b, 4, 2, ["#ff8068", "#d83828", "#8c1c18"], "#ff8068"); silindir(g, a, b - 2, 3, 8, ["#ff8068", "#d83828", "#8c1c18"], "#ffa890"); kutu(g, a - 2, b - 13, 4, 2, "#d83828"); kutu(g, a - 1, b - 14, 2, 1, "#ffd040"); kutu(g, a - 5, b - 8, 2, 3, "#d83828"); kutu(g, a + 3, b - 8, 2, 3, "#8c1c18"); kutu(g, a - 1, b - 7, 3, 3, "#ffd040"); })); }
  bank(x, y) { this.esya(x, y, 0, 30, 10, 15, (g, P) => { [2, 26].forEach((i) => { blok(g, P, x + i, y + 1, 0, 2, 8, 6, KOYU); blok(g, P, x + i, y + 1, 6, 2, 1, 9, KOYU); }); [0, 4, 8].forEach((j) => blok(g, P, x, y + 1 + j * 0.9, 6, 30, 2, 1, ["#e0905c", "#8c4c28", "#643418"], null)); [9, 13].forEach((z) => duvarX(g, P, x, 30, y + 1, z, 3, "#b46838")); [11, 15].forEach((z) => duvarX(g, P, x, 30, y + 1, z, 1, "#ffb880")); }); }
  bisiklet(x, y, renk) { this.esya(x, y, 0, 24, 3, 18, (g, P) => { const T = (u) => P(x + u, y + 1, 5), [a, b] = [T(4), T(20)]; [4, 20].forEach((u) => disk3(g, P, "x", x + u, y + 1, 5, 5, (n) => (n > 4.4 ? S : n > 3.4 ? "#c8c8dc" : n < 0.8 ? "#ffffff" : null))); const o = P(x + 11, y + 1, 5), s = P(x + 8, y + 1, 14), h = P(x + 17, y + 1, 15); const tup = [[a, o], [a, s], [s, o], [o, h], [s, h], [h, b]]; tup.forEach(([p, q]) => cizgi(g, [p[0], p[1] + 1], [q[0], q[1] + 1], S)); tup.forEach(([p, q]) => cizgi(g, p, q, renk)); kutu(g, s[0] - 2, s[1] - 2, 5, 2, "#4c2c18"); kutu(g, h[0] - 1, h[1] - 3, 4, 1, "#e8e8f4"); kutu(g, h[0] + 1, h[1] - 1, 5, 4, "#a87040"); }); }
  posta(x, y) { this.esya(x, y, 0, 10, 9, 20, (g, P) => { [[1, 1], [7, 1], [1, 6], [7, 6]].forEach(([a, b]) => blok(g, P, x + a, y + b, 0, 2, 2, 4, KOYU)); blok(g, P, x, y, 4, 10, 9, 14, uc("#ffc828"), "#fff0a0"); duvarX(g, P, x + 2, 6, y + 9, 14, 1, S); duvarX(g, P, x + 2, 6, y + 9, 7, 5, "#ffffff"); duvarX(g, P, x + 3, 4, y + 9, 9, 1, "#e03030"); }); }
  gazete(x, y) { this.isik(x + 14, y + 16, 0, 26, "#d8a040", 0.4); this.esya(x, y, 0, 28, 14, 34, (g, P) => { blok(g, P, x, y, 0, 28, 14, 30, ["#48b0a0", "#2c7c74", "#1c5450"], "#90e8d8"); duvarX(g, P, x + 2, 24, y + 14, 12, 15, "#ffd070"); duvarX(g, P, x + 2, 24, y + 14, 20, 7, "#fff0b8", "#ffd070", 0.5); kisi(g, gorunus("gazeteci-3"), ...P(x + 15, y + 14, 6), "gd", "otur", 0); for (let i = 0; i < 5; i++) { duvarX(g, P, x + 3 + i * 4.6, 4, y + 14, 12, 5, ["#e84848", "#4888f0", "#f8f8f8", "#58c058", "#ff70b0"][i]); duvarX(g, P, x + 3 + i * 4.6, 4, y + 14, 15, 1, "#ffffff"); } blok(g, P, x + 1, y + 14, 8, 26, 5, 3, ["#f8f4e8", "#b8b0a0", "#888070"]); [4, 12, 20].forEach((i) => yuzey(g, P, x + i, y + 15, 11, 5, 3, "#606078")); blok(g, P, x - 2, y - 1, 30, 32, 19, 3, uc("#ff5048"), "#ffa090"); }); }
  cayMasasi(x, y) { [[-9, 1], [9, -1]].forEach(([i, j]) => this.esya(x + i - 3, y + j - 3, 0, 6, 6, 16, (q, P) => konturlu(q, (g) => { const [a, b] = P(x + i, y + j); kutu(g, a - 3, b - 7, 1, 7, "#a0a0b8"); kutu(g, a + 3, b - 7, 1, 7, "#606078"); silindir(g, a, b - 7, 4, 1, ["#ff7858", "#c84430", "#8c2c20"], "#ff9478"); }), { golge: 0.6 })); this.esya(x - 6, y - 6, 0, 12, 12, 16, (q, P) => konturlu(q, (g) => { const [a, b] = P(x, y); kutu(g, a, b - 11, 1, 11, "#c0c0d0"); kutu(g, a - 3, b - 1, 7, 1, "#808098"); silindir(g, a, b - 11, 8, 1, ["#f8f0e0", "#c8bca4", "#90846c"], "#ffffff"); kutu(g, a - 3, b - 15, 3, 4, "#c83820"); kutu(g, a - 3, b - 15, 3, 1, "#ffffff"); kutu(g, a + 2, b - 13, 2, 3, "#f0a038"); })); }
  menuTahtasi(x, y) { this.esya(x, y, 0, 10, 5, 16, (q, P) => konturlu(q, (g) => { cokgen(g, [P(x, y + 5, 0), P(x + 10, y + 5, 0), P(x + 10, y + 2, 16), P(x, y + 2, 16)], "#c88048"); cokgen(g, [P(x + 1, y + 5, 2), P(x + 9, y + 5, 2), P(x + 9, y + 2, 15), P(x + 1, y + 2, 15)], "#20302c"); cokgen(g, [P(x + 10, y + 5, 0), P(x + 10, y, 0), P(x + 10, y + 2, 16)], "#6c3c20"); [[12, 5, "#ffd850"], [9, 6, "#ffffff"], [7, 4, "#ff90a8"], [5, 6, "#ffffff"]].forEach(([z, n, r]) => duvarX(g, P, x + 2, n, y + 4, z, 1, r)); })); }
  durak(x, y) { this.isik(x + 24, y + 12, 0, 40, "#60a0d8", 0.45); this.esya(x, y, 0, 48, 14, 40, (g, P) => { g.globalAlpha = 0.35; duvarX(g, P, x, 48, y, 6, 28, "#80c8f0"); duvarY(g, P, y, 14, x + 48, 6, 28, "#b0e0ff"); g.globalAlpha = 1; [0, 23, 46].forEach((i) => duvarX(g, P, x + i, 2, y, 0, 36, "#a0a8c0")); blok(g, P, x + 6, y + 2, 7, 26, 6, 2, uc("#e8a048")); duvarX(g, P, x + 34, 11, y + 1, 8, 24, S); duvarX(g, P, x + 35, 9, y + 1, 9, 22, "#ff58a0"); duvarX(g, P, x + 35, 9, y + 1, 9, 9, "#ffd040"); duvarX(g, P, x + 37, 5, y + 1, 16, 8, "#ffffff"); blok(g, P, x + 46, y + 12, 0, 2, 2, 36, METAL); blok(g, P, x - 1, y - 1, 36, 50, 17, 3, ["#5878a0", "#38506c", "#283c54"], "#a8d0f0"); }); }
  trafik(x, y) { this.esya(x - 2, y - 2, 0, 4, 4, 48, (g, P) => { const [a, b] = P(x, y); konturlu(g, (k) => { silindir(k, a, b, 2, 2, ["#8888a4", "#5c5c74", "#38384c"], "#a8a8c0"); kutu(k, a - 1, b - 32, 1, 31, "#a0a0b8"); kutu(k, a, b - 32, 1, 31, "#606078"); }); blok(g, P, x - 3, y - 2, 30, 6, 4, 18, ["#585870", "#38384c", "#24242f"], "#8888a4"); [45, 39, 33].forEach((h) => { disk3(g, P, "x", x, y + 2, h, 2, "#14141f"); duvarX(g, P, x - 2, 5, y + 3, h + 2, 1, "#6c6c88"); }); }); this.oynar(x + 3, y + 3, (g, t) => { const k = t % 14000, i = k < 7000 ? 2 : k < 8500 ? 1 : 0; disk3(g, this.P, "x", x, y + 2, 45 - i * 6, 1.2, ["#ff4838", "#ffc830", "#48f078"][i]); }, 2); }
  kedi(x, y, z) { this.oynar(x, y, (g, t) => { const k = t % 5200 < 700 ? 1 : 0, c = resim("kedi" + k, KEDI(k)), [a, b] = this.P(x, y, z); g.drawImage(c, a - 6, b - c.height); if (t % 3700 < 140) { kutu(g, a - 3, b - 7, 1, 1, "#3c3c46"); kutu(g, a - 1, b - 7, 1, 1, "#3c3c46"); } }, 3); }
  logar(x, y) { const g = this.zg, [a, b] = this.P(x, y); for (let j = -4; j <= 4; j++) { const w = Math.round(Math.sqrt(1 - (j / 4.6) ** 2) * 9); kutu(g, a - w, b + j, 2 * w, 1, Math.abs(j) > 3 ? "#58586c" : j % 2 ? "#30304a" : "#48485c"); } this.oynar(x, y, (k, t) => { for (let i = 0; i < 6; i++) { const u = (t / 2600 + i / 6) % 1, w = 3 + u * 11; k.globalAlpha = 0.26 * (1 - u); kutu(k, a - w / 2 + Math.sin(u * 5 + i * 2) * 4, b - u * 38, w, 3 + u * 4, "#c8c0f0"); } k.globalAlpha = 1; }, 3); }
  su(x, y, w, renk) {
    const [a, b] = this.P(x, y), g = this.zg, r = zar(x * 7 + y), h = Math.round(w / 3.2);
    for (let j = -h; j <= h; j++) { const n = Math.sqrt(1 - (j / (h + 0.5)) ** 2) * w * (0.8 + 0.25 * Math.sin(j * 1.7 + x)); kutu(g, a - n, b + j, 2 * n, 1, j < 0 ? "#2c3468" : "#20264e"); const c = Math.sin(j * 1.3 + x) * 2, q = n * 0.42; if (j % 3) { g.globalAlpha = 0.5; kutu(g, a - q + c, b + j, 2 * q, 1, renk); g.globalAlpha = 0.35; kutu(g, a - q * 0.45 + c, b + j, q * 0.9, 1, "#fff0d0"); g.globalAlpha = 1; } }
    kutu(g, a - w * 0.5, b - h, w * 0.6, 1, "#8088c8"); this.sular.push([a, b, w * 0.6, h * 0.7]);
  }
  araba([ana, tur], yon) {
    const Q = izdusum(40, 40, [1, 0.5], [-1, 0.5]), c = tuval(110, 84), k = c.getContext("2d"), R = [karis(ana, "#ffffff", 0.18), koyult(ana, 0.78), koyult(ana, 0.5)], A = karis(ana, "#ffffff", 0.6), van = tur === "van";
    k.globalAlpha = 0.4; yuzey(k, Q, -2, -2, 0, 42, 20, S); k.globalAlpha = 1;
    if (yon > 0) { k.globalAlpha = 0.16; cokgen(k, [Q(37, 2, 3), Q(62, -4, 0), Q(62, 22, 0), Q(37, 14, 3)], "#fff0a0"); k.globalAlpha = 1; }
    blok(k, Q, 0, 0, 3, 37, 16, van ? 9 : 6, R, A);
    const [bx, bw, bh] = van ? [1, 34, 9] : [8, 19, 7], z = van ? 12 : 9;
    blok(k, Q, bx, 1, z, bw, 14, bh, R, A); duvarX(k, Q, bx + 2, bw - 4, 15, z + 1, bh - 3, "#102038"); duvarX(k, Q, bx + 2, bw - 4, 15, z + bh - 4, 2, "#80c8f0"); duvarX(k, Q, bx + bw / 2, 1, 15, z + 1, bh - 3, R[1]); duvarY(k, Q, 3, 10, bx + bw, z + 1, bh - 3, "#1c3454"); duvarY(k, Q, 3, 4, bx + bw, z + 2, bh - 4, "#60a8d8");
    duvarX(k, Q, 0, 37, 16, 6, 1, A); duvarX(k, Q, 18, 1, 16, 3, 5, R[2]); duvarX(k, Q, 20, 3, 16, 7, 1, "#ffffff");
    const isikR = yon > 0 ? "#fff8c8" : "#ff4030"; duvarY(k, Q, 1, 4, 37, 5, 3, isikR); duvarY(k, Q, 11, 4, 37, 5, 3, isikR); duvarY(k, Q, 5, 6, 37, 4, 2, yon > 0 ? "#30303c" : "#ffffff"); duvarY(k, Q, 0, 16, 37, 3, 1, "#b0b0c0");
    [8, 29].forEach((u) => disk3(k, Q, "x", u, 16, 3, 4, (n) => (n < 1.3 ? "#ffffff" : n < 2.4 ? "#9090a4" : S)));
    if (tur === "taksi") { blok(k, Q, 15, 5, 16, 5, 7, 3, uc("#fff4c0")); for (let i = 0; i < 37; i += 4) duvarX(k, Q, i, 2, 16, 5, 1, S); }
    if (van) { duvarX(k, Q, 4, 16, 15, 13, 5, "#ffffff"); duvarX(k, Q, 6, 12, 15, 15, 1, "#e83828"); duvarX(k, Q, 6, 8, 15, 13.5, 1, "#e83828"); }
    return c;
  }
}

const SIMGE = {
  kahve: [["..w..w...", "...w..w..", ".........", ".wwwwwww.", ".wbbbbbww", ".wwwwwwgw", ".wwwwwgg.", "..wwwgg..", "ggggggggg"], { w: "#fff4e0", g: "#d8b898", b: "#7c4424" }],
  corba: [["...w..w..", "..w..w...", "...w..w..", ".........", "ooooooooo", "rrrrrrrrr", "rrwrrwrrd", ".rrrrrdd.", "...ddd..."], { w: "#fff8e0", o: "#ffc850", r: "#f05838", d: "#a83020" }],
  cicek: [["..pp.pp..", ".ppppppp.", ".pppyppp.", "..pyyyp..", ".pppyppp.", ".pppgppp.", "..ppgpp..", "..g.g.g..", "...ggg..."], { p: "#ff78b0", y: "#ffd840", g: "#58d068" }],
  berber: [[".........", ".........", ".www.www.", "wwwwwwwww", "wwwwgwwww", "wwg...gww", "w.......w", ".........", "........."], { w: "#ffffff", g: "#98b0e0" }],
  tamir: [[".ww...ww.", "ww.....ww", "ww.....ww", "wwww.wwww", ".wwwwwwg.", "...wwg...", "...wwg...", "...wwg...", "...wgg..."], { w: "#e8f0ff", g: "#98a8c8" }],
};
function tabelaYuzu(ad, m, ana, tur) {
  const c = tuval(m, 17), g = c.getContext("2d"), dip = koyult(ana, 0.3), ust = koyult(ana, 0.62);
  kutu(g, 0, 0, m, 17, S); kutu(g, 1, 1, m - 2, 15, ana); kutu(g, 1, 1, m - 2, 1, karis(ana, "#ffffff", 0.55)); kutu(g, 1, 1, 1, 15, karis(ana, "#ffffff", 0.3)); kutu(g, 1, 15, m - 2, 1, koyult(ana, 0.6)); kutu(g, m - 2, 2, 1, 14, koyult(ana, 0.6)); kutu(g, 2, 2, m - 4, 13, S);
  for (let j = 3; j < 14; j++) for (let i = 3; i < m - 3; i++) { const isik = Math.max(0, 1 - Math.hypot((i - m * 0.25) / 11, (j - 2) / 9), 1 - Math.hypot((i - m * 0.75) / 11, (j - 2) / 9)); kutu(g, i, j, 1, 1, isik * 1.3 > esik(i, j) ? ust : dip); }
  const [sekil, boya] = SIMGE[tur]; for (const [a, r] of [[1, S], [0, null]]) sekil.forEach((s, j) => [...s].forEach((h, i) => { if (boya[h]) kutu(g, 4 + i + a, 4 + j + a, 1, 1, r || boya[h]); }));
  return c;
}

const TON = [["#4a3a8c", "#2a1e58", "#1a1240"], ["#40367c", "#241a50", "#150f38"], ["#5c3480", "#381c50", "#240f38"], ["#345080", "#1c3058", "#101e40"]];
export function cati(g, P, x, y, z, w, d, r, T) {
  yuzey(g, P, x + 3, y + 3, z, w - 6, d - 6, koyult(T[0], 0.62), koyult(T[0], 0.52), 0.35); cizgi(g, P(x + 3, y + 3, z), P(x + w - 3, y + 3, z), S); cizgi(g, P(x + 3, y + 3, z), P(x + 3, y + d - 3, z), S);
  const s = r();
  if (s >= 0.6 && s < 0.7) { blok(g, P, x + 9, y + 11, z, 38, 26, 4, ["#d8d4f0", "#8c88b0", "#605c84"], "#ffffff"); yuzey(g, P, x + 12, y + 14, z + 4, 32, 20, "#28a8d8", "#58d8f0", 0.35); yuzey(g, P, x + 14, y + 16, z + 4, 12, 2, "#c0f8ff"); yuzey(g, P, x + 28, y + 26, z + 4, 9, 2, "#c0f8ff"); }
  else if (s < 0.24) { const [a, b] = P(x + w * 0.35, y + d * 0.4, z); [[-6, 1], [6, 1], [0, 4]].forEach(([i, j]) => kutu(g, a + i, b + j - 9, 1, 9, "#8c7cc0")); silindir(g, a, b - 7, 8, 12, ["#a87058", "#744838", "#482c28"], "#c89070"); for (let i = 0; i < 6; i++) { const n = 8 - i * 1.5; kutu(g, a - n, b - 22 - i, 2 * n + 1, 1, i ? "#584878" : S); } }
  else if (s < 0.6) { [[8, 8], [24, 9]].forEach(([a, b]) => { if (a + 14 < w) { blok(g, P, x + a, y + b, z, 13, 11, 6, ["#8c84b8", "#5c5488", "#403864"], "#b8b0e0"); const [p, q] = P(x + a + 6, y + b + 5, z + 6); for (let j = -2; j <= 2; j++) kutu(g, p - 5 + Math.abs(j), q + j, 10 - 2 * Math.abs(j), 1, j ? "#2c2648" : "#6c64a0"); } }); if (r() < 0.6) blok(g, P, x + 10, y + 30, z, 22, 4, 3, ["#7068a0", "#48407c", "#342c5c"]); }
  else if (s < 0.86) { blok(g, P, x + 9, y + 9, z, 26, 20, 5, ["#ffd870", "#a87030", "#7c4c20"], "#fff0b0"); [15, 21, 27].forEach((i) => cizgi(g, P(x + i, y + 9, z + 5), P(x + i, y + 29, z + 5), "#8c5828")); cizgi(g, P(x + 9, y + 19, z + 5), P(x + 35, y + 19, z + 5), "#8c5828"); }
  else { for (let i = 8; i < w - 10; i += 12) for (let j = 8; j < d - 10; j += 13) { yuzey(g, P, x + i, y + j, z, 10, 9, "#583820"); const [a, b] = P(x + i + 5, y + j + 4, z); kure(g, a, b - 3, 6, 4, ["#0c3028", "#185840", "#309058", "#68c070"], i + j, 0.6); } }
  if (r() < 0.4) { const [a, b] = P(x + w - 10, y + 10, z); kutu(g, a, b - 24, 1, 24, "#9c8cd8"); [8, 13, 18].forEach((i, k) => kutu(g, a - 4 + k, b - i - 4, 9 - 2 * k, 1, "#9c8cd8")); kutu(g, a, b - 25, 1, 1, "#ff4830"); return [a, b - 25]; }
}

export function sehir(sahne, r, bos, yok, boy) {
  const { zg, P, W, H } = sahne, l = [], hic = tuval(1, 1).getContext("2d"), A = 78, I = 58, N = Math.ceil((W + H) / A) + 1;
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) l.push([i * A - 18, j * A - 6]);
  l.sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach(([x, y]) => {
    const [px, py] = P(x, y);
    if (px < -80 || px > W + 80 || py < -40 || bos(x, y, I)) return;
    const gizli = yok(x, y, I), g = gizli ? hic : zg, h = Math.round(boy(x, y, r)), T = TON[Math.floor(r() * 4)], tip = r(), oran = 0.24 + r() * 0.3; if (py - h > H + 70) return;
    for (let k = 0; k < A; k += 6) { const a = P(x + I + 10, y + k), b = P(x + k, y + I + 10); if (r() < 0.45) kutu(g, a[0], a[1], 2, 1, r() < 0.5 ? "#ff5038" : "#ffd890"); if (r() < 0.45) kutu(g, b[0], b[1], 2, 1, r() < 0.5 ? "#ff8a3c" : "#fff0c0"); }
    blok(g, P, x, y, 0, I, I, h, T, karis(T[0], "#ffffff", 0.35)); const ucu = cati(g, P, x, y, h, I, I, r, T); if (ucu && !gizli) sahne.fener.push([...ucu, r() * 3000]);
    [["x", x, y + I, T[1]], ["y", y, x + I, T[2]]].forEach(([e, b, s, renk], yan) => {
      const D = duvarda(g, P, e, s), ac = karis(renk, "#ffffff", 0.13), ko = karis(renk, "#000000", 0.35);
      D(b, I, h - 4, 1, ko); if (tip < 0.35) for (let i = 4; i < I; i += 10) D(b + i, 2, 0, h - 5, ac);
      for (let z = h - 13; z > 3; z -= tip > 0.7 ? 8 : 10) {
        if (P(...(e === "x" ? [b, s, z] : [s, b, z]))[1] > H + 40) break;
        if (tip > 0.7) { D(b + 3, I - 6, z, 4, ko); for (let i = 3; i < I - 8; i += 6) if (r() < oran) D(b + i, 6, z, 4, yan ? "#c08828" : "#ffc848"); continue; }
        if (tip >= 0.35 && (h - 13 - z) % 40 === 30) D(b, I, z - 3, 1, ac);
        for (let i = 7; i < I - 6; i += 10) { const y1 = r() < oran, c = r(); D(b + i, 5, z, 6, y1 ? (c < 0.72 ? (yan ? "#d89828" : "#ffc848") : c < 0.88 ? (yan ? "#3c98a0" : "#60d8d8") : yan ? "#b04c80" : "#ff80b8") : ko); if (y1) D(b + i, 5, z + 4, 2, c < 0.72 ? "#fff0a8" : "#e8ffff"); }
      }
      if (!yan && r() < 0.2 && h > 34) { const c = neon(["HOTEL", "BAR", "CINEMA", "TAXI", "TEA", "VINYL", "BOOKS"][Math.floor(r() * 7)], ["#ff48c8", "#40f0e0", "#ff8a3c", "#ffd820"][Math.floor(r() * 4)], 1); if (c.width < 62) yapistir(g, P, c, "x", x + 2, y + I, h - 5); }
    });
    g.globalAlpha = 0.16; for (let i = 0; i < 3; i++) { duvarX(g, P, x, I, y + I, 0, Math.min(h, 7 + i * 8), "#e060c0"); duvarY(g, P, y, I, x + I, 0, Math.min(h, 7 + i * 8), "#8048d0"); } g.globalAlpha = 1;
  });
}
