import { ayar, bolumBul } from "./bolumler.js";
import { cogul, temizle } from "./yazi.js";
import { iste } from "./iste.js";

const SURE = 3600000;
const HATA = {
  izin: "This needs your permission once: turn on Sindicate in System Settings > Privacy & Security > Accessibility, then press Hire again. The task is also on the clipboard.",
  taslak: "Not hired: there is an unfinished draft on the new session page in Claude. Send or delete it, then try again.",
  klasor: "Not hired: Claude did not switch to this folder. Check that the folder still exists, then try again.",
  guven: "Not hired: Claude is asking whether you trust this folder. Answer it in Claude, then press Hire again.",
  bulunamadi: "Not hired: the new session page did not open in Claude. Wait a moment and try again.",
  yarim: "The task was typed in Claude but the session did not start. Check Claude before you try again.",
};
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
  const kok = document.querySelector("#alim"), $ = (s) => kok.querySelector(s), secenekler = $(".ekler"), saglayiciKap = $("#asaglayicik"), saglayici = $("#asaglayici"), klasor = $("#aklasor"), elleYol = $("#aklasoryol"), metin = $("textarea"), notAlani = $(".not"), hata = $(".hata"), bitti = $("#abitti");
  let liste = [], durum = { codex_cli: false, mcp_bagli: [] }, secili = null, suruyor = false;
  const seciliYol = () => elleYol.value.trim() || klasor.value;

  function saglayiciListesi() {
    const items = [["claude", "Claude Code"]];
    if (durum.codex_cli) items.push(["codex", "OpenAI Codex (CLI)"]);
    for (const p of durum.mcp_bagli || []) {
      if (p && p !== "claude" && !(p === "codex" && durum.codex_cli)) {
        const ad = p === "antigravity" ? "Google Antigravity (MCP)" : p === "codex" ? "OpenAI Codex (MCP)" : `${p} (MCP)`;
        if (!items.some(([k]) => k === p)) items.push([p, ad]);
      }
    }
    return items;
  }

  function saglayiciDoldur() {
    if (!saglayici) return;
    const onceki = saglayici.value || "claude";
    const items = saglayiciListesi();
    saglayici.replaceChildren(...items.map(([k, ad]) => new Option(ad, k)));
    saglayici.value = items.some(([k]) => k === onceki) ? onceki : "claude";
    if (saglayiciKap) saglayiciKap.hidden = items.length <= 1;
  }

  function notYaz() {
    if (!notAlani) return;
    const tur = saglayici?.value || "claude";
    if (tur === "claude") notAlani.textContent = "They start right away and take a desk here in a few seconds.";
    else if (tur === "codex" && durum.codex_cli) notAlani.textContent = "Codex starts right away with your own Codex settings. Unless you changed them, it can read the folder but not edit files, and the folder must be a Git repository.";
    else notAlani.textContent = `Your ${tur} agent gets this task the next time it checks Sindicate.`;
  }

  function sec(id) {
    secili = id;
    for (const b of secenekler.children) b.setAttribute("aria-pressed", b.dataset.id === id);
    klasor.value = liste.find((k) => k.yol && bolumBul({ id: "", ad: "", klasor: k.ad, proje: "" }) === id)?.yol || "";
    dugmeler();
  }
  function dugmeler() { notYaz(); bitti.disabled = suruyor || !seciliYol() || !metin.value.trim(); metin.disabled = klasor.disabled = elleYol.disabled = suruyor; if (saglayici) saglayici.disabled = suruyor; bitti.textContent = suruyor ? "Hiring…" : "Hire"; }

  async function ac() {
    if (!kok.hidden) return kapat();
    dis.acilirken();
    kok.hidden = false; hata.textContent = ""; dis.efekt("ac"); saglayiciDoldur(); dugmeler();
    secenekler.replaceChildren(...ayar.bolumler.map((b) => { const d = Object.assign(document.createElement("button"), { type: "button", textContent: b.ad }); d.dataset.id = b.id; d.style.setProperty("--g", b.renk); d.onclick = () => { sec(b.id); dis.efekt("ac"); }; return d; }));
    const doldur = () => { klasor.replaceChildren(new Option("Choose a folder", ""), ...liste.filter((k) => k.yol).map((k) => new Option(`${temizle(k.ad) || k.ad} (${cogul(k.n, "session")})`, k.yol))); saglayiciDoldur(); sec(ayar.bolumler.some((b) => b.id === secili) ? secili : ayar.bolumler[0].id); };
    doldur(); metin.focus();
    const c = await iste("/bolumler"), v = c?.ok && await c.json().catch(() => null);
    if (v) { liste = v.klasorler; if (v.saglayicilar) durum = v.saglayicilar; doldur(); } else hata.textContent = "Could not read your folders. Close this panel and try again.";
  }
  function kapat() { if (kok.hidden) return; kok.hidden = true; dis.efekt("kapat"); }

  $("form").onsubmit = async (e) => {
    e.preventDefault();
    const m = metin.value.trim(), yol = seciliYol(), tur = saglayici?.value || "claude";
    if (!m || !yol || suruyor) return;
    suruyor = true; dugmeler(); hata.textContent = "";
    const is = { bolum: secili, klasor: yol.split(/[\\/]/).pop(), damga: dis.damga(m), zaman: Date.now() };
    let s = "gonderildi", neden = "";
    if (tur !== "claude") {
      const c = await iste("/ise_al", { saglayici: tur, klasor: yol, metin: m });
      const v = c?.ok ? await c.json().catch(() => null) : null;
      s = v?.durum || "hata"; neden = v?.neden;
    } else if (dis.kopru) s = await dis.kopru.postMessage({ klasor: yol, metin: m }).catch(() => "hata");
    else location.href = adres(yol, m);
    suruyor = false; dugmeler();
    if (s === "baslatildi") {
      localStorage.setItem("alim", JSON.stringify([...oku(), is].slice(-20)));
      metin.value = elleYol.value = ""; kok.hidden = true; dis.efekt("tamam");
      return;
    }
    if (s === "kuyruk") {
      metin.value = elleYol.value = "";
      hata.textContent = `Saved. Your ${tur} agent gets it the next time it checks Sindicate.`;
      dis.efekt("tamam");
      return;
    }
    if (s === "gonderildi" || s === "yarim") localStorage.setItem("alim", JSON.stringify([...oku(), is].slice(-20)));
    if (s !== "gonderildi") { if (kok.hidden) { dis.acilirken(); kok.hidden = false; } hata.textContent = neden ? `Not hired: ${neden}` : HATA[s] ?? "Not hired. Try again."; return; }
    metin.value = elleYol.value = ""; kok.hidden = true; dis.efekt("tamam");
  };
  metin.oninput = elleYol.oninput = dugmeler;
  if (saglayici) saglayici.onchange = dugmeler;
  klasor.onchange = () => { elleYol.value = ""; dugmeler(); };
  metin.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("form").requestSubmit(); } };
  $("#avazgec").onclick = kapat;

  return { ac, kapat, get acik() { return !kok.hidden; }, tus(e) { if (kok.hidden) return false; if (e.key === "Escape") kapat(); return true; } };
}
