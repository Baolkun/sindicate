import assert from "node:assert";
const { adi, kisa, renk, kalan, ozet } = await import("./web/limit.js");

const simdi = Date.parse("2026-12-24T10:42:00Z"), sonra = (dk) => new Date(simdi + dk * 60000).toISOString();
for (const [dk, metin] of [[28, "resets in 28 min ("], [60, "resets in 1 h ("], [125, "resets in 2 h 5 min ("], [24 * 60, "resets in 1 day ("], [43 * 60 + 18, "resets in 1 day 19 h ("], [72 * 60, "resets in 3 days ("]]) assert(kalan(sonra(dk), simdi).startsWith(metin), `${dk} ${kalan(sonra(dk), simdi)}`);
assert.equal(kalan(sonra(-1), simdi), "resets now");
assert.equal(kalan(null, simdi), "");
const fable = { tur: "weekly_scoped", grup: "weekly", model: "Fable" };
assert.deepEqual([adi(fable), kisa(fable)], ["Weekly, Fable", "FABLE"]);
assert.deepEqual([adi({ tur: "yeni_tur", grup: "", model: "" }), kisa({ tur: "session" })], ["yeni tur", "5H"]);
assert.deepEqual([0, 69, 70, 89, 90, 100].map(renk).map((r, i, l) => l.indexOf(r)), [0, 0, 2, 2, 4, 4]);
assert.equal(ozet({ hal: "tamam", limitler: [{ tur: "session", yuzde: 80 }] }), "5-hour limit 80% used");
assert.equal(ozet({ hal: "giris" }), "connect to see your limits");
assert.equal(ozet({ hal: "" }), "reading your limits");
console.log("tamam");
