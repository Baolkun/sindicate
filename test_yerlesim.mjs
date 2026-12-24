import assert from "node:assert";
const B = await import("./web/bolumler.js"), { TEMA, bolumKur } = B;
const { VARLIKLAR } = await import("./web/varlik.js");
const { ARSA, doseme } = await import("./web/arsa.js");
const { BITKILER, izgara, hucre, konum, engel, enYakin, sigdir, yolBul, otomatik, duzeni } = await import("./web/yerlesim.js");

const kur = (tema, klasorler = {}, duzen) => bolumKur({ surum: 1, varsayilan: "x", bolumler: [{ id: "x", ad: "X", renk: "#ffffff", tema }], klasorler, ...(duzen && { duzen }) });
const adlar = ["reef", "music", "space", "bank", "robot", "lab", "gym", "food", "photo", "yarn", "car", "travel", "book", "clock", "shop", "chat", "cat", "home", "server", "files", "abc"];
const dolu = (a, l, x, y) => l.some((p) => { const z = izgara(a), [e, f] = hucre(p), i = (x - z.x) / 8, j = (y - z.y) / 8; return i > p[1] && i < p[1] + e && j > p[2] && j < p[2] + f; });

for (const [ad, a] of Object.entries(ARSA)) for (const tema of Object.keys(TEMA)) for (let k = 0; k < adlar.length; k += 3) {
  kur(tema, Object.fromEntries(adlar.slice(k, k + 5).map((s) => [s, "x"])));
  const l = otomatik("x", a), masalar = l.filter((p) => p[0] === "masa"), yer = `${ad} ${tema} ${k}`;
  assert.equal(l.length, a.masa.length + doseme("x", a).length + a.bitki.length, yer);
  assert.equal(masalar.length, a.masa.length, yer);
  assert.deepEqual(sigdir(a, l), l, yer);
  l.forEach((p, i) => assert.equal(engel(a, l.filter((_, n) => n !== i), p), null, yer));
  for (const p of masalar) {
    const yol = yolBul(a, l, p), son = a.yol(0, a.z).slice(1), { x, y } = konum(a, p);
    assert.deepEqual(yol.slice(-son.length), son);
    const ic = yol.slice(0, -son.length);
    for (let i = 0; i < ic.length; i++) {
      const [p0, p1] = [ic[i], ic[i + 1] || ic[i]];
      for (let t = 0; t <= 1; t += 0.05) assert(!dolu(a, l, p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t), `${yer}: ${x},${y}`);
    }
  }
}

const a = ARSA.D, z = izgara(a), masa = ["masa", 1, 1, 0];
assert.equal(engel(a, [masa], ["puf", 3, 3, 0]), "dolu");
assert.equal(engel(a, [], ["puf", z.en - 1, 0, 0]), "disari");
assert.equal(engel(a, [], ["puf", z.kapi, z.boy - 2, 0]), "kapi");
const duvar = [["kahveBari", 0, 8, 0], ["kahveBari", 6, 8, 0]];
assert.equal(engel(a, [masa, ...duvar], ["kahveBari", 12, 8, 0]), "yol");
assert.equal(engel(a, duvar, ["kahveBari", 12, 8, 0]), null);
assert.equal(enYakin(a, [masa], ["masa", 1, 1, 1], 0), null);
assert(!engel(a, [masa], enYakin(a, [masa], ["masa", 1, 1, 1])));

kur("oyun", {}, { x: [masa, ["puf", 9, 9, 0]] });
assert.deepEqual(duzeni("x", a), B.ayar.duzen.x);
kur("oyun", {}, { x: [["yok", 1, 1, 0], ["puf", 0.5, 1, 0], null, ["puf", 9, 9, 0]] });
assert.equal(duzeni("x", a), null);
kur("oyun", {}, { x: "bozuk" });
assert.equal(duzeni("x", a), null);
kur("oyun", {}, { x: otomatik("x", ARSA.A) });
const kucuk = duzeni("x", ARSA.F);
assert(kucuk.length > 3 && kucuk.every((p, i) => !engel(ARSA.F, kucuk.filter((_, n) => n !== i), p)));

const { AD } = await import("./web/duzen.js");
for (const t of ["masa", ...BITKILER, ...VARLIKLAR]) assert(AD[t], t);
console.log("tamam");
