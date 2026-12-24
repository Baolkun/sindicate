export function anahtarlar(metin, sabit) {
  const govde = metin.match(new RegExp(`^const ${sabit} = \\{\\n([\\s\\S]*?)^\\};?$`, "m"));
  const l = govde ? [...govde[1].matchAll(/(?:^  |\), )(\w+)(?:: [({]|\()/gm)].map((m) => m[1]) : [];
  if (!l.length) throw new Error(`${sabit} türleri koddan okunamadı`);
  return l;
}

const turler = (f) => [...f.toString().matchAll(/\b(?:tur|poz) [!=]== "(\w+)"/g)].map((m) => m[1]);

export function izle(M, kaynak) {
  const beklenen = new Set(), gorulen = new Set(), izleyen = { acik: true, eksikler: (yapi) => [...beklenen].filter((k) => !gorulen.has(k) && !yapi.includes(k)) };
  const bekle = (ad, l) => l.forEach((t) => beklenen.add(`${ad}: ${t}`));
  bekle("bitki", turler(M.cizim.bitkiResmi));
  bekle("kisi", turler(M.cizim.kisi));
  bekle("ekran", anahtarlar(kaynak.esyalar, "CIZ"));
  bekle("dukkan", anahtarlar(kaynak.dukkan, "IC"));
  bekle("masaustu", anahtarlar(kaynak.masaustu, "CIZ"));
  const sar = (ad, f) => function (...a) {
    if (izleyen.acik) { gorulen.add(ad); for (const x of a.flat()) if (typeof x === "string") gorulen.add(`${ad}: ${x}`); }
    return f.apply(this, a);
  };
  const sokak = M.sokak.Sokak.prototype;
  for (const p of [Object.getPrototypeOf(sokak), sokak]) for (const ad of Object.getOwnPropertyNames(p)) if (ad !== "constructor") {
    beklenen.add(ad); bekle(ad, turler(p[ad])); p[ad] = sar(ad, p[ad]);
  }
  M.masaustu = { ...M.masaustu, masaustu: sar("masaustu", M.masaustu.masaustu) };
  M.cizim = { ...M.cizim, kisi: sar("kisi", M.cizim.kisi) };
  return izleyen;
}
