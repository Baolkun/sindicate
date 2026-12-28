const SAGLAYICI = {
  claude: ["CLAUDE", "#d89458"],
  codex: ["CODEX", "#4ff0b0"],
  antigravity: ["AGY", "#6ea8ff"],
};

export function saglayiciEtiketi(s) {
  const ad = String(s || "claude").toLowerCase();
  return SAGLAYICI[ad] || [ad.toUpperCase().slice(0, 8), "#c8bcf4"];
}

export function tokenMetni(t) {
  if (!t || !t.toplam) return "";
  const sayi = t.toplam >= 1000 ? `${(t.toplam / 1000).toFixed(1)}k` : String(t.toplam);
  return t.verim > 0 ? `${sayi} tok · ${t.verim}% cache` : `${sayi} tok`;
}

export function kaliteRozeti(k, cakisma) {
  if (Array.isArray(cakisma) && cakisma.length) return { hal: "warn", yazi: "COLLISION", renk: "#ffd24a" };
  if (!k || !k.hal) return null;
  if (k.hal === "fail") return { hal: "fail", yazi: "FAIL", renk: "#ff5c86" };
  if (k.hal === "warn") return { hal: "warn", yazi: "WARN", renk: "#ffd24a" };
  return { hal: "pass", yazi: "PASS", renk: "#4ff0b0" };
}

export function yanitlanabilirMi(o, kopru) {
  if (!o) return false;
  if (kopru && o.id?.startsWith("local_")) return true;
  return !!o.yanitlanabilir;
}

export function yerelTanklar(v) {
  if (["yok", "plan"].includes(v?.hal) && Array.isArray(v.yerel) && v.yerel.length) {
    return { hal: "tamam", limitler: v.yerel, yerelMi: true };
  }
  return v;
}
