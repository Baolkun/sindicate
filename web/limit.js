import { cogul } from "./yazi.js";
import { iste } from "./iste.js";
import { yerelTanklar } from "./kalite.js";

const ANA = { session: ["5-hour limit", "5H"], weekly_all: ["Weekly, all models", "WEEK"] };
export const adi = (l) => ANA[l.tur]?.[0] || (l.model ? `${l.grup === "weekly" ? "Weekly, " : ""}${l.model}` : l.tur.replaceAll("_", " "));
export const kisa = (l) => ANA[l.tur]?.[1] || (l.model || l.tur.replaceAll("_", " ")).toUpperCase();
export const YEREL = "#40f0e0";
export const renk = (yuzde) => (yuzde >= 90 ? "#ff5c86" : yuzde >= 70 ? "#ffd24a" : "#4ff0b0");
export function kalan(biter, simdi) {
  const son = Date.parse(biter), d = Math.ceil((son - simdi) / 60000);
  if (!Number.isFinite(d)) return "";
  if (d <= 0) return "resets now";
  const saat = Math.floor(d / 60), gun = Math.floor(saat / 24), sure = gun ? cogul(gun, "day") + (saat % 24 ? ` ${saat % 24} h` : "") : saat ? `${saat} h` + (d % 60 ? ` ${d % 60} min` : "") : `${d} min`;
  return `resets in ${sure} (${new Date(son).toLocaleString("en-GB", { ...(saat >= 12 && { weekday: "short" }), hour: "2-digit", minute: "2-digit" })})`;
}
export function ozet(v) {
  const l = v?.limitler?.[0];
  if (v?.hal === "tamam" && l) return `${adi(l)} ${l.detay || `${Math.round(l.yuzde)}% used`}`;
  return v?.hal === "giris" ? "connect to see your limits" : v?.hal ? "usage limits" : "reading your limits";
}

const NOT = {
  "": "Reading your limits…",
  giris: "See how much of your Claude plan is used, right here in the tanks.\n\nPress Connect and Claude opens its own sign-in page in your browser. You do this once. Sindicate never sees your password.",
  bekliyor: "Finish signing in in your browser. The tanks fill up here by themselves.",
  yok: "Claude was not found on this computer. Install Claude Code or connect Codex/Antigravity to see live workflow tanks.",
  plan: "This account has no plan limits to show.",
  hata: "Claude did not give the limits right now. Sindicate asks again in a few minutes.",
};

export function limitKur(dis) {
  const kok = document.querySelector("#limit"), $ = (s) => kok.querySelector(s), govde = $(".m"), bagla = $("#lbagla"), hata = $(".hata");
  const veri = { hal: "" }, el = (ad, sinif, metin) => Object.assign(document.createElement(ad), { className: sinif, textContent: metin });
  let saat = 0, no = 0;

  function ciz() {
    if (kok.hidden) return;
    const giris = veri.hal === "giris";
    bagla.hidden = !giris || veri.bekliyor;
    const gosterilen = yerelTanklar(veri);
    if (gosterilen?.hal !== "tamam") return govde.replaceChildren(el("p", "", NOT[giris && veri.bekliyor ? "bekliyor" : veri.hal]));
    const notlar = [];
    if (gosterilen.yerelMi && veri.hal) notlar.push(el("p", "zaman", veri.hal === "yok" ? "Claude was not found, so these are numbers from your own sessions." : "This account has no plan limits, so these are numbers from your own sessions."));
    govde.replaceChildren(...gosterilen.limitler.map((l) => {
      const k = el("section", "", ""), ust = el("h2", "", adi(l)), cubuk = el("div", "olcer", ""), n = Math.round(l.yuzde);
      k.style.setProperty("--i", gosterilen.yerelMi ? YEREL : renk(l.yuzde)); ust.append(el("b", "", l.detay || `${n}% used`));
      cubuk.role = "meter"; cubuk.ariaLabel = adi(l); cubuk.ariaValueMin = 0; cubuk.ariaValueMax = 100; cubuk.ariaValueNow = n;
      cubuk.append(...Array.from({ length: 20 }, (_, i) => el("i", i < Math.ceil(l.yuzde / 5) ? "dolu" : "", "")));
      k.append(ust, cubuk, el("p", "", l.biter ? kalan(l.biter, Date.now()) : gosterilen.yerelMi ? "across active & recent sessions" : ""));
      return k;
    }), ...(gosterilen.yerelMi ? notlar : [el("p", "zaman", `updated ${dis.sure(Date.now() - veri.zaman)}${Date.now() - veri.zaman < 60000 ? "" : " ago"}`)]));
  }
  async function sor() {
    clearTimeout(saat);
    const ben = ++no, c = await iste("/limit"), v = c?.ok && await c.json().catch(() => null);
    if (ben !== no) return;
    if (v) { for (const k of Object.keys(veri)) delete veri[k]; Object.assign(veri, v); }
    ciz();
    saat = setTimeout(sor, veri.bekliyor ? 2500 : document.hidden ? 300000 : kok.hidden ? 60000 : 20000);
  }
  function ac() { if (!kok.hidden) return kapat(); dis.acilirken(); kok.hidden = false; hata.textContent = ""; dis.efekt("ac"); ciz(); sor(); kok.focus({ preventScroll: true }); }
  function kapat() { if (kok.hidden) return; kok.hidden = true; dis.efekt("kapat"); }
  bagla.onclick = async () => {
    bagla.disabled = true; hata.textContent = "";
    const c = await iste("/limit", {});
    bagla.disabled = false;
    if (!c?.ok) { hata.textContent = "Claude could not be opened. Try again."; return; }
    dis.efekt("tamam"); sor();
  };
  $("#lkapat").onclick = kapat;
  return { ac, kapat, sor, veri, get acik() { return !kok.hidden; }, tus(e) { if (kok.hidden) return false; if (e.key === "Escape") kapat(); return e.key === "Escape"; } };
}
