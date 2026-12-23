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

const kisi = { id: "local_1", ad: "Reels", klasor: "shop", proje: "" };
assert.equal(bolum.ata("local_1", "x"), undefined);
assert.equal(bolumBul(kisi), "x");
assert.equal(bolum.ata("local_1", "silinmis"), "x");
assert.equal(bolumBul(kisi), "y");
bolum.ata("local_1", null);
assert.equal(bolumBul(kisi), "y");
assert.equal(bolum.elle("constructor"), null);

const { adres, esler } = await import("./web/alim.js"), is = (bolum, klasor, metin, zaman = 1000) => ({ bolum, klasor, damga: [metin.length, metin], zaman }), yeni = (id, klasor, metin, acilis = 2000) => ({ id, klasor, acilis, gelen: metin ? [[acilis, metin.length, metin]] : [] }), kimse = () => null;
const u = new URL(adres("/a b/c+d&e", "1+1 & ö\n?"));
assert.deepEqual([u.searchParams.get("folder"), u.searchParams.get("q")], ["/a b/c+d&e", "1+1 & ö\n?"]);
assert(!adres("", "x").includes("folder"));
assert.deepEqual(esler([is("x", "shop", "bir"), is("y", "shop", "iki")], [yeni("b", "shop", "iki"), yeni("a", "shop", "degisti")], kimse, 3000), { kalan: [], bulunan: [["b", "y"], ["a", "x"]] });
assert.equal(esler([is("x", "shop", "bir")], [yeni("eski", "shop", "bir", 500), yeni("bos", "shop", ""), yeni("yan", "tez", "iki")], kimse, 3000).kalan.length, 1);
assert.equal(esler([is("x", "", "bir")], [yeni("a", "", "iki")], kimse, 3000).bulunan.length, 0);
assert.equal(esler([is("x", "shop", "bir")], [], kimse, 1000 + 3600000).kalan.length, 0);

const adlar = Array.isArray(VARLIKLAR) ? VARLIKLAR : Object.keys(VARLIKLAR), secim = varlikSec(["weather", "music", "abc", "abc2"]);
assert.equal(new Set(secim).size, secim.length);
assert(secim.every((v) => adlar.includes(v)) && adlar.includes(varlikBul("music")));
for (const t of Object.values(TEMA)) for (const v of [...t.imza, ...t.esya]) assert(adlar.includes(v), v);
console.log("tamam");
