import assert from "node:assert";
const bos = () => new Proxy({}, { get: (h, k) => h[k] ?? (k === "getImageData" ? (x, y, w, d) => ({ data: new Uint8ClampedArray(w * d * 4), width: w, height: d }) : /^create/.test(k) ? () => ({ addColorStop() {}, data: new Uint8ClampedArray(4e6) }) : k === "measureText" ? () => ({ width: 5 }) : () => {}), set: (h, k, v) => ((h[k] = v), true) });
const tuval = () => { const g = bos(); return { width: 1, height: 1, getContext: () => g }; };
globalThis.document = { createElement: tuval, querySelector: () => null, body: { dataset: {} } };
globalThis.devicePixelRatio = 2;
const { bolumKur, TEMA } = await import("./web/bolumler.js"), { ARSA } = await import("./web/arsa.js"), { otomatik } = await import("./web/yerlesim.js"), { Sahne } = await import("./web/sahne.js");

Sahne.dis = {};
const temalar = Object.keys(TEMA), tum = temalar.map((tema, i) => ({ id: "b" + i, ad: "B" + i, renk: "#ffffff", tema }));
let bolumler; const ayarla = (duzen) => bolumKur({ surum: 1, varsayilan: "b0", bolumler, klasorler: Object.fromEntries(bolumler.map((b, i) => ["proje" + i, b.id])), kisiler: {}, ...(duzen && { duzen }) });
let tohum = 5; const zar = () => ((tohum = (tohum * 48271) % 2147483647) / 2147483647), sec = (l) => l[Math.floor(zar() * l.length)];
const DURUM = ["calisiyor", "arkada", "bosta", "bekliyor", "bitti"];
const oturum = (i) => ({ id: "o" + i, ad: "Is " + i, klasor: "proje" + (i % 6), proje: "", durum: sec(DURUM), ekran: "", acilis: i, beri: i, kisi: {} });
const icinde = (x, y, [a, b, w, d], p = 0) => x > a - p && x < a + w + p && y > b - p && y < b + d + p;

function dene(ad, duzen) {
  ayarla(duzen);
  const s = new Sahne(1200, 700), arsalar = Object.keys(s.arsalar).map((k) => ARSA[k]), say = { adim: 0, esya: 0, bina: 0, ucus: 0 }, ornek = [];
  const yakin = (w) => [w.m, w.kalkis, w.oncekiMasa].some((m) => m && m.z === w.z && Math.hypot(m.x - w.x, m.y - w.y) < 17);
  let liste = Array.from({ length: 20 }, (_, i) => oturum(i));
  s.guncelle(liste);
  for (let tur = 0; tur < 250; tur++) {
    for (let i = 0; i < 1 + zar() * 3; i++) sec(liste).durum = sec(DURUM);
    if (zar() < 0.15) { const o = sec(liste); s.gonder(o.id); liste = liste.filter((q) => q !== o); }
    if (zar() < 0.15) liste.push(oturum(100 + tur));
    s.guncelle(liste);
    for (const w of s.isciler.values()) if (!w.yuruyor) w.kalkis = { x: w.x, y: w.y, z: w.z };
    if (zar() < 0.2) { const w = s.isciler.get(sec(liste).id), a = sec(arsalar); if (w) s.indir(w.o.id, { x: a.x + 10 + zar() * (a.w - 20), y: a.y + 10 + zar() * (a.d - 20), z: a.z, id: "x" }); w && (w.birakildi = 60); }
    for (let k = 20 + zar() * 160; k > 0; k--) {
      s.yuru(30);
      for (const w of s.isciler.values()) {
        if (w.sonMasa !== w.m) { w.oncekiMasa = w.sonMasa; w.sonMasa = w.m; }
        if (!w.yol.length) { w.kalkis = { x: w.x, y: w.y, z: w.z }; continue; }
        if (w.birakildi > 0) { w.birakildi--; continue; }
        say.adim++;
        const { x, y, z } = w, oda = arsalar.find((a) => icinde(x, y, [a.x, a.y, a.w, a.d], -0.01)), basamak = arsalar.find((a) => icinde(x, y, [a.merdiven[0], a.merdiven[2], a.merdiven[1], a.merdiven[4]], 0.5));
        let tur = null;
        if (z > 0.5 ? !(oda && Math.abs(oda.z - z) < 0.5) && !basamak : oda) tur = z > 0.5 ? "ucus" : "bina";
        else if (!basamak && !yakin(w) && s.engeller.some(([a, b, c, d, e]) => Math.abs(c - z) < 0.5 && icinde(x, y, [a, b, d, e], -0.5))) tur = "esya";
        if (tur) { say[tur]++; if (ornek.length < 6) ornek.push([tur, w.o.id, x, y, z].join(" ")); }
      }
    }
  }
  console.log(ad, JSON.stringify(say), ornek);
  return say;
}
for (let n = 1; n <= 6; n++) {
  bolumler = tum.slice(0, n); ayarla();
  const s = new Sahne(1200, 700), masa = Object.values(s.masalar).flat().length;
  const l = Array.from({ length: masa + 1 }, (_, i) => ({ ...oturum(i), klasor: "proje0", durum: "bosta" })), son = l.at(-1);
  s.guncelle(l);
  assert(!s.isciler.has(son.id) && s.fazla === 1);
  son.durum = "bekliyor"; s.guncelle(l);
  assert.equal(s.isciler.get(son.id)?.sira, 0, `${n} bolum`);
}
const PAY = ["A", "C", "D", "B", "E", "F"];
for (const [kay, n] of [[0, 6], [2, 5], [3, 6], [5, 6], [4, 3], [6, 1]]) {
  bolumler = tum.map((_, i) => tum[(i + kay) % tum.length]).slice(0, n).map((b, i) => ({ ...b, id: "b" + i }));
  ayarla();
  const duzen = Object.fromEntries(bolumler.map((b, i) => [b.id, otomatik(b.id, ARSA[PAY[i]])]));
  for (const [ad, d] of [["otomatik", null], ["elle", duzen]]) {
    const { adim, ...hata } = dene(`${kay} ${n} ${ad}`, d);
    if (!process.env.OLC) { assert(adim > 5000); assert.deepEqual(hata, { esya: 0, bina: 0, ucus: 0 }, `${kay} ${n} ${ad}`); }
  }
}
console.log("tamam");
