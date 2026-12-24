import { tuval, izdusum, cizgi, yuzey, serme } from "./cizim.js";
import { ARSA, paylas } from "./arsa.js";
import { BOLUM, ayar, bolumKur } from "./bolumler.js";
import { VARLIKLAR } from "./varlik.js";
import { BIRIM, BITKILER, izgara, hucre, konum, engel, enYakin, otomatik, duzeni } from "./yerlesim.js";

export const AD = {
  masa: "Desk", deve: "Monstera", pasa: "Snake plant", palmiye: "Palm", kaucuk: "Rubber plant", egrelti: "Fern", kaktus: "Cactus",
  akvaryum: "Aquarium", teraryum: "Terrarium", muzik: "Guitar", teleskop: "Telescope", roket: "Rocket", kasa: "Safe", veri: "Data screen", robot: "Robot", beyin: "Brain jar", deney: "Lab bench", spor: "Dumbbells", mutfak: "Kitchen", kamera: "Camera", yumak: "Yarn basket", kure: "Globe", uretici: "3D printer", devre: "Circuit bench", kitaplik: "Bookcase", saat: "Grandfather clock", magaza: "Shopping cart", telefon: "Phone booth", sovale: "Easel", kahveBari: "Coffee bar", studyo: "Film studio", atariler: "Arcade row", masaHokey: "Air hockey", heykel: "Statue", koliler: "Boxes", tezgah: "Workbench", askilik: "Clothes rack", kanepe: "Sofa", sehpa: "Coffee table", puf: "Beanbag", toplanti: "Meeting table", arcade: "Arcade machine", kediAgaci: "Cat tree", tvler: "Old TVs", sunucu: "Server", otomat: "Vending machine", yazici: "Printer", dosya: "File cabinet", ev: "Model house", araba: "Toy car",
};
const NEDEN = { disari: "drop it in a room", dolu: "something is already there", kapi: "keep the door clear", yol: "blocks the way out", son: "a department needs a desk" };
const YON = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }, YAKIN = 14, ESIK = 5, KAYMA = 2.5;
const imza = (l) => l.map((p) => p.join()).sort().join(" ");

export function duzenKur(dis) {
  const kok = document.querySelector("#duzen"), $ = (s) => kok.querySelector(s), raf = $(".raf"), durum = $(".durum");
  let sahne = null, odalar = null, aktif = null, secili = null, ustte = null, el = null, izgaraResmi = null, rafTema = "", suruyor = false, ipucu = false;

  const parcalari = (o, haric) => o.liste.filter((k) => k !== haric).map((k) => k.p);
  const sonMasa = (o, k) => k.p[0] === "masa" && o.liste.filter((q) => q.p[0] === "masa").length === 1;
  const yeniN = (tur) => { if (tur !== "masa") return 0; const l = parcalari(aktif).filter((p) => p[0] === tur).map((p) => p[3] >> 1); let n = 0; while (l.includes(n)) n++; return n * 2; };
  const degisti = () => odalar.some((o) => imza(parcalari(o)) !== o.ilk);
  const soyle = (metin) => { ipucu = false; durum.textContent = metin; };

  function cek(o, p, yer = sahne) {
    const { P } = yer, { x, y, w, d } = konum(o.a, p), [mx, my] = P(x + w / 2, y + d / 2, o.a.z), zemin = tuval(280, 170), zg = zemin.getContext("2d");
    zg.translate(140 - mx, 85 - my);
    const k = Object.assign(Object.create(yer), { sabit: [], canli: [], engeller: [], masalar: { [o.id]: [] }, zg, dilim: true });
    k.parca(o.id, o.a, p);
    const m = k.masalar[o.id][0], sabit = k.sabit;
    if (m) sabit.push({ s: m.s + 1, ...m.kapali });
    const x0 = Math.min(...sabit.map((e) => e.x)) - 8, y0 = Math.min(...sabit.map((e) => e.y)) - 8, c = tuval(Math.max(...sabit.map((e) => e.x + (e.en || e.c.width))) + 8 - x0, Math.max(...sabit.map((e) => e.y + e.c.height)) + 8 - y0);
    return { p, o, sabit, parcalar: [...sabit.map((e) => ({ s: e.s, ciz: (g) => serme(g, e) })), ...k.canli].sort((a, b) => a.s - b.s), zemin, x0, y0, c, mx, my, derin: P.derin(x + w / 2, y + d / 2) };
  }
  function resim(k, t) {
    const g = k.c.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, k.c.width, k.c.height); g.translate(-k.x0, -k.y0);
    for (const e of k.parcalar) e.ciz(g, t);
    return k.c;
  }

  function yerde(x, y) {
    const [ox, oy] = sahne.P(0, 0, 0);
    return odalar.map((o) => { const { a } = o, p = x - ox, q = (y - oy + a.z) * 2, i = (p + q) / 2, j = (q - p) / 2; return { o, i, j, uzak: Math.max(a.x - i, i - a.x - a.w, a.y - j, j - a.y - a.d) }; }).sort((s, t) => s.uzak - t.uzak)[0];
  }
  function bul(x, y) {
    let en1 = null;
    for (const o of odalar) for (const k of o.liste) {
      if (x < k.x0 || y < k.y0 || x >= k.x0 + k.c.width || y >= k.y0 + k.c.height) continue;
      for (const e of k.sabit) {
        const i = Math.floor(x - e.x), j = Math.floor(y - e.y);
        if (i >= 0 && j >= 0 && i < (e.en || e.c.width) && j < e.c.height && (!en1 || e.s > en1.s) && e.c.getContext("2d").getImageData(i + (e.i || 0), j, 1, 1).data[3] > 40) en1 = { s: e.s, k };
      }
    }
    if (en1) return en1.k;
    const { o, i, j, uzak } = yerde(x, y), z = izgara(o.a), p = (i - z.x) / BIRIM, q = (j - z.y) / BIRIM;
    return (uzak <= 0 && o.liste.find((k) => { const [e, f] = hucre(k.p); return p >= k.p[1] && p < k.p[1] + e && q >= k.p[2] && q < k.p[2] + f; })) || null;
  }

  function yaz(metin) {
    const k = secili;
    $(".ad").textContent = `ARRANGE ${BOLUM[aktif.id][0]}`;
    kok.style.setProperty("--r", BOLUM[aktif.id][1]);
    $("#dzcevir").disabled = k?.p[0] !== "masa";
    $("#dzkaldir").disabled = !k;
    $("#dzsifirla").disabled = imza(parcalari(aktif)) === aktif.oto;
    soyle(metin || (k ? `${AD[k.p[0]]} selected. Drag it or use the arrow keys.` : "Drag a piece to move it, or drag in a new one."));
  }
  function etkin(o) { if (aktif !== o) { aktif = o; izgaraResmi = null; rafCiz(); } }
  function sec(k, metin) { secili = k; if (k) etkin(k.o); yaz(metin); }

  function rafCiz() {
    const tema = BOLUM[aktif.id][2];
    if (rafTema === tema) return;
    rafTema = tema;
    const yer = Object.assign(Object.create(sahne), { P: izdusum(0, 0, [1, 0.5], [-1, 0.5]) });
    for (const b of raf.children) {
      const c = resim(cek(aktif, [b.dataset.tur, 0, 0, 0], yer), 0), v = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
      let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (v[(y * c.width + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const d = b.firstChild;
      d.width = x1 - x0 + 1; d.height = y1 - y0 + 1;
      d.style.setProperty("--w", d.width); d.style.setProperty("--h", d.height);
      d.getContext("2d").drawImage(c, -x0, -y0);
    }
  }
  raf.append(...["masa", ...VARLIKLAR, ...BITKILER].map((tur) => {
    const b = document.createElement("button"); let bas = null, surukledi = false;
    b.type = "button"; b.dataset.tur = tur; b.setAttribute("aria-label", `Add: ${AD[tur]}`); b.append(document.createElement("canvas"));
    b.onpointerenter = b.onfocus = () => { if (!el) { soyle(`${AD[tur]}: drag it in or click to add.`); ipucu = true; } };
    b.onpointerleave = b.onblur = () => { if (ipucu && !el && odalar) yaz(); };
    b.onpointerdown = (e) => { surukledi = false; if (e.button === 0) { bas = [e.clientX, e.clientY]; b.setPointerCapture(e.pointerId); } };
    b.onpointermove = (e) => {
      if (!bas || (!surukledi && Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) < ESIK)) return;
      if (!surukledi) { surukledi = true; const n = yeniN(tur), g = cek(aktif, [tur, 0, 0, n]); el = { k: g, g, n, kay: [0, 0] }; sec(null); dis.efekt("ac"); }
      if (el) oynat(...dis.yer(e));
    };
    b.onpointerup = () => { bas = null; if (surukledi) birak(false); };
    b.onpointercancel = () => { bas = null; birak(true); };
    b.onclick = (e) => { if (!(surukledi && e.detail)) ekle(tur); };
    return b;
  }));

  function ekle(tur) {
    const z = izgara(aktif.a), [e, f] = hucre([tur, 0, 0, 0]), p = enYakin(aktif.a, parcalari(aktif), [tur, Math.floor((z.en - e) / 2), Math.floor((z.boy - f) / 2), yeniN(tur)]);
    if (!p) { dis.efekt("kapat"); return soyle(`No space left for this in ${BOLUM[aktif.id][0]}.`); }
    const k = cek(aktif, p);
    aktif.liste.push(k); dis.efekt("tamam"); sec(k);
  }

  function tut(x, y) {
    const k = bul(x, y); if (!k) return;
    sec(k); el = { k, g: k, n: k.p[3], kaynak: k.o, kay: [x - k.mx, y - k.my] };
  }
  function oynat(x, y) {
    if (!el) return;
    el.son = [x, y]; ustte = null;
    kok.classList.add("saydam");
    const mx = x - el.kay[0], my = y - el.kay[1], { o, i, j, uzak } = yerde(mx, my), { k, g, n, kaynak } = el;
    if (uzak > YAKIN) return Object.assign(el, { oynadi: true, o: null, p: null, neden: "disari", dx: Math.round(mx - g.mx), dy: Math.round(my - g.my), ds: 1e5 });
    const z = izgara(o.a), tur = k.p[0], [e, f] = hucre([tur, 0, 0, n]), yer = (v, son) => Math.max(0, Math.min(son, Math.round(v))), p = [tur, yer((i - z.x) / BIRIM - e / 2, z.en - e), yer((j - z.y) / BIRIM - f / 2, z.boy - f), n];
    if (el.o === o && el.aday === p.join()) return;
    el.aday = p.join();
    const son = kaynak && kaynak !== o && sonMasa(kaynak, k), bos = son ? null : enYakin(o.a, parcalari(o, k), p, KAYMA), c = konum(o.a, bos || p), { P } = sahne, [ax, ay] = P(c.x + c.w / 2, c.y + c.d / 2, o.a.z);
    if (el.o !== o) etkin(o);
    Object.assign(el, { oynadi: true, o, p: bos || p, neden: son ? "son" : bos ? null : engel(o.a, parcalari(o, k), p), dx: ax - g.mx, dy: ay - g.my, ds: P.derin(c.x + c.w / 2, c.y + c.d / 2) - g.derin });
    yaz();
  }
  function birak(iptal) {
    const e = el; el = null;
    kok.classList.remove("saydam");
    if (!e?.oynadi) return;
    if (iptal || e.neden) { dis.efekt("kapat"); return sec(e.kaynak ? e.k : null, !iptal && e.o ? `Not placed: ${NEDEN[e.neden]}.` : ""); }
    if (e.kaynak !== e.o) { if (e.kaynak) e.kaynak.liste = e.kaynak.liste.filter((q) => q !== e.k); e.o.liste.push(e.k); }
    Object.assign(e.k, cek(e.o, e.p));
    dis.efekt("tamam"); sec(e.k);
  }
  function koy(p) { Object.assign(secili, cek(secili.o, p)); yaz(); }
  function cevir() {
    if (el?.k.p[0] === "masa") { el.n ^= 1; el.g = cek(el.g.o, ["masa", el.g.p[1], el.g.p[2], el.n]); el.aday = ""; return el.son && oynat(...el.son); }
    if (secili?.p[0] !== "masa") return;
    const [tur, i, j, n] = secili.p, p = enYakin(secili.o.a, parcalari(secili.o, secili), [tur, i, j, n ^ 1], 3);
    if (!p) { dis.efekt("kapat"); return soyle("No space to turn it here."); }
    dis.efekt("ac"); koy(p);
  }
  function kaldir() {
    if (!secili || el) return;
    if (sonMasa(secili.o, secili)) { dis.efekt("kapat"); return soyle("Not removed: a department needs a desk."); }
    secili.o.liste = secili.o.liste.filter((k) => k !== secili);
    ustte = null; dis.efekt("kapat"); sec(null);
  }
  function sifirla() { aktif.liste = otomatik(aktif.id, aktif.a).map((p) => cek(aktif, p)); ustte = null; dis.efekt("ac"); sec(null); }

  function ac() {
    if (odalar) return;
    dis.acilirken();
    odalar = Object.entries(paylas()).map(([ad, id]) => { const a = ARSA[ad], oto = otomatik(id, a), l = duzeni(id, a) || oto; return { id, a, oto: imza(oto), ilk: imza(l), liste: l.map((p) => ({ p })) }; });
    aktif = odalar[0]; rafTema = "";
    kok.hidden = false; raf.scrollTop = 0; dis.efekt("ac");
    dis.kur(ben); sec(null);
    $("#dzbitti").focus({ preventScroll: true });
  }
  function kapat() { odalar = aktif = secili = ustte = el = null; kok.hidden = true; dis.kur(null); }
  async function kaydet() {
    if (suruyor) return;
    if (!degisti()) { dis.efekt("tamam"); return kapat(); }
    suruyor = true;
    const yeni = () => { const { duzen, ...kalan } = ayar, d = { ...duzen }; for (const o of odalar) { const l = parcalari(o), son = imza(l); if (son === o.oto) delete d[o.id]; else if (son !== o.ilk) d[o.id] = l; } return Object.keys(d).length ? { ...kalan, duzen: d } : kalan; };
    const c = await fetch("/bolumler", { method: "POST", headers: { "Content-Type": "application/json", "X-Kontrol": "1" }, body: JSON.stringify(yeni()) }).catch(() => null);
    suruyor = false;
    if (!c?.ok) { dis.efekt("dondu"); return soyle("Could not save. Please try again."); }
    bolumKur(yeni()); dis.efekt("tamam"); kapat();
  }
  function tus(e) {
    if (!odalar) return false;
    if (e.metaKey || e.ctrlKey || e.altKey) return true;
    if (["+", "=", "-", "0", "m", "s"].includes(e.key.toLowerCase())) return false;
    if (e.key === "Escape") { if (secili) sec(null); else if (degisti()) soyle("Press Done to keep the changes, or Cancel."); else { dis.efekt("kapat"); kapat(); } }
    else if (e.key.toLowerCase() === "r" && !e.repeat) cevir();
    else if (e.key === "Delete" || e.key === "Backspace") kaldir();
    else if (YON[e.key] && secili && !el) {
      e.preventDefault();
      const [tur, i, j, n] = secili.p, p = [tur, i + YON[e.key][0], j + YON[e.key][1], n], neden = engel(secili.o.a, parcalari(secili.o, secili), p);
      if (neden) soyle(neden === "disari" ? "That is the edge of the room." : `Not moved: ${NEDEN[neden]}.`); else koy(p);
    }
    return true;
  }
  $("#dzbitti").onclick = kaydet;
  $("#dzvazgec").onclick = () => { if (!suruyor) { dis.efekt("kapat"); kapat(); } };
  $("#dzcevir").onclick = cevir;
  $("#dzkaldir").onclick = kaldir;
  $("#dzsifirla").onclick = sifirla;

  function izgaraCiz() {
    const { P, W, H } = sahne, c = tuval(W, H), g = c.getContext("2d");
    for (const o of odalar) {
      const { a } = o, z = izgara(a), renk = BOLUM[o.id][1], x1 = z.x + z.en * BIRIM, y1 = z.y + z.boy * BIRIM, kapi = Math.max(0, z.kapi - 1);
      g.globalAlpha = o === aktif ? 0.5 : 0.25; yuzey(g, P, z.x, z.y, a.z, z.en * BIRIM, z.boy * BIRIM, "#0a0618");
      g.globalAlpha = 0.6; yuzey(g, P, z.x + kapi * BIRIM, y1 - BIRIM, a.z, (Math.min(z.en, z.kapi + 2) - kapi) * BIRIM, BIRIM, "#ffd24a");
      g.globalAlpha = o === aktif ? 0.75 : 0.35;
      for (let i = 0; i <= z.en; i++) cizgi(g, P(z.x + i * BIRIM, z.y, a.z), P(z.x + i * BIRIM, y1, a.z), renk);
      for (let j = 0; j <= z.boy; j++) cizgi(g, P(z.x, z.y + j * BIRIM, a.z), P(x1, z.y + j * BIRIM, a.z), renk);
      if (o !== aktif) continue;
      g.globalAlpha = 1;
      const k = [P(z.x, z.y, a.z), P(x1, z.y, a.z), P(x1, y1, a.z), P(z.x, y1, a.z)];
      k.forEach((n, i) => cizgi(g, n, k[(i + 1) % 4], renk));
    }
    return c;
  }
  const tasinan = () => (el?.oynadi ? el : null), duranlar = () => odalar.flatMap((o) => o.liste).filter((k) => k !== tasinan()?.k);
  const altlik = (g, o, p, renk) => { const z = izgara(o.a), [e, f] = hucre(p); g.globalAlpha = 0.5; yuzey(g, sahne.P, z.x + p[1] * BIRIM, z.y + p[2] * BIRIM, o.a.z, e * BIRIM, f * BIRIM, renk); g.globalAlpha = 1; };
  const renkli = (e) => (e.neden ? "#ff5c5c" : "#4ff0b0");

  const ben = {
    ac, tut, oynat, birak, tus,
    get acik() { return !!odalar; },
    get tutuyor() { return !!el; },
    bagla(s) {
      sahne = s;
      if (!odalar) return;
      birak(true); izgaraResmi = ustte = null;
      for (const o of odalar) for (const k of o.liste) Object.assign(k, cek(o, k.p));
      rafCiz();
    },
    ustunde(x, y) { ustte = x == null ? null : bul(x, y); return !!ustte; },
    tikla(x, y) { const { o, uzak } = yerde(x, y); if (bul(x, y)) return; if (uzak <= 0) etkin(o); sec(null); },
    engelle() { if (!odalar) return false; soyle("Press Done or Cancel first."); return true; },
    zemin(g) {
      g.drawImage((izgaraResmi ||= izgaraCiz()), 0, 0);
      for (const k of duranlar()) g.drawImage(k.zemin, k.mx - 140, k.my - 85);
      const e = tasinan();
      if (e?.o) altlik(g, e.o, e.p, renkli(e)); else if (!e && secili) altlik(g, secili.o, secili.p, "#ffd24a");
    },
    parcalar() { return duranlar().flatMap((k) => k.parcalar); },
    ustu(g, u, t) {
      const e = tasinan(), goster = (k, renk, dx = 0, dy = 0) => sahne.cevre(g, resim(k, t), k.x0 + dx, k.y0 + dy, renk);
      if (e) { goster(e.g, renkli(e), e.dx, e.dy); return sahne.balon(u, NEDEN[e.neden] || AD[e.k.p[0]], renkli(e), ...e.son); }
      if (secili) goster(secili, "#ffd24a");
      if (ustte && ustte !== secili) goster(ustte, "#ffffff");
      if (ustte) sahne.balon(u, AD[ustte.p[0]], BOLUM[ustte.o.id][1], ustte.mx, ustte.my);
    },
  };
  return ben;
}
