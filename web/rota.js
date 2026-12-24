import { ARSA } from "./arsa.js";
import { ODA } from "./sunucuoda.js";
import { izgara, kapiX, BIRIM } from "./yerlesim.js";

const K = BIRIM / 2, PAY = 2, YAKIN = 6, DONUS = 3, ESYA = 60, YON = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export function agKur(x, y, en, boy, bedel = 1) { return { x, y, en, boy, bedel: new Uint8Array(en * boy).fill(bedel) }; }
export function boya(ag, [x, y, w, d], pay, deger) {
  const { en, boy, bedel } = ag, bas = (n, o) => Math.max(0, Math.floor((n - pay - o) / K + 0.5)), son = (n, o, u) => Math.min(u, Math.ceil((n + pay - o) / K - 0.5));
  for (let j = bas(y, ag.y); j < son(y + d, ag.y, boy); j++) for (let i = bas(x, ag.x); i < son(x + w, ag.x, en); i++) bedel[j * en + i] = deger(bedel[j * en + i]);
}
export function engelle(ag, liste) {
  for (const e of liste) boya(ag, e, YAKIN, (b) => (b === 1 ? 2 : b));
  for (const e of liste) boya(ag, e, PAY, (b) => b && ESYA);
  return ag;
}

export function ara({ x, y, en, boy, bedel }, [bx, by], [sx, sy]) {
  const hucre = (p, q) => Math.max(0, Math.min(boy - 1, Math.floor((q - y) / K))) * en + Math.max(0, Math.min(en - 1, Math.floor((p - x) / K)));
  const bas = hucre(bx, by), son = hucre(sx, sy), uzak = new Uint32Array(en * boy * 4).fill(-1), once = new Int32Array(en * boy * 4).fill(-1), kova = [[]];
  let bitis = -1;
  for (let n = 0; n < 4; n++) { uzak[bas * 4 + n] = 0; kova[0].push(bas * 4 + n); }
  for (let u = 0; u < kova.length && bitis < 0; u++) for (const d of kova[u] || []) {
    if (uzak[d] !== u) continue;
    const h = d >> 2, i = h % en, j = (h - i) / en;
    if (h === son) { bitis = d; break; }
    for (let n = 0; n < 4; n++) {
      const p = i + YON[n][0], q = j + YON[n][1], c = (q * en + p) * 4 + n;
      if (p < 0 || q < 0 || p >= en || q >= boy || !bedel[c >> 2]) continue;
      const v = u + bedel[c >> 2] + (n === (d & 3) ? 0 : DONUS);
      if (v < uzak[c]) { uzak[c] = v; once[c] = d; (kova[v] ||= []).push(c); }
    }
  }
  const l = [];
  for (let d = bitis; d >= 0; d = once[d]) if (once[d] < 0 || !l.length || (d & 3) !== l.at(-1)[2]) l.push([x + ((d >> 2) % en + 0.5) * K, y + (Math.floor((d >> 2) / en) + 0.5) * K, d & 3]);
  if (l.length < 2) return [[sx, sy]];
  l.reverse();
  const yol = l.map(([p, q]) => [p, q]), m = yol.length - 1, hizala = (n, ucNokta, k) => { const e = l[n][2] < 2 ? 1 : 0, uygun = Math.abs(yol[k][e] - ucNokta[e]) <= K / 2; if (uygun) yol[k][e] = ucNokta[e]; return uygun; };
  if (m > 1) hizala(1, [bx, by], 1);
  if (hizala(m, [sx, sy], m - 1)) yol[m] = [sx, sy]; else yol.push([sx, sy]);
  return yol.slice(1);
}

const KALDIRIM = [340, 382];
export function sokakAgi(engeller, dolu, sol) {
  const x = Math.floor(sol / K) * K, y = -180, ag = agKur(x, y, Math.ceil((ODA.x + ODA.w - x) / K), Math.ceil((KALDIRIM[1] - y) / K), 0), ac = (d) => boya(ag, d, 0, () => 1);
  ac([180, -36, 256, KALDIRIM[1] + 36]); ac([x, KALDIRIM[0], ODA.x + ODA.w - x, KALDIRIM[1] - KALDIRIM[0]]);
  if (dolu.E) ac([ARSA.E.x - 10, ARSA.E.y - 10, -26 - ARSA.E.x, 350 - ARSA.E.y]);
  if (dolu.F) ac([ARSA.F.x - 10, ARSA.F.y - 10, ARSA.F.w + 20, -26 - ARSA.F.y]);
  engelle(ag, engeller.filter((e) => e[2] === 0).map(([a, b, , w, d]) => [a, b, w, d]));
  for (const { x, y, w, d } of Object.values(ARSA)) { boya(ag, [x, y, w, d], YAKIN, (b) => (b === 1 ? 2 : b)); boya(ag, [x, y, w, d], PAY, () => 0); }
  return ag;
}
export function odaAgi(a, engeller) {
  const z = izgara(a), ag = agKur(z.x, z.y, z.en * 2, z.boy * 2);
  return engelle(ag, engeller.filter((e) => e[2] === a.z && e[0] >= a.x && e[0] <= a.x + a.w && e[1] >= a.y && e[1] <= a.y + a.d).map(([p, q, , w, d]) => [p, q, w, d]));
}

export function rota({ sokak, oda }, dolu, bas, son, bekleyen = []) {
  const kat = (z) => (q) => [q[0], q[1], z], nerede = ([x, y, z]) => {
    if (z <= 0) return null;
    for (const ad of Object.keys(dolu)) {
      const a = ARSA[ad], [mx, mw, my, , uz] = a.merdiven;
      if (x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.d) return { ad, a, ic: true };
      if (x >= mx && x <= mx + mw && y >= my && y <= my + uz) return { ad, a };
    }
    return null;
  };
  const s = nerede(bas), h = nerede(son), kapi = (a) => [kapiX(a), a.y + a.d], esik = (a) => [kapiX(a), a.y + a.d - K], dip = (a) => [kapiX(a), a.y + a.d + a.merdiven[4]];
  const icerde = (k, p, q) => ara(oda(k.ad), p, q).map(kat(k.a.z));
  if (s && h && s.ad === h.ad) return s.ic ? icerde(s, bas, son) : [[...kapi(s.a), s.a.z], [...esik(s.a), s.a.z], ...icerde(s, esik(s.a), son)];
  const yol = [], cikis = s ? dip(s.a) : bas, giris = h ? dip(h.a) : son;
  if (s) { if (s.ic) yol.push(...icerde(s, bas, esik(s.a)), [...kapi(s.a), s.a.z]); yol.push([...cikis, 0]); }
  const ag = sokak(), dar = bekleyen.length ? engelle({ ...ag, bedel: ag.bedel.slice() }, bekleyen.map(([x, y]) => [x - 5, y - 4, 10, 8])) : ag;
  yol.push(...ara(dar, cikis, giris).map(kat(0)));
  if (h) yol.push([...kapi(h.a), h.a.z], [...esik(h.a), h.a.z], ...icerde(h, esik(h.a), son));
  return yol;
}
