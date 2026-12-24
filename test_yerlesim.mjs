import assert from "node:assert";
const B = await import("./web/bolumler.js"), { TEMA, bolumKur } = B;
const { VARLIKLAR } = await import("./web/varlik.js");
const { ARSA, doseme } = await import("./web/arsa.js");
const { BITKILER, izgara, engel, enYakin, sigdir, otomatik, duzeni } = await import("./web/yerlesim.js");

const kur = (tema, klasorler = {}, duzen) => bolumKur({ surum: 1, varsayilan: "x", bolumler: [{ id: "x", ad: "X", renk: "#ffffff", tema }], klasorler, ...(duzen && { duzen }) });
const adlar = ["reef", "music", "space", "bank", "robot", "lab", "gym", "food", "photo", "yarn", "car", "travel", "book", "clock", "shop", "chat", "cat", "home", "server", "files", "abc"];

for (const [ad, a] of Object.entries(ARSA)) for (const tema of Object.keys(TEMA)) for (let k = 0; k < adlar.length; k += 3) {
  kur(tema, Object.fromEntries(adlar.slice(k, k + 5).map((s) => [s, "x"])));
  const l = otomatik("x", a), masalar = l.filter((p) => p[0] === "masa"), yer = `${ad} ${tema} ${k}`;
  assert.equal(l.length, a.masa.length + doseme("x", a).length + a.bitki.length, yer);
  assert.equal(masalar.length, a.masa.length, yer);
  assert.deepEqual(sigdir(a, l), l, yer);
  l.forEach((p, i) => assert.equal(engel(a, l.filter((_, n) => n !== i), p), null, yer));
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
