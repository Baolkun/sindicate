import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { anahtarlar, izle } from "./eksik.js";

const oku = (ad) => readFileSync(new URL(`../../web/${ad}.js`, import.meta.url), "utf8");
const kaynak = { esyalar: oku("esyalar"), dukkan: oku("dukkan"), masaustu: oku("masaustu") };

test("türler gerçek koddan okunur", () => {
  assert.deepEqual(anahtarlar(kaynak.esyalar, "CIZ").sort(), ["grafik", "oyun", "video"]);
  assert.deepEqual(anahtarlar(kaynak.dukkan, "IC").sort(), ["berber", "cicek", "corba", "kahve", "tamir"]);
  assert.ok(["akvaryum", "robot0", "robot1"].every((k) => anahtarlar(kaynak.masaustu, "CIZ").includes(k)));
  assert.throws(() => anahtarlar("const BASKA = 1;", "CIZ"));
});

test("çizilmeyen metot ve tür eksik sayılır", () => {
  class Esya { bitki(tur) { return tur; } heykel() {} }
  class Sokak extends Esya { araba([, tur]) { return tur === "taksi"; } cop() {} }
  const M = { sokak: { Sokak }, masaustu: { masaustu() {} }, cizim: { kisi: (g, poz) => poz === "otur", bitkiResmi: (tur) => (tur === "deve" ? 1 : tur === "lale" ? 2 : 0) } };
  const z = izle(M, { esyalar: "const CIZ = {\n  grafik(k) {},\n};", dukkan: "const IC = {\n  kahve: {\n  },\n};", masaustu: "const CIZ = {\n  lens: (k) => {},\n};" });
  const s = new Sokak();
  assert.equal(s.bitki("deve"), "deve");
  assert.equal(s.araba(["#fff", "taksi"]), true);
  M.masaustu.masaustu(null, "lens"); M.cizim.kisi(null, "otur");
  z.acik = false;
  s.heykel();
  assert.deepEqual(z.eksikler(["cop"]).sort(), ["bitki: lale", "dukkan: kahve", "ekran: grafik", "heykel"]);
});
