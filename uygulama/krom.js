(() => {
  if (window.__sin?.s === 2) return;
  window.__sin?.ac(false);
  const PAY = 8, yt = /(^|\.)youtube\.com$/.test(location.hostname), nf = /(^|\.)netflix\.com$/.test(location.hostname);
  const alan = (e) => { const r = e.getBoundingClientRect(); return r.width * r.height; };
  const enBuyuk = (s) => [...document.querySelectorAll(s)].sort((a, b) => alan(b) - alan(a))[0];
  const an = () => { const v = enBuyuk("video"); return v && v.readyState > 0 ? v : null; };
  const stil = new CSSStyleSheet();
  stil.replaceSync(`html.sin-yay, html.sin-yay body { overflow: hidden !important; }
    html.sin-yay body { visibility: hidden !important; }
    .sin-ata { transform: none !important; filter: none !important; perspective: none !important; contain: none !important; container-type: normal !important; clip-path: none !important; will-change: auto !important; backdrop-filter: none !important; z-index: 2147483000 !important; }
    .sin-kap { visibility: visible !important; position: fixed !important; inset: 0 ${PAY}px ${PAY}px !important; width: calc(100vw - ${2 * PAY}px) !important; height: calc(100vh - ${PAY}px) !important; max-width: none !important; max-height: none !important; min-width: 0 !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; border: 0 !important; border-radius: 0 !important; transform: none !important; z-index: 2147483000 !important; background: #000 !important; }
    .sin-kap .html5-video-container { width: 100% !important; height: 100% !important; }
    .sin-kap video, video.sin-kap { object-fit: contain !important; }
    .sin-kap video { left: 0 !important; top: 0 !important; width: 100% !important; height: 100% !important; }`);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, stil];
  let kap = null, istek = null, adres = location.href, acik = true, soruldu = Date.now();
  const hangi = (a) => { const u = new URL(a); return u.pathname + (yt ? u.searchParams.get("v") : ""); };
  const kutu = (v) => {
    if (yt) return document.getElementById("movie_player");
    const r = v.getBoundingClientRect(); let e = v;
    while (e.parentElement && e.parentElement !== document.body) { const q = e.parentElement.getBoundingClientRect(); if (Math.abs(q.width - r.width) > r.width * 0.1 || Math.abs(q.height - r.height) > r.height * 0.2) break; e = e.parentElement; }
    return e;
  };
  const kaldir = () => {
    if (!kap) return;
    document.documentElement.classList.remove("sin-yay");
    for (const e of document.querySelectorAll(".sin-kap, .sin-ata")) e.classList.remove("sin-kap", "sin-ata");
    kap = null; dispatchEvent(new Event("resize"));
  };
  const yay = (e) => {
    if (kap === e) return;
    kaldir(); kap = e; e.classList.add("sin-kap");
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) p.classList.add("sin-ata");
    document.documentElement.classList.add("sin-yay"); dispatchEvent(new Event("resize"));
  };
  const bak = () => {
    if (location.href !== adres) { if (hangi(location.href) !== hangi(adres)) istek = null; adres = location.href; }
    if (Date.now() - soruldu > 10000) acik = false;
    if (!acik) return kaldir();
    if (kap && !kap.isConnected) kaldir();
    const v = an(), kendi = yt ? location.pathname === "/watch" : nf ? location.pathname.startsWith("/watch") : !!v && !v.paused && !v.muted && v.duration > 60;
    if (istek === false || (yt && location.pathname !== "/watch")) return kaldir();
    if (!istek && !kendi && !kap) return;
    if (!kap) {
      const c = v ? kutu(v) : istek && enBuyuk("iframe");
      if (c && (yt || alan(c) > 40000)) yay(c);
    }
  };
  const cevir = () => { istek = !kap; bak(); };
  const TAM = /full.?screen|tam ekran/i;
  const tamMi = (e) => { for (let i = 0; e && i < 5; e = e.parentElement, i++) { if (/^(BUTTON|A)$/.test(e.tagName) || e.getAttribute("role") === "button" || i === 0) { if (TAM.test([e.getAttribute("aria-label"), e.getAttribute("title"), e.getAttribute("data-title-no-tooltip"), e.getAttribute("data-uia"), typeof e.className === "string" ? e.className : ""].join(" "))) return true; } if (/^(BUTTON|A)$/.test(e.tagName)) return false; } return false; };
  const yut = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };
  addEventListener("click", (e) => { if (acik && tamMi(e.target)) { yut(e); cevir(); } }, true);
  addEventListener("dblclick", (e) => { const v = an(); if (acik && v && (e.target === v || (kap || kutu(v))?.contains(e.target))) { yut(e); cevir(); } }, true);
  addEventListener("keydown", (e) => { if (acik && e.key.toLowerCase() === "f" && !e.metaKey && !e.ctrlKey && !e.altKey && an() && !e.target.isContentEditable && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { yut(e); if (!e.repeat) cevir(); } }, true);
  const reklam = () => !!document.querySelector(".ad-showing");
  setInterval(bak, 400);
  window.__sin = {
    s: 2,
    hal() { soruldu = Date.now(); if (!acik) { acik = true; istek = null; } bak(); const v = an(); return JSON.stringify({ yay: !!kap, adres: location.href, ad: document.title, ...(v ? { t: Math.floor(v.currentTime), sure: isFinite(v.duration) ? Math.floor(v.duration) : 0, dur: v.paused || v.ended } : {}) }); },
    ac(b) { acik = b; bak(); },
    cevir,
    dur() { const v = an(); v?.pause(); return !!v; },
    oynat(n) { const v = an(); if (!v) return false; if (n && !nf && !reklam()) v.currentTime = Math.max(0, v.currentTime - n); v.play().catch(() => {}); return true; },
    sar(n) { const v = an(); if (v && !nf && !reklam()) v.currentTime = Math.max(0, v.currentTime + n); },
  };
})();
