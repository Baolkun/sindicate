import { ayar, bolumBul } from "./bolumler.js";
import { cogul, temizle } from "./yazi.js";

const SURE = 3600000;
const oku = () => { try { const l = JSON.parse(localStorage.getItem("alim")); return Array.isArray(l) ? l : []; } catch { return []; } };

export const adres = (klasor, metin) => "claude://code/new?" + (klasor ? "folder=" + encodeURIComponent(klasor) + "&" : "") + "q=" + encodeURIComponent(metin);

export function esler(bekleyen, oturumlar, elle, simdi) {
  const kalan = bekleyen.filter((b) => simdi - b.zaman < SURE), bulunan = [];
  for (const o of oturumlar) {
    if (!kalan.length || !o.gelen.length || elle(o.id)) continue;
    const l = kalan.filter((b) => o.acilis >= b.zaman), b = l.find((b) => o.gelen.some((g) => g[1] === b.damga[0] && g[2] === b.damga[1])) || l.find((b) => b.klasor && b.klasor === o.klasor);
    if (b) { kalan.splice(kalan.indexOf(b), 1); bulunan.push([o.id, b.bolum]); }
  }
  return { kalan, bulunan };
}

export function eslestir(oturumlar, elle) {
  const l = oku();
  if (!l.length) return [];
  const { kalan, bulunan } = esler(l, oturumlar, elle, Date.now());
  if (kalan.length !== l.length) localStorage.setItem("alim", JSON.stringify(kalan));
  return bulunan;
}

export function alimKur(dis) {
  const kok = document.querySelector("#alim"), $ = (s) => kok.querySelector(s), secenekler = $(".ekler"), klasor = $("select"), metin = $("textarea"), hata = $(".hata"), bitti = $("#abitti");
  let liste = [], secili = null, suruyor = false;

  function sec(id) {
    secili = id;
    for (const b of secenekler.children) b.setAttribute("aria-pressed", b.dataset.id === id);
    klasor.value = liste.find((k) => k.yol && bolumBul({ id: "", ad: "", klasor: k.ad, proje: "" }) === id)?.yol || "";
  }
  function dugmeler() { bitti.disabled = suruyor || !metin.value.trim(); }

  async function ac() {
    if (!kok.hidden) return kapat();
    dis.acilirken();
    kok.hidden = false; hata.textContent = ""; dis.efekt("ac"); dugmeler();
    secenekler.replaceChildren(...ayar.bolumler.map((b) => { const d = Object.assign(document.createElement("button"), { type: "button", textContent: b.ad }); d.dataset.id = b.id; d.style.setProperty("--g", b.renk); d.onclick = () => { sec(b.id); dis.efekt("ac"); }; return d; }));
    const doldur = () => { klasor.replaceChildren(new Option("Choose in Claude", ""), ...liste.filter((k) => k.yol).map((k) => new Option(`${temizle(k.ad) || k.ad} (${cogul(k.n, "session")})`, k.yol))); sec(ayar.bolumler.some((b) => b.id === secili) ? secili : ayar.bolumler[0].id); };
    doldur(); metin.focus();
    const c = await fetch("/bolumler", { headers: { "X-Kontrol": "1" } }).catch(() => null), v = c?.ok && await c.json().catch(() => null);
    if (v) { liste = v.klasorler; doldur(); } else hata.textContent = "Could not read your folders. You can still choose one in Claude.";
  }
  function kapat() { if (kok.hidden) return; kok.hidden = true; dis.efekt("kapat"); }

  $("form").onsubmit = async (e) => {
    e.preventDefault();
    const m = metin.value.trim(), yol = klasor.value;
    if (!m || suruyor) return;
    suruyor = true; dugmeler(); hata.textContent = "";
    const is = { bolum: secili, klasor: yol.split("/").pop(), damga: dis.damga(m), zaman: Date.now() }, a = adres(yol, m);
    let s = "acildi";
    if (dis.kopru) s = await dis.kopru.postMessage({ yeni: a }).catch(() => "hata"); else location.href = a;
    suruyor = false; dugmeler();
    if (s !== "acildi") { hata.textContent = "Could not open Claude. Is the Claude app installed?"; return; }
    localStorage.setItem("alim", JSON.stringify([...oku(), is].slice(-20)));
    metin.value = ""; kok.hidden = true; dis.efekt("tamam");
  };
  metin.oninput = dugmeler;
  metin.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("form").requestSubmit(); } };
  $("#avazgec").onclick = kapat;

  return { ac, kapat, get acik() { return !kok.hidden; }, tus(e) { if (kok.hidden) return false; if (e.key === "Escape") kapat(); return true; } };
}
