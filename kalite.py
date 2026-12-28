import json
import os
import re
import subprocess

import sistem

_ORNEK_ATLA = re.compile(r"(?i)(?:example|changeme|placeholder|your_|dummy|test_|xxx|<[^>]+>|\$\{|\$[A-Z_]+|^\.\.\.|…$)")

GIZLI_DESENLER = (
    ("aws_key", re.compile(r"\b(AKIA[0-9A-Z]{16})\b")),
    ("github_token", re.compile(r"\b(gh[pousr]_[A-Za-z0-9]{36})\b")),
    ("anthropic_key", re.compile(r"\b(sk-ant-[A-Za-z0-9_-]{20,})\b")),
    ("openai_key", re.compile(r"\b(sk-(?:proj-)?[A-Za-z0-9_-]{20,})\b")),
    ("private_key", re.compile(r"(-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----)")),
    (
        "hardcoded_secret",
        re.compile(
            r"""(?i)\b(?:api_key|apikey|secret|secret_key|access_token|auth_token|password|passwd)\b\s*[:=]\s*["']([A-Za-z0-9_\-+/=]{12,})["']"""
        ),
    ),
)

_CATISMA_ISARET = re.compile(r"^(?:<{7}\s|={7}$|>{7}\s)")
_DEBUG_DESEN = re.compile(r"(?:\bbreakpoint\(\)|\bpdb\.set_trace\(\)|\bimport\s+pdb\b|\bdebugger\s*;|\bconsole\.debug\s*\()")
_MAKS_DIFF = 512 * 1024
_MAKS_DIFF_OZET_SATIR = 60
_MAKS_DIFF_OZET_KARAKTER = 4000
_KOD_UZANTI = {
    ".py", ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx",
    ".swift", ".go", ".rs", ".java", ".kt", ".c", ".cpp",
    ".h", ".cs", ".rb", ".php", ".sh", ".ps1", ".sql",
}


def _maskele(deger):
    if len(deger) <= 6:
        return "…"
    return deger[:4] + "…"


def gizli_tara(metin):
    if not metin or not isinstance(metin, str):
        return []
    bulgular = []
    gorulen = set()
    for tur, desen in GIZLI_DESENLER:
        for eslesme in desen.finditer(metin):
            deger = eslesme.group(1) if eslesme.groups() else eslesme.group(0)
            if tur == "hardcoded_secret" and _ORNEK_ATLA.search(deger):
                continue
            anahtar = (tur, deger)
            if anahtar in gorulen:
                continue
            gorulen.add(anahtar)
            bulgular.append({"tur": tur, "ornek": _maskele(deger)})
    return bulgular


def bos_token():
    return {"girdi": 0, "cikti": 0, "onbellek": 0, "onbellek_yaz": 0, "son_baglam": 0, "pencere": 0}


def _kullanim_demeti(kullanim):
    def _sayi(deger):
        return int(deger) if isinstance(deger, (int, float)) and not isinstance(deger, bool) and deger > 0 else 0

    girdi = _sayi(kullanim.get("input_tokens"))
    cikti = _sayi(kullanim.get("output_tokens"))
    onbellek = kullanim.get("cache_read_input_tokens")
    if onbellek is None:
        onbellek = kullanim.get("cached_input_tokens")
    if onbellek is None:
        onbellek = kullanim.get("cache_read_tokens")
    onbellek = _sayi(onbellek)
    onbellek_yaz = _sayi(kullanim.get("cache_creation_input_tokens"))
    return (girdi, cikti, onbellek, onbellek_yaz)


def _token_uygula(toplam, demet, isaret=1):
    for ad, deger in zip(("girdi", "cikti", "onbellek", "onbellek_yaz"), demet):
        toplam[ad] = max(0, int(toplam.get(ad, 0)) + isaret * deger)


def token_ekle(toplam, kullanim):
    if not isinstance(kullanim, dict):
        return toplam
    if toplam is None:
        toplam = bos_token()
    demet = _kullanim_demeti(kullanim)
    _token_uygula(toplam, demet, 1)
    baglam = demet[0] + demet[2] + demet[3]
    if baglam > 0:
        toplam["son_baglam"] = baglam
    return toplam


def token_mesaj_ekle(toplam, gorulen, mesaj_id, kullanim):
    if not isinstance(kullanim, dict):
        return toplam
    if toplam is None:
        toplam = bos_token()
    yeni = _kullanim_demeti(kullanim)
    if mesaj_id and isinstance(gorulen, dict) and mesaj_id in gorulen:
        eski = gorulen[mesaj_id]
        _token_uygula(toplam, eski, -1)
        guncel = tuple(max(a, b) for a, b in zip(eski, yeni))
        _token_uygula(toplam, guncel, 1)
        gorulen[mesaj_id] = guncel
        baglam = guncel[0] + guncel[2] + guncel[3]
    else:
        _token_uygula(toplam, yeni, 1)
        if mesaj_id and isinstance(gorulen, dict):
            gorulen[mesaj_id] = yeni
        baglam = yeni[0] + yeni[2] + yeni[3]
    if baglam > 0:
        toplam["son_baglam"] = baglam
    return toplam


def token_ozet(toplam):
    if not isinstance(toplam, dict):
        toplam = bos_token()
    girdi = int(toplam.get("girdi") or 0)
    cikti = int(toplam.get("cikti") or 0)
    onbellek = int(toplam.get("onbellek") or 0)
    onbellek_yaz = int(toplam.get("onbellek_yaz") or 0)
    son_baglam = int(toplam.get("son_baglam") or 0)
    pencere = int(toplam.get("pencere") or 0)
    tum_girdi = girdi + onbellek + onbellek_yaz
    genel = tum_girdi + cikti
    verim = int(round((onbellek / tum_girdi) * 100)) if tum_girdi > 0 else 0
    uyari = ""
    if pencere and son_baglam >= pencere * 0.9:
        uyari = f"Context window near limit ({son_baglam // 1000}k tokens); consider compacting."
    elif tum_girdi > 40_000 and verim < 25:
        uyari = f"Low cache hit rate ({verim}%); context may be churning."
    return {
        "girdi": girdi,
        "cikti": cikti,
        "onbellek": onbellek,
        "onbellek_yaz": onbellek_yaz,
        "son_baglam": son_baglam,
        "pencere": pencere,
        "toplam": genel,
        "verim": verim,
        "uyari": uyari,
    }


def kalite_degerlendir(analiz, durum="bosta"):
    a = analiz if isinstance(analiz, dict) else {}
    dosyalar = list(dict.fromkeys(str(d) for d in (a.get("dosyalar") or []) if d))
    okuma = a.get("okuma_sayilari") or {}
    ardisik_hata = int(a.get("ardisik_hata") or 0)
    son_duzenleme = float(a.get("son_duzenleme") or 0)
    son_test = float(a.get("son_test") or 0)
    son_derleme = float(a.get("son_derleme") or 0)
    test_basarisiz = bool(a.get("test_basarisiz"))
    gizli = list(a.get("gizli") or [])
    token = token_ozet(a.get("token"))

    duzenlendi = bool(dosyalar) or son_duzenleme > 0
    kod_duzenlendi = (
        any(os.path.splitext(d)[1].lower() in _KOD_UZANTI for d in dosyalar)
        if dosyalar
        else (son_duzenleme > 0)
    )
    test_gecti = None if not kod_duzenlendi else (son_test >= son_duzenleme > 0 and not test_basarisiz)
    derleme_gecti = None if not kod_duzenlendi else (son_derleme >= son_duzenleme > 0)

    uyarilar = []
    oneriler = []
    hal = "pass"

    if gizli:
        hal = "fail"
        uyarilar.append(f"{len(gizli)} possible secret(s) detected")
        oneriler.append("Remove hardcoded credentials and rotate exposed keys.")

    if test_basarisiz and kod_duzenlendi:
        hal = "fail"
        uyarilar.append("Latest test run failed after edits")
        oneriler.append("Fix failing tests before accepting.")
    elif kod_duzenlendi and test_gecti is False and durum in ("bitti", "bekliyor"):
        if hal == "pass":
            hal = "warn"
        uyarilar.append("Code edited without tests run after last edit")
        oneriler.append("Run automated tests or quality gate before finishing.")

    if ardisik_hata >= 4:
        hal = "fail"
        uyarilar.append(f"Retry loop detected ({ardisik_hata} consecutive errors)")
        oneriler.append("Pause and revise approach instead of retrying.")
    elif ardisik_hata >= 3:
        if hal == "pass":
            hal = "warn"
        uyarilar.append(f"{ardisik_hata} consecutive tool errors")
        oneriler.append("Check root cause before retrying again.")

    if isinstance(okuma, dict):
        tekrar = [sistem.yol_sonu(k) for k, v in okuma.items() if isinstance(v, (int, float)) and v >= 4]
        if tekrar:
            if hal == "pass":
                hal = "warn"
            ornek = ", ".join(tekrar[:3])
            uyarilar.append(f"Repeated reads ({ornek})")
            oneriler.append("Summarize or keep key sections in context to save tokens.")

    if len(dosyalar) > 12:
        if hal == "pass":
            hal = "warn"
        uyarilar.append(f"Large blast radius ({len(dosyalar)} files edited)")
        oneriler.append("Consider splitting into smaller focused changes.")

    if token["uyari"]:
        if hal == "pass":
            hal = "warn"
        uyarilar.append(token["uyari"])

    return {
        "hal": hal,
        "dosya_sayisi": len(dosyalar),
        "dosyalar": [sistem.yol_posix(d) for d in dosyalar[:15]],
        "test_gecti": test_gecti,
        "derleme_gecti": derleme_gecti,
        "gizli_bulgu": len(gizli),
        "uyarilar": uyarilar,
        "oneriler": oneriler,
    }


def _dosya_anahtari(yol):
    return sistem.yol_posix(yol).lower().lstrip("./")


def cakisma_bul(oturumlar):
    aktif = [o for o in oturumlar if o.get("durum") in ("calisiyor", "arkada")]
    for o in oturumlar:
        o["cakisma"] = []
    for i, a in enumerate(aktif):
        a_dosya = {_dosya_anahtari(d): sistem.yol_sonu(d) for d in ((a.get("kalite") or {}).get("dosyalar") or [])}
        a_kod = (a.get("simdi") or {}).get("tur") == "kod" or bool(a_dosya)
        a_kok = _dosya_anahtari(a.get("cwd") or a.get("klasor") or "").rstrip("/")
        for b in aktif[i + 1 :]:
            if a.get("id") == b.get("id"):
                continue
            b_dosya = {_dosya_anahtari(d): sistem.yol_sonu(d) for d in ((b.get("kalite") or {}).get("dosyalar") or [])}
            b_kod = (b.get("simdi") or {}).get("tur") == "kod" or bool(b_dosya)
            b_kok = _dosya_anahtari(b.get("cwd") or b.get("klasor") or "").rstrip("/")
            ortak = sorted({a_dosya[k] for k in a_dosya.keys() & b_dosya.keys()})
            ayni_depo = bool(a_kok and b_kok and a_kok == b_kok and a_kod and b_kod)
            if not ortak and not ayni_depo:
                continue
            a["cakisma"].append({"id": b.get("id"), "ad": b.get("ad"), "saglayici": b.get("saglayici", "claude"), "dosyalar": ortak})
            b["cakisma"].append({"id": a.get("id"), "ad": a.get("ad"), "saglayici": a.get("saglayici", "claude"), "dosyalar": ortak})
            for kaynak, diger, kesisen in ((a, b, ortak), (b, a, ortak)):
                kal = kaynak.get("kalite")
                if not isinstance(kal, dict):
                    continue
                if kal.get("hal") == "pass":
                    kal["hal"] = "warn"
                detay = f" ({', '.join(kesisen[:3])})" if kesisen else " (same workspace)"
                mesaj = f"Possible edit collision with {diger.get('ad')}{detay}"
                if mesaj not in kal["uyarilar"]:
                    kal["uyarilar"].append(mesaj)
    return oturumlar


def _git(cwd, *args):
    try:
        r = subprocess.run(
            ["git", *args],
            cwd=cwd,
            capture_output=True,
            text=True,
            errors="replace",
            timeout=15,
            **sistem.subprocess_gizli(),
        )
        return r.returncode, r.stdout
    except (OSError, subprocess.SubprocessError):
        return 127, ""


_VARSAYILAN_POLITIKA = {
    "checks": [],
    "max_files": 15,
    "max_lines": 1000,
    "block_secrets": True,
    "block_conflicts": True,
    "warn_debug": True,
    "block_on_warn": False,
}

_SEMBOL_DESEN = re.compile(
    r"^(?:def\s+(\w+)|class\s+(\w+)|function\s+(\w+)|export\s+(?:default\s+)?(?:async\s+)?(?:function|class|const)\s+(\w+))"
)


def politika_oku(cwd):
    sonuc = dict(_VARSAYILAN_POLITIKA)
    if not cwd or not os.path.isdir(cwd):
        return sonuc
    yol = os.path.join(cwd, ".sindicate.json")
    try:
        with open(yol, "r", encoding="utf-8") as f:
            ham = json.load(f)
    except (OSError, ValueError):
        return sonuc
    if not isinstance(ham, dict):
        return sonuc
    if isinstance(ham.get("checks"), list):
        sonuc["checks"] = [str(c).strip() for c in ham["checks"] if str(c).strip()][:10]
    for k in ("max_files", "max_lines"):
        if isinstance(ham.get(k), int) and ham[k] > 0:
            sonuc[k] = ham[k]
    for k in ("block_secrets", "block_conflicts", "warn_debug", "block_on_warn"):
        if isinstance(ham.get(k), bool):
            sonuc[k] = ham[k]
    return sonuc


def _sembol_ozeti(cwd, dosyalar):
    sonuc = []
    uzantilar = (".py", ".js", ".mjs", ".ts", ".tsx")
    for rel in dosyalar:
        if len(sonuc) >= 5:
            break
        if not rel.lower().endswith(uzantilar):
            continue
        tam = os.path.join(cwd, *sistem.yol_posix(rel).split("/"))
        if not os.path.isfile(tam):
            continue
        try:
            with open(tam, "r", encoding="utf-8", errors="replace") as f:
                icerik = f.read(64 << 10)
        except OSError:
            continue
        bulunan = []
        for satir in icerik.splitlines():
            m = _SEMBOL_DESEN.match(satir)
            if m:
                ad = next((g for g in m.groups() if g), "")
                if ad and ad not in bulunan:
                    bulunan.append(ad)
            if len(bulunan) >= 6:
                break
        if bulunan:
            sonuc.append({"dosya": sistem.yol_posix(rel), "semboller": bulunan})
    return sonuc


_OZEL_ANAHTAR = re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY.*?(?:-----END [A-Z ]*PRIVATE KEY-----|\Z)", re.S)


def _diff_maskele(metin):
    from islem import maske
    sonuc = maske(_OZEL_ANAHTAR.sub("[hidden]", metin))
    for _, desen in GIZLI_DESENLER:
        sonuc = desen.sub(lambda m: _maskele(m.group(1) if m.groups() else m.group(0)), sonuc)
    return sonuc


def calisma_alani_denetle(cwd, komut=None, zaman_asimi=60, onay=()):
    if not cwd or not os.path.isdir(cwd):
        return {
            "hal": "fail",
            "cwd": str(cwd or ""),
            "dosyalar": [],
            "degisiklikler": [],
            "diff_ozet": "",
            "satir_eklenen": 0,
            "satir_silinen": 0,
            "gizli": [],
            "bulgular": ["Workspace directory does not exist."],
            "test": None,
            "kontroller": [],
            "onay_bekleyen": [],
            "politika_var": False,
        }
    cwd = os.path.abspath(cwd)
    politika_var = os.path.isfile(os.path.join(cwd, ".sindicate.json"))
    politika = politika_oku(cwd)
    dosyalar = []
    degisiklikler = []
    diff_ozet = ""
    eklenen = 0
    silinen = 0
    gizli = []
    bulgular = []
    hal = "pass"

    rc, status_out = _git(cwd, "status", "--porcelain")
    if rc == 0:
        durum_harita = {}
        for satir in status_out.splitlines():
            if len(satir) >= 4:
                kod_xy = satir[:2]
                yol = satir[3:].strip().replace("\\", "/")
                dosyalar.append(yol)
                if kod_xy == "??":
                    durum_harita[yol] = "untracked"
                elif kod_xy[0] != " " and kod_xy[1] == " ":
                    durum_harita[yol] = "staged"
                else:
                    durum_harita[yol] = "unstaged"
        stat_harita = {}
        diff_parcalar = []
        for ek in ((), ("--cached",)):
            r_num, num_out = _git(cwd, "diff", *ek, "--numstat")
            if r_num == 0:
                for satir in num_out.splitlines():
                    p = satir.split("\t")
                    if len(p) >= 2:
                        ek_n = int(p[0]) if p[0].isdigit() else 0
                        sil_n = int(p[1]) if p[1].isdigit() else 0
                        eklenen += ek_n
                        silinen += sil_n
                        if len(p) >= 3:
                            y = p[2].strip().replace("\\", "/")
                            onceki = stat_harita.get(y, [0, 0])
                            stat_harita[y] = [onceki[0] + ek_n, onceki[1] + sil_n]
            r_d, d_out = _git(cwd, "diff", *ek, "--unified=0")
            if r_d == 0 and d_out:
                diff_parcalar.append(d_out[:_MAKS_DIFF])
        for yol in dosyalar[:30]:
            ek_n, sil_n = stat_harita.get(yol, [0, 0])
            degisiklikler.append({"yol": yol, "durum": durum_harita.get(yol, "unstaged"), "eklenen": ek_n, "silinen": sil_n})
        birlesik_diff = "\n".join(diff_parcalar)[:_MAKS_DIFF]
        if birlesik_diff:
            ozet_satirlar = birlesik_diff.splitlines()[:_MAKS_DIFF_OZET_SATIR]
            diff_ozet = _diff_maskele("\n".join(ozet_satirlar))[:_MAKS_DIFF_OZET_KARAKTER]
        eklenen_satirlar = [s[1:] for s in birlesik_diff.splitlines() if s.startswith("+") and not s.startswith("+++")]
        eklenen_metin = "\n".join(eklenen_satirlar)
        gizli = gizli_tara(eklenen_metin)
        if gizli:
            if politika["block_secrets"]:
                hal = "fail"
            elif hal == "pass":
                hal = "warn"
            bulgular.append(f"{len(gizli)} possible secret(s) in added lines.")
        catisma_sayisi = sum(1 for s in eklenen_satirlar if _CATISMA_ISARET.match(s))
        if catisma_sayisi:
            if politika["block_conflicts"]:
                hal = "fail"
            elif hal == "pass":
                hal = "warn"
            bulgular.append(f"{catisma_sayisi} merge conflict marker(s) found in added lines.")
        if politika["warn_debug"]:
            debug_sayisi = sum(1 for s in eklenen_satirlar if _DEBUG_DESEN.search(s))
            if debug_sayisi:
                if hal == "pass":
                    hal = "warn"
                bulgular.append(f"{debug_sayisi} debug statement(s) added (breakpoint/pdb/debugger/console.debug).")
        if len(dosyalar) > politika["max_files"] or (eklenen + silinen) > politika["max_lines"]:
            if hal == "pass":
                hal = "warn"
            bulgular.append(f"Large diff ({len(dosyalar)} files, +{eklenen}/-{silinen} lines).")
    else:
        bulgular.append("Not a git repository; skipped diff inspection.")

    onayli = politika["checks"] if onay is True else [k for k in politika["checks"] if k in onay]
    komutlar = [komut] if komut else onayli
    onay_bekleyen = [] if komut else [k for k in politika["checks"] if k not in onayli]
    kontroller = []
    test_sonuc = None
    for k in komutlar:
        if not k:
            continue
        etiket = " ".join(str(x) for x in k) if isinstance(k, list) else str(k)
        try:
            calistir_komut = k if isinstance(k, list) else str(k)
            r = subprocess.run(
                calistir_komut,
                shell=not isinstance(k, list),
                cwd=cwd,
                capture_output=True,
                text=True,
                errors="replace",
                timeout=max(5, int(zaman_asimi or 60)),
                **sistem.subprocess_gizli(),
            )
            cikti_satirlari = ((r.stdout or "") + "\n" + (r.stderr or "")).splitlines()
            kuyruk = [s.strip() for s in cikti_satirlari if s.strip()][-20:]
            sonuc = {"komut": etiket, "kod": r.returncode, "gecti": r.returncode == 0, "cikti": kuyruk}
            kontroller.append(sonuc)
            test_sonuc = sonuc
            if r.returncode != 0:
                hal = "fail"
                bulgular.append(f"Check '{etiket}' exited with code {r.returncode}.")
        except subprocess.TimeoutExpired:
            sonuc = {"komut": etiket, "kod": -1, "gecti": False, "cikti": ["Timed out"]}
            kontroller.append(sonuc)
            test_sonuc = sonuc
            hal = "fail"
            bulgular.append(f"Check '{etiket}' timed out.")
        except OSError as e:
            sonuc = {"komut": etiket, "kod": -1, "gecti": False, "cikti": [str(e)]}
            kontroller.append(sonuc)
            test_sonuc = sonuc
            hal = "fail"
            bulgular.append(f"Check '{etiket}' failed to start: {e}")

    if politika["block_on_warn"] and hal == "warn":
        hal = "fail"

    return {
        "hal": hal,
        "cwd": cwd,
        "dosyalar": dosyalar[:50],
        "degisiklikler": degisiklikler,
        "diff_ozet": diff_ozet,
        "satir_eklenen": eklenen,
        "satir_silinen": silinen,
        "gizli": gizli,
        "bulgular": bulgular,
        "test": test_sonuc,
        "kontroller": kontroller,
        "onay_bekleyen": onay_bekleyen,
        "politika_var": politika_var,
    }


def baglam_paketi(klasor, konu, oturumlar, notlar_veri, notlar_okuyucu=None, sinir=1800, cwd=None):
    hedef = sistem.yol_sonu(klasor or "").lower()
    anahtarlar = {k for k in re.split(r"[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ_-]+", f"{klasor or ''} {konu or ''}".lower()) if len(k) >= 3}

    aktif = []
    son_biten = []
    ilk_cwd = cwd if (cwd and os.path.isdir(cwd)) else ""
    for o in oturumlar or []:
        o_klasor = sistem.yol_sonu(o.get("klasor") or o.get("cwd") or o.get("proje") or "").lower()
        eslesti = not hedef or o_klasor == hedef or (hedef and hedef in o_klasor)
        if not eslesti:
            continue
        if not ilk_cwd and o.get("cwd") and os.path.isdir(o["cwd"]):
            ilk_cwd = o["cwd"]
        kal = o.get("kalite") or {}
        if o.get("durum") in ("calisiyor", "arkada"):
            aktif.append(
                {
                    "id": o.get("id"),
                    "ad": o.get("ad"),
                    "saglayici": o.get("saglayici", "claude"),
                    "dosyalar": (kal.get("dosyalar") or [])[:5],
                }
            )
        elif o.get("durum") in ("bitti", "bosta"):
            ozet = (o.get("ekran") or o.get("sonuc") or "").strip().replace("\n", " ")[:160]
            son_biten.append({"ad": o.get("ad"), "saglayici": o.get("saglayici", "claude"), "ozet": ozet, "bitis": o.get("bitis") or 0})
    son_biten.sort(key=lambda x: -(x["bitis"] or 0))
    son_biten = son_biten[:3]

    git_bilgi = {"degisen": [], "son_kayitlar": [], "semboller": []}
    if ilk_cwd:
        rc_s, out_s = _git(ilk_cwd, "status", "--short")
        if rc_s == 0:
            degisen = [s[3:].strip().replace("\\", "/") for s in out_s.splitlines() if len(s) >= 4][:8]
            git_bilgi["degisen"] = degisen
            rc_l, out_l = _git(ilk_cwd, "log", "-n", "5", "--oneline")
            if rc_l == 0:
                git_bilgi["son_kayitlar"] = [s.strip() for s in out_l.splitlines() if s.strip()][:5]
            git_bilgi["semboller"] = _sembol_ozeti(ilk_cwd, degisen)

    not_listesi = []
    if isinstance(notlar_veri, dict) and notlar_veri.get("hal") == "tamam":
        adaylar = []
        for n in notlar_veri.get("notlar") or []:
            yol, _, _, baslik = (n + ["", 0, 0, ""])[:4]
            saman = f"{yol} {baslik}".lower()
            puan = sum(1 for k in anahtarlar if k in saman)
            if puan > 0:
                adaylar.append((puan, yol, baslik))
        adaylar.sort(key=lambda x: (-x[0], x[1]))
        for _, yol, baslik in adaylar[:3]:
            kesit = ""
            if callable(notlar_okuyucu):
                ham = notlar_okuyucu(yol) or ""
                kesit = re.sub(r"\s+", " ", ham).strip()[:160]
            not_listesi.append({"yol": yol, "baslik": baslik, "kesit": kesit})

    satirlar = []
    if aktif:
        satirlar.append("Active sessions:")
        for a in aktif[:5]:
            dos = f" [{', '.join(sistem.yol_sonu(d) for d in a['dosyalar'])}]" if a["dosyalar"] else ""
            satirlar.append(f"- {a['ad']} ({a['saglayici']}){dos}")
    if son_biten:
        satirlar.append("Recent work:")
        for b in son_biten:
            satirlar.append(f"- {b['ad']} ({b['saglayici']}): {b['ozet']}")
    if git_bilgi["degisen"] or git_bilgi["son_kayitlar"]:
        satirlar.append("Git:")
        if git_bilgi["degisen"]:
            satirlar.append(f"- Modified: {', '.join(git_bilgi['degisen'][:6])}")
        for c in git_bilgi["son_kayitlar"][:3]:
            satirlar.append(f"- {c[:100]}")
    if git_bilgi["semboller"]:
        satirlar.append("Symbols:")
        for s in git_bilgi["semboller"][:4]:
            satirlar.append(f"- {s['dosya']}: {', '.join(s['semboller'])}")
    if not_listesi:
        satirlar.append("Relevant notes:")
        for n in not_listesi:
            ek = f": {n['kesit']}" if n["kesit"] else ""
            satirlar.append(f"- {n['baslik']} ({n['yol']}){ek}")
    metin = "\n".join(satirlar) or "No matching active sessions, recent work, or notes."
    if len(metin) > sinir:
        metin = metin[: max(0, sinir - 1)].rstrip() + "…"
    return {
        "klasor": klasor or "",
        "konu": konu or "",
        "aktif": aktif[:5],
        "son_biten": son_biten,
        "git": git_bilgi,
        "notlar": not_listesi,
        "metin": metin,
    }
