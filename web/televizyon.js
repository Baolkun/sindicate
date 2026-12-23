import { S, tuval, kutu, cizgi, karis } from "./cizim.js";
import { genislik, yaz, cogul } from "./yazi.js";
import * as ses from "./ses.js";

const MOLA = 600000, SOL = 15, UST = 14, ANTEN = 24, GOVDE = ["#c87c48", "#9c5630", "#5c2e18"], PARLAK = "#ffc088", VFD = "#58f0e0", AMBER = "#ffb040";
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const zaman = (s) => { const d = Math.floor(s / 60), k = String(Math.floor(s % 60)).padStart(2, "0"); return d < 60 ? `${d}:${k}` : `${Math.floor(d / 60)}:${String(d % 60).padStart(2, "0")}:${k}`; };

export function adresYap(metin) {
  const m = metin.trim();
  if (!m) return "";
  if (/^https?:\/\//i.test(m)) return m.replace(/^http:/i, "https:");
  return /^[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(m) ? "https://" + m : "https://www.youtube.com/results?search_query=" + encodeURIComponent(m);
}

export function molaZamani(aday, { hep, ilk, ertele, simdi, bilinen = new Set() }) {
  if (!aday.length || simdi < ertele) return false;
  return aday.some((o) => (hep || o.durum === "bekliyor") && !bilinen.has(o.id + o.anahtar)) || simdi - ilk >= MOLA;
}

const IKON = {
  oynat: ["#......", "###....", "#####..", "#######", "#####..", "###....", "#......"],
  dur: ["##...##", "##...##", "##...##", "##...##", "##...##", "##...##", "##...##"],
  geri: ["...#...#", "..##..##", ".###.###", "########", ".###.###", "..##..##", "...#...#"],
  ileri: ["#...#...", "##..##..", "###.###.", "########", "###.###.", "##..##..", "#...#..."],
  cikar: ["...#...", "..###..", ".#####.", "#######", ".......", "#######", "#######"],
  sol: ["...#...", "..##...", ".######", "#######", ".######", "..##...", "...#..."],
};
function ikonCiz(c, ad, kat, renk = "#fff4dc") {
  const r = IKON[ad], g = c.getContext("2d");
  c.width = r[0].length; c.height = r.length; c.style.width = c.width * kat + "px"; c.style.height = c.height * kat + "px";
  r.forEach((s, y) => [...s].forEach((h, x) => { if (h === "#") kutu(g, x, y, 1, 1, renk); }));
}
function iri(g, metin, x, y, kat, renk, golge = "#000", kontur) {
  const c = tuval(genislik(metin) + 2, 14); g.imageSmoothingEnabled = false;
  for (const [r, a, b] of [...(kontur ? [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1]].map(([a, b]) => [golge, a, b]) : []), [golge, 1, 1], [renk, 0, 0]]) { const k = c.getContext("2d"); k.clearRect(0, 0, c.width, 14); yaz(k, metin, 0, 3, r); g.drawImage(c, x + a * kat, y - 3 * kat + b * kat, c.width * kat, 14 * kat); }
}

function kasaCiz(g, w, h, e, sag, t) {
  g.clearRect(0, 0, w, h);
  const y0 = ANTEN, orta = Math.round(w * 0.42), alt = h - 4;
  cizgi(g, [orta - 3, y0], [orta - 34, 3], S); cizgi(g, [orta - 2, y0], [orta - 33, 3], "#c8c8dc"); cizgi(g, [orta + 3, y0], [orta + 26, 1], S); cizgi(g, [orta + 4, y0], [orta + 27, 1], "#c8c8dc");
  for (const [x, y] of [[orta - 35, 1], [orta + 25, 0]]) { kutu(g, x - 1, y, 5, 4, S); kutu(g, x, y, 3, 3, "#ff5c86"); kutu(g, x, y, 1, 1, "#ffd0dc"); }
  kutu(g, orta - 11, y0 - 5, 22, 6, S); kutu(g, orta - 10, y0 - 4, 20, 5, GOVDE[1]); kutu(g, orta - 10, y0 - 4, 20, 1, PARLAK);
  for (const x of [Math.round(w * 0.13), Math.round(w * 0.82)]) { kutu(g, x, alt - 1, 26, 5, S); kutu(g, x + 1, alt - 1, 24, 4, GOVDE[2]); kutu(g, x + 1, alt - 1, 24, 1, GOVDE[1]); }
  kutu(g, 2, y0, w - 4, alt - y0, S); kutu(g, 0, y0 + 2, w, alt - y0 - 4, S); kutu(g, 1, y0 + 1, w - 2, alt - y0 - 2, S);
  kutu(g, 1, y0 + 2, w - 2, alt - y0 - 4, GOVDE[1]); kutu(g, 2, y0 + 1, w - 4, alt - y0 - 2, GOVDE[1]);
  kutu(g, 2, y0 + 1, w - 4, 4, GOVDE[0]); kutu(g, 3, y0 + 1, w - 6, 1, PARLAK); kutu(g, 1, y0 + 2, 2, alt - y0 - 5, GOVDE[0]); kutu(g, w - 3, y0 + 3, 2, alt - y0 - 5, GOVDE[2]); kutu(g, 2, alt - 3, w - 4, 2, GOVDE[2]);
  const damar = (x, y, en, boy) => { for (let j = 0; j < boy; j++) for (let i = 0; i < en; ) { const a = Math.abs(Math.sin((x + i) * 12.9 + (y + j) * 78.2) * 43758) % 1, n = 5 + Math.floor(a * 26); if (a > 0.42) kutu(g, x + i, y + j, Math.min(n, en - i), 1, a > 0.8 ? "#b46a3c" : a > 0.6 ? "#84451f" : "#743a1c"); i += n; } };
  damar(4, y0 + 3, w - 8, e.y - y0 - 8); damar(3, e.y - 5, e.x - 9, e.h + 10);
  kutu(g, e.x - 5, e.y - 5, e.w + 10, e.h + 10, S); kutu(g, e.x - 4, e.y - 4, e.w + 8, e.h + 8, "#0c0a14"); kutu(g, e.x - 4, e.y - 4, e.w + 8, 2, "#05040a"); kutu(g, e.x - 4, e.y + e.h + 2, e.w + 8, 2, "#4c4468"); kutu(g, e.x + e.w + 2, e.y - 2, 2, e.h + 6, "#352e4e"); kutu(g, e.x - 1, e.y - 1, e.w + 2, e.h + 2, "#000000");
  const dy = e.y + e.h + 7; kutu(g, 2, dy, w - 4, 1, S); kutu(g, 2, dy + 1, w - 4, 1, "#e8e8f8"); kutu(g, 2, dy + 2, w - 4, 1, "#8c8ca4"); kutu(g, 2, dy + 3, w - 4, alt - dy - 6, "#2c2a3a"); for (let y = dy + 5; y < alt - 4; y += 3) kutu(g, 2, y, w - 4, 1, "#262433");
  if (sag > 24) {
    const x = e.x + e.w + 9, n = sag - 13;
    kutu(g, x - 1, e.y - 4, n + 2, e.h + 8, S); kutu(g, x, e.y - 3, n, e.h + 6, "#34313f"); kutu(g, x, e.y - 3, n, 1, "#0a0814"); kutu(g, x, e.y + e.h + 2, n, 1, "#4c4468");
    [[20, 0.7], [46, 2.6]].forEach(([y, a], i) => {
      const cx = x + n / 2 - 0.5, cy = e.y + y - 5, r = 9;
      for (let j = -r; j <= r; j++) { const u = Math.round(Math.sqrt(r * r - j * j)); kutu(g, cx - u - 1, cy + j, 2 * u + 3, 1, S); if (Math.abs(j) < r) kutu(g, cx - u + 1, cy + j, 2 * u - 1, 1, j < -4 ? "#ffffff" : j < 3 ? "#b0b0c4" : "#70708c"); }
      cizgi(g, [cx, cy], [Math.round(cx + Math.cos(a) * 6), Math.round(cy + Math.sin(a) * 6)], "#d83848"); yaz(g, ["C", "V"][i], x + 1, cy + 9, "#e8e0c8");
    });
    for (let y = e.y + 72; y < e.y + e.h - 40; y += 4) { kutu(g, x + 3, y, n - 6, 2, "#0c0a12"); kutu(g, x + 3, y + 2, n - 6, 1, "#5c5870"); }
    const by = e.y + e.h - 30; kutu(g, x + n / 2 - 7, by, 14, 14, S); kutu(g, x + n / 2 - 6, by + 1, 12, 12, "#120a24"); iri(g, "S", Math.round(x + n / 2 - 5), by + 3, 1, "#ff70d0", "#7c2060"); kutu(g, x + n / 2 - 4, by + 2, 7, 1, "#58f0e0");
    kutu(g, x + n / 2 - 3, e.y + e.h - 10, 5, 5, S); kutu(g, x + n / 2 - 2, e.y + e.h - 9, 3, 3, "#ff3c4c"); kutu(g, x + n / 2 - 2, e.y + e.h - 9, 1, 1, "#ffc0c0");
  }
  kedi(g, w - 62, y0, t);
}

function kedi(g, x, y, t) {
  const n = Math.floor(t / 900) % 5, kuyruk = [0, 1, 2, 1, 0][n], T = "#f09040", K = "#a85418", A = "#ffd0a0";
  g.clearRect(x - 3, y - 15, 42, 15);
  kutu(g, x + 4, y - 9, 24, 9, S); kutu(g, x + 5, y - 10, 21, 1, S); kutu(g, x + 5, y - 9, 22, 8, T); kutu(g, x + 6, y - 9, 18, 1, A); kutu(g, x + 6, y - 2, 20, 1, K); for (const i of [12, 16, 20]) kutu(g, x + i, y - 9, 2, 4, K);
  kutu(g, x - 1, y - 12, 12, 11, S); kutu(g, x, y - 11, 10, 9, T); for (const e of [0, 7]) { kutu(g, x + e - 1, y - 14, 4, 3, S); kutu(g, x + e, y - 13, 2, 3, T); kutu(g, x + e, y - 12, 1, 1, "#ff90a8"); }
  if (t % 4300 < 260) { kutu(g, x + 2, y - 7, 2, 1, K); kutu(g, x + 6, y - 7, 2, 1, K); } else { kutu(g, x + 2, y - 8, 2, 2, "#78f078"); kutu(g, x + 6, y - 8, 2, 2, "#78f078"); kutu(g, x + 3, y - 8, 1, 2, "#000"); kutu(g, x + 6, y - 8, 1, 2, "#000"); }
  kutu(g, x + 4, y - 5, 2, 1, "#ff90a8"); kutu(g, x + 2, y - 2, 4, 2, A); kutu(g, x + 8, y - 2, 4, 2, A);
  kutu(g, x + 26, y - 4, 9, 4, S); kutu(g, x + 27, y - 3, 7, 2, T); kutu(g, x + 32, y - 6 - kuyruk, 4, 5 + kuyruk, S); kutu(g, x + 33, y - 5 - kuyruk, 2, 4 + kuyruk, T);
}

function bosEkran(g, w, h, t) {
  kutu(g, 0, 0, w, h, "#07051a");
  for (let y = 0; y < h; y += 3) kutu(g, 0, y, w, 1, "#0c0928");
  const kat = 3, lw = genislik("SINDICATE") * kat + 4, lh = 46, ex = Math.max(1, w - lw), ey = Math.max(1, h - lh - 44), u = t / 34, a = u % (2 * ex), b = (u * 0.72) % (2 * ey), x = Math.round(a < ex ? a : 2 * ex - a), y = Math.round(b < ey ? b : 2 * ey - b);
  const renk = ["#ff70d0", "#58f0e0", "#ffd24a", "#8c7cff", "#4ff0b0"][(Math.floor(u / ex) + Math.floor((u * 0.72) / ey)) % 5];
  iri(g, "SINDICATE", x, y + 8, kat, renk, karis(renk, "#000000", 0.75));
  const cx = x + lw / 2, cy = y + 39; for (let j = -4; j <= 4; j++) { const n = Math.round(Math.sqrt(1 - (j / 4.6) ** 2) * 36); kutu(g, cx - n, cy + j, 2 * n, 1, renk); if (Math.abs(j) < 2) kutu(g, cx - 9, cy + j, 18, 1, "#07051a"); }
}

export function televizyonKur(dis) {
  const $ = (s) => document.querySelector("#tv " + s), kok = document.querySelector("#tv"), kopru = window.webkit?.messageHandlers?.tv;
  const yolla = (is, ek = {}) => kopru?.postMessage({ is, ...ek }).catch(() => null) ?? Promise.resolve(null);
  const kasa = $(".kasa"), ekran = $(".ekran"), bos = $(".bosta"), kal = $(".kal"), osd = $(".osd"), sohbet = $(".sohbet"), vfd = $(".vfd"), adres = $(".adres input"), form = $("#tyaz");
  let kayit = {}; try { kayit = JSON.parse(localStorage.getItem("tv")) || {}; } catch {}
  let acik = false, hal = "bos", video = null, sayfa = false, kim = null, ilk = 0, ertele = 0, not = null, yazAd = "", vfdAd = "", osdHal = null, F = 2, kare = 0, sirada = Promise.resolve(), gecis = false, bekleyenGonderi = null, portreZaman = 0, bilinen = null, konuk = false;
  const donen = new Set(), takipte = (id) => dis.yolda(id) && !donen.has(id), resim = $(".sresim");
  const sakla = (o) => { Object.assign(kayit, o); localStorage.setItem("tv", JSON.stringify(kayit)); };
  const oynuyor = () => acik && hal === "video" && !!video && !video.dur;
  const adaylar = () => dis.hepsi().filter((o) => donen.has(o.id) || o.durum === "bekliyor" || o.durum === "bitti").sort((a, b) => donen.has(b.id) - donen.has(a.id) || (b.durum === "bekliyor") - (a.durum === "bekliyor") || a.beri - b.beri);

  for (const b of kok.querySelectorAll("button[data-i]")) b.append(document.createElement("canvas"));
  const ikonlar = () => { for (const b of kok.querySelectorAll("button[data-i]")) ikonCiz(b.firstChild, b.dataset.i, F); };

  function yerlestir(gizle) {
    document.body.dataset.tv = !acik ? "" : kayit.kucuk ? "kucuk" : "buyuk";
    kok.hidden = !acik;
    if (!acik) { yolla("yer", { acik: false }); return; }
    const { en, boy, kat } = dis.alan(), k = !!kayit.kucuk, sag = k ? SOL : 46, alt = k ? 31 : 52, o = devicePixelRatio || 1;
    F = kat;
    kok.classList.toggle("kucuk", k);
    const enCok = k ? Math.min(en * 0.4, 620) : en - 32 - (SOL + sag) * F, boyCok = boy - 38 - (ANTEN + UST + alt) * F;
    const w = Math.floor(Math.min(enCok, (boyCok * 16) / 9) / F), h = Math.floor((w * 9) / 16), tw = w + SOL + sag, th = ANTEN + UST + h + alt, yuv = (n) => Math.round(n * o) / o;
    Object.assign(kok.style, { width: tw * F + "px", height: th * F + "px", left: yuv(k ? en - tw * F - 14 : (en - tw * F) / 2) + "px", top: yuv(boy - th * F - 8) + "px" });
    kasa.width = tw; kasa.height = th; kasa.style.width = tw * F + "px"; kasa.style.height = th * F + "px";
    kasaCiz(kasa.getContext("2d"), tw, th, { x: SOL, y: ANTEN + UST, w, h }, sag, 0);
    Object.assign(ekran.style, { left: SOL * F + "px", top: (ANTEN + UST) * F + "px", width: w * F + "px", height: h * F + "px" });
    Object.assign($(".guverte").style, { left: 5 * F + "px", right: 5 * F + "px", top: (ANTEN + UST + h + 9) * F + "px" });
    for (const c of [bos, osd]) { c.width = w; c.height = h; }
    sohbet.style.setProperty("--p", (k ? F : F + 1 / o) + "px");
    ikonlar(); vfdAd = ""; yazAd = "";
    bildirYer(konuk || !gizle);
    sohbetYaz();
    dugmeler();
  }
  function bildirYer(goster = true) {
    const n = (e, k) => parseFloat(e.style[k]) || 0;
    return yolla("yer", { x: n(kok, "left") + n(ekran, "left"), y: n(kok, "top") + n(ekran, "top"), w: n(ekran, "width"), h: n(ekran, "height"), acik: goster && acik && !gecis && (hal === "video" || hal === "sayfa") });
  }

  function dugmeler() {
    const o = oynuyor(), b = $("#tvoynat"), n = adaylar().length;
    if (b.dataset.i !== (o ? "dur" : "oynat")) { b.dataset.i = o ? "dur" : "oynat"; ikonCiz(b.firstChild, b.dataset.i, F); }
    b.setAttribute("aria-label", o ? "Pause" : "Play"); b.title = (o ? "Pause" : "Play") + " (Space)";
    b.disabled = hal === "mola" ? gecis : !video;
    $("#tvgeri").disabled = $("#tvileri").disabled = !video || hal === "mola" || (konuk && !(video.js === "acik" && video.t >= 0));
    $("#tvkrom").textContent = konuk ? "Release Chrome" : "Bring my Chrome"; $("#tvkrom").disabled = hal === "mola"; $("#tvkrom").hidden = hal === "bos";
    $("#tvsol").disabled = hal === "bos" || hal === "mola" || konuk;
    $("#tvizin").hidden = !konuk || !["izin", "kapali"].includes(video?.js) || hal === "mola";
    $("#tvsayfa").hidden = !konuk && !/youtube\.com\/watch/.test(kayit.adres || "") || hal === "bos"; $("#tvsayfa").textContent = (konuk ? !video?.yay : sayfa) ? "Fill video" : "Show page"; $("#tvsayfa").disabled = hal === "mola";
    $("#tvbak").hidden = !n || hal === "mola" || hal === "bos"; $("#tvbak").textContent = `Look now (${n})`;
    $("#tvhep").setAttribute("aria-pressed", !!kayit.hep);
    $("#tvboy").textContent = kayit.kucuk ? "Enlarge" : "Shrink";
    $(".ilk").hidden = hal !== "bos"; $("#tvson").hidden = !kayit.adres; $("#tvson").textContent = `Last opened: ${kayit.ad || kayit.adres}`;
    ekran.dataset.hal = hal;
    ses.video(acik && hal !== "bos", oynuyor());
  }

  function bildir(metin, renk = VFD, sn = 6) { not = { metin, renk, son: Date.now() + sn * 1000 }; }

  function vfdCiz() {
    const w = Math.floor(vfd.clientWidth / F), h = 15; if (w < 20) return;
    if (not && Date.now() > not.son) not = null;
    const aday = adaylar(), soru = aday.filter((o) => o.durum === "bekliyor").length, durum = hal === "bos" ? "NO DISC" : hal === "mola" ? "BREAK" : !video ? "PAGE OPEN" : konuk && !(video.t >= 0) ? (video.dur ? "CHROME" : "CHROME PLAYING") : video.sure ? `${zaman(video.t)} / ${zaman(video.sure)}` : `LIVE ${zaman(video.t)}`;
    const sag = not ? not.metin : hal === "mola" ? "" : soru ? `${soru} QUESTION${soru === 1 ? "" : "S"}` : aday.length ? `${aday.length} DONE` : `${dis.calisan()} WORKING`, renk = not?.renk || (aday.length ? AMBER : "#2c8c88");
    const ad = [w, durum, sag, renk, hal, video?.dur].join("|"); if (ad === vfdAd) return; vfdAd = ad;
    if (vfd.width !== w) { vfd.width = w; vfd.height = h; } vfd.style.height = h * F + "px";
    const g = vfd.getContext("2d"); kutu(g, 0, 0, w, h, S); kutu(g, 1, 1, w - 2, h - 2, "#04161a"); for (let x = 2; x < w - 2; x += 2) kutu(g, x, 2, 1, h - 4, "#062024");
    const ik = IKON[hal === "mola" || video?.dur ? "dur" : "oynat"]; if (hal !== "bos") ik.forEach((s, y) => [...s].forEach((c, x) => { if (c === "#") kutu(g, 5 + x, 4 + y, 1, 1, VFD); }));
    yaz(g, durum, 17, 4, VFD);
    const sx = w - genislik(sag) - 5; if (sx > 24 + genislik(durum)) yaz(g, sag, sx, 4, renk); else if (not || aday.length) { kutu(g, 1, 1, w - 2, h - 2, "#04161a"); yaz(g, sag, Math.max(3, Math.round((w - genislik(sag)) / 2)), 4, renk); }
  }

  function osdCiz(t) {
    const g = osd.getContext("2d"), w = osd.width, h = osd.height; g.clearRect(0, 0, w, h);
    if (!osdHal) return;
    const u = t - osdHal.bas, dur = osdHal.tur === "dur";
    if (!dis.sakin.matches) for (let i = 0; i < 3; i++) { const y = Math.round(((u / (900 + i * 260) + i * 0.37) % 1) * h); g.globalAlpha = 0.5; for (let x = 0; x < w; x += 3 + ((x * 7 + Math.floor(u / 40) * 13 + i) % 9)) kutu(g, x, y + ((x * 5 + i) % 4), 2 + (x % 5), 1, "#ffffff"); g.globalAlpha = 0.16; kutu(g, 0, y - 3, w, 9, "#c8d0ff"); g.globalAlpha = 1; }
    const k = w > 420 ? 3 : 2, x = 14, y = 16, ik = IKON[dur ? "dur" : "oynat"];
    for (const d of [1, 0]) ik.forEach((s, j) => [...s].forEach((c, i) => { if (c === "#") kutu(g, x + (i - d) * k, y + (j - d) * k, k + 2 * d * k, k + 2 * d * k, d ? "#000" : "#ffffff"); }));
    iri(g, dur ? "PAUSED" : "PLAY", x + 11 * k, y, k, "#ffffff", "#000", true);
    if (osdHal.alt) iri(g, osdHal.alt, x, h - 14 - 7 * 2, 2, osdHal.renk, "#000", true);
  }

  async function perde(ad, ms) {
    if (dis.sakin.matches) return;
    ekran.classList.add(ad); await bekle(ms); ekran.classList.remove(ad);
  }
  const islet = (fn) => (sirada = sirada.then(fn, fn).catch((e) => console.error(e)));

  function mola(id) {
    if (gecis || hal === "mola" || !acik) return;
    const ilkKisi = dis.isci(id) || adaylar()[0]; if (!ilkKisi) return;
    const oynardi = oynuyor(); gecis = true;
    islet(async () => {
      const resim = hal === "video" || hal === "sayfa" ? await yolla("dur") : null;
      if (video) video.dur = true;
      hal = "mola"; kim = ilkKisi.id; mola.oynardi = oynardi;
      if (resim) { kal.src = resim; await kal.decode().catch(() => {}); kal.hidden = false; }
      osdHal = { tur: "dur", bas: performance.now(), alt: donen.has(kim) ? "Your letter came back" : ilkKisi.durum === "bekliyor" ? "A question for you" : "Some work is done", renk: donen.has(kim) ? "#ff8a8a" : ilkKisi.durum === "bekliyor" ? "#ff8ab0" : "#ffd24a" };
      osdCiz(performance.now()); osd.hidden = false;
      dugmeler(); await bildirYer(false);
      ses.efekt("vcrdur");
      await bekle(resim ? 1100 : 500);
      await perde("sonuyor", 340);
      kal.hidden = osd.hidden = true; osdHal = null; gecis = false; yazAd = "";
      sohbet.hidden = false; sohbetYaz(); dugmeler();
      if (!form.hidden && !form.elements.metin.hidden) form.elements.metin.focus({ preventScroll: true });
    });
  }

  function devam() {
    if (gecis || hal !== "mola") return;
    gecis = true; ilk = 0; kim = null;
    islet(async () => {
      sohbet.hidden = true; dis.yenile();
      kal.hidden = !kal.src; osdHal = { tur: "oynat", bas: performance.now() }; osdCiz(performance.now()); osd.hidden = false;
      ses.efekt("vcroynat");
      await perde("yaniyor", 340); await bekle(520);
      hal = "video"; gecis = false; osd.hidden = true; osdHal = null;
      await bildirYer(); if (mola.oynardi) await yolla("oynat", { geri: 3 });
      setTimeout(() => { if (hal !== "mola") kal.hidden = true; }, 200);
      dugmeler();
    });
  }

  function sohbetYaz() {
    if (hal !== "mola" || gecis) return;
    const o = dis.isci(kim), kalan = adaylar().filter((x) => x.id !== kim).length;
    if (!o) return sonraki();
    const ad = JSON.stringify([F, o.id, o.durum, o.ekran, o.sonuc, o.istek, kalan, o.ad]); if (ad === yazAd) return;
    const ayni = yazAd.includes(`"${o.id}"`); yazAd = ad;
    sohbet.style.setProperty("--r", dis.renk(o));
    $(".sad").textContent = o.ad; $(".sdurum").textContent = dis.soz(o);
    const m = $(".sohbet .m"), y = m.scrollTop; m.replaceChildren(...dis.sohbet(o)); m.scrollTop = ayni ? y : 0;
    $("#tvgec").textContent = kalan ? `Next (${kalan})` : "Back to video";
    $("#tvdon").hidden = !kalan;
    dis.yenile();
  }

  function birak(id) { donen.delete(id); dis.goruldu(id); }
  function sonraki() {
    const n = adaylar().find((o) => o.id !== kim);
    if (!n) return devam();
    kim = n.id; yazAd = ""; ses.efekt("kart"); sohbetYaz();
    if (!form.elements.metin.hidden) form.elements.metin.focus({ preventScroll: true });
  }

  function yenile() {
    if (!acik) return;
    const a = adaylar(), simdi = Date.now();
    if (oynuyor() && !bilinen) { bilinen = new Set(a.map((o) => o.id + o.anahtar)); ilk = a.length ? simdi : 0; }
    if (!a.length) ilk = 0; else if (!ilk) ilk = simdi;
    if (hal === "mola" && !gecis && !bekleyenGonderi) {
      const o = dis.isci(kim);
      if (!o || (!donen.has(kim) && o.durum !== "bekliyor" && o.durum !== "bitti" && !dis.taslak(kim))) sonraki(); else sohbetYaz();
    } else if (oynuyor() && !gecis && (donen.size || molaZamani(a, { hep: kayit.hep, ilk, ertele, simdi, bilinen }))) mola(a[0].id);
    dugmeler();
  }

  function git(metin) {
    const a = adresYap(metin); if (!a) return adres.focus();
    konuk = false; video = bilinen = null; hal = "sayfa"; sayfa = false; sakla({ adres: a, ad: "" }); adres.blur(); bildir("LOADING", VFD, 30);
    yolla("ac", { adres: a }); bildirYer(); dugmeler();
  }
  const oynatDur = () => { if (hal === "mola") return devam(); if (video) { yolla(video.dur ? "oynat" : "dur"); } };
  const KROM = { izin: "First turn on Sindicate in System Settings > Privacy & Security > Accessibility.", yok: "Google Chrome was not found on this Mac.", penceresiz: "Chrome did not open a window. Open one yourself, then try again.", tam: "Chrome did not leave full screen. Exit it yourself, then try again." };
  function kromBirak() { if (!konuk) return; konuk = false; video = bilinen = null; hal = "bos"; kim = null; sohbet.hidden = kal.hidden = true; kal.removeAttribute("src"); yolla("birak"); dugmeler(); }
  $("#tvtam").onclick = () => yolla("tam");
  window.tvTam = (v) => { $("#tvtam").textContent = v ? "Exit full screen" : "Full screen"; };
  $("#tvizin").onclick = () => yolla("kromizin");
  async function kromGetir() {
    if (konuk) return kromBirak();
    if (gecis || hal === "mola") return;
    gecis = true; bildir("CHROME COMING", VFD, 8); const s = await yolla("krom"); gecis = false; not = null;
    if (!acik) { if (s === "oldu") yolla("birak"); return; }
    if (s !== "oldu") { if (hal === "bos") $(".neden").textContent = KROM[s] || "Could not bring Chrome here."; return bildir(s === "izin" ? "NEED ACCESS" : "NO CHROME", "#ff8a8a", 10); }
    $(".neden").textContent = ""; kal.removeAttribute("src"); kal.hidden = true;
    konuk = true; bilinen = null; video = { t: -1, sure: 0, dur: true, konuk: true }; hal = "video"; ses.efekt("vcroynat"); await bildirYer(); dugmeler(); dis.yenile();
  }
  let yerSaat = 0;
  window.tvYer = () => { if (!konuk || !acik) return; clearTimeout(yerSaat); yerSaat = setTimeout(() => konuk && !gecis && bildirYer(), 120); };
  window.tvBirak = () => { if (konuk && !gecis) kromBirak(); };
  function ac(v = !acik) {
    if (!kopru || gecis || v === acik) return;
    if (v) { degis(true); if (!dis.sakin.matches) { kok.classList.add("cikiyor"); setTimeout(() => kok.classList.remove("cikiyor"), 430); } return; }
    if (dis.sakin.matches) { if (oynuyor()) yolla("dur"); return degis(false); }
    gecis = true;
    islet(async () => {
      const resim = !konuk && (hal === "video" || hal === "sayfa") ? await yolla("dur") : null;
      if (resim) { kal.src = resim; await kal.decode().catch(() => {}); kal.hidden = false; }
      if (!konuk) await bildirYer(false);
      kromBirak(); ses.efekt("vcrdur");
      await perde("sonuyor", 340);
      ekran.style.visibility = "hidden"; ses.efekt("kapat"); kok.classList.add("iniyor");
      await bekle(420);
      gecis = false; degis(false, true);
      kok.classList.remove("iniyor"); ekran.style.visibility = ""; kal.hidden = true;
    });
  }
  function degis(v, sessiz) {
    if (!v && hal === "mola") { hal = "video"; kim = null; sohbet.hidden = true; kal.hidden = true; }
    if (!v) kromBirak();
    acik = v; bilinen = null; if (!sessiz) ses.efekt(v ? "ac" : "kapat"); yerlestir(); yenile(); dugmeler(); dis.yenile();
    if (v && hal === "bos") adres.focus();
  }

  window.tvHaber = (d) => {
    if (d.konukGitti) { kromBirak(); return bildir("CHROME CLOSED", "#ff8a8a", 10); }
    if (d.konukHata) return bildir("STILL PLAYING", "#ff8a8a", 8);
    if (d.konukTikla) return bildir("CLICK VIDEO", AMBER, 6);
    if (konuk && !d.konuk) return;
    if (d.konuk) { if (!konuk) return; video = hal === "mola" ? { ...d, dur: true } : d; return yenile(); }
    if (d.hata) { bildir("DID NOT OPEN", "#ff8a8a", 12); video = null; if (!d.kaldi && hal === "sayfa") { hal = "bos"; bildirYer(); $(".neden").textContent = "This address did not open. Check the spelling or try another one."; } return dugmeler(); }
    if (d.adres && /^https?:/.test(d.adres)) { sakla({ adres: d.adres, ad: d.ad || kayit.ad || "" }); if (document.activeElement !== adres) adres.value = d.adres; }
    if (d.sayfa) { video = null; $(".neden").textContent = ""; if (hal === "video") { hal = "sayfa"; bildirYer(); } }
    else if (d.bitti) { if (not?.metin === "LOADING") not = null; }
    else if (d.yok) { if (hal !== "mola") video = null; }
    else if ("t" in d) { const mola = hal === "mola"; video = mola ? { ...d, dur: true } : d; if (mola && !d.dur && !gecis) yolla("dur"); if (hal === "sayfa") { hal = "video"; bildirYer(); } if (not?.metin === "LOADING") not = null; }
    yenile();
  };

  $(".adres").onsubmit = (e) => { e.preventDefault(); git(adres.value); };
  adres.onkeydown = (e) => { e.stopPropagation(); if (e.key === "Escape") adres.blur(); };
  adres.onfocus = () => adres.select();
  $("#tvyt").onclick = () => git("https://www.youtube.com/");
  $("#tvkrom").onclick = $("#tvkrom1").onclick = kromGetir;
  $("#tvson").onclick = () => git(kayit.adres);
  $("#tvoynat").onclick = oynatDur;
  $("#tvgeri").onclick = () => yolla("sar", { sn: -10 });
  $("#tvileri").onclick = () => yolla("sar", { sn: 10 });
  $("#tvsol").onclick = () => yolla("geri");
  $("#tvkapat").onclick = () => ac(false);
  $("#tvsayfa").onclick = () => { sayfa = !sayfa; yolla("sayfa", { acik: sayfa }); dugmeler(); };
  $("#tvboy").onclick = () => { sakla({ kucuk: !kayit.kucuk }); ses.efekt(kayit.kucuk ? "kapat" : "ac"); yerlestir(); };
  $("#tvhep").onclick = () => { sakla({ hep: !kayit.hep }); bildir(kayit.hep ? "PAUSE FOR ALL" : "QUESTIONS ONLY"); yenile(); };
  $("#tvbak").onclick = () => mola();
  $("#tvgec").onclick = () => { const id = kim; birak(id); sonraki(); };
  $("#tvdon").onclick = () => { birak(kim); ertele = Date.now() + MOLA; ilk = 0; bildir("10 MIN QUIET"); devam(); };

  return {
    ac, yerlestir, yenile, varMi: !!kopru, form,
    get acik() { return acik; },
    kim: () => (acik && hal === "mola" && !gecis ? dis.isci(kim) : null),
    kapi: () => { const r = kok.getBoundingClientRect(); return acik && hal === "mola" ? [r.left + r.width * 0.42, r.top + 20 * F] : null; },
    async yola(id) { if (hal !== "mola" || kim !== id) return; bekleyenGonderi = id; await bekle(dis.sakin.matches ? 300 : 1700); bekleyenGonderi = null; if (takipte(id)) bildir("LETTER FLYING", VFD, 60); if (kim === id && !donen.has(id)) { dis.goruldu(id); sonraki(); } },
    ulasti() { bildir("LETTER ARRIVED", "#4ff0b0", 8); }, bekliyor() { bildir("READS IT LATER", "#74bdff", 8); },
    dondu(id) { if (!acik) return; donen.add(id); bildir("LETTER IS BACK", "#ff8a8a", 10); yazAd = ""; yenile(); },
    tus(e) {
      if (!acik) return false;
      if (e.metaKey || e.ctrlKey || e.altKey) return false;
      if (e.key === " " && e.target.tagName !== "BUTTON") { e.preventDefault(); if (hal !== "mola") oynatDur(); return true; }
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { if (hal === "video" && !$("#tvileri").disabled) yolla("sar", { sn: e.key === "ArrowLeft" ? -10 : 10 }); return true; }
      return e.key === "Enter";
    },
    ciz(t) {
      if (!acik || t - kare < 60) return; kare = t;
      const s = dis.sakin.matches ? 0 : t;
      if (hal === "bos") bosEkran(bos.getContext("2d"), bos.width, bos.height, s);
      if (osdHal) osdCiz(t);
      const o = hal === "mola" && !gecis && !kayit.kucuk && t - portreZaman > 110 && dis.isci(kim);
      if (o) { portreZaman = t; const p = parseFloat(sohbet.style.getPropertyValue("--p")), h = Math.floor(resim.parentElement.clientHeight / p), w = 104; if (h > 20) { if (resim.width !== w || resim.height !== h) { resim.width = w; resim.height = h; resim.style.width = w * p + "px"; resim.style.height = h * p + "px"; } dis.portre(resim.getContext("2d"), w, h, o, s); } }
      kedi(kasa.getContext("2d"), kasa.width - 62, ANTEN, s); vfdCiz();
    },
  };
}
