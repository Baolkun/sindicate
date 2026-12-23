import assert from "node:assert";
const bolum = await import("./web/bolumler.js"), { TEMA, EN_COK, oner, gecerli, bolumKur, bolumBul, temaBul } = bolum;
const { varlikBul, varlikSec, VARLIKLAR } = await import("./web/varlik.js");

assert.equal(temaBul("dungeon-game"), "oyun");
assert.equal(temaBul("Desktop"), "atolye");
assert.equal(temaBul("weather-app"), "yazilim");
const cok = oner([["game", 9], ["video", 8], ["logo-design", 7], ["sales-data", 6], ["thesis", 5], ["app", 4], ["desktop", 3]].map(([ad, n]) => ({ ad, n })));
assert.equal(cok.bolumler.length, EN_COK);
assert(gecerli(cok) && gecerli(oner([])));
assert(cok.bolumler.some((b) => b.id === cok.varsayilan));
for (const id of Object.values(cok.klasorler)) assert(cok.bolumler.some((b) => b.id === id));
assert(!gecerli({ ...cok, varsayilan: "yok" }) && !gecerli({ ...cok, bolumler: [{ ...cok.bolumler[0], tema: "constructor" }] }) && !gecerli(null));

bolumKur({ surum: 1, varsayilan: "x", bolumler: [{ id: "x", ad: "GENEL", renk: "#ffffff", tema: "atolye" }, { id: "y", ad: "REKLAM", renk: "#ff0000", tema: "tanitim" }], klasorler: { shop: "y", notlar: "x" } });
assert.equal(bolum.ayar.varsayilan, "x");
assert.equal(bolumBul({ ad: "Selam", klasor: "shop", proje: "" }), "y");
assert.equal(bolumBul({ ad: "Reels videosu", klasor: "notlar", proje: "" }), "y");
assert.equal(bolumBul({ ad: "Selam", klasor: "notlar", proje: "shop" }), "y");
assert.equal(bolumBul({ ad: "Selam", klasor: "constructor", proje: "" }), "x");
assert.equal(bolumBul({ ad: "Selam", klasor: "bilinmeyen", proje: "" }), "x");

const adlar = Array.isArray(VARLIKLAR) ? VARLIKLAR : Object.keys(VARLIKLAR), secim = varlikSec(["weather", "music", "abc", "abc2"]);
assert.equal(new Set(secim).size, secim.length);
assert(secim.every((v) => adlar.includes(v)) && adlar.includes(varlikBul("music")));
for (const t of Object.values(TEMA)) for (const v of [...t.imza, ...t.esya]) assert(adlar.includes(v), v);
console.log("tamam");
