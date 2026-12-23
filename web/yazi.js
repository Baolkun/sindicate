const TABLO = "0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0000070000 001C224100 0041221C00 2A1C7F1C2A 08083E0808 0080603000 0808080800 0000606000 2010080402 3E5149453E 00427F4000 7249494946 2141494D33 1814127F10 2745454539 3C4A494931 4121110907 3649494936 464949291E 0000140000 0040340000 0008142241 1414141414 0041221408 0201590906 3E415D594E 7C1211127C 7F49494936 3E41414122 7F4141413E 7F49494941 7F09090901 3E41415173 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F021C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E 7F09192946 2649494932 03017F0103 3F4040403F 0718601807 3F4038403F 6314081463 0304780403 6159494D43 007F414141 0204081020 004141417F 0402010204 4040404040 0003070800 2054547840 7F28444438 3844444428 384444287F 3854545418 00087E0902 18A4A49C78 7F08040478 00447D4000 2040403D00 7F10284400 00417F4000 7C04780478 7C08040478 3844444438 FC18242418 18242418FC 7C08040408 4854545424 04043F4424 3C4040207C 1C2040201C 3C4030403C 4428102844 4C9090907C 4464544C44 0008364100 0000770000 0041360800 0201020402".split(" ");

const HARF = {};
TABLO.forEach((h, i) => {
  HARF[String.fromCharCode(32 + i)] = h.match(/../g).map((x) => parseInt(x, 16) << 3);
});

function turet(yeni, eski, ekler) {
  const k = HARF[eski].slice();
  ekler.forEach(([sutun, sira]) => { k[sutun] |= 1 << (sira + 3); });
  HARF[yeni] = k;
}
const CENGEL = [[2, 7], [1, 8]];
turet("ç", "c", CENGEL);
turet("ş", "s", CENGEL);
turet("Ç", "C", CENGEL);
turet("Ş", "S", CENGEL);
turet("ğ", "g", [[1, -1], [2, 0], [3, -1]]);
turet("Ğ", "G", [[1, -3], [2, -2], [3, -3]]);
turet("ö", "o", [[1, 0], [3, 0]]);
turet("ü", "u", [[1, 0], [3, 0]]);
turet("Ö", "O", [[1, -2], [3, -2]]);
turet("Ü", "U", [[1, -2], [3, -2]]);
turet("İ", "I", [[2, -2]]);
HARF["ı"] = [0, 0x44, 0x7c, 0x40, 0].map((x) => x << 3);
const SAPKA = [[1, 0], [2, -1], [3, 0]];
turet("â", "a", SAPKA);
turet("î", "ı", SAPKA);
turet("û", "u", SAPKA);
HARF["…"] = [0x40, 0, 0x40, 0, 0x40].map((x) => x << 3);
HARF["·"] = [0, 0, 0x08, 0, 0].map((x) => x << 3);
HARF["→"] = [0x08, 0x08, 0x2a, 0x1c, 0x08].map((x) => x << 3);
HARF["▸"] = [0x7f, 0x3e, 0x1c, 0x08, 0].map((x) => x << 3);
HARF["✓"] = [0x10, 0x20, 0x10, 0x08, 0x04].map((x) => x << 3);
Object.keys(HARF).forEach((h) => {
  if (h === " ") { HARF[h] = [0, 0, 0]; return; }
  let k = HARF[h];
  while (k.length > 1 && !k[0]) k = k.slice(1);
  while (k.length > 1 && !k[k.length - 1]) k = k.slice(0, -1);
  HARF[h] = k;
});

export const HARFLER = HARF;
export const ESDEGER = { "—": "-", "–": "-", "’": "'", "‘": "'", "“": '"', "”": '"', "•": "·", "×": "x", "≈": "~", "✔": "✓", "✅": "✓", "›": ">", "«": '"', "»": '"' };

export function temizle(metin) {
  let s = "";
  for (const h of String(metin).normalize("NFC")) {
    const e = ESDEGER[h] || h;
    if (HARF[e]) s += e;
    else {
      const y = e.normalize("NFD")[0];
      s += HARF[y] ? y : "";
    }
  }
  return s.replace(/ +/g, " ").trim();
}

export const cogul = (n, ad) => `${n} ${ad}${n === 1 ? "" : "s"}`;
export const kucult = (metin) => metin.toLowerCase().replace(/\u0307/g, "").replace(/ı/g, "i");
export const sutunlar = (h) => HARF[h] || HARF["?"];
export const SATIR = 12;

export function genislik(metin) {
  let g = 0;
  for (const h of metin) g += sutunlar(h).length + 1;
  return Math.max(0, g - 1);
}

export function sigdir(metin, en) {
  if (genislik(metin) <= en) return metin;
  while (metin && genislik(metin + "…") > en) metin = metin.slice(0, -1);
  return metin.trimEnd() + "…";
}

export function sar(metin, en) {
  const satirlar = [];
  let s = "";
  for (const k of temizle(metin).split(" ")) {
    const aday = s ? s + " " + k : k;
    if (genislik(aday) <= en) { s = aday; continue; }
    if (s) satirlar.push(s);
    s = k;
    while (genislik(s) > en) {
      let n = s.length;
      while (genislik(s.slice(0, n)) > en) n--;
      satirlar.push(s.slice(0, n));
      s = s.slice(n);
    }
  }
  if (s) satirlar.push(s);
  return satirlar;
}

const onbellek = new Map();
export function yaz(g, metin, x, y, renk) {
  const a = renk + "|" + metin;
  let c = onbellek.get(a);
  if (!c) {
    if (onbellek.size > 500) onbellek.clear();
    c = document.createElement("canvas");
    c.width = Math.max(1, genislik(metin));
    c.height = SATIR;
    const k = c.getContext("2d");
    k.fillStyle = renk;
    let sx = 0;
    for (const h of metin) {
      sutunlar(h).forEach((b, i) => {
        for (let r = 0; r < SATIR; r++) if (b & (1 << r)) k.fillRect(sx + i, r, 1, 1);
      });
      sx += sutunlar(h).length + 1;
    }
    onbellek.set(a, c);
  }
  g.drawImage(c, Math.round(x), Math.round(y) - 3);
}

const BUYUK = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6];
const KUCUK = [0, 1, 1, 2, 3, 3, 4, 5, 5, 6];
export function ledSutunlari(metin) {
  const c = [];
  for (const h of metin) {
    const buyuk = /[A-ZÇĞİÖŞÜ0-9]/.test(h);
    const sira = buyuk ? BUYUK : KUCUK;
    for (const b of sutunlar(h)) {
      let y = 0;
      for (let r = 0; r < 3; r++) if (b & (1 << r)) y |= 1 << (r + (buyuk ? 0 : 1));
      sira.forEach((r, i) => { if (b & (1 << (r + 3))) y |= 1 << (i + 14 - sira.length); });
      for (let r = 0; r < 2; r++) if (b & (1 << (r + 10))) y |= 1 << (r + 14);
      c.push(y);
    }
    c.push(0);
  }
  return c;
}
