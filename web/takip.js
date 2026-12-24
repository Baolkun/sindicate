export const damga = (m) => { const l = [...m.replace(/[\s\u200b\ufeff]+/g, "")]; return [l.length, l.slice(0, 80).join("")]; };

export function takipHali(y, o, simdi) {
  const gelen = o?.gelen || [], k = o?.kuyruk, benim = ([z, n, b]) => z >= y.bas && n === y.damga[0] && b === y.damga[1];
  const aldi = y.cevap && k && k.zaman >= y.bas && !gelen.some((g) => g[0] >= y.bas && !benim(g));
  if (!aldi) y.kapandi = 0; else if (!k.acik) y.kapandi ||= simdi;
  if (gelen.some(benim) || (y.kapandi && simdi - y.kapandi > 9000)) return "ulasti";
  if (y.hal !== "yolda") return null;
  if (aldi && k.acik) return "sirada";
  return y.cevap && simdi - y.cevap > 45000 ? "kayip" : null;
}
