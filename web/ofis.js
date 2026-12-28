import { gorunus } from "./kisi.js";
import { Tabela } from "./led.js";
import { Sahne, RENK, SOZ, BOLUM, bolumBul, sure, sayacCiz } from "./sahne.js";
import * as ses from "./ses.js";
import { portre, oda, kafa, cerceveAdresi } from "./portre.js";
import { islemAdi, islemSahnesi, simge, SW, SH } from "./islemler.js";
import { yaziTipiKur } from "./yazitipi.js";
import { cogul } from "./yazi.js";
import { Guvercin, yolculuk } from "./guvercin.js";
import { televizyonKur } from "./televizyon.js";
import { Ag } from "./ag.js";
import { haritaKur } from "./harita.js";
import { kurulumKur } from "./kurulum.js";
import { turKur } from "./tur.js";
import { duzenKur } from "./duzen.js";
import { DESTEK } from "./tuslar.js";
import { alimKur, eslestir } from "./alim.js";
import { limitKur } from "./limit.js";
import { ata, elle } from "./bolumler.js";
import { projeEsyasi } from "./parca.js";
import { iste } from "./iste.js";
import { damga, takipHali } from "./takip.js";
import { saglayiciEtiketi, tokenMetni, kaliteRozeti, yanitlanabilirMi } from "./kalite.js";

const $ = (s) => document.querySelector(s);
const tuval = $("#ofis"), g = tuval.getContext("2d"), yazilar = $("#yazi"), ug = yazilar.getContext("2d"), dugmeler = $("#dugmeler"), panel = $("#kutu"), kart = $("#kart");
const sakin = matchMedia("(prefers-reduced-motion: reduce)");
const tabela = new Tabela($("#led"), sakin);
const isciler = new Map();
let gorulen = JSON.parse(localStorage.getItem("gorulen") || "{}");
let ilkVeri = true, W = 0, H = 0, S = 2, F = 2, sahne = null, secili = null, kartAd = null, acik = false, bekle = 0, zoom = 1, kirli = false, otur = 0, arsiv = [], sayi = {};
const giden = new Set(), sayaclar = {}, takip = new Map(), kuslar = new Map();
let sorus = 0;
for (const d of ["calisiyor", "arkada", "bekliyor", "bitti"]) {
  const b = document.createElement("button"), c = document.createElement("canvas");
  b.append(c); $("#sayac").append(b); sayaclar[d] = { b, c };
  b.onpointerenter = b.onfocus = () => { sahne.secim = d; sayacYaz(true); };
  b.onpointerleave = b.onblur = () => { sahne.secim = null; sayacYaz(true); };
}

const ag = new Ag();
Sahne.dis = { efekt: (ad) => ses.efekt(ad), sakin, isciler, ag, destek: DESTEK && (() => destekAc()) };
function boyutla() {
  tabela.boyutla();
  const o = devicePixelRatio || 1, en = innerWidth, boy = innerHeight - tabela.boy;
  S = Math.max(o, Math.floor(Math.min(en / 960, boy / 505) * o)) / o;
  W = Math.ceil(en / S);
  H = Math.floor(boy / S);
  for (const c of [tuval, yazilar]) { c.width = W; c.height = H; c.style.width = W * S + "px"; c.style.height = H * S + "px"; }
  sahne = new Sahne(W, H, S);
  sahne.ag = ag;
  sahne.limit = limit.veri;
  duzen.bagla(sahne);
  zoom = 1;
  kamera();
  const k = sahne.kartYeri();
  F = Math.max(S, Math.ceil(1.25 * o) / o);
  for (const e of document.querySelectorAll(".cer")) { e.style.setProperty("--p", F + "px"); e.style.setProperty("--cer", cerceveAdresi(Math.round(F * o))); e.style.setProperty("--dilim", 6 * Math.round(F * o)); }
  Object.assign(kart.style, { left: k.x * S + "px", bottom: tabela.boy + (H - k.y - k.h) * S + "px", width: k.w * S + "px" });
  Object.assign($("#duzen").style, { left: kart.style.left, bottom: kart.style.bottom, width: kart.style.width, height: Math.min(190 * F, Math.max(130 * F, H * S * 0.4)) + "px" });
  yerlestir();
  kartBoy();
  sesYaz();
  sayacYaz(true);
  Object.assign(panel.style, { top: Math.round($("#sayac").getBoundingClientRect().bottom + 10) + "px", bottom: tabela.boy + 12 + "px" });
  Object.assign($("#kurulum").style, { top: panel.style.top, bottom: panel.style.bottom });
  $("#alim").style.top = $("#limit").style.top = panel.style.top;
  tv.yerlestir();
  harita.yerlestir();
}

const kamera = () => { kirli = true; };
function kameraUygula() { const k = sahne.kam, o = devicePixelRatio || 1; tuval.style.transform = `translate(${Math.round(k.x * S * o) / o}px, ${Math.round(k.y * S * o) / o}px) scale(${k.z})`; }
let notHali = "", notAd = "";
async function notSor() {
  const c = await iste("/notlar"), m = c?.ok && await c.text().catch(() => "");
  if (m && m !== notAd) { notAd = m; const v = JSON.parse(m); notHali = v.hal; ag.kasa = v.kasa || ""; ag.toplam = v.toplam || 0; ag.kur(v.hal === "tamam" ? v : { notlar: [], baglar: [], gruplar: [] }); }
  setTimeout(notSor, document.hidden ? 120000 : 20000);
}
function agAdim() { if (!ag.isi) return; const t = performance.now(); if (sakin.matches && ag.dugum.length < 800) return ag.otur(); while (performance.now() - t < 7 && ag.adim()); }
function yaklas(kat, x = W / 2, y = H / 2, akici = false) {
  const o = Math.round(S * (devicePixelRatio || 1));
  zoom = Math.min(4, Math.max(1, zoom * kat));
  const z = akici ? zoom : Math.round(zoom * o) / o;
  clearTimeout(otur);
  if (akici) otur = setTimeout(() => yaklas(1, x, y), 180); else zoom = z;
  if (z !== sahne.kam.z) { sahne.bak(z, x, y); kamera(); }
}
const adimla = (yon) => { zoom = sahne.kam.z; yaklas(yon > 0 ? 1.4 : 1 / 1.4); };
const kaydir = (dx, dy) => { sahne.bak(sahne.kam.z, 0, 0, dx, dy); kamera(); };

function sayacYaz(zorla) {
  const yeni = {};
  for (const w of isciler.values()) yeni[w.o.durum] = (yeni[w.o.durum] || 0) + 1;
  if (!zorla && Object.keys(sayaclar).every((d) => yeni[d] === sayi[d])) return;
  sayi = yeni;
  const o = devicePixelRatio || 1, p = Math.round(S * o * 1.34) / o;
  for (const [d, { b, c }] of Object.entries(sayaclar)) {
    const n = sayi[d] || 0;
    sayacCiz(c, d, n, sahne.secim === d);
    c.style.width = c.width * p + "px"; c.style.height = c.height * p + "px";
    b.setAttribute("aria-label", `${n} ${SOZ[d]}`);
  }
  const k = $("#sayac").getBoundingClientRect();
  sahne.ustler[2] = [k.left / S - 3, 0, k.width / S + 20, k.bottom / S + 2];
}

function yerlestir() {
  if (ilkVeri) return;
  sahne.guncelle([...isciler.values()].map((w) => w.o));
  for (const [id, w] of isciler) w.dugme.hidden = !sahne.isciler.has(id);
}

const sirada = () => [...sahne.isciler.values()].filter((w) => w.sira >= 0);

function veriAl(v) {
  const kalan = new Set();
  arsiv = v.arsiv || [];
  for (const o of v.oturumlar) {
    if (giden.has(o.id)) continue;
    kalan.add(o.id);
    const anahtar = o.durum + (o.durum === "bekliyor" ? o.ekran : o.bitis);
    o.anahtar = anahtar;
    if ((o.durum === "bitti" || o.durum === "bekliyor") && gorulen[o.id] === anahtar) o.durum = "bosta";
    let w = isciler.get(o.id);
    if (!w) {
      const b = document.createElement("button");
      b.onclick = () => ac(o.id);
      dugmeler.append(b);
      w = { kisi: gorunus(o.id), dugme: b };
      isciler.set(o.id, w);
    }
    if (!ilkVeri && w.o?.durum !== o.durum && o.durum !== "bosta") ses.efekt(o.durum, true);
    o.kisi = w.kisi;
    w.o = o;
    o.islem = o.simdi && (o.durum === "calisiyor" || o.durum === "arkada") ? { tur: o.simdi.tur, ...islemAdi(o.simdi, o.arka.filter((a) => a.tur === "ajan").length) } : null;
    w.dugme.setAttribute("aria-label", `${o.ad}, ${SOZ[o.durum]}${o.islem ? ", " + o.islem.kisa : ""}: ${o.ekran}`);
  }
  for (const [id, w] of isciler) if (!kalan.has(id)) { w.dugme.remove(); isciler.delete(id); }
  if (!kurulum.acik) for (const [id, bolum] of eslestir(v.oturumlar, elle)) gorevlendir(id, bolum);
  ilkVeri = false;
  yerlestir();
  sayacYaz();
  $("#arsiv").hidden = !arsiv.length;
  $("#arsiv").setAttribute("aria-label", `Archive: ${cogul(arsiv.length, "session")}`);
  sesYaz();
  tabela.akis(v.akis);
  if (secili && !(secili === "arsiv" && panel.contains(document.activeElement))) panelYaz();
  izle();
  yazilariYenile();
  tv.yenile();
}

async function sor() {
  try {
    const c = await iste("/durum");
    if (!c?.ok) throw 0;
    veriAl(await c.json());
    sekmeSor();
    $("#hata").hidden = true;
  } catch {
    $("#hata").hidden = false;
  }
  clearTimeout(sorus);
  sorus = setTimeout(sor, takip.size ? 700 : document.hidden ? 5000 : 2000);
}

async function gorevlendir(id, bolum) {
  const eski = ata(id, bolum);
  yerlestir();
  const c = await iste("/gorev", { id, bolum });
  if (c?.ok) return;
  ata(id, eski);
  yerlestir();
  ses.efekt("dondu");
}

function ac(id) {
  if (kurulum.acik || duzen.engelle()) return;
  alim.kapat();
  limit.kapat();
  secili = id;
  panelAd = "";
  panel.hidden = false;
  ses.efekt("ac");
  panelYaz();
  yazilariYenile();
  $("#kapat").focus();
}

function arsivYaz() {
  panel.style.setProperty("--r", "#c8a878");
  panel.querySelector("h1").textContent = "Archive";
  panel.querySelector("h1").className = "iri";
  panel.querySelector(".d").textContent = "Write to someone again and they return to their desk on their own.";
  panel.querySelector(".d").className = "d duz";
  const u = document.createElement("ul"), m = panel.querySelector(".m");
  u.className = "liste";
  for (const a of arsiv) {
    const l = document.createElement("li"), y = document.createElement("canvas"), b = Object.assign(document.createElement("button"), { textContent: "Bring back" });
    b.setAttribute("aria-label", `Bring back ${a.ad}`);
    b.onclick = async () => { b.disabled = true; if (await arsivYolla(a.id, false)) { arsiv = arsiv.filter((x) => x !== a); ses.efekt("ac"); arsiv.length ? arsivYaz() : kapat(); } else b.disabled = false; };
    kafa(y, gorunus(a.id), F);
    l.append(y, Object.assign(document.createElement("span"), { textContent: a.ad }), b);
    u.append(l);
  }
  m.replaceChildren(u);
  $("#gordum").hidden = $("#yolla").hidden = true;
}

const arsivYolla = async (id, ekle) => !!(await iste("/arsiv", { id, ekle }))?.ok;

async function arsivle(id) {
  const w = isciler.get(id);
  if (!w || w.o.durum === "calisiyor" || w.o.durum === "arkada") return;
  giden.add(id);
  sahne.gonder(id);
  w.dugme.remove();
  isciler.delete(id);
  ses.efekt("tamam");
  yerlestir();
  sayacYaz();
  await arsivYolla(id, true);
  giden.delete(id);
}

const el = (ad, sinif = "", ...ic) => { const e = document.createElement(ad); if (sinif) e.className = sinif; e.append(...ic); return e; };
const saat = (ms) => { const n = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(n / 60); return n < 60 ? `${n} s` : d < 60 ? `${d} min ${n % 60} s` : `${Math.floor(d / 60)} h ${d % 60} min`; };
const sayan = (zaman) => { const e = el("span", "sayan", saat(Date.now() - zaman)); e.dataset.zaman = zaman; return e; };
const sahneResmi = el("canvas");
sahneResmi.width = SW; sahneResmi.height = SH; sahneResmi.setAttribute("aria-hidden", "true");

function konsol(i) {
  if (!i.komut) return [];
  const k = el("div", "konsol", el("div", "k", "$ " + i.komut.replace(/^(cd \S+ ?(&&|;) ?)+/, "").replace(/(^|\s)\/\S+\/bin\//g, "$1").replace(/\/Users\/[^/\s]+/g, "~").slice(0, 150)));
  for (const s of i.cikti || []) k.append(el("div", "", s));
  return [k];
}

function bolum(ad, govde, tur = "") { return el("section", tur, el("h2", "", ad), ...[govde].flat()); }

function simdiYaz(o) {
  const i = o.simdi, ajanlar = o.arka.filter((a) => a.tur === "ajan").length, a = islemAdi(i, ajanlar), sag = el("div", "bilgi", el("b", "", a.ad), el("p", "", i.suruyor || i.tur === "dusun" ? a.ac : "This was the last step and it just finished. Now deciding what comes next."));
  if (i.suruyor) sag.append(sayan(i.zaman));
  sahneResmi.style.width = SW * F + "px"; sahneResmi.style.height = SH * F + "px"; sahneResmi.dataset.tur = i.tur;
  const kutu = el("div", "simdi", sahneResmi, sag);
  kutu.style.setProperty("--i", a.renk);
  const ek = i.is ? [el("p", "ne", i.is)] : [];
  return bolum(o.durum === "arkada" ? "Running in the background" : "Right now", [...(o.durum === "arkada" ? [el("p", "acik", "It has answered you. It will carry on by itself when this work ends.")] : []), kutu, ...ek, ...konsol(i)]);
}

function isSatiri(i) {
  const a = islemAdi(i), ust = el("div", "ust", el("b", "", a.ad), sayan(i.zaman)), sag = el("div", "", ust);
  if (i.is) sag.append(el("p", "", i.is));
  if (i.tur === "bekle" && i.neden) sag.append(el("p", "soluk", a.ac));
  if (i.alt) { const b = islemAdi(i.alt); sag.append(el("p", "alt", simge(i.alt.tur, F), `${b.kisa}${i.alt.is ? ": " + i.alt.is : ""}`)); }
  if (i.adim) sag.append(el("p", "soluk", `${cogul(i.adim, "step")} so far`));
  sag.append(...konsol(i));
  const l = el("li", "is", simge(i.tur, F), sag);
  l.style.setProperty("--i", a.renk);
  return l;
}

const sekmeResmi = el("img");
sekmeResmi.alt = "Latest picture of the tab";
let sekmeAd = "";
async function sekmeGetir(o) {
  const ad = o.id + " " + o.sekme.resim;
  if (ad === sekmeAd) return;
  if (!sekmeAd.startsWith(o.id + " ")) sekmeResmi.removeAttribute("src");
  sekmeAd = ad;
  const c = await iste("/ekran?id=" + encodeURIComponent(o.id)), b = c?.ok && await c.blob().catch(() => null);
  if (sekmeAd !== ad) return;
  if (!b) { sekmeAd = ""; return; }
  const eski = sekmeResmi.src;
  sekmeResmi.src = URL.createObjectURL(b);
  if (eski) URL.revokeObjectURL(eski);
}

const kapaliSekme = new Set(), sorulanSekme = new Set(), sekmeIzi = (s) => s.no + " " + s.zaman, chromeMu = (s) => /^\d+$/.test(s.no);
let sekmeSoru = 0, sekmeBilir = false;
function sekmeVar(s) {
  if (!s || s.suruyor) return !!s;
  return !kapaliSekme.has(sekmeIzi(s)) && ((chromeMu(s) && sekmeBilir) || Date.now() - s.zaman < 900000);
}
async function sekmeSor() {
  const l = [...isciler.values()].map((w) => w.o).filter((o) => o.sekme && !o.sekme.suruyor && chromeMu(o.sekme) && !kapaliSekme.has(sekmeIzi(o.sekme)));
  if (Date.now() - sekmeSoru < 3000 || !l.some((o) => !sorulanSekme.has(sekmeIzi(o.sekme)) || (o.id === secili && !panel.hidden))) return;
  sekmeSoru = Date.now();
  const acik = await window.webkit?.messageHandlers?.tv?.postMessage({ is: "sekmeler" }).catch(() => null);
  sekmeBilir = Array.isArray(acik);
  for (const o of l) { const iz = sekmeIzi(o.sekme); sorulanSekme.add(iz); if (sekmeBilir && !acik.includes(o.sekme.no)) kapaliSekme.add(iz); }
  if (!panel.hidden) panelYaz();
}

function sekmeYaz(o) {
  const s = o.sekme, cam = el("div", "cam"), alt = el("p", "hareket", el("i", "isik"), (s.suruyor && s.hareket) || "tab open, not using it right now");
  if (s.resim) {
    const yer = el("div", "yer", sekmeResmi);
    if (s.imlec) { const i = el("i", "imlec"); i.style.left = s.imlec[0] * 100 + "%"; i.style.top = s.imlec[1] * 100 + "%"; yer.append(i); }
    cam.append(yer);
    sekmeGetir(o);
  } else cam.append(el("p", "yok", "No picture taken. It is reading the page as text."));
  const etiket = el("div", "etiket", el("b", "", s.ad || s.adres || "New tab"), el("span", "", s.adres));
  if (s.resim) { const z = el("span", "", "picture taken "); z.append(sayan(s.resim), " ago"); etiket.append(z); }
  return bolum("Its monitor", el("div", "monitor" + (s.suruyor ? " surer" : ""), el("div", "kasa", cam, alt), el("div", "ayak"), etiket));
}

const denetimlerOku = () => { try { const v = JSON.parse(localStorage.getItem("denetimler") || "[]"); return new Map(Array.isArray(v) ? v : []); } catch { return new Map(); } };
const denetimlerKaydet = () => { try { localStorage.setItem("denetimler", JSON.stringify([...denetimler].slice(-30).map(([k, v]) => [k, { ...v, diff_ozet: "" }]))); } catch {} };
const denetimler = denetimlerOku(), denetlenen = new Set(), diffAcik = new Set();
async function denetleCalistir(o, onay = []) {
  if (!o?.cwd || denetlenen.has(o.id)) return;
  denetlenen.add(o.id); panelAd = ""; panelYaz();
  const c = await iste("/denetle", { cwd: o.cwd, onay });
  denetlenen.delete(o.id);
  const v = c?.ok ? await c.json().catch(() => null) : null;
  denetimler.set(o.id, { zaman: Date.now(), ...(v || { hal: "fail", dosyalar: [], degisiklikler: [], diff_ozet: "", satir_eklenen: 0, satir_silinen: 0, bulgular: ["Quality gate request failed."], kontroller: [] }) });
  denetimlerKaydet();
  ses.efekt(v?.hal === "pass" ? "tamam" : "kapat");
  panelAd = ""; panelYaz();
}
function kaliteYaz(o) {
  const k = o.kalite, cak = o.cakisma || [], rozet = kaliteRozeti(k, cak), tok = tokenMetni(o.token), rapor = denetimler.get(o.id), suruyor = denetlenen.has(o.id);
  const ic = [];
  if (rozet) {
    const ust = el("div", "etiketler"), [sad, srenk] = saglayiciEtiketi(o.saglayici);
    const sp = el("span", "saglayici", sad); sp.style.setProperty("--s", srenk);
    ust.append(sp, el("span", `kalite ${rozet.hal}`, rozet.yazi));
    if (k?.dosya_sayisi) ust.append(el("span", "sayan", ` · ${cogul(k.dosya_sayisi, "file")} edited`));
    ic.push(ust);
  }
  if (cak.length) ic.push(el("p", "cakisma", `Collision with ${cak.map((c) => `${c.ad}${c.dosyalar?.length ? ` (${c.dosyalar.slice(0, 3).join(", ")})` : ""}`).join(", ")}`));
  for (const u of (k?.uyarilar || []).slice(0, 4)) ic.push(el("p", `uyari${k?.hal === "fail" ? " fail" : ""}`, `• ${u}`));
  for (const n of (k?.oneriler || []).slice(0, 2)) ic.push(el("p", "oneri", n));
  if (tok) ic.push(el("p", "token", tok));
  if (o.cwd) {
    const btn = el("button", "denetle-btn", suruyor ? "Running gate…" : "Run gate");
    btn.type = "button"; btn.disabled = suruyor; btn.onclick = () => denetleCalistir(o);
    ic.push(btn);
  }
  if (rapor) {
    const box = el("div", "denetim"), ust = el("div", "ust", el("span", `kalite ${rapor.hal}`, rapor.hal.toUpperCase()), el("span", "sayan", `${rapor.dosyalar?.length || 0} files · +${rapor.satir_eklenen || 0}/-${rapor.satir_silinen || 0}`));
    box.append(ust);
    for (const b of (rapor.bulgular || []).slice(0, 4)) box.append(el("p", `uyari${rapor.hal === "fail" ? " fail" : ""}`, `• ${b}`));
    for (const chk of (rapor.kontroller || []).slice(0, 4)) box.append(el("p", chk.gecti ? "token" : "uyari fail", `${chk.gecti ? "✓" : "×"} ${chk.komut} (${chk.kod})`));
    if (rapor.zaman) box.append(el("p", "token", `checked ${new Date(rapor.zaman).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}`));
    if (rapor.degisiklikler?.length) {
      const st = rapor.degisiklikler.filter((d) => d.durum === "staged").length;
      const un = rapor.degisiklikler.filter((d) => d.durum === "unstaged").length;
      const tr = rapor.degisiklikler.filter((d) => d.durum === "untracked").length;
      const parca = [st && `${st} staged`, un && `${un} unstaged`, tr && `${tr} untracked`].filter(Boolean).join(" · ");
      if (parca) box.append(el("p", "token", parca));
    }
    if (rapor.diff_ozet) {
      const acikMi = diffAcik.has(o.id);
      const diffBtn = el("button", "denetle-btn", acikMi ? "Hide diff" : "Show diff");
      diffBtn.type = "button";
      diffBtn.onclick = () => { if (acikMi) diffAcik.delete(o.id); else diffAcik.add(o.id); panelAd = ""; panelYaz(); };
      box.append(diffBtn);
      if (acikMi) box.append(el("pre", "diff", rapor.diff_ozet));
    }
    if (rapor.onay_bekleyen?.length) {
      const calistir = el("button", "denetle-btn", "Run these commands");
      calistir.type = "button"; calistir.disabled = suruyor; calistir.onclick = () => denetleCalistir(o, rapor.onay_bekleyen);
      box.append(el("p", "oneri", "This project wants to run these commands on your computer. Run them only if you trust the project:"), ...rapor.onay_bekleyen.map((k) => el("p", "token", k)), calistir);
    }
    ic.push(box);
  }
  return ic.length ? bolum("Quality & workflow", ic) : null;
}

let panelAd = "";
function panelYaz() {
  if (secili === "arsiv") { panelAd = ""; return arsivYaz(); }
  const w = isciler.get(secili);
  if (!w) { panel.hidden = true; secili = null; return; }
  const o = w.o, m = panel.querySelector(".m"), kayma = m.scrollTop;
  $("#yolla").hidden = o.durum === "calisiyor" || o.durum === "arkada";
  $("#gordum").hidden = !(sahne.isciler.get(secili)?.sira >= 0);
  const [sad] = saglayiciEtiketi(o.saglayici);
  panel.querySelector(".d").textContent = `${sad} · ${SOZ[o.durum]} · ${sure(Date.now() - o.beri)}`;
  const ad = JSON.stringify([F, o.id, o.ad, o.durum, o.ekran, o.simdi, o.arka, o.adimlar, o.plan, o.istek, o.oncesi, o.sonuc, o.saglayici, o.kalite, o.token, o.cakisma, o.cwd, denetlenen.has(o.id), denetimler.get(o.id), diffAcik.has(o.id), sekmeVar(o.sekme) && o.sekme]), ayni = panelAd.startsWith(o.id);
  if (panelAd === o.id + ad) return;
  panelAd = o.id + ad;
  panel.style.setProperty("--r", RENK[o.durum]);
  panel.querySelector(".d").className = "d";
  panel.querySelector("h1").textContent = o.ad;
  panel.querySelector("h1").className = o.ad.length <= 30 ? "iri" : "";
  const p = (t) => el("p", "", t), ic = [], surer = o.durum === "calisiyor" || o.durum === "arkada";
  if (o.durum === "bekliyor") ic.push(bolum("What it needs from you", p(o.ekran)));
  const kalBlok = kaliteYaz(o);
  if (kalBlok) ic.push(kalBlok);
  if (sekmeVar(o.sekme)) ic.push(sekmeYaz(o));
  if (o.simdi && surer) ic.push(simdiYaz(o));
  const arka = o.arka.filter((a) => !(o.simdi && a.zaman === o.simdi.zaman && a.is === o.simdi.is && !(a.alt || a.adim)));
  if (o.durum === "arkada" && arka.length && !(arka[0].alt || arka[0].adim) && arka[0].zaman === o.simdi.zaman) arka.shift();
  if (arka.length) ic.push(bolum(o.simdi?.tur === "ajan" ? "What the helpers are doing" : "Also in the background", el("ul", "isler", ...arka.map(isSatiri))));
  if (o.plan.length && surer) {
    const n = o.plan.filter((x) => x.hal === "completed").length, c = el("div", "cubuk", ...o.plan.map((x) => el("i", x.hal)));
    ic.push(bolum(`To-do list ${n}/${o.plan.length}`, [c, el("ul", "plan", ...o.plan.map((x) => { const l = el("li", x.hal, x.ad); l.setAttribute("aria-label", `${x.ad}, ${{ completed: "done", in_progress: "in progress" }[x.hal] || "up next"}`); return l; }))]));
  }
  if (o.adimlar.length) ic.push(bolum(surer ? "So far in this task" : "What it did last", el("div", "adimlar", ...o.adimlar.slice(-8).map((x) => { const a = islemAdi(x), e = el("span", "", simge(x.tur, F), a.kisa + (x.adet > 1 ? ` ×${x.adet}` : "")); e.title = `${a.ad}${x.adet > 1 ? `, ${x.adet} times` : ""}`; e.setAttribute("aria-label", e.title); e.setAttribute("role", "img"); return e; }))));
  if (o.istek) ic.push(bolum("Your last request", istekYaz(o, true)));
  if (o.sonuc) ic.push(bolum("Its last message", p(duz(o.sonuc))));
  m.replaceChildren(...ic);
  m.scrollTop = ayni ? kayma : 0;
}

function kapat() { if (!panel.hidden) ses.efekt("kapat"); panel.hidden = true; secili = null; yazilariYenile(); }
$("#kapat").onclick = kapat;
$("#gordum").onclick = () => { gonder(secili); ses.efekt("tamam"); panel.hidden = true; secili = null; };

$("#yolla").onclick = () => { const id = secili; panel.hidden = true; secili = null; arsivle(id); };
$("#arsiv").onclick = () => ac("arsiv");

function gonder(id) {
  const o = isciler.get(id)?.o;
  if (!o) return;
  const v = {};
  for (const id of isciler.keys()) if (gorulen[id]) v[id] = gorulen[id];
  gorulen = { ...v, [o.id]: o.anahtar };
  localStorage.setItem("gorulen", JSON.stringify(gorulen));
  o.durum = "bosta";
  yerlestir();
  sayacYaz();
}

function duz(metin) {
  return metin.replace(/^\s*\|?[\s:|-]{5,}\|?\s*$\n?/gm, "").replace(/^\s*\|\s*(.*?)\s*\|\s*$/gm, (_, s) => s.split("|").map((h) => h.trim()).filter(Boolean).join(" · "))
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*`]{1,3}|^#+ /gm, "").replace(/^(\s*)- /gm, "$1• ").trim();
}

const calisanlar = () => [...isciler.values()].map((w) => w.o).filter((o) => o.durum === "calisiyor" || o.durum === "arkada");
function isListesi(l) {
  const cok = l.length > 4;
  return [...l.slice(0, cok ? 3 : 4).map((o) => {
    const i = o.simdi || { tur: "dusun" }, a = islemAdi(i, o.arka.filter((x) => x.tur === "ajan").length), b = el("button", "satir", simge(i.tur, F), el("span", "kim", o.ad), el("span", "ne", a.kisa));
    b.style.setProperty("--i", a.renk);
    b.title = a.ac;
    b.onclick = () => ac(o.id);
    return b;
  }), ...(cok ? [el("span", "fazla", `and ${l.length - 3} more`)] : [])];
}

const kopru = window.webkit?.messageHandlers?.gonder, taslak = new Map(), haberler = new Map(), formlar = [$("#kyaz"), $("#pyaz"), $("#tyaz")];
let yollanan = null;
const HABER = {
  ulasti: "",
  sirada: "Waiting on the desk: the session has your message and will read it after the current work.",
  kayip: "Not sure it arrived: the message left the box in Claude but is not in the session's record. Your text is still here. Check Claude before you send it again.",
  acildi: "",
  izin: "This needs your permission once: turn on Sindicate in System Settings > Privacy & Security > Accessibility, then press Send again. Your text is also on the clipboard.",
  taslak: "Not sent: there is an unfinished draft in the message box in Claude. Send or delete it, then try again.",
  yarim: "The text was typed but may not have been sent. Check the message box in Claude and press Enter if it is still there.",
  bulunamadi: "Not sent: the message box of this session was not found in Claude. Try again.",
  kilit: "Not sent: the session is waiting for a permission or a choice. Answer it in Claude.",
  hata: "Not sent. Try again.",
};
function boyVer(t) { t.style.height = "auto"; t.style.height = t.scrollHeight ? t.scrollHeight + "px" : ""; }
function yazYeri(form, o) {
  form.hidden = !yanitlanabilirMi(o, kopru);
  if (form.hidden) { form.dataset.id = ""; return; }
  const t = form.elements.metin, b = form.querySelector("button"), m = taslak.get(o.id) || "";
  const y = takip.get(o.id), yolda = yollanan === o.id && !!m || y?.hal === "yolda", h = form.querySelector(".haber"), n = haberler.get(o.id);
  t.hidden = o.kilitli || yolda;
  form.querySelector(".yol").hidden = !yolda;
  b.hidden = yolda;
  if (form.dataset.id !== o.id || t.value !== m) { form.dataset.id = o.id; t.value = m; }
  b.textContent = o.kilitli ? "Open in Claude" : "Send";
  b.disabled = !!yollanan || (!o.kilitli && !m.trim());
  boyVer(t);
  const metin = yolda ? (y?.cevap ? "The pigeon is at the door, waiting for the session to take your message." : "Your letter is on its way.") : n || (o.kilitli ? "Waiting for a permission or a choice. Answer it in Claude." : "");
  if (h.textContent !== metin) h.textContent = metin;
  h.className = "haber" + (y?.hal === "sirada" ? " sirada" : n?.startsWith("Delivered") ? " iyi" : "");
}
function yazilariYenile() {
  yazYeri(formlar[0], bastaki()?.o);
  yazYeri(formlar[1], panel.hidden || secili === "arsiv" ? null : isciler.get(secili)?.o);
  yazYeri(formlar[2], tv.kim());
  kartBoy();
}
async function mesajGonder(id) {
  const o = isciler.get(id)?.o, metin = o?.kilitli ? "" : (taslak.get(id) || "").trim();
  if (!o || yollanan || (!metin && !o.kilitli)) return;
  yollanan = id; haberler.delete(id);
  const y = metin && { id, metin, damga: damga(metin), bas: Date.now() - 400, hal: "yolda", cevap: 0 };
  if (y) { takip.set(id, y); kusSal(id); tv.yola(id); }
  yazilariYenile();
  let s = "hata";
  if (kopru && o.id.startsWith("local_")) s = await kopru.postMessage({ id, metin }).catch(() => "hata");
  else {
    const c = await iste("/cevap", { id, metin });
    s = c?.ok ? "gonderildi" : "hata";
  }
  yollanan = null;
  if (y && y.hal === "yolda") {
    if (s === "gonderildi" || s === "yarim") y.cevap = Date.now();
    else { haberler.set(id, HABER[s] ?? HABER.hata); geriDon(y); }
  } else if (!y && HABER[s]) haberler.set(id, HABER[s]);
  yazilariYenile();
  sor();
}
function kusSal(id) {
  const f = formlar[1].hidden || formlar[1].dataset.id !== id ? kart : panel, k = f.getBoundingClientRect();
  const p = tv.kapi();
  kuslar.set(id, p ? new Guvercin(id, p[0] / S, p[1] / S) : new Guvercin(id, (f === kart ? k.left + k.width * 0.8 : k.left - 10) / S, (f === kart ? k.top - 6 : k.bottom - 90) / S));
  ses.efekt("kanat");
}
function geriDon(y) { takip.delete(y.id); const k = kuslar.get(y.id); if (k) k.hal = "donuyor"; ses.efekt("dondu"); tv.dondu(y.id); }
function alindi(y) { if ((taslak.get(y.id) || "").trim() === y.metin) taslak.delete(y.id); }
function izle() {
  for (const y of takip.values()) {
    const kus = kuslar.get(y.id), hal = takipHali(y, isciler.get(y.id)?.o, Date.now());
    if (hal === "ulasti") {
      alindi(y); takip.delete(y.id);
      const m = `Delivered at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}. Your message is in the session's record.`;
      haberler.set(y.id, m);
      setTimeout(() => { if (haberler.get(y.id) === m) { haberler.delete(y.id); yazilariYenile(); } }, 12000);
      if (kus) { kus.hal = "ulasti"; kus.birak = () => ses.efekt("ulasti"); } else ses.efekt("ulasti");
      tv.ulasti();
    } else if (hal === "sirada") {
      alindi(y); y.hal = "sirada"; haberler.set(y.id, HABER.sirada); tv.bekliyor();
      if (kus) kus.hal = "sirada";
    } else if (hal === "kayip") { haberler.set(y.id, HABER.kayip); geriDon(y); }
  }
}
function kuslariCiz(t, dt) {
  const son = panel.hidden ? W : panel.getBoundingClientRect().left / S;
  for (const [id, k] of kuslar) {
    const w = sahne.isciler.get(id), [x, y] = w?.bas || k.bas;
    if (!k.ciz(ug, dt, [Math.max(20, Math.min(son - 24, x)), Math.max(40, Math.min(H - 30, y))], w?.kutu, son, sakin.matches)) kuslar.delete(id);
  }
  for (const f of formlar) {
    const c = f.querySelector(".yol"); if (f.hidden || c.hidden) continue;
    const en = Math.round(c.clientWidth / F), boy = Math.round(c.clientHeight / F);
    if (en && boy) { if (c.width !== en || c.height !== boy) { c.width = en; c.height = boy; } yolculuk(c.getContext("2d"), en, boy, sakin.matches ? 0 : t); }
  }
}
for (const f of formlar) {
  const t = f.elements.metin;
  f.onsubmit = (e) => { e.preventDefault(); mesajGonder(f.dataset.id); };
  t.oninput = () => { taslak.set(f.dataset.id, t.value); haberler.delete(f.dataset.id); boyVer(t); yazilariYenile(); };
  t.onkeydown = (e) => { e.stopPropagation(); if (e.key === "Escape") t.blur(); if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); f.requestSubmit(); } };
}

function istekYaz(o, basliksiz) {
  const k = el("div", "istegim");
  if (o.oncesi) k.append(el("p", "oncesi", el("b", "", o.oncesi.kim === "claude" ? "Claude asked: " : "Your earlier request: "), o.oncesi.metin));
  k.append(el("p", "", ...(basliksiz && !o.oncesi ? [] : [el("b", "", o.oncesi?.kim === "claude" ? "Your answer: " : "Your last request: ")]), o.istek));
  return k;
}

const sohbetIci = (o) => [...(o.istek ? [istekYaz(o)] : []), ...(o.durum === "bekliyor" ? [el("strong", "", o.ekran)] : []), duz(o.sonuc) || o.ekran];

function kartYaz() {
  const sira = sirada(), w = sira.find((i) => i.sira === 0);
  const hazir = w && !w.yol.length, yeni = hazir ? w.o.id + w.o.anahtar + w.o.sonuc.length + w.o.istek : w ? "yolda" + w.o.id : isciler.size || arsiv.length ? "bos" + F + calisanlar().map((o) => o.id + o.simdi?.tur + o.simdi?.neden + o.arka.length).join() : "bos0";
  if (hazir) {
    $("#kdurum").textContent = `${SOZ[w.o.durum]} · ${sure(Date.now() - w.o.beri)}`;
    $("#kalan").textContent = sira.length > 1 ? `${sira.length - 1} more` : "";
  }
  if (yeni === kartAd) return;
  const onceki = kartAd ?? "bos";
  kartAd = yeni;
  const m = kart.querySelector(".m");
  kart.classList.toggle("bos", !hazir);
  m.scrollTop = 0;
  if (!hazir) {
    kart.style.setProperty("--r", "#8c7cff");
    const is = yeni.startsWith("bos") ? calisanlar() : [];
    kart.classList.toggle("liste", is.length > 0);
    const [bas, alt] = w ? ["Next up", w.o.ad] : yeni === "bos0" ? ["All quiet", "Start a Claude Code, Codex, or Antigravity session to fill a desk."] : ["All clear", "Nobody is working or waiting. Give a session some work."];
    m.replaceChildren(el("b", "", bas), ...(is.length ? isListesi(is) : [alt]));
    kartBoy();
    return;
  }
  if (!onceki.startsWith("bos")) ses.efekt("kart");
  const [kSad] = saglayiciEtiketi(w.o.saglayici), kRozet = kaliteRozeti(w.o.kalite, w.o.cakisma);
  kart.style.setProperty("--r", RENK[w.o.durum]);
  $("#kad").textContent = (w.o.saglayici && w.o.saglayici !== "claude" ? `[${kSad}] ` : "") + w.o.ad + (kRozet && kRozet.hal !== "pass" ? ` · ${kRozet.yazi}` : "");
  m.replaceChildren(...sohbetIci(w.o));
  yazilariYenile();
}

function kartTasma() { const m = kart.querySelector(".m"); kart.classList.toggle("tasan", !kart.classList.contains("acik") && !kart.classList.contains("bos") && m.scrollHeight - m.clientHeight - m.scrollTop > 2); }
kart.querySelector(".m").onscroll = kartTasma;
function kartBoy() {
  const k = sahne.kartYeri(), m = kart.querySelector(".m"), buyuk = acik && !kart.classList.contains("bos");
  kart.classList.toggle("acik", buyuk);
  const ust = m.querySelector(".istegim"), enCok = (k.y + k.h - 8) * S, boy = Math.min(enCok, k.h * S + (ust ? ust.offsetHeight + 5 * F : 0) + (kart.classList.contains("bos") ? 0 : formlar[0].offsetHeight));
  kart.style.height = boy + "px";
  const fazlasi = m.scrollHeight - m.clientHeight, kirpik = [...m.querySelectorAll(".istegim p")].some((p) => p.scrollHeight > p.clientHeight + 2);
  if (buyuk && fazlasi > 0) kart.style.height = Math.min(boy + fazlasi, enCok) + "px";
  $("#ac").hidden = !buyuk && fazlasi <= 2 && !kirpik;
  $("#ac").textContent = buyuk ? "Collapse" : "Expand";
  $("#ac").setAttribute("aria-expanded", buyuk);
  kartTasma();
}

function resimBoyu(c, w, h) {
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; c.style.width = w * F + "px"; c.style.height = h * F + "px"; }
  return c.getContext("2d");
}
const calisanCiz = (g, w, h, o, t, kalan) => portre(g, w, h, o.kisi, o.durum, RENK[o.durum], BOLUM[bolumBul(o)][1], t, kalan, projeEsyasi(o.klasor) || ["kaktus", "cerceve", "bitki"][o.id.charCodeAt(o.id.length - 1) % 3]);
function resimler(t) {
  const h = Math.ceil((parseFloat(kart.style.height) - 12 * F) / F - 0.01), en = Math.floor(sahne.kartYeri().w * S / F) - 12, b = kart.classList.contains("bos") ? null : bastaki();
  if (kart.classList.contains("bos")) { const az = kart.classList.contains("liste"), w = az ? 98 : Math.min(158, Math.round(en * 0.5)); oda(resimBoyu($("#kresim"), w, h), w, h, az ? "kucuk" : "bekleme", t); }
  else if (b) calisanCiz(resimBoyu($("#kresim"), 96, h), 96, h, b.o, t, sirada().length - 1);
  if (panel.hidden) return;
  if (secili === "arsiv") return oda(resimBoyu($("#presim"), 100, 82), 100, 82, "arsiv", t);
  if (sahneResmi.isConnected) islemSahnesi(sahneResmi.getContext("2d"), sahneResmi.dataset.tur, t);
  for (const e of panel.querySelectorAll("[data-zaman]")) { const y = saat(Date.now() - e.dataset.zaman); if (e.textContent !== y) e.textContent = y; }
  const o = isciler.get(secili)?.o;
  if (o) calisanCiz(resimBoyu($("#presim"), 92, 92), 92, 92, o, t);
}

const bastaki = () => sirada().find((w) => w.sira === 0 && !w.yol.length);
const tamam = () => { const w = bastaki(); if (w) { ses.efekt("tamam"); gonder(w.o.id); } };
$("#tamam").onclick = tamam;
$("#karsiv").onclick = () => { const w = bastaki(); if (w) arsivle(w.o.id); };
$("#ac").onclick = () => { acik = !acik; ses.efekt(acik ? "ac" : "kapat"); kartBoy(); };
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && (sahne.tutulan || duzen.tutuyor)) return birak(true);
  if ($("#destek").open) return;
  if (tur.tus(e) || kurulum.tus(e) || duzen.tus(e) || alim.tus(e) || limit.tus(e) || harita.tus(e) || tv.tus(e)) return;
  if (e.key === "Escape") { if (panel.hidden && sahne.tam && !e.repeat) tamEkran(); else kapat(); }
  if (!e.metaKey && !e.ctrlKey && !e.altKey && !e.repeat) { if (e.key === "+" || e.key === "=") adimla(1); else if (e.key === "-") adimla(-1); else if (e.key === "0") { zoom = 1; yaklas(1); } const ad = { m: "muzik", s: "efekt" }[e.key.toLowerCase()]; if (ad) sesDegis(ad); if (e.key === "?") tur.ac(); }
  if (e.key === " " && panel.hidden && e.target.tagName !== "BUTTON" && bastaki()) { e.preventDefault(); $("#ac").click(); }
  if (e.key === "Enter" && !e.repeat && panel.hidden && e.target.tagName !== "BUTTON") tamam();
});
addEventListener("resize", () => { tv.yerlestir(true); clearTimeout(bekle); bekle = setTimeout(boyutla, 160); });
const icinde = (x, y, k) => k && x >= k[0] && x < k[0] + k[2] && y >= k[1] && y < k[1] + k[3];
function altinda(e) {
  const x = e.offsetX / S, y = e.offsetY / S, z = sahne.kam.z, l = [...sahne.isciler.values()].filter((w) => !w.giden);
  return (sahne.isciler.get(sahne.ustte)?.kutu && icinde(x, y, sahne.isciler.get(sahne.ustte).kutu) && sahne.isciler.get(sahne.ustte)) || l.filter((w) => icinde(x, y, w.kutu)).sort((a, b) => b.kutu[1] - a.kutu[1])[0] || l.find((w) => w.bas && icinde(x, y, [w.bas[0] - 9 * z, w.bas[1] - 2, 18 * z, 30 * z]));
}
const yerde = (e) => { const k = yazilar.getBoundingClientRect(), { z, x, y } = sahne.kam; return [((e.clientX - k.left) / S - x) / z, ((e.clientY - k.top) / S - y) / z]; };
const odada = (e) => { const { z, x, y } = sahne.kam; return [sahne.santral, sahne.oda].find((o) => o.icinde((e.offsetX / S - x) / z, (e.offsetY / S - y) / z)); };
let tut = null, tutulacak = null, kaydi = false, parmak = 1;
const bosEkran = () => panel.hidden && !kurulum.acik && !alim.acik && !limit.acik && !harita.acik && !tv.acik;
function birak(iptal) {
  const e = sahne.tutulan, w = e && isciler.get(e.id);
  tut = tutulacak = sahne.tutulan = null;
  duzen.birak(iptal);
  if (!e) return;
  yazilar.style.cursor = "";
  if (iptal || !w || !e.hedef || e.dolu || e.ayni) return ses.efekt("kapat");
  gorevlendir(e.id, e.hedef.id);
  sahne.indir(e.id, e.hedef);
  ses.efekt("tamam");
}
yazilar.onpointerdown = (e) => { kaydi = false; if (e.button === 0) { tut = [e.clientX, e.clientY]; tutulacak = bosEkran() ? altinda(e)?.o.id : null; if (duzen.acik) duzen.tut(...yerde(e)); } };
yazilar.onpointermove = (e) => {
  if (tut && e.buttons & 1) {
    const dx = e.clientX - tut[0], dy = e.clientY - tut[1];
    if (!kaydi && Math.hypot(dx, dy) < 5) return;
    if (!kaydi) { yazilar.setPointerCapture(e.pointerId); if (tutulacak || duzen.tutuyor) ses.efekt("ac"); }
    kaydi = true;
    if (duzen.tutuyor) { duzen.oynat(...yerde(e)); yazilar.style.cursor = "grabbing"; return; }
    if (tutulacak) {
      const { z, x, y } = sahne.kam;
      sahne.tasi(tutulacak, (e.offsetX / S - x) / z, (e.offsetY / S - y) / z);
      sahne.ustte = tutulacak; sahne.odaUstte = false;
      yazilar.style.cursor = "grabbing";
      return;
    }
    tut = [e.clientX, e.clientY]; kaydir(dx / S, dy / S);
    yazilar.style.cursor = sahne.kam.z > 1 ? "grabbing" : "";
    return;
  }
  if (duzen.acik) { yazilar.style.cursor = duzen.ustunde(...yerde(e)) || sahne.kam.z > 1 ? "grab" : ""; return; }
  const w = altinda(e);
  sahne.ustte = w ? w.o.id : null;
  sahne.odaUstte = !w && odada(e);
  yazilar.style.cursor = w || sahne.odaUstte || surprizde(e)?.ad === "kahve" ? "pointer" : sahne.kam.z > 1 ? "grab" : "";
};
yazilar.onpointerup = () => birak(false);
yazilar.onpointercancel = () => birak(true);
yazilar.onpointerleave = () => { if (!tut) { sahne.ustte = null; sahne.odaUstte = false; if (duzen.acik) duzen.ustunde(); } };
function surprizde(e) { const { z, x, y } = sahne.kam; return sahne.surprizBul((e.offsetX / S - x) / z, (e.offsetY / S - y) / z); }
yazilar.onclick = (e) => { if (kaydi) return; if (duzen.acik) return duzen.tikla(...yerde(e)); const w = altinda(e); if (w) ac(w.o.id); else { const s = surprizde(e); if (s) s.tik(Date.now() % 1e8); else { const o = odada(e); if (o) (o === sahne.santral ? limitAc : odaAc)(); } } };
yazilar.ondblclick = (e) => { if (!kaydi && !duzen.acik && !altinda(e)) { zoom = sahne.kam.z; yaklas(1.7, e.offsetX / S, e.offsetY / S); } };
yazilar.addEventListener("wheel", (e) => {
  e.preventDefault();
  if (!e.ctrlKey && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return kaydir(-e.deltaX / S, 0);
  const d = Math.max(-60, Math.min(60, e.deltaY)), ileri = e.ctrlKey ? -d / 100 : (e.webkitDirectionInvertedFromDevice ? d : -d) / 300;
  yaklas(Math.exp(ileri), e.offsetX / S, e.offsetY / S, true);
}, { passive: false });
yazilar.addEventListener("gesturestart", (e) => { e.preventDefault(); parmak = 1; });
yazilar.addEventListener("gesturechange", (e) => { e.preventDefault(); const k = yazilar.getBoundingClientRect(); yaklas(e.scale / parmak, (e.clientX - k.left) / S, (e.clientY - k.top) / S, true); parmak = e.scale; });
$("#yakin").onclick = () => adimla(1);
$("#uzak").onclick = () => adimla(-1);

const TUS = { muzik: $("#muzik"), efekt: $("#efekt"), uzak: $("#uzak"), yakin: $("#yakin"), tam: $("#tam"), tv: $("#monitor"), kur: $("#kur"), duzen: $("#duzenle"), alim: $("#ise"), tur: $("#yardim"), destek: $("#kahve"), arsiv: $("#arsiv") }, KISAYOL = { muzik: "M", efekt: "S", uzak: "−", yakin: "+", tur: "?" };
function tusUstune(ad) { sahne.tusUstte = ad; sahne.tusMetin = ad && TUS[ad].getAttribute("aria-label") + (KISAYOL[ad] ? ` (${KISAYOL[ad]})` : ""); }
for (const [ad, b] of Object.entries(TUS)) {
  b.onpointerenter = () => tusUstune(ad);
  b.onpointerdown = () => { sahne.tusBasili = ad; };
  b.onpointerup = b.onpointercancel = () => { sahne.tusBasili = null; };
  b.onpointerleave = () => { sahne.tusBasili = null; tusUstune(null); };
  b.onfocus = () => { if (b.matches(":focus-visible")) tusUstune(ad); };
  b.onblur = () => tusUstune(null);
}
const SES_AD = { muzik: "Music", efekt: "Sound effects" }, SES_HAL = ["off", "low", "on"];
function sesYaz() {
  for (const [ad, b] of Object.entries(TUS)) { const yer = sahne.dugmeYeri(ad, arsiv.length); if (!yer) continue; const [x, y, w, h] = yer; Object.assign(b.style, { left: x * S + "px", top: y * S + "px", width: w * S + "px", height: h * S + "px" }); }
  for (const ad of ["muzik", "efekt"]) {
    $("#" + ad).setAttribute("aria-label", `${SES_AD[ad]}: ${SES_HAL[ses.seviye[ad]]}`);
  }
  if (sahne.tusUstte) tusUstune(sahne.tusUstte);
}
function sesDegis(ad) { ses.degistir(ad); sesYaz(); }
$("#muzik").onclick = () => sesDegis("muzik");
$("#efekt").onclick = () => sesDegis("efekt");
let atla = 0, onceki = 0, ledZaman = 0, resimZaman = 0;
function kare(t) {
  requestAnimationFrame(kare);
  tabela.ciz(Math.min(60, t - ledZaman));
  ledZaman = t;
  const haritaOynadi = harita.ciz(t);
  if (!kirli && t - onceki < (sahne.yuruyen || sahne.tutulan || duzen.tutuyor || kuslar.size ? 24 : document.hasFocus() ? 60 : 200)) return;
  if (kirli) { kirli = false; kameraUygula(); }
  const dt = Math.min(200, t - onceki);
  onceki = t;
  agAdim();
  ses.adim(...sahne.yuru(sakin.matches ? 1e6 : dt));
  g.imageSmoothingEnabled = ug.imageSmoothingEnabled = false;
  if (!harita.acik || (!haritaOynadi && ++atla % 5 === 0)) sahne.ciz(g, ug, sakin.matches ? 0 : Date.now() % 1e8, ses.seviye, arsiv.length);
  kuslariCiz(t, dt);
  tv.ciz(t);
  if (!ilkVeri) kartYaz();
  tur.yerles();
  if (t - resimZaman > 110) { resimZaman = t; resimler(sakin.matches ? 1000 : Date.now() % 1e8); }
  for (const w of sahne.isciler.values()) {
    const [x, y] = w.bas, z = sahne.kam.z * S, d = isciler.get(w.o.id)?.dugme.style;
    if (d) Object.assign(d, { left: x * S - 9 * z + "px", top: y * S - 2 + "px", width: 18 * z + "px", height: 31 * z + "px" });
  }
}

const harita = haritaKur({ ag, sakin, sure, hal: () => notHali, efekt: (ad) => ses.efekt(ad), kapandi: () => $("#oda").focus({ preventScroll: true }), alan: () => ({ ust: Math.round($("#sayac").getBoundingClientRect().bottom + 10), boy: innerHeight - tabela.boy, kat: F }) });
const kurulum = kurulumKur({ efekt: (ad) => ses.efekt(ad), yenile: () => boyutla(), acilirken: () => { panel.hidden = true; secili = null; harita.kapat(); alim.kapat(); limit.kapat(); }, ilkBitti: () => tur.ac() });
const duzen = duzenKur({ efekt: (ad) => ses.efekt(ad), yer: (e) => yerde(e), kur: (d) => { Sahne.dis.duzen = d; boyutla(); }, acilirken: () => { panel.hidden = true; secili = null; harita.kapat(); alim.kapat(); limit.kapat(); tv.ac(false); yazilariYenile(); } });
const alim = alimKur({ efekt: (ad) => ses.efekt(ad), kopru, damga, acilirken: () => { panel.hidden = true; secili = null; harita.kapat(); limit.kapat(); } });
const limit = limitKur({ sure, efekt: (ad) => ses.efekt(ad), acilirken: () => { panel.hidden = true; secili = null; harita.kapat(); alim.kapat(); } });
const kati = (k) => k && k.map((v) => v * S), ogeYeri = (s) => () => { const k = $(s).getBoundingClientRect(); return [k.left, k.top, k.width, k.height]; };
const tur = turKur({
  efekt: (ad) => ses.efekt(ad),
  acilirken: () => { panel.hidden = true; secili = null; harita.kapat(); alim.kapat(); limit.kapat(); tv.ac(false); zoom = 1; yaklas(1); yazilariYenile(); },
  adimlar: () => {
    const kim = [...sahne.isciler.values()].sort((a, b) => a.sira - b.sira)[0]?.o.id;
    return [
      { ad: "Your crew", metin: kim ? "Every person here is one of your Claude Code sessions. Busy ones type at their desks.\n\nClick someone to see what they are doing. Drag them to move them to another department." : "Every person here is one of your Claude Code sessions.\n\nThe desks are empty now. Start a session in the Code tab of the Claude app and someone sits down.", yer: () => { const b = sahne.isciler.get(kim)?.bas; return b ? kati([b[0] - 13, b[1] - 6, 26, 40]) : null; } },
      { ad: "Who is doing what", metin: "These count who is working, running in the background, waiting for you or done.\n\nPoint at one to light up those people.", yer: ogeYeri("#sayac") },
      { ad: "The line", metin: "When someone finishes or has a question, they walk down to the street and their message opens here.\n\nRead it, write back if you want, then press OK to call the next one.", yer: ogeYeri("#kart") },
      { ad: "Hire", metin: kopru ? "Start a new session without leaving the city. Pick a department and a folder, then write the task.\n\nThe first time, your Mac asks you to allow Sindicate under Accessibility. It needs that to type into Claude for you." : "Start a new session without leaving the city. Pick a department, choose or paste a folder path, and write the task.", yer: ogeYeri("#ise") },
      { ad: "Server room", metin: "If you use Obsidian, your notes spin here.\n\nClick the room to open a map of them.", yer: () => kati(sahne.oda.kutu) },
      { ad: "Usage limits", metin: "These tanks show how much of your Claude plan is used. They turn yellow, then red as you get close.\n\nClick them to connect and to see when each limit resets.", yer: () => kati(sahne.santral.kutu) },
      ...(tv.varMi ? [{ ad: "Monitor", metin: "Watch a video while they work. It pauses by itself when a session needs you.", yer: ogeYeri("#monitor") }] : []),
      { ad: "Arrange the rooms", metin: "Move desks, furniture and plants around on a grid. Drag new pieces in from the list.\n\nPress Done to keep it.", yer: ogeYeri("#duzenle") },
      { ad: "Change your city", metin: "Rename, add or close departments here whenever you like.\n\nTo see this tour again, press the ? button.", yer: ogeYeri("#kur") },
    ];
  },
});
$("#yardim").onclick = () => { if (!kurulum.acik && !duzen.engelle()) tur.ac(); };
$("#ise").onclick = () => { if (!kurulum.acik && !duzen.engelle()) alim.ac(); };
$("#kur").onclick = () => { if (!duzen.engelle()) kurulum.ac(); };
$("#duzenle").onclick = () => { if (!kurulum.acik && !duzen.engelle()) duzen.ac(); };
function odaAc() { if (kurulum.acik || duzen.engelle()) return; alim.kapat(); limit.kapat(); if (!panel.hidden) { panel.hidden = true; secili = null; } if (tv.acik && document.body.dataset.tv === "buyuk") $("#tvboy").click(); harita.ac(); }
$("#oda").onclick = odaAc;
$("#oda").onfocus = () => { sahne.odaUstte = $("#oda").matches(":focus-visible") && sahne.oda; };
$("#oda").onblur = $("#santral").onblur = () => { sahne.odaUstte = false; };
function limitAc() { if (!kurulum.acik && !duzen.engelle()) limit.ac(); }
$("#santral").onclick = limitAc;
$("#santral").onfocus = () => { sahne.odaUstte = $("#santral").matches(":focus-visible") && sahne.santral; };
const tv = televizyonKur({
  sakin, sohbet: sohbetIci, goruldu: gonder, yenile: () => yazilariYenile(),
  yolda: (id) => takip.get(id)?.hal === "yolda", portre: calisanCiz,
  isci: (id) => isciler.get(id)?.o, hepsi: () => [...isciler.values()].map((w) => w.o), calisan: () => calisanlar().length,
  renk: (o) => RENK[o.durum], soz: (o) => `${SOZ[o.durum]} · ${sure(Date.now() - o.beri)}`, taslak: (id) => !!(taslak.get(id) || "").trim(),
  alan: () => ({ en: panel.hidden ? innerWidth : panel.getBoundingClientRect().left, boy: innerHeight - tabela.boy, kat: F }),
});
function destekAc() { if (kurulum.acik || $("#destek").open || duzen.engelle()) return; tv.ac(false); ses.efekt("ac"); $("#destek").showModal(); }
$("#kahve").hidden = !DESTEK;
$("#kahve").onclick = destekAc;
$("#destek").onclose = () => ses.efekt("kapat");
$("#dgit").onclick = () => { window.open(DESTEK, "_blank", "noopener"); $("#destek").close(); };
$("#dkapat").onclick = () => $("#destek").close();
$("#monitor").hidden = !tv.varMi;
$("#monitor").onclick = () => { if (!duzen.engelle()) tv.ac(); };
$("#tam").hidden = !tv.varMi;
const tamEkran = () => window.webkit.messageHandlers.tv.postMessage({ is: "tam" });
$("#tam").onclick = tamEkran;
window.tamHal = (v) => { Sahne.prototype.tam = v; $("#tam").setAttribute("aria-label", v ? "Exit full screen" : "Full screen"); if (sahne) sesYaz(); };
new MutationObserver(() => tv.acik && tv.yerlestir()).observe(panel, { attributes: true, attributeFilter: ["hidden"] });

window.DENE = { kurulum, duzen, tur, alim, limit, tv, ag, harita, odaAc, arsivle, yaklas, get sahne() { return sahne; }, isciler, yerlestir, kuslar, takip };
await yaziTipiKur().catch(() => {});
boyutla();
await kurulum.basla();
notSor();
limit.sor();
ses.baslat();
sor();
requestAnimationFrame(kare);
