import assert from "node:assert";
const { damga, takipHali } = await import("./web/takip.js");

const y = (ek) => ({ id: "a", damga: damga("iki satır\n👍"), bas: 1000, hal: "yolda", cevap: 2000, ...ek }), benim = [1500, 9, "ikisatır👍"], baska = [1500, 5, "baska"], acik = { zaman: 1500, acik: true }, kapali = { zaman: 1500, acik: false };
assert.deepEqual(y().damga, benim.slice(1));
assert.equal(takipHali(y(), { gelen: [benim] }, 3000), "ulasti");
assert.equal(takipHali(y(), { gelen: [[500, ...benim.slice(1)]] }, 3000), null);
assert.equal(takipHali(y(), { gelen: [], kuyruk: acik }, 3000), "sirada");
assert.equal(takipHali(y({ hal: "sirada" }), { gelen: [], kuyruk: acik }, 99000), null);
assert.equal(takipHali(y({ cevap: 0 }), { gelen: [], kuyruk: acik }, 3000), null);
assert.equal(takipHali(y(), { gelen: [], kuyruk: { ...acik, zaman: 500 } }, 3000), null);

const s = y(), o = { gelen: [], kuyruk: kapali };
assert.equal(takipHali(s, o, 3000), null);
assert.equal(takipHali(s, o, 12001), "ulasti");
const c = y();
takipHali(c, o, 3000);
assert.equal(takipHali(c, { gelen: [baska], kuyruk: kapali }, 13000), null);
assert.equal(takipHali(c, { gelen: [baska], kuyruk: kapali }, 47001), "kayip");
assert.equal(takipHali(y(), undefined, 47000), null);
assert.equal(takipHali(y(), undefined, 47001), "kayip");
console.log("tamam");
