import assert from "node:assert";
const { Ag } = await import("./web/ag.js");

const v = { gruplar: [{ ad: "a", renk: "#3b82f6", n: 2 }, { ad: "b", renk: "#10b981", n: 1 }], notlar: [["a/1.md", 0, 30, "1"], ["a/2.md", 0, 20, "2"], ["b/3.md", 1, 10, "3"]], baglar: [[0, 1], [1, 2]] };
const ag = new Ag();
ag.kur(v);
assert(ag.isi === 1);
ag.otur();
const yapi = ag.yapi, yer = ag.dugum.map((d) => [d.yol, d.x, d.y]);

ag.kur({ ...v, notlar: [["b/3.md", 1, 99, "3"], v.notlar[0], v.notlar[1]], baglar: [[1, 2], [0, 2]] });
assert.equal(ag.isi, 0);
assert.equal(ag.yapi, yapi);
assert(ag.dugum[0].yeni && !ag.dugum[1].yeni);
for (const [yol, x, y] of yer) { const d = ag.dugum.find((d) => d.yol === yol); assert(d.x === x && d.y === y, yol); }

ag.kur({ ...v, baglar: [[0, 1]] });
assert(ag.isi > 0 && ag.yapi === yapi + 1);
console.log("tamam");
