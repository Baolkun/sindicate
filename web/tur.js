const ARA = 14, KENAR = 10;

export function kutuYeri(hedef, w, h, en, boy) {
  const sikis = (v, son) => Math.round(Math.max(KENAR, Math.min(son - KENAR, v)));
  if (!hedef) return [sikis((en - w) / 2, en - w), sikis((boy - h) / 2, boy - h)];
  const [x, y, a, b] = hedef, yan = sikis(x + a / 2 - w / 2, en - w), dik = sikis(y + b / 2 - h / 2, boy - h);
  const yerler = [[yan, y + b + ARA], [yan, y - h - ARA], [x + a + ARA, dik], [x - w - ARA, dik]].map((k) => k.map(Math.round));
  return yerler.find(([p, q]) => p >= KENAR && q >= KENAR && p + w <= en - KENAR && q + h <= boy - KENAR) || [sikis(en, en - w), sikis(boy, boy - h)];
}

export function turKur(dis) {
  const kok = document.querySelector("#tur"), $ = (s) => kok.querySelector(s), kutu = $(".cer"), isik = $(".isik"), ileri = $("#tileri"), geri = $("#tgeri");
  let adimlar = [], i = 0;

  function goster(n) {
    i = n;
    const a = adimlar[i], son = i === adimlar.length - 1;
    $("h1").textContent = a.ad;
    $(".kac").textContent = `${i + 1}/${adimlar.length}`;
    $(".m").textContent = a.metin;
    ileri.textContent = son ? "Start" : "Next";
    geri.disabled = !i;
    $("#tgec").hidden = son;
    ileri.focus();
    dis.efekt("ac");
    yerles();
  }
  function yerles() {
    if (!kok.open) return;
    const h = adimlar[i].yer(), [x, y] = kutuYeri(h, kutu.offsetWidth, kutu.offsetHeight, innerWidth, innerHeight), [a, b, w, d] = h || [innerWidth / 2, innerHeight / 2, 0, 0];
    isik.classList.toggle("yok", !h);
    Object.assign(isik.style, { left: a + "px", top: b + "px", width: w + "px", height: d + "px" });
    Object.assign(kutu.style, { left: x + "px", top: y + "px" });
  }
  function ac() { if (kok.open) return; dis.acilirken(); adimlar = dis.adimlar(); kok.showModal(); goster(0); }
  const git = (n) => { if (n >= adimlar.length) kok.close(); else if (n >= 0) goster(n); };

  ileri.onclick = () => git(i + 1);
  geri.onclick = () => git(i - 1);
  $("#tgec").onclick = () => kok.close();
  kok.onclose = () => dis.efekt("kapat");

  return { ac, yerles, tus(e) { if (!kok.open) return false; if (e.key === "ArrowRight" && i < adimlar.length - 1) git(i + 1); if (e.key === "ArrowLeft") git(i - 1); return true; } };
}
