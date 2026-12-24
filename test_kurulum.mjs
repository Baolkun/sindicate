import assert from "node:assert";
const ogeler = new Map(), al = (s) => ogeler.get(s) || ogeler.set(s, oge()).get(s);
const oge = () => new Proxy({ dataset: {}, style: { setProperty() {} }, hidden: true, value: "" }, { get: (o, k) => (k in o ? o[k] : k === "querySelector" ? al : k === "querySelectorAll" ? () => [] : () => {}), set: (o, k, v) => ((o[k] = v), true) });
globalThis.document = { querySelector: al, createElement: oge, activeElement: null };
globalThis.CSS = { escape: (s) => s };
globalThis.location = { search: "?k=anahtar&ses" };
const kayitli = { surum: 1, varsayilan: "benim", bolumler: [{ id: "benim", ad: "MY TEAM", renk: "#ff0000", tema: "oyun" }], klasorler: { tez: "benim" }, kisiler: { local_1: "benim" }, duzen: { benim: [["masa", 1, 1, 0]] } };
let okuma = 0, yazilan = null;
globalThis.fetch = async (yol, o) => {
  assert.equal(o.headers["X-Kontrol"], "anahtar");
  if (o.method === "POST") { yazilan = JSON.parse(o.body); return { ok: true }; }
  okuma++;
  if (okuma === 1) throw new Error("kapali");
  if (okuma === 2) return { ok: false };
  return { ok: true, json: async () => ({ ayar: kayitli, klasorler: [{ ad: "tez", n: 3, yol: "/x/tez" }] }) };
};
const { kurulumKur } = await import("./web/kurulum.js"), B = await import("./web/bolumler.js");
const k = kurulumKur({ efekt() {}, yenile() {}, acilirken() {}, ilkBitti() {} });
await k.basla();
assert.equal(okuma, 3);
assert.equal(al("#hata").hidden, false);
assert.deepEqual(B.ayar, kayitli);
await k.ac();
await al("#kbitti").onclick();
assert.deepEqual(yazilan, kayitli);
console.log("tamam");
