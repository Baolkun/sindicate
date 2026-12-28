import { S, kutu, cizgi, yuzey, duvarX, kasali, neon, karis, silindir } from "./cizim.js";
import { koyult } from "./kisi.js";
import { karo } from "./esyalar.js";
import { yaz, genislik, sigdir, temizle } from "./yazi.js";
import { alan } from "./sunucuoda.js";
import { kisa, renk, ozet, YEREL } from "./limit.js";
import { yerelTanklar } from "./kalite.js";

export const SANTRAL = { x: 442, y: 243, w: 42, d: 90, z: 20 };
const RENK = "#40f0e0", TANK = [74, 44, 14].map((i) => [SANTRAL.x + 23, SANTRAL.y + i]), R = 12, H = 42;

export function limitSantrali(sahne) {
  const { zg: g, P, r } = sahne, { x, y, w, d, z } = SANTRAL;
  g.globalAlpha = 0.35; yuzey(g, P, x - 3, y - 3, 0, w + 12, d + 12, S); g.globalAlpha = 1;
  sahne.cephe(x, y, w, d, z, { ust: "#24404c", on: "#2c5460", yan: "#1c3844" }, r);
  for (let i = 0; i < 2; i++) { duvarX(g, P, x + 6 + i * 16, 13, y + d, 6, 9, S); for (let j = 0; j < 4; j++) duvarX(g, P, x + 7 + i * 16, 11, y + d, 7 + j * 2, 1, "#4c8c98"); }
  karo(g, P, x, y, w, d, z, ["#24485a", "#1e3e4e", "#0e2230"], 12, r);
  for (let i = 0; i < 7; i++) yuzey(g, P, x + w - 5, y + 4 + i * 12, z, 3, 6, i % 2 ? "#12101f" : "#ffd040");
  for (const k of [2, 1, 0]) cizgi(g, P(x + 5, TANK[0][1], z).map((v, i) => v - i * k), P(x + 5, TANK[2][1], z).map((v, i) => v - i * k), ["#0a1420", "#5c8c9c", "#c8f0f4"][k]);
  for (const [a, b] of TANK) {
    for (const k of [0, 1]) cizgi(g, P(x + 5, b, z).map((v, i) => v - i * k), P(a, b, z).map((v, i) => v - i * k), k ? "#8cc0cc" : "#0a1420");
    sahne.esya(a - 11, b - 11, z, 22, 22, 6, (k) => { const [p, q] = P(a, b, z); silindir(k, p, q, R + 3, 5, [S, S, S], S); silindir(k, p, q - 1, R + 2, 4, ["#b0c4d0", "#6c8494", "#3c5060"], "#8ca4b4", "#101c28"); });
  }
  sahne.kenar(x, y, w, d, z, [x, x]);
  const c = neon("LIMITS", RENK, 1), bas = y + 72;
  sahne.esya(x + w, bas - c.width, z + 3 - c.height, 3, c.width, c.height, (k) => kasali(k, P, c, "y", bas, x + w + 3, z + 3, RENK), { golge: 0, one: 2 });
  sahne.isik(x + w + 10, y + 44, 0, 40, RENK, 0.3);

  TANK.forEach(([a, b], i) => sahne.oynar(a, b, (k, t) => tank(k, P(a, b, z + 5), sahne.limit, i, t), 1));
  const u = z + H + 36, kose = [P(x, y, u), P(x + w, y, u), P(x + w, y), P(x + w, y + d), P(x, y + d), P(x, y + d, u)], ust = P(...TANK[1], z + H + 58);
  return {
    ...alan(kose), merkez: ust, renk: RENK, etiket: () => ozet(yerelTanklar(sahne.limit)),
    kutu: [kose[4][0], ust[1] + 6, w + d, kose[3][1] - ust[1] - 6],
  };
}

function tank(g, [a, b], veri, i, t) {
  const gorunen = yerelTanklar(veri);
  const l = gorunen?.limitler?.[i], bagli = gorunen?.hal === "tamam", renkli = l ? (gorunen.yerelMi ? YEREL : renk(l.yuzde)) : "#5c6c84", dolu = l ? Math.round((H - 2) * l.yuzde / 100) : 0, dar = !gorunen?.yerelMi && l?.yuzde >= 90, ust = b - H;
  silindir(g, a, b, R + 1, H, [S, S, S], S);
  silindir(g, a, b - 1, R, H - 2, ["#24485c", "#16303f", "#0c1c28"], "#2c5468", "#0a1620");
  if (dolu) {
    silindir(g, a, b - 1, R - 1, dolu, [karis(renkli, "#ffffff", 0.25), renkli, koyult(renkli, 0.6)], karis(renkli, "#ffffff", 0.5));
    for (let j = 0; j < 5; j++) { const u = (t / (1500 + j * 260) + j * 0.31) % 1; if (dolu > 8) kutu(g, a - 7 + ((j * 7) % 13), b - 2 - u * (dolu - 4), j % 2 ? 1 : 2, j % 2 ? 1 : 2, karis(renkli, "#ffffff", 0.7)); }
  }
  for (let j = 1; j < 4; j++) kutu(g, a + 6, b + 3 - Math.round((H * j) / 4), 4, 1, "#c8e4ec");
  g.globalAlpha = 0.45; kutu(g, a - 8, ust + 7, 2, H - 10, "#ffffff"); g.globalAlpha = 0.25; kutu(g, a - 5, ust + 9, 1, H - 14, "#ffffff"); g.globalAlpha = 1;
  silindir(g, a, ust + 2, R + 2, 5, [S, S, S], S); silindir(g, a, ust + 1, R + 1, 3, ["#b0c4d0", "#6c8494", "#3c5060"], "#8ca4b4"); silindir(g, a, ust - 2, 4, 3, ["#d0e0e8", "#8ca4b4", "#4c6070"], "#b0c4d0");
  if (dar) for (let j = 0; j < 4; j++) { const u = (t / 1300 + j / 4) % 1; g.globalAlpha = 0.5 * (1 - u); kutu(g, a + 7 + Math.sin(u * 5 + j) * 3, ust - 4 - u * 22, 2 + u * 4, 2 + u * 3, "#e8f0ff"); g.globalAlpha = 1; }
  if (!l && bagli) return;
  const ad = l ? sigdir(temizle(kisa(l)), 29) : "", m = l ? `${Math.round(l.yuzde)}%` : "?", en = Math.max(genislik(ad), genislik(m)) + 4, boy = ad ? 22 : 12, x = Math.round(a - en / 2), y = ust - 9 - boy, yanik = dar && t % 1000 < 500;
  kutu(g, a - 1, y + boy, 2, 4, "#8ca4b4"); kutu(g, x - 1, y - 1, en + 2, boy + 2, S); kutu(g, x, y, en, boy, yanik ? renkli : "#0a1420"); kutu(g, x, y, en, 1, renkli);
  if (ad) yaz(g, ad, Math.round(a - genislik(ad) / 2), y + 3, yanik ? "#1c0814" : "#c8e4ec");
  yaz(g, m, Math.round(a - genislik(m) / 2), y + (ad ? 13 : 3), yanik ? "#1c0814" : renkli);
}
