import { tuval, kutu, karis, esik } from "./cizim.js";
import { yaz, genislik, sigdir, temizle, cogul, kucult } from "./yazi.js";
import { Isik } from "./ag.js";

const ZEMIN = [6, 3, 15];

export function haritaKur(dis) {
  const kok = document.querySelector("#harita"), $ = (s) => kok.querySelector(s), alan = $(".alan"), c = $("canvas"), g = c.getContext("2d"), yan = $("aside .m"), ara = $("aside input"), alt = $("footer"), bos = $(".bosnot"), ag = dis.ag;
  let F = 2, W = 0, H = 0, kam = { k: 1, x: 0, y: 0 }, sigdi = true, isik = null, taban = null, tabanAd = "", ustte = null, secili = null, grup = null, bas = 0, surum = -1, panelAd = "", paket = [], fare = null, tut = null, kaydi = false, parmak = 1, adalar = [], cizZaman = 0;

  const ekranda = (x, y) => [x * kam.k + kam.x, y * kam.k + kam.y];
  const el = (ad, sinif, metin) => { const e = document.createElement(ad); if (sinif) e.className = sinif; if (metin != null) e.textContent = metin; return e; };
  const satir = (d, ek) => { const b = el("button", "cer-satir"); b.type = "button"; b.style.setProperty("--i", ag.gruplar[d.g].renk); b.append(el("span", "", temizle(d.ad) || d.ad), el("i", "", ek)); b.onclick = () => sec(d, true); b.onpointerenter = () => { ustte = d; }; b.onpointerleave = () => { ustte = null; }; return b; };

  function sigdirHepsi() { const [a, b, x, y] = ag.sinir(), k = Math.min((W - 40) / (x - a + 20), (H - 58) / (y - b + 20), 2.4); kam = { k, x: W / 2 - ((a + x) / 2) * k, y: H / 2 + 8 - ((b + y) / 2) * k }; sigdi = true; }
  function yakinlas(kat, x = W / 2, y = H / 2) { const k = Math.min(9, Math.max(0.12, kam.k * kat)); kam.x = x - ((x - kam.x) * k) / kam.k; kam.y = y - ((y - kam.y) * k) / kam.k; kam.k = k; sigdi = false; }

  function yerlestir() {
    if (kok.hidden) return;
    const o = devicePixelRatio || 1, a = dis.alan();
    Object.assign(kok.style, { top: a.ust + "px", height: a.boy - a.ust - 12 + "px" });
    F = a.kat;
    const w = Math.max(40, Math.ceil(alan.clientWidth / F)), h = Math.max(40, Math.ceil(alan.clientHeight / F));
    if (w === W && h === H && isik) return;
    W = w; H = h;
    for (const e of [c, (taban = tuval(W, H))]) { e.width = W; e.height = H; }
    c.style.width = Math.round(W * F * o) / o + "px"; c.style.height = Math.round(H * F * o) / o + "px";
    isik = new Isik(W, H, taban.getContext("2d")); tabanAd = "";
    if (sigdi) sigdirHepsi();
  }

  function altiYaz() {
    alt.replaceChildren(...ag.gruplar.map((k, i) => { const b = el("button", "", `${k.ad} ${k.n}`); b.type = "button"; b.style.setProperty("--g", k.renk); b.setAttribute("aria-pressed", grup === i); b.onclick = () => { grup = grup === i ? null : i; altiYaz(); dis.efekt("ac"); }; return b; }));
  }

  const listele = (baslik, l, ek) => (l.length ? [el("h2", "", baslik), ...l.map((d) => satir(d, ek(d)))] : []);
  async function yaniYaz() {
    const q = kucult(temizle(ara.value)), ad = `${q}|${secili?.yol}|${secili?.zaman}|${surum}`;
    if (ad === panelAd) return;
    panelAd = ad;
    if (q) {
      const k = q.split(" "), l = ag.dugum.filter((d) => k.every((s) => d.ara.includes(s))).sort((a, b) => b.derece - a.derece);
      yan.replaceChildren(...(l.length ? listele(`${cogul(l.length, "note")} found`, l.slice(0, 60), (d) => d.derece || "") : [el("p", "yer", "No note by that name.")]));
      return;
    }
    if (!secili) return yan.replaceChildren(...listele("Recently changed", ag.dugum.slice(0, 8), (d) => dis.sure(Date.now() - d.zaman)), ...listele("Most connected", [...ag.dugum].sort((a, b) => b.derece - a.derece).slice(0, 12).filter((d) => d.derece), (d) => d.derece));
    const d = secili, ust = el("h1", "", temizle(d.ad) || d.ad), metin = el("div", "metin", "Reading…"), geri = el("button", "", "Back to list");
    ust.style.setProperty("--i", ag.gruplar[d.g].renk); geri.type = "button"; geri.onclick = () => sec(null);
    yan.replaceChildren(ust, el("p", "yer", `${temizle(d.yol)} · ${dis.sure(Date.now() - d.zaman)}`), geri, ...listele(`${cogul(d.komsu.length, "linked note")}`, [...d.komsu].sort((a, b) => b.derece - a.derece).slice(0, 40), (e) => e.derece), el("h2", "", "Inside the note"), metin);
    yan.scrollTop = 0;
    const cevap = await fetch("/not?yol=" + encodeURIComponent(d.yol), { headers: { "X-Kontrol": "1" } }).catch(() => null), t = cevap?.ok ? await cevap.text().catch(() => null) : null;
    if (metin.isConnected) metin.textContent = t === null ? "This note could not be read right now." : sadelestir(t) || "This note is empty.";
  }
  const sadelestir = (t) => t.replace(/^\s*(?:[^\n]{0,200}\n){0,3}?---\n[\s\S]*?\n---\n/, "").replace(/<!--[\s\S]*?-->/g, "").replace(/\[\[([^\]|]+\|)?([^\]]+)\]\]/g, "$2").replace(/^#+\s*/gm, "").replace(/\*\*|`/g, "").replace(/\n{3,}/g, "\n\n").trim().slice(0, 12000);

  function sec(d, git) {
    secili = d; if (d) { ara.value = ""; dis.efekt("ac"); }
    if (d && git) { const [x, y] = ekranda(d.x, d.y); if (kam.k < 1.2 || x < 40 || y < 40 || x > W - 40 || y > H - 40) { kam.k = Math.max(kam.k, 1.6); kam.x = W / 2 - d.x * kam.k; kam.y = H / 2 - d.y * kam.k; sigdi = false; } }
    yaniYaz();
  }

  function tabaniCiz(acilis) {
    const odak = ustte || secili, yakin = odak ? new Set([odak, ...odak.komsu]) : null, q = kucult(temizle(ara.value)), kel = q.split(" "), hepsi = !yakin && !q && grup === null, acikta = yakin || (hepsi ? null : new Set(ag.dugum.filter((d) => (q ? kel.every((s) => d.ara.includes(s)) : d.g === grup)))), one = (d) => !acikta || acikta.has(d);
    const Y = (d) => { const [x, y] = ekranda(d.x * acilis, d.y * acilis); return [Math.round(x), Math.round(y)]; }, R = (d) => Math.max(d.derece ? 1.1 : 0.9, d.r * Math.min(1.9, 0.35 + kam.k * 0.62));
    isik.sil(ZEMIN, 255);
    const adim = Math.max(10, Math.round(28 * kam.k) % 40 + 14), ox = ((Math.round(kam.x) % adim) + adim) % adim, oy = ((Math.round(kam.y) % adim) + adim) % adim;
    for (let y = oy; y < H; y += adim) for (let x = ox; x < W; x += adim) isik.nokta(x, y, [120, 100, 220], 0.28);
    if (acilis === 1) for (const k of adalar) {
      const [x, y] = ekranda(k.x, k.y).map(Math.round), a = k.rx * kam.k, b = k.ry * kam.k, guc = grup === null || ag.gruplar[grup].ad === k.ad ? 1 : 0.25;
      for (let j = Math.max(0, Math.floor(y - b)); j < Math.min(H, y + b); j++) for (let i = Math.max(0, Math.floor(x - a)); i < Math.min(W, x + a); i++) { const u = ((i - x) / a) ** 2 + ((j - y) / b) ** 2; if (u < 1 && u * 0.9 + 0.12 > esik(i, j)) isik.nokta(i, j, k.rgb, 0.075 * guc); }
      const n = Math.max(24, Math.round((a + b) * 1.3)); for (let i = 0; i < n; i++) if (i % 6 < 3) { const u = (i / n) * 6.28319; isik.nokta(Math.round(x + Math.cos(u) * a), Math.round(y + Math.sin(u) * b), k.rgb, 0.5 * guc); }
    }
    for (const [p, r] of ag.bag) { const parlak = yakin ? p === odak || r === odak : one(p) && one(r), [x, y] = Y(p), [a, b] = Y(r); isik.cizgi(x, y, a, b, p.renk, r.renk, parlak ? (hepsi ? (p.g === r.g ? 0.34 : 0.2) : 0.85) : 0.05); }
    const l = [...ag.dugum].sort((p, r) => one(p) - one(r) || p.r - r.r);
    for (const d of l) if (one(d) && (d.derece > 4 || d === odak)) { const [x, y] = Y(d); if (x > -40 && y > -40 && x < W + 40 && y < H + 40) isik.hale(x, y, Math.min(34, R(d) * 2.6 + 3), d.renk, 0.42); }
    for (const d of l) { const [x, y] = Y(d); if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue; const r = R(d); if (one(d)) isik.top(x, y, r, d.renk); else isik.top(x, y, Math.min(r, 3), d.renk, 0.22); if (d === odak) for (let i = 0; i < 40; i++) { const u = (i / 40) * 6.2832; isik.koy(Math.round(x + Math.cos(u) * (r + 3)), Math.round(y + Math.sin(u) * (r + 3)), [255, 255, 255]); } }
    isik.bas();
    if (acilis < 1) return;
    const k = taban.getContext("2d"), dolu = [], cak = (a) => dolu.some((b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]);
    k.imageSmoothingEnabled = false;
    if (!yakin) for (const a of adalar) {
      const [x, y] = ekranda(a.x, a.y - a.ry), m = temizle(a.ad), kat = a.rx * kam.k > genislik(m) * 1.15 && a.n > 9 ? 2 : 1, en = genislik(m) * kat, t = tuval(genislik(m) + 1, 14), px = Math.round(Math.max(3, Math.min(W - en - 3, x - en / 2))), py = Math.round(Math.max(2, y - 10 * kat));
      if (x < -60 || x > W + 60 || y > H || y < -a.ry * kam.k * 2) continue;
      const kare = [px - 2, py, en + 4, 11 * kat]; if (cak(kare)) continue;
      yaz(t.getContext("2d"), m, 0, 3, a.renk); k.globalAlpha = grup === null || ag.gruplar[grup].ad === a.ad ? 1 : 0.35; kutu(k, px - 2, py + kat, en + 4, 10 * kat, "#06030f"); k.drawImage(t, px, py, t.width * kat, t.height * kat); k.globalAlpha = 1; dolu.push(kare);
    }
    const adet = yakin ? 26 : q || grup !== null ? 30 : Math.round(9 + kam.k * 16);
    for (const d of (yakin ? [odak, ...[...odak.komsu].sort((a, b) => b.derece - a.derece)] : [...ag.dugum].sort((a, b) => b.derece - a.derece || b.zaman - a.zaman).filter((d) => one(d) && (d.derece > 2 || kam.k > 1.7 || !hepsi))).slice(0, adet * 3)) {
      if (dolu.length > adet + adalar.length) break;
      const [x, y] = Y(d); if (x < 0 || y < 0 || x > W || y > H) continue;
      const m = sigdir(temizle(d.ad), d === odak ? 220 : 104), en = genislik(m), r = R(d), yer = [[x - en / 2, y + r + 3], [x + r + 4, y - 4], [x - r - 5 - en, y - 4], [x - en / 2, y - r - 13]].map(([a, b]) => [Math.round(Math.max(3, Math.min(W - en - 4, a))) - 2, Math.round(b) - 1, en + 4, 11]).find((a) => a[1] > 0 && a[1] < H - 10 && !cak(a));
      if (!yer) continue;
      dolu.push(yer); k.globalAlpha = d === odak ? 1 : 0.72; kutu(k, ...yer, d === odak ? ag.gruplar[d.g].renk : "#06030f"); k.globalAlpha = 1; yaz(k, m, yer[0] + 2, yer[1] + 2, d === odak ? "#0a0614" : karis(ag.gruplar[d.g].renk, "#ffffff", 0.55));
    }
  }

  function ciz(t) {
    if (kok.hidden || !isik) return false;
    if (surum !== ag.surum) { surum = ag.surum; adalar = ag.isi ? [] : ag.adalar(); if (secili) secili = ag.dugum.find((d) => d.yol === secili.yol) || null; ustte = null; if (sigdi && ag.dugum.length) sigdirHepsi(); bosHal(); if (!ag.isi) { altiYaz(); yaniYaz(); } }
    const gecen = dis.sakin.matches ? 1 : Math.min(1, (t - bas) / 620), acilis = 1 - (1 - gecen) ** 3, odak = ustte || secili;
    const ad = [acilis, kam.k, kam.x, kam.y, odak?.yol, grup, ara.value, surum, adalar.length].join("|");
    const oynadi = ad !== tabanAd;
    if (!oynadi && t - cizZaman < 30) return false;
    cizZaman = t;
    if (oynadi && ag.dugum.length) { tabanAd = ad; tabaniCiz(acilis); }
    g.drawImage(taban, 0, 0);
    if (!ag.dugum.length) { kutu(g, 0, 0, W, H, "#06030f"); return false; }
    if (acilis === 1 && !dis.sakin.matches) {
      const yol = odak ? ag.bag.filter(([p, q]) => p === odak || q === odak) : ag.bag;
      while (paket.length < Math.min(26, yol.length * 2)) { const b = yol[Math.floor(Math.random() * yol.length)], ters = Math.random() < 0.5; paket.push({ a: b[ters ? 1 : 0], b: b[ters ? 0 : 1], t: t - Math.random() * 300, hiz: 0.045 + Math.random() * 0.05, s: surum }); }
      paket = paket.filter((p) => { const [x, y] = ekranda(p.a.x, p.a.y), [a, b] = ekranda(p.b.x, p.b.y), u = ((t - p.t) * p.hiz) / (Math.hypot(a - x, b - y) + 12); if (u >= 1 || p.s !== surum || (odak && p.a !== odak && p.b !== odak)) return false; const px = x + (a - x) * u, py = y + (b - y) * u; g.globalAlpha = grup === null || p.a.g === grup || p.b.g === grup ? 0.9 : 0.15; kutu(g, px - 1, py, 3, 1, ag.gruplar[p.a.g].renk); kutu(g, px, py - 1, 1, 3, ag.gruplar[p.a.g].renk); kutu(g, px, py, 1, 1, "#ffffff"); return true; });
      g.globalAlpha = 1;
      for (const d of ag.dugum) if (d.yeni && Date.now() - d.yeni < 9e4) { const [x, y] = ekranda(d.x, d.y), u = (t % 1300) / 1300, r = 4 + u * 16; g.globalAlpha = 1 - u; for (let i = 0; i < 32; i++) kutu(g, x + Math.cos((i / 32) * 6.283) * r, y + Math.sin((i / 32) * 6.283) * r, 1, 1, "#ffffff"); g.globalAlpha = 1; }
    }
    return oynadi;
  }

  function bosHal() {
    const hal = dis.hal(), n = ag.dugum.length;
    bos.hidden = n > 0; $("aside").hidden = alt.hidden = !n; $("#hsigdir").hidden = !n;
    bos.textContent = !hal ? "Reading notes…" : hal === "izin" ? "Sindicate needs permission to read your notes folder. Allow it in System Settings > Privacy & Security > Files & Folders." : hal === "yok" ? "No Obsidian vault was found on this Mac. Open a vault in Obsidian and your notes will show up here as a network." : "This vault has no notes yet.";
    $("#hbilgi").textContent = n ? `${ag.kasa} · ${ag.toplam > n ? `latest ${n} of ${ag.toplam} notes` : cogul(n, "note")} · ${cogul(ag.bag.length, "link")}` : "";
  }

  function ac() {
    if (!kok.hidden) return;
    kok.hidden = false; bas = performance.now(); secili = ustte = null; grup = null; ara.value = ""; panelAd = tabanAd = ""; surum = -1; sigdi = true; paket = [];
    dis.efekt("ac"); bosHal(); altiYaz(); yerlestir(); if (ag.dugum.length) sigdirHepsi(); kok.focus();
  }
  function kapat() { if (kok.hidden) return; kok.hidden = true; dis.efekt("kapat"); dis.kapandi(); }

  const bul = (e) => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / F, y = (e.clientY - r.top) / F; let en1 = null, u1 = 1e9; for (const d of ag.dugum) { const [a, b] = ekranda(d.x, d.y), u = Math.hypot(a - x, b - y) - Math.max(3, d.r * Math.min(1.9, 0.35 + kam.k * 0.62)); if (u < 4 && u < u1) { u1 = u; en1 = d; } } return en1; };
  c.onpointerdown = (e) => { kaydi = false; if (e.button === 0) tut = [e.clientX, e.clientY]; };
  c.onpointermove = (e) => {
    if (tut && e.buttons & 1) { const dx = e.clientX - tut[0], dy = e.clientY - tut[1]; if (!kaydi && Math.hypot(dx, dy) < 5) return; if (!kaydi) c.setPointerCapture(e.pointerId); kaydi = true; tut = [e.clientX, e.clientY]; kam.x += dx / F; kam.y += dy / F; sigdi = false; c.style.cursor = "grabbing"; return; }
    ustte = bul(e); c.style.cursor = ustte ? "pointer" : "grab";
  };
  c.onpointerup = c.onpointercancel = () => { tut = null; };
  c.onpointerleave = () => { if (!tut) ustte = null; };
  c.onclick = (e) => { if (!kaydi) sec(bul(e)); };
  c.ondblclick = (e) => { if (!bul(e)) { const r = c.getBoundingClientRect(); yakinlas(1.7, (e.clientX - r.left) / F, (e.clientY - r.top) / F); } };
  c.addEventListener("wheel", (e) => {
    e.preventDefault();
    if (!e.ctrlKey && Math.abs(e.deltaX) > Math.abs(e.deltaY)) { kam.x -= e.deltaX / F; sigdi = false; return; }
    const r = c.getBoundingClientRect(), d = Math.max(-60, Math.min(60, e.deltaY));
    yakinlas(Math.exp(e.ctrlKey ? -d / 100 : (e.webkitDirectionInvertedFromDevice ? d : -d) / 300), (e.clientX - r.left) / F, (e.clientY - r.top) / F);
  }, { passive: false });
  c.addEventListener("gesturestart", (e) => { e.preventDefault(); parmak = 1; });
  c.addEventListener("gesturechange", (e) => { e.preventDefault(); const r = c.getBoundingClientRect(); yakinlas(e.scale / parmak, (e.clientX - r.left) / F, (e.clientY - r.top) / F); parmak = e.scale; });
  ara.oninput = () => { if (ara.value) secili = null; yaniYaz(); };
  $("#hkapat").onclick = kapat;
  $("#hsigdir").onclick = sigdirHepsi;

  return {
    ac, kapat, ciz, yerlestir, sec,
    get acik() { return !kok.hidden; },
    tus(e) {
      if (kok.hidden) return false;
      if (e.key === "Escape") { if (ara.value || secili) { ara.value = ""; sec(null); } else kapat(); return true; }
      if (e.target === ara) { if (e.key === "Enter") yan.querySelector(".cer-satir")?.click(); return true; }
      if (e.metaKey || e.ctrlKey || e.altKey) return true;
      if (e.key === "+" || e.key === "=") yakinlas(1.4); else if (e.key === "-") yakinlas(1 / 1.4); else if (e.key === "0") sigdirHepsi();
      return true;
    },
  };
}
