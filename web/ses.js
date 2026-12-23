import { Muzik, OLCU, darbe, gurultu } from "./muzik.js";

const SEVIYE = { muzik: [0, 0.4, 1], efekt: [0, 1, 2.6] };
const oku = (ad) => { const n = localStorage.getItem("ses-" + ad); return n === null ? 2 : +n; };
export const seviye = { muzik: oku("muzik"), efekt: oku("efekt") };

let ctx, yol, muzik, sonraki = 0, kapali = !location.search.includes("ses"), bosta = false, tvAcik = false, izliyor = false, bos = 0, sonEfekt = 0, sonAdim = 0, adimNo = 0, dalga, hisir, sonSaat = -1, takili = 0;

const calar = () => seviye.muzik && !bosta && !tvAcik;

function kur() {
  if (ctx) return;
  ctx = new AudioContext();
  const sinir = ctx.createDynamicsCompressor();
  sinir.threshold.value = -6; sinir.ratio.value = 12; sinir.attack.value = 0.002;
  sinir.connect(ctx.destination);
  yol = {};
  for (const ad of ["muzik", "efekt"]) { yol[ad] = ctx.createGain(); yol[ad].gain.value = SEVIYE[ad][seviye[ad]]; yol[ad].connect(sinir); }
  dalga = darbe(ctx, 0.25);
  hisir = gurultu(ctx, 0.5);
}

function planla() {
  if (!ctx || kapali || !calar() || ctx.state !== "running") return;
  muzik ||= new Muzik(ctx, yol.muzik);
  if (sonraki < ctx.currentTime) sonraki = ctx.currentTime + 0.15;
  while (sonraki < ctx.currentTime + OLCU * 1.5) {
    muzik.olcu(sonraki);
    const s = ctx.createConstantSource(), z = ctx.createGain();
    z.gain.value = 0; s.connect(z).connect(ctx.destination);
    s.onended = planla; s.start(); s.stop(sonraki);
    sonraki += OLCU;
  }
}

function uyut() {
  clearTimeout(bos);
  if (!calar()) bos = setTimeout(() => ctx.suspend(), 5000);
}

function uyandir() {
  clearTimeout(bos);
  if (kapali || (!seviye.muzik && !seviye.efekt)) { ctx?.suspend(); return Promise.resolve(false); }
  kur();
  uyut();
  return ctx.state === "running" ? Promise.resolve(true) : ctx.resume().then(() => { planla(); return true; }).catch(() => false);
}

function denetle() {
  if (!ctx || kapali || !calar()) { takili = 0; return; }
  if (ctx.state === "running" && ctx.currentTime !== sonSaat) { sonSaat = ctx.currentTime; takili = 0; return planla(); }
  if (sonSaat < 0) return;
  if (++takili > 3) { ctx.close().catch(() => {}); ctx = muzik = undefined; sonraki = takili = 0; sonSaat = -1; }
  uyandir();
}

export function baslat() {
  uyandir();
  const ilk = () => { uyandir(); if (ctx?.state === "running") ["pointerdown", "keydown"].forEach((o) => removeEventListener(o, ilk, true)); };
  ["pointerdown", "keydown"].forEach((o) => addEventListener(o, ilk, true));
  setInterval(denetle, 1500);
}

export function degistir(ad) {
  seviye[ad] = (seviye[ad] + 2) % 3;
  localStorage.setItem("ses-" + ad, seviye[ad]);
  kur();
  yol[ad].gain.setTargetAtTime(SEVIYE[ad][seviye[ad]], ctx.currentTime, 0.12);
  if (seviye.muzik || seviye.efekt) uyandir().then((v) => { if (v) { planla(); efekt("tus"); } });
  else setTimeout(uyandir, 500);
}

window.sesDurdur = (d) => { kapali = d; uyandir(); };
window.sesBosta = (d) => {
  if (bosta === d || !ctx) return;
  bosta = d;
  yol.muzik.gain.setTargetAtTime(d ? 0 : SEVIYE.muzik[seviye.muzik], ctx.currentTime, 1.2);
  if (d) uyut(); else uyandir();
};

export function video(a, o) {
  izliyor = o;
  if (a === tvAcik) return;
  tvAcik = a;
  if (!ctx) return;
  yol.muzik.gain.setTargetAtTime(a ? 0 : SEVIYE.muzik[seviye.muzik], ctx.currentTime, 0.25);
  if (a) uyut(); else uyandir();
}

const NOTA = {
  vcroynat: [[62, 0.05, 0.05, 0.05], [74, 0.16, 0.12, 0.06]],
  vcrdur: [[74, 0.05, 0.05, 0.06], [62, 0.14, 0.14, 0.06]],
  ulasti: [[76, 0, 0.09, 0.05], [81, 0.08, 0.09, 0.05], [88, 0.16, 0.24, 0.05]],
  dondu: [[64, 0, 0.12, 0.05], [59, 0.13, 0.22, 0.05]],
  bitti: [[72, 0, 0.09, 0.13], [76, 0.08, 0.09, 0.13], [79, 0.16, 0.09, 0.13], [84, 0.24, 0.42, 0.15]],
  bekliyor: [[79, 0, 0.12, 0.15], [86, 0.13, 0.3, 0.16], [79, 0.5, 0.12, 0.12], [86, 0.63, 0.45, 0.13]],
  calisiyor: [[57, 0, 0.07, 0.08], [64, 0.07, 0.14, 0.08]],
  arkada: [[88, 0, 0.04, 0.05], [83, 0.05, 0.04, 0.05], [91, 0.1, 0.08, 0.05]],
  tamam: [[76, 0, 0.06, 0.13], [83, 0.06, 0.2, 0.13]],
  ac: [[67, 0, 0.05, 0.08], [74, 0.045, 0.1, 0.08]],
  kapat: [[74, 0, 0.05, 0.08], [67, 0.045, 0.1, 0.08]],
  tus: [[79, 0, 0.07, 0.1]],
};

export function nota(c, cikis, n, t, sure, guc, d) {
  const o = c.createOscillator(), a = c.createGain(), f = c.createBiquadFilter();
  o.setPeriodicWave(d); o.frequency.value = 440 * 2 ** ((n - 69) / 12);
  f.type = "lowpass"; f.frequency.value = 4200;
  a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(guc, t + 0.004); a.gain.setValueAtTime(guc, t + sure * 0.35); a.gain.exponentialRampToValueAtTime(0.0001, t + sure);
  o.connect(a).connect(f).connect(cikis); o.start(t); o.stop(t + sure + 0.02);
}

export function hisirti(c, cikis, h, t, sure, guc, tur, frekans) {
  const k = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain();
  k.buffer = h; f.type = tur; f.frequency.value = frekans; f.Q.value = tur === "bandpass" ? 2.5 : 0.7;
  a.gain.setValueAtTime(guc, t); a.gain.exponentialRampToValueAtTime(0.0001, t + sure);
  k.connect(f).connect(a).connect(cikis); k.start(t, Math.random() * 0.3, sure + 0.02);
}

export function cal(c, cikis, ad, t, d, h, no = 0) {
  if (NOTA[ad]) NOTA[ad].forEach(([n, s, u, v]) => nota(c, cikis, n, t + s, u, v, d));
  if (ad === "kart") [0, 0.05, 0.1].forEach((s, i) => hisirti(c, cikis, h, t + s, 0.035, 0.24 - i * 0.04, "bandpass", 2600 - i * 500));
  if (ad === "kanat") [0, 0.13, 0.26, 0.39].forEach((s, i) => hisirti(c, cikis, h, t + s, 0.09, 0.3 - i * 0.05, "bandpass", 620 - i * 60));
  if (ad === "vcrdur" || ad === "vcroynat") { hisirti(c, cikis, h, t, 0.035, 0.5, "bandpass", 1500); hisirti(c, cikis, h, t + 0.09, 0.28, 0.12, "lowpass", 700); }
  if (ad === "adim") hisirti(c, cikis, h, t, 0.05, 0.55, "bandpass", no % 2 ? 340 : 420);
  if (ad === "merdiven") { hisirti(c, cikis, h, t, 0.03, 0.12, "bandpass", 1900); nota(c, cikis, no % 2 ? 88 : 86, t, 0.05, 0.022, d); }
}

export function efekt(ad, sirada = false) {
  if (!seviye.efekt || kapali || izliyor) return;
  uyandir().then((v) => {
    if (!v || ctx.state !== "running") return;
    const t = sirada ? Math.max(ctx.currentTime + 0.01, sonEfekt) : ctx.currentTime + 0.01;
    if (sirada) sonEfekt = t + 0.55;
    if (t - ctx.currentTime < 3) cal(ctx, yol.efekt, ad, t, dalga, hisir);
  });
}

export function adim(yurur, tirmanir) {
  const t = performance.now();
  if (!seviye.efekt || kapali || tvAcik || !ctx || ctx.state !== "running" || t - sonAdim < 215 || !(yurur || tirmanir)) return;
  sonAdim = t;
  uyut();
  cal(ctx, yol.efekt, yurur ? "adim" : "merdiven", ctx.currentTime + 0.005, dalga, hisir, adimNo++);
}
