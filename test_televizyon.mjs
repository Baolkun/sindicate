import assert from "node:assert";
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.location = { search: "" };
globalThis.window = globalThis;
const { adresYap, molaZamani } = await import("./web/televizyon.js");

assert.equal(adresYap("  "), "");
assert.equal(adresYap("http://a.com/x"), "https://a.com/x");
assert.equal(adresYap("youtu.be/abc?t=5"), "https://youtu.be/abc?t=5");
assert.equal(adresYap("leyla ile mecnun 1. bölüm"), "https://www.youtube.com/results?search_query=" + encodeURIComponent("leyla ile mecnun 1. bölüm"));
assert.equal(adresYap("javascript:alert(1)").startsWith("https://www.youtube.com/results"), true);

const soru = { id: "a", anahtar: "1", durum: "bekliyor" }, biten = { id: "b", anahtar: "1", durum: "bitti" }, o = { hep: false, ilk: 1000, ertele: 0, simdi: 2000 };
assert.equal(molaZamani([], { ...o, hep: true }), false);
assert.equal(molaZamani([biten], o), false);
assert.equal(molaZamani([biten], { ...o, hep: true }), true);
assert.equal(molaZamani([biten], { ...o, simdi: 1000 + 600000 }), true);
assert.equal(molaZamani([biten, soru], o), true);
assert.equal(molaZamani([soru], { ...o, ertele: 3000 }), false);
assert.equal(molaZamani([soru], { ...o, bilinen: new Set(["a1"]) }), false);
assert.equal(molaZamani([soru], { ...o, bilinen: new Set(["a0"]) }), true);
assert.equal(molaZamani([soru], { ...o, simdi: 1000 + 600000, bilinen: new Set(["a1"]) }), true);
console.log("tamam");
