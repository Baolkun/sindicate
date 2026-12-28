import assert from "node:assert";
const { saglayiciEtiketi, tokenMetni, kaliteRozeti, yanitlanabilirMi, yerelTanklar } = await import("./web/kalite.js");

assert.deepEqual(saglayiciEtiketi("claude"), ["CLAUDE", "#d89458"]);
assert.deepEqual(saglayiciEtiketi("codex"), ["CODEX", "#4ff0b0"]);
assert.deepEqual(saglayiciEtiketi("antigravity"), ["AGY", "#6ea8ff"]);
assert.deepEqual(saglayiciEtiketi("custom_agent"), ["CUSTOM_A", "#c8bcf4"]);

assert.equal(tokenMetni(null), "");
assert.equal(tokenMetni({ toplam: 0 }), "");
assert.equal(tokenMetni({ toplam: 850, verim: 0 }), "850 tok");
assert.equal(tokenMetni({ toplam: 12400, verim: 82 }), "12.4k tok · 82% cache");

assert.equal(kaliteRozeti(null, []), null);
assert.equal(kaliteRozeti({ hal: "pass" }, []).yazi, "PASS");
assert.equal(kaliteRozeti({ hal: "warn" }, []).yazi, "WARN");
assert.equal(kaliteRozeti({ hal: "fail" }, []).yazi, "FAIL");
assert.equal(kaliteRozeti({ hal: "pass" }, [{ id: "x" }]).yazi, "COLLISION");

assert.equal(yanitlanabilirMi(null, {}), false);
assert.equal(yanitlanabilirMi({ id: "local_1" }, {}), true);
assert.equal(yanitlanabilirMi({ id: "local_1" }, null), false);
assert.equal(yanitlanabilirMi({ id: "codex_1", yanitlanabilir: true }, null), true);
assert.equal(yanitlanabilirMi({ id: "agy_1", yanitlanabilir: true }, null), true);

const yerel = [{ tur: "local_cache", yuzde: 90, model: "Cache", detay: "90% hit" }];
assert.equal(yerelTanklar({ hal: "yok", yerel }).yerelMi, true);
assert.equal(yerelTanklar({ hal: "yok", yerel }).hal, "tamam");
assert.equal(yerelTanklar({ hal: "tamam", limitler: [{ tur: "session", yuzde: 10 }], yerel }).yerelMi, undefined);
for (const hal of ["", "giris", "hata"]) assert.equal(yerelTanklar({ hal, yerel }).yerelMi, undefined);
const { ozet } = await import("./web/limit.js");
assert.equal(ozet(yerelTanklar({ hal: "yok", yerel })), "Cache 90% hit");
console.log("tamam");
