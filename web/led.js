import { ledSutunlari, temizle } from "./yazi.js";

const SIRA = 16;
const KENAR = 6;
const HIZ = 0.24;
const DILIM = 128;

const kisaAd = (ad) => temizle(ad).split(" ").slice(0, 3).join(" ");

export class Tabela {
  constructor(tuval, sakin) {
    this.t = tuval;
    this.g = tuval.getContext("2d");
    this.sakin = sakin;
    this.sira = [];
    this.gorulen = new Set();
    this.i = 0;
    this.yazi = null;
    this.boyutla();
  }

  boyutla() {
    const o = devicePixelRatio || 1;
    this.a = Math.round(2.5 * o);
    this.o = o;
    this.boy = (SIRA * this.a) / o + 2 * KENAR;
    this.t.style.height = this.boy + "px";
    this.t.width = Math.round(this.t.clientWidth * o);
    this.t.height = Math.round(this.boy * o);
    this.kol = Math.floor(this.t.width / this.a);
    this.zemin = this.zeminCiz();
    this.isik = this.isikCiz();
    if (this.yazi) this.dilimler = this.dilimCiz();
    this.kirli = true;
  }

  zeminCiz() {
    const c = document.createElement("canvas");
    c.width = this.t.width;
    c.height = this.t.height;
    const g = c.getContext("2d"), a = this.a, k = Math.round(KENAR * this.o);
    g.fillStyle = "#33261a";
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#77593a";
    g.fillRect(0, 0, c.width, Math.round(this.o));
    g.fillStyle = "#160f0a";
    g.fillRect(0, k - this.o, c.width, SIRA * a + 2 * this.o);
    for (let y = 0; y < SIRA; y++) for (let x = 0; x < this.kol; x++) {
      g.fillStyle = "#3f2c15";
      g.fillRect(x * a + 1, k + y * a + 1, a - 2, a - 2);
      g.fillStyle = "#64471f";
      g.fillRect(x * a + 1, k + y * a + 1, 1, 1);
    }
    g.fillStyle = "#080504";
    for (let x = 32; x < this.kol; x += 32) g.fillRect(x * a, k, 1, SIRA * a);
    return c;
  }

  isikCiz() {
    const c = document.createElement("canvas"), a = this.a, b = a * 3;
    c.width = c.height = b;
    const g = c.getContext("2d");
    const h = g.createRadialGradient(b / 2, b / 2, 0, b / 2, b / 2, b / 2);
    h.addColorStop(0, "rgba(255,170,30,.5)");
    h.addColorStop(0.5, "rgba(255,140,10,.13)");
    h.addColorStop(1, "rgba(255,130,0,0)");
    g.fillStyle = h;
    g.fillRect(0, 0, b, b);
    g.fillStyle = "#ffb52b";
    g.beginPath();
    g.arc(b / 2, b / 2, a * 0.46, 0, 7);
    g.fill();
    g.fillStyle = "#ffe9a6";
    g.beginPath();
    g.arc(b / 2, b / 2, a * 0.24, 0, 7);
    g.fill();
    return c;
  }

  dilimCiz() {
    const a = this.a, l = [];
    for (let b = 0; b < this.yazi.length; b += DILIM) {
      const c = document.createElement("canvas"), n = Math.min(DILIM, this.yazi.length - b), g = c.getContext("2d");
      c.width = (n + 2) * a;
      c.height = (SIRA + 2) * a;
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < n; i++) for (let y = 0; y < SIRA; y++) if (this.yazi[b + i] & (1 << y)) g.drawImage(this.isik, i * a, y * a);
      l.push(c);
    }
    return l;
  }

  akis(liste) {
    this.liste = liste;
    const yeni = liste.filter((m) => !this.gorulen.has(m.kim + m.zaman)).sort((a, b) => a.zaman - b.zaman);
    yeni.forEach((m) => this.gorulen.add(m.kim + m.zaman));
    this.sira = this.sira.concat(yeni).slice(-6);
  }

  sonraki() {
    const m = this.sira.pop() || (this.liste.length ? this.liste[this.i++ % this.liste.length] : { kim: "Office", metin: "No session is writing right now." });
    this.yazi = ledSutunlari(kisaAd(m.kim) + " ▸ " + temizle(m.metin));
    this.dilimler = this.dilimCiz();
    this.x = this.sakin.matches ? 2 : this.kol;
    this.hedef = Math.max(2, Math.floor((this.kol - this.yazi.length) / 2));
    this.dur = 2600 + this.yazi.length * 9;
    this.kirli = true;
  }

  ciz(dt) {
    if (!this.liste) { if (this.kirli) this.boya(); return; }
    if (!this.yazi) this.sonraki();
    const son = Math.min(this.hedef, this.kol - this.yazi.length - 2);
    if (this.x > this.hedef) this.kaydir(dt, this.hedef);
    else if (this.dur > 0) this.dur -= dt;
    else if (this.sakin.matches) this.sonraki();
    else if (this.x > son) this.kaydir(dt * 0.4, son, 1800);
    else if (this.x > -this.yazi.length) this.kaydir(dt, -this.yazi.length);
    else this.sonraki();
    if (this.kirli) this.boya();
  }

  kaydir(dt, sinir, bekle = 0) {
    const once = Math.round(this.x);
    this.x = Math.max(sinir, this.x - dt * HIZ);
    if (this.x === sinir && bekle) this.dur = bekle;
    if (Math.round(this.x) !== once) this.kirli = true;
  }

  boya() {
    this.kirli = false;
    const g = this.g, a = this.a, k = Math.round(KENAR * this.o), x0 = Math.round(this.x);
    g.globalCompositeOperation = "source-over";
    g.drawImage(this.zemin, 0, 0);
    if (!this.yazi) return;
    g.globalCompositeOperation = "lighter";
    this.dilimler.forEach((c, i) => {
      const x = (x0 + i * DILIM - 1) * a;
      if (x < this.t.width && x + c.width > 0) g.drawImage(c, x, k - a);
    });
  }
}
