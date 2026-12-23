import { zar } from "./cizim.js";
import { kucult, temizle } from "./yazi.js";

const rgb = (r) => [1, 3, 5].map((i) => parseInt(r.slice(i, i + 2), 16));
const YASSI = 1.55, capi = (n) => Math.min(11, 1.7 + Math.sqrt(n) * 1.15);

export class Ag {
  constructor() { Object.assign(this, { dugum: [], bag: [], gruplar: [], isi: 0, surum: 0, yapi: 0, imza: "" }); }

  kur(v) {
    const eski = new Map(this.dugum.map((d) => [d.yol, d])), r = zar(7), say = {}, tekrar = {};
    for (const [, , , ad] of v.notlar) tekrar[ad] = (tekrar[ad] || 0) + 1;
    this.gruplar = v.gruplar.map((g) => ({ ...g, ad: temizle(g.ad) || "vault", rgb: rgb(g.renk), alan: 0 }));
    const der = new Array(v.notlar.length).fill(0);
    for (const [a, b] of v.baglar) { der[a]++; der[b]++; }
    v.notlar.forEach(([, g], i) => { this.gruplar[g].alan += (capi(der[i]) + 6.2) ** 2; });
    for (const k of this.gruplar) k.R = 8 + Math.sqrt(k.alan) * 1.08;
    this.yerlestir();
    this.dugum = v.notlar.map(([yol, g, zaman, ad], i) => {
      const e = eski.get(yol), k = this.gruplar[g], n = (say[g] = (say[g] || 0) + 1) - 1, a = n * 2.39996, u = Math.sqrt((n + 0.5) / k.n) * k.R * 0.9, ust = yol.split("/").at(-2);
      const d = { i, yol, g, zaman, ad: tekrar[ad] > 1 && ust ? `${ad} · ${ust}` : ad, renk: k.rgb, derece: 0, komsu: [], x: k.x + Math.cos(a) * u * YASSI ** 0.5, y: k.y + (Math.sin(a) * u) / YASSI ** 0.5, vx: 0, vy: 0, h: r() };
      d.ara = kucult(temizle(`${d.ad} ${yol}`));
      if (e) { d.x = e.x; d.y = e.y; d.yeni = e.yeni; if (zaman > e.zaman) d.yeni = Date.now(); } else if (eski.size) d.yeni = Date.now();
      return d;
    });
    this.bag = v.baglar.map(([a, b]) => { const p = this.dugum[a], q = this.dugum[b]; p.derece++; q.derece++; p.komsu.push(q); q.komsu.push(p); return [p, q]; });
    for (const d of this.dugum) { d.r = capi(d.derece); if (eski.size && !eski.has(d.yol) && d.komsu[0] && eski.has(d.komsu[0].yol)) { d.x = d.komsu[0].x + d.h * 9 - 4; d.y = d.komsu[0].y + 7; } }
    const imza = JSON.stringify([v.gruplar.map((g) => [g.ad, g.renk]), this.dugum.map((d) => d.yol).sort(), this.bag.map(([p, q]) => [p.yol, q.yol].sort().join("|")).sort()]);
    if (imza !== this.imza) { this.imza = imza; this.yapi++; this.isi = eski.size ? Math.max(this.isi, 0.12) : 1; }
    this.surum++;
  }

  yerlestir() {
    const l = [];
    for (const k of this.gruplar) {
      let en1 = null;
      for (let u = 0; !en1 && u < 9000; u += 6) for (let a = 0; a < 48; a++) {
        const x = Math.cos((a / 48) * 6.28318 + 0.4) * u * YASSI, y = Math.sin((a / 48) * 6.28318 + 0.4) * u;
        if (l.every((d) => Math.hypot((d.x - x) / YASSI ** 0.5, (d.y - y) * YASSI ** 0.5) > d.R + k.R + 14)) { en1 = [x, y]; break; }
      }
      [k.x, k.y] = en1 || [0, 0]; l.push(k);
    }
  }

  adim() {
    if (this.isi < 0.012) return false;
    const { dugum: D, bag: B, gruplar: G } = this, q = this.isi, H = 46, izgara = new Map();
    for (const d of D) { const a = Math.floor(d.x / H) * 65536 + Math.floor(d.y / H); (izgara.get(a) || izgara.set(a, []).get(a)).push(d); }
    for (const [p, r] of B) {
      const ayni = p.g === r.g, dx = r.x - p.x, dy = r.y - p.y, u = Math.hypot(dx, dy) || 1, boy = 16 + p.r + r.r, f = ((u - boy) / u) * q * (ayni ? 0.3 : 0.018) / Math.max(1, Math.min(p.derece, r.derece) * 0.6), w = p.derece / (p.derece + r.derece);
      p.vx += dx * f * (1 - w); p.vy += dy * f * (1 - w); r.vx -= dx * f * w; r.vy -= dy * f * w;
    }
    for (const d of D) {
      const a = Math.floor(d.x / H), b = Math.floor(d.y / H), k = G[d.g];
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const e of izgara.get((a + i) * 65536 + b + j) || []) {
        if (e.i <= d.i) continue;
        let dx = d.x - e.x, dy = d.y - e.y, u = dx * dx + dy * dy; if (!u) { dx = d.h - 0.5; dy = e.h - 0.5; u = 1; }
        const en = d.r + e.r + 3.5, f = u < en * en ? (en - Math.sqrt(u)) / Math.sqrt(u) * 0.45 : u < H * H ? (q * 26) / u : 0;
        d.vx += dx * f; d.vy += dy * f; e.vx -= dx * f; e.vy -= dy * f;
      }
      const dx = (k.x - d.x) / YASSI ** 0.5, dy = (k.y - d.y) * YASSI ** 0.5, u = Math.hypot(dx, dy), f = (0.012 + (u > k.R ? 0.16 : 0) + Math.min(0.05, d.derece * 0.003)) * (0.3 + q);
      d.vx += dx * f; d.vy += dy * f;
    }
    for (const d of D) { d.x += Math.max(-14, Math.min(14, d.vx)); d.y += Math.max(-14, Math.min(14, d.vy)); d.vx *= 0.55; d.vy *= 0.55; }
    this.isi *= 0.982;
    if (this.isi < 0.012) this.isi = 0;
    this.surum++;
    return true;
  }
  otur() { while (this.adim()); }

  sinir() { let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (const d of this.dugum) { a = Math.min(a, d.x - d.r); b = Math.min(b, d.y - d.r); c = Math.max(c, d.x + d.r); e = Math.max(e, d.y + d.r); } return this.dugum.length ? [a, b, c, e] : [0, 0, 1, 1]; }
  adalar() {
    return this.gruplar.map((k, g) => { const l = this.dugum.filter((d) => d.g === g), x = l.reduce((a, d) => a + d.x, 0) / l.length, y = l.reduce((a, d) => a + d.y, 0) / l.length, rx = Math.max(...l.map((d) => Math.abs(d.x - x) + d.r)) + 8, ry = Math.max(...l.map((d) => Math.abs(d.y - y) + d.r)) + 8, u = Math.max(...l.map((d) => Math.hypot((d.x - x) / rx, (d.y - y) / ry))); return { ...k, x, y, rx: rx * Math.max(0.8, u), ry: ry * Math.max(0.8, u) }; });
  }
}

export class Isik {
  constructor(w, h, g) { this.w = w; this.h = h; this.g = g; this.im = g.createImageData(w, h); this.d = this.im.data; }
  sil([r, g, b] = [0, 0, 0], a = 0) { new Uint32Array(this.d.buffer).fill(((a << 24) | (b << 16) | (g << 8) | r) >>> 0); }
  nokta(x, y, renk, a, sayd) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4, d = this.d; d[i] += renk[0] * a; d[i + 1] += renk[1] * a; d[i + 2] += renk[2] * a; if (sayd) d[i + 3] += 255 * a * 1.4; }
  koy(x, y, renk) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4, d = this.d; d[i] = renk[0]; d[i + 1] = renk[1]; d[i + 2] = renk[2]; d[i + 3] = 255; }
  cizgi(x0, y0, x1, y1, r0, r1, a, sayd) {
    if (Math.max(x0, x1) < 0 || Math.max(y0, y1) < 0 || Math.min(x0, x1) >= this.w || Math.min(y0, y1) >= this.h) return;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    if (n > 4000) return;
    const { w, h, d } = this, r = r0[0], g = r0[1], b = r0[2], dr = r1[0] - r, dg = r1[1] - g, db = r1[2] - b;
    for (let i = 0; i <= n; i++) {
      const o = i / n, x = Math.round(x0 + (x1 - x0) * o), y = Math.round(y0 + (y1 - y0) * o);
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      const k = (y * w + x) * 4; d[k] += (r + dr * o) * a; d[k + 1] += (g + dg * o) * a; d[k + 2] += (b + db * o) * a; if (sayd) d[k + 3] += 255 * a * 1.4;
    }
  }
  hale(x, y, r, renk, a, sayd) { for (let j = -Math.floor(r); j <= r; j++) for (let i = -Math.floor(r); i <= r; i++) { const u = 1 - Math.sqrt(i * i + j * j) / r; if (u > 0) this.nokta(x + i, y + j, renk, Math.round(u * u * a * 14) / 14, sayd); } }
  top(x, y, r, renk, o = 1) {
    const koyu = renk.map((v) => v * 0.55 * o), ana = renk.map((v) => v * o), parlak = renk.map((v) => (v + (255 - v) * 0.6) * o), R = Math.ceil(r) + 1;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const u = Math.sqrt(i * i + j * j); if (u < r + 0.35) this.koy(x + i, y + j, r >= 2.5 && (i + j) / r > 0.75 ? koyu : r >= 2 && (i + j) / r < -0.8 ? parlak : ana); else if (r >= 2 && u < r + 1.25) this.koy(x + i, y + j, [4, 2, 10]); }
  }
  bas() { this.g.putImageData(this.im, 0, 0); }
}
