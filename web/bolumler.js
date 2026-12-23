export const TEMA = {
  yazilim: { ad: "APPS", soz: "Apps", renk: "#40f0e0", imza: ["kahveBari"], esya: ["sehpa", "puf", "yazici"], duvar: ["ekran:grafik", "cihaz", "beyaztahta", "afis"], puf: "#ff8048", bul: /\b(app|ios|swift|kotlin|flutter|react)\b|abonelik|paywall|testflight|widget/i },
  tanitim: { ad: "MARKETING", soz: "Marketing", renk: "#ff48c8", imza: ["studyo", "kamera"], esya: ["askilik", "puf", "tvler", "kanepe", "sehpa"], duvar: ["ekran:video", "ilham", "afis", "beyaztahta"], puf: "#ffd040", bul: /\baso\b|app ?store|anahtar kelime|keyword|reels?\b|\bmusic\b|müzik|tiktok|slayt|slideshow|video|carousel|reklam|marketing|distribution|instagram|tanıtım|\bseo\b|social|sosyal|newsletter|campaign/i },
  oyun: { ad: "GAMES", soz: "Games", renk: "#90f040", imza: ["atariler"], esya: ["masaHokey", "heykel", "puf"], duvar: ["ekran:oyun", "afis", "mantar", "ilham"], puf: "#c060ff", bul: /roblox|zomb|\brobo\b|oyun|game|unity|godot|unreal|minecraft|\bmc\b/i },
  tasarim: { ad: "DESIGN", soz: "Design", renk: "#ffd24a", imza: ["sovale"], esya: ["toplanti", "askilik", "puf"], duvar: ["ilham", "afis", "beyaztahta", "ilham"], puf: "#40d0e8", bul: /design|tasar[ıi]m|figma|logo|\bart\b|sanat|ressam|[çc]izim|brand|icon|simge|\bui\b|3d|blender/i },
  ogrenme: { ad: "LEARNING", soz: "Learning", renk: "#6ea8ff", imza: ["kitaplik"], esya: ["kanepe", "kure", "sehpa"], duvar: ["beyaztahta", "mantar", "afis", "ilham"], puf: "#ff6b93", bul: /\bders|course|school|okul|hoca|sunum|exam|s[ıi]nav|thesis|\btez|study|[öo][ğg]ren|learn|kitap|\bbook|homework|[öo]dev|lecture|mikroi[şs]lem/i },
  veri: { ad: "DATA", soz: "Data", renk: "#ff6f5c", imza: ["veri"], esya: ["kasa", "dosya", "sunucu"], duvar: ["ekran:grafik", "beyaztahta", "mantar", "cihaz"], puf: "#50e090", bul: /\bdata|\bveri\b|analy|analiz|\bstat|dashboard|\bsql|trade|borsa|finan|b[üu]t[çc]e|budget|crypto|research|ara[şs]t[ıi]rma/i },
  atolye: { ad: "ODD JOBS", soz: "Odd jobs", renk: "#ff8a3c", imza: ["koliler"], esya: ["tezgah", "sunucu", "tvler"], duvar: ["alet", "mantar", "beyaztahta", "afis"], puf: "#58a0ff", bul: /^(desktop|documents|downloads|developer|projects?|code|src|work|home|claude|\.claude|config|dotfiles|scripts?|tools?|te?mp|test|assistant|asistan|.*vault.*|second.?b.*|notes?|notlar|scratch.*)$/i },
};
export const EN_COK = 6;
const SIRA = ["oyun", "tanitim", "tasarim", "veri", "ogrenme", "yazilim", "atolye"];
const ILK = ["yazilim", "tanitim", "oyun", "atolye"];

export const BOLUM = {};
export let ayar = null;

export const temaBul = (ad) => (TEMA.atolye.bul.test(ad || "desktop") ? "atolye" : SIRA.find((t) => TEMA[t].bul.test(ad.replace(/[-_.]/g, " "))) || "yazilim");

const yeniBolum = (tema) => ({ id: tema, ad: TEMA[tema].ad, renk: TEMA[tema].renk, tema });
export const bolumAc = yeniBolum;

export function oner(klasorler) {
  const say = {}, yer = {};
  for (const k of klasorler) { const t = temaBul(k.ad); yer[k.ad] = t; say[t] = (say[t] || 0) + k.n; }
  let l = Object.keys(say).filter((t) => say[t] > 1 || t === "yazilim");
  if (!l.length) l = [...ILK];
  if (!l.includes("yazilim")) l.push("yazilim");
  if (!l.includes("atolye")) { l.push("atolye"); say.atolye ||= 0; }
  l = l.sort((a, b) => (say[b] || 0) - (say[a] || 0));
  while (l.length > EN_COK) l.splice(l.findLastIndex((t) => t !== "atolye" && t !== "yazilim"), 1);
  return { surum: 1, varsayilan: "atolye", bolumler: l.map(yeniBolum), klasorler: Object.fromEntries(Object.entries(yer).map(([k, t]) => [k, l.includes(t) ? t : "yazilim"])) };
}

export function gecerli(a) {
  const metin = (s, n) => typeof s === "string" && s.trim() && s.length <= n;
  if (!a || !Array.isArray(a.bolumler) || !a.bolumler.length || a.bolumler.length > EN_COK || typeof a.klasorler !== "object" || !a.klasorler || (a.kisiler !== undefined && (typeof a.kisiler !== "object" || !a.kisiler))) return false;
  return a.bolumler.every((b) => b && metin(b.id, 24) && metin(b.ad, 12) && /^#[0-9a-f]{6}$/i.test(b.renk) && Object.hasOwn(TEMA, b.tema)) && a.bolumler.some((b) => b.id === a.varsayilan);
}

export function bolumKur(a) {
  ayar = a;
  for (const k of Object.keys(BOLUM)) delete BOLUM[k];
  for (const b of a.bolumler) BOLUM[b.id] = [b.ad, b.renk, b.tema];
}

export const elle = (id) => (ayar.kisiler && Object.hasOwn(ayar.kisiler, id) && Object.hasOwn(BOLUM, ayar.kisiler[id]) ? ayar.kisiler[id] : null);
export function ata(id, bolum) {
  const { [id]: eski, ...kalan } = ayar.kisiler || {};
  ayar.kisiler = bolum ? { ...kalan, [id]: bolum } : kalan;
  return eski;
}

export function bolumBul(o) {
  const atanmis = elle(o.id);
  if (atanmis) return atanmis;
  const v = ayar.varsayilan, atanan = (k) => (k && Object.hasOwn(ayar.klasorler, k) && BOLUM[ayar.klasorler[k]] ? ayar.klasorler[k] : null), k = atanan(o.klasor), p = atanan(o.proje);
  if (k && k !== v) return k;
  if (p && p !== v) return p;
  const temali = (t) => ayar.bolumler.find((b) => b.tema === t)?.id, konu = SIRA.find((t) => t !== "atolye" && TEMA[t].bul.test(o.ad || "") && temali(t));
  if (konu) return temali(konu);
  if (k) return k;
  const ad = [o.klasor, o.proje].find((s) => s && !TEMA.atolye.bul.test(s));
  return (ad && temali(temaBul(ad))) || v;
}

export function klasorleri(id) { return Object.keys(ayar.klasorler).filter((k) => ayar.klasorler[k] === id); }
bolumKur(oner([]));
