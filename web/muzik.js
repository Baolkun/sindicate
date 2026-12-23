const TEMPO = 98, ADIM = 60 / TEMPO / 4;
export const OLCU = ADIM * 16;
const hz = (n) => 440 * 2 ** ((n - 69) / 12);

const F = [41, [57, 60, 64, 67]], EM = [40, [55, 59, 62, 67]], DM = [38, [53, 57, 60, 64]], C = [36, [52, 55, 59, 62]], G = [43, [55, 59, 62, 64]], AM = [45, [55, 60, 64, 67]], G13 = [43, [53, 57, 59, 64]], AM9 = [45, [55, 59, 60, 64]], GS = [43, [55, 60, 62, 65]];
const AKOR = { a: [F, EM, DM, C, F, G, AM, C], b: [DM, G13, C, AM9, F, EM, DM, GS] };
const EZGI = {
  a: [[[2, 76, 2], [4, 79, 4], [10, 76, 2], [12, 74, 4]], [[2, 71, 2], [4, 74, 6], [12, 76, 4]], [[2, 72, 2], [4, 76, 4], [10, 74, 2], [12, 72, 4]], [[0, 71, 8], [10, 67, 2], [12, 71, 4]], [[2, 69, 2], [4, 72, 4], [8, 76, 4], [14, 79, 2]], [[0, 79, 4], [6, 76, 2], [8, 74, 6]], [[2, 72, 2], [4, 76, 2], [6, 81, 6], [14, 79, 2]], [[0, 76, 10]]],
  b: [[[0, 77, 6], [8, 76, 4], [12, 81, 4]], [[2, 74, 6], [10, 76, 6]], [[0, 79, 6], [6, 76, 2], [8, 74, 8]], [[4, 72, 4], [8, 71, 4], [12, 72, 4]], [[0, 69, 4], [4, 72, 4], [8, 79, 8]], [[2, 76, 2], [4, 74, 4], [8, 71, 8]], [[2, 72, 2], [4, 74, 2], [6, 76, 4], [12, 77, 4]], [[0, 74, 12]]],
};
const BOLUM = [
  { k: "a", arp: 1, bas: 0.7 },
  { k: "a", arp: 0.8, bas: 1, davul: 1, ezgi: 0.8 },
  { k: "b", arp: 1, bas: 1, davul: 1, ezgi: 1, alkis: 1 },
  { k: "a", arp: 1.3, davul: 0.5 },
  { k: "a", arp: 1, bas: 1, davul: 1, ezgi: 1, alkis: 1, ust: 1 },
  { k: "b", arp: 1.2, bas: 1, davul: 1, alkis: 1 },
];

export function darbe(ctx, oran) {
  const n = 24, re = new Float32Array(n), im = new Float32Array(n);
  for (let i = 1; i < n; i++) im[i] = (2 / (i * Math.PI)) * Math.sin(Math.PI * i * oran);
  return ctx.createPeriodicWave(re, im);
}

export function gurultu(ctx, sn) {
  const b = ctx.createBuffer(1, ctx.sampleRate * sn, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

function yagmurSesi(ctx) {
  const b = gurultu(ctx, 9), d = b.getChannelData(0), n = d.length, bir = ctx.sampleRate;
  let a = 0;
  for (let i = 0; i < n; i++) { a += (d[i] - a) * 0.22; d[i] = a * 0.5; }
  for (let k = 0; k < 260; k++) {
    const s = Math.floor(Math.random() * (n - 1200)), f = 900 + Math.random() * 2600, v = 0.05 + Math.random() ** 3 * 0.35;
    for (let i = 0; i < 900; i++) d[s + i] += Math.sin((2 * Math.PI * f * i) / bir) * v * Math.exp(-i / 110);
  }
  const gecis = Math.floor(bir * 0.5);
  for (let i = 0; i < gecis; i++) { const o = i / gecis; d[i] = d[i] * o + d[n - gecis + i] * (1 - o); }
  return { b, son: 9 - 0.5 };
}

export class Muzik {
  constructor(ctx, cikis) {
    this.ctx = ctx;
    this.sira = 0;
    this.darbe = darbe(ctx, 0.25);
    this.hisir = gurultu(ctx, 1);
    const kisik = ctx.createBiquadFilter(), dalga = ctx.createDelay(0.05), lfo = ctx.createOscillator(), derin = ctx.createGain();
    kisik.type = "lowpass"; kisik.frequency.value = 5200;
    dalga.delayTime.value = 0.012; lfo.frequency.value = 0.55; derin.gain.value = 0.0009;
    lfo.connect(derin).connect(dalga.delayTime); lfo.start();
    dalga.connect(kisik).connect(cikis);
    this.bus = dalga;
    this.pompa = ctx.createGain(); this.pompa.connect(dalga);
    this.yanki = ctx.createGain(); this.yanki.gain.value = 0.32;
    const gec = ctx.createDelay(2), geri = ctx.createGain(), yum = ctx.createBiquadFilter();
    gec.delayTime.value = ADIM * 6; geri.gain.value = 0.38; yum.type = "lowpass"; yum.frequency.value = 1900;
    this.yanki.connect(gec).connect(yum).connect(geri).connect(gec);
    yum.connect(this.bus);
    const y = yagmurSesi(ctx), k = ctx.createBufferSource(), s = ctx.createGain();
    k.buffer = y.b; k.loop = true; k.loopEnd = y.son; s.gain.value = 0.055;
    k.connect(s).connect(cikis); k.start();
  }

  ses(tip, nota, t, sure, guc, { atak = 0.008, filtre, yanki, titre } = {}) {
    const { ctx } = this, o = ctx.createOscillator(), a = ctx.createGain();
    if (typeof tip === "string") o.type = tip; else o.setPeriodicWave(tip);
    o.frequency.value = hz(nota);
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(guc, t + atak);
    a.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    let son = o.connect(a);
    if (filtre) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = filtre; son = a.connect(f); }
    son.connect(this.bus);
    if (yanki) son.connect(this.yanki);
    if (titre) {
      const l = ctx.createOscillator(), d = ctx.createGain();
      l.frequency.value = 5; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(hz(nota) * 0.006, t + 0.35);
      l.connect(d).connect(o.frequency); l.start(t); l.stop(t + sure);
    }
    o.start(t); o.stop(t + sure + 0.02);
  }

  vur(t, sure, guc, tur, frekans) {
    const { ctx } = this, k = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain();
    k.buffer = this.hisir; f.type = tur; f.frequency.value = frekans;
    a.gain.setValueAtTime(guc, t); a.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    k.connect(f).connect(a).connect(this.bus);
    k.start(t, Math.random() * 0.8, sure + 0.02);
  }

  tekme(t, guc) {
    const { ctx } = this, o = ctx.createOscillator(), a = ctx.createGain();
    o.frequency.setValueAtTime(118, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.09);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(guc, t + 0.004); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
    o.connect(a).connect(this.bus); o.start(t); o.stop(t + 0.3);
  }

  testere(nota, t, sure, guc, { acilis = 1200, kapanis = 500, atak = 0.01, tiz = 1, yanki, hedef = this.pompa, yay = 7 } = {}) {
    const { ctx } = this, a = ctx.createGain(), f = ctx.createBiquadFilter();
    f.type = "lowpass"; f.Q.value = 3.5 * tiz; f.frequency.setValueAtTime(acilis, t); f.frequency.exponentialRampToValueAtTime(kapanis, t + sure);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(guc, t + atak); a.gain.setValueAtTime(guc, t + Math.max(atak, sure * 0.6)); a.gain.linearRampToValueAtTime(0.0001, t + sure);
    for (const d of [-yay, yay]) { const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz(nota); o.detune.value = d; o.connect(f); o.start(t); o.stop(t + sure + 0.02); }
    f.connect(a).connect(hedef);
    if (yanki) a.connect(this.yanki);
  }

  olcu(t0) {
    const i = this.sira++ % (BOLUM.length * 8), b = BOLUM[Math.floor(i / 8)], m = i % 8, [kok, akor] = AKOR[b.k][m];
    const an = (s) => t0 + s * ADIM, dortluk = [0, 4, 8, 12];
    if (b.davul) dortluk.forEach((s) => { this.pompa.gain.setValueAtTime(0.32, an(s)); this.pompa.gain.linearRampToValueAtTime(1, an(s) + ADIM * 3.2); });
    else this.pompa.gain.setValueAtTime(1, t0);
    const acik = 700 + 900 * (0.5 - 0.5 * Math.cos((i / 16) * 2 * Math.PI));
    akor.forEach((n) => this.testere(n, t0, OLCU + 0.12, 0.017, { acilis: acik, kapanis: acik * 1.25, atak: 0.12, tiz: 0.3, yay: 9 }));
    if (b.bas) for (let s = 0; s < 16; s += 2) {
      const n = kok + (s === 6 || s === 14 ? 12 : 0);
      this.testere(n, an(s), ADIM * 1.7, 0.085 * b.bas, { acilis: 900, kapanis: 170, yay: 4 });
      if (!(s % 8)) this.ses("sine", n, an(s), ADIM * 4, 0.12 * b.bas);
    }
    if (b.arp) for (let s = 0; s < 16; s++) {
      const n = akor[[0, 1, 2, 3, 2, 1, 3, 2][s % 8]] + (s % 16 > 7 ? 24 : 12);
      this.ses(this.darbe, n, an(s), 0.13, (s % 4 ? 0.009 : 0.014) * b.arp, { atak: 0.003, filtre: 1500 + acik, yanki: s % 2 === 0 });
    }
    if (b.ezgi) for (const [s, n, u] of EZGI[b.k][m]) {
      this.testere(n, an(s), u * ADIM + 0.18, 0.026 * b.ezgi, { acilis: 3000, kapanis: 1300, atak: 0.02, tiz: 0.5, yanki: true, hedef: this.bus, yay: 6 });
      if (b.ust) this.ses("square", n + 12, an(s), u * ADIM + 0.1, 0.007, { filtre: 3200, yanki: true, titre: u > 3 });
    }
    if (b.davul) {
      dortluk.forEach((s) => this.tekme(an(s), 0.3 * b.davul));
      if (b.davul === 1) {
        [2, 6, 10, 14].forEach((s) => this.vur(an(s), 0.09, 0.02, "highpass", 7500));
        for (let s = 1; s < 16; s += 2) this.vur(an(s), 0.025, 0.008, "highpass", 9000);
      }
      if (b.alkis) [4, 12].forEach((s) => { [0, 0.011, 0.022].forEach((d) => this.vur(an(s) + d, d > 0.02 ? 0.17 : 0.02, 0.045, "bandpass", 1500)); this.vur(an(s), 0.12, 0.02, "highpass", 4500); });
      if (m === 7) [12, 13, 14, 15].forEach((s, j) => this.vur(an(s), 0.08, 0.02 + j * 0.01, "bandpass", 900 + j * 300));
    }
  }
}
