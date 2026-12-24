import { TEMA, EN_COK, ayar, bolumAc, bolumKur, oner, gecerli } from "./bolumler.js";
import { cogul, temizle } from "./yazi.js";

const RENKLER = ["#40f0e0", "#ff48c8", "#90f040", "#ff8a3c", "#ffd24a", "#6ea8ff", "#ff6f5c", "#c08aff"];

export function kurulumKur(dis) {
  const kok = document.querySelector("#kurulum"), $ = (s) => kok.querySelector(s), bolumler = $(".bolumler"), klasorler = $(".klasorler"), ekler = $(".ekler"), hata = $(".hata");
  let taslak = null, eski = null, liste = [], ilk = false, zaman = 0;
  const el = (ad, sinif, metin) => { const e = document.createElement(ad); if (sinif) e.className = sinif; if (metin != null) e.textContent = metin; return e; };
  const dugme = (metin, ad, fn, sinif) => { const b = el("button", sinif, metin); b.type = "button"; if (ad) { b.setAttribute("aria-label", ad); b.title = ad; } b.onclick = fn; return b; };
  const kopya = (a) => JSON.parse(JSON.stringify(a));

  function onizle(hemen) { clearTimeout(zaman); zaman = setTimeout(() => { bolumKur(kopya(taslak)); dis.yenile(); }, hemen ? 0 : 250); }
  function degis(hemen = true) { yaz(); onizle(hemen); }

  function yaz() {
    const say = (id) => liste.filter((k) => taslak.klasorler[k.ad] === id), odak = document.activeElement?.dataset?.odak;
    bolumler.replaceChildren(...taslak.bolumler.map((b, i) => {
      const s = el("li"), ad = el("input"), k = say(b.id), n = k.reduce((a, d) => a + d.n, 0), renk = dugme("", `Change the color of ${b.ad}`, () => { b.renk = RENKLER[(RENKLER.indexOf(b.renk) + 1) % RENKLER.length]; dis.efekt("ac"); degis(); }, "renk");
      s.style.setProperty("--i", b.renk); s.style.setProperty("--g", b.renk); renk.dataset.odak = "renk" + b.id;
      ad.value = b.ad; ad.maxLength = 12; ad.setAttribute("aria-label", "Department name"); ad.dataset.odak = "ad" + b.id;
      ad.oninput = () => { const t = temizle(ad.value).toUpperCase(); if (t) { b.ad = t; onizle(); for (const o of klasorler.querySelectorAll(`option[value="${CSS.escape(b.id)}"]`)) o.textContent = t; } };
      ad.onblur = () => { ad.value = b.ad; };
      const yukari = dugme("▲", `Give ${b.ad} a bigger building`, () => { const l = taslak.bolumler; [l[i - 1], l[i]] = [l[i], l[i - 1]]; dis.efekt("ac"); degis(); }), sil = dugme("×", `Close the ${b.ad} department`, () => { taslak.bolumler.splice(i, 1); if (taslak.varsayilan === b.id) taslak.varsayilan = (taslak.bolumler.find((d) => d.tema === "atolye") || taslak.bolumler.at(-1)).id; for (const a of Object.keys(taslak.klasorler)) if (taslak.klasorler[a] === b.id) taslak.klasorler[a] = taslak.varsayilan; dis.efekt("kapat"); degis(); });
      yukari.disabled = !i; sil.disabled = taslak.bolumler.length < 2; yukari.dataset.odak = "yukari" + b.id;
      s.append(renk, ad, el("span", "", k.length ? `${cogul(k.length, "folder")} · ${cogul(n, "session")}` : b.id === taslak.varsayilan ? "everything else" : "no folders"), yukari, sil);
      return s;
    }));
    const dolu = taslak.bolumler.length >= EN_COK;
    ekler.replaceChildren(...Object.entries(TEMA).filter(([t]) => !taslak.bolumler.some((b) => b.tema === t)).map(([t, v]) => { const b = dugme("+ " + v.soz, `Open the ${v.soz} department`, () => { const y = bolumAc(t); while (taslak.bolumler.some((d) => d.id === y.id)) y.id += "2"; taslak.bolumler.push(y); for (const k of liste) if (v.bul.test(k.ad.replace(/[-_.]/g, " "))) taslak.klasorler[k.ad] = y.id; dis.efekt("ac"); degis(); }); b.disabled = dolu; b.style.setProperty("--i", v.renk); return b; }));
    klasorler.replaceChildren(...(liste.length ? liste.map((k) => {
      const s = el("li"), secim = el("select"), b = taslak.bolumler.find((d) => d.id === taslak.klasorler[k.ad]);
      s.style.setProperty("--i", b?.renk || "#77718f"); secim.setAttribute("aria-label", `Department for the ${k.ad} folder`); secim.dataset.odak = "k" + k.ad;
      secim.append(...taslak.bolumler.map((d) => { const o = el("option", "", d.ad); o.value = d.id; return o; })); secim.value = b?.id || taslak.varsayilan;
      secim.onchange = () => { taslak.klasorler[k.ad] = secim.value; dis.efekt("ac"); degis(); };
      s.append(el("span", "", temizle(k.ad) || k.ad), el("i", "", k.n), secim);
      return s;
    }) : [el("li", "bosluk", "You have no sessions yet. New folders will find the right department on their own.")]));
    if (odak) kok.querySelector(`[data-odak="${CSS.escape(odak)}"]`)?.focus();
  }

  async function oku() { const c = await fetch("/bolumler", { headers: { "X-Kontrol": "1" } }).catch(() => null); return c?.ok ? c.json().catch(() => null) : null; }

  async function basla() {
    const v = await oku(); if (!v) return;
    liste = v.klasorler;
    if (gecerli(v.ayar)) { bolumKur(v.ayar); dis.yenile(); return; }
    bolumKur(oner(liste)); dis.yenile(); ilk = true; goster();
  }

  async function ac() { if (!kok.hidden) return; const v = await oku(); if (v) liste = v.klasorler; ilk = false; goster(); }
  function goster() {
    taslak = kopya(ayar); eski = kopya(ayar);
    const yeni = oner(liste);
    for (const k of liste) if (!Object.hasOwn(taslak.klasorler, k.ad)) { const t = yeni.bolumler.find((b) => b.id === yeni.klasorler[k.ad])?.tema; taslak.klasorler[k.ad] = taslak.bolumler.find((b) => b.tema === t)?.id || taslak.varsayilan; }
    hata.textContent = ""; $(".giris").textContent = ilk ? (liste.length ? "Welcome. I looked at your folders and suggested a city." : "Welcome.") + " Pick your departments, rename them and move folders wherever you like." : "Open, close or rename departments, or move folders between them.";
    $("#kvazgec").hidden = ilk;
    dis.acilirken(); kok.hidden = false; dis.efekt("ac"); yaz(); $("#kbitti").focus();
  }
  async function kaydet(a) {
    hata.textContent = "";
    const c = await fetch("/bolumler", { method: "POST", headers: { "Content-Type": "application/json", "X-Kontrol": "1" }, body: JSON.stringify(a) }).catch(() => null);
    if (!c?.ok) { hata.textContent = "Could not save. Please try again."; return; }
    clearTimeout(zaman); bolumKur(a); kok.hidden = true; dis.efekt("tamam"); dis.yenile(); if (ilk) dis.ilkBitti();
  }
  function vazgec() { clearTimeout(zaman); kok.hidden = true; dis.efekt("kapat"); bolumKur(eski); dis.yenile(); }
  $("#kbitti").onclick = () => kaydet(taslak);
  $("#kvazgec").onclick = vazgec;
  $("#koner").onclick = () => { taslak = { ...oner(liste), kisiler: taslak.kisiler, duzen: taslak.duzen }; dis.efekt("ac"); degis(); };

  return { basla, ac, get acik() { return !kok.hidden; }, tus(e) { if (kok.hidden) return false; if (e.key === "Escape" && !ilk) vazgec(); return true; } };
}
