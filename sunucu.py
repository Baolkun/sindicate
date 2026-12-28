import argparse
import atexit
import base64
import glob
import json
import os
import re
import secrets
import sys
import threading
import time
from collections import Counter
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

import kalite
import sistem
from islem import canli_tur, duzenlenen_dosya, hareket_metni, hareketler, islem, komut_turu, maske, plan_guncelle, sikistir, son_satirlar, tarayici_mi
from kopru import AntigravityOkuyucu, CodexOkuyucu, Kopru, claude_cli_cevapla
from limit import IZ, Limit
from notlar import Notlar

EV = sistem.EV
KAYIT = os.path.join(EV, ".claude/sessions")
PROJELER = os.path.join(EV, ".claude/projects")
MASAUSTU = sistem.claude_masaustu()
BOLUMLER = os.path.join(sistem.uygulama_verisi(), "bolumler.json")
ARSIV = os.path.join(sistem.uygulama_verisi(), "arsiv.json")
WEB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "web")

PARCA = 4 << 20
CANLI_SINIR = 48 << 20
KAPALI_SINIR = 4 << 20
YAKIN_MS = 12 * 3600 * 1000
SORU_ARACLARI = {"AskUserQuestion", "ExitPlanMode"}
TURLER = (b'"type":"assistant"', b'"type":"user"', b'"type":"queue-operation"', b'"type":"queued_command"')
TURLER_BOSLUKLU = tuple(t.replace(b":", b": ") for t in TURLER)
TIPLER = {".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png"}


def json_oku(yol):
    try:
        with open(yol, "rb") as f:
            return json.load(f)
    except (OSError, ValueError):
        return None


def ms(iso):
    try:
        return datetime.fromisoformat(iso.replace("Z", "+00:00")).timestamp() * 1000
    except (AttributeError, ValueError):
        return 0


def sade(metin):
    metin = re.sub(r"```.*?(```|$)", " ", metin, flags=re.S)
    metin = re.sub(r"!?\[([^\]]*)\]\([^)]*\)", r"\1", metin)
    metin = re.sub(r"^\s*(#+|[-*>]|\d+\.)\s+", "", metin, flags=re.M)
    metin = re.sub(r"[*`]{1,3}", "", metin)
    return re.sub(r"\s+", " ", metin).strip()


def son_soru(metin):
    return next((c for c in reversed(re.split(r"(?<=[.!?])\s+", sade(metin))) if c.endswith("?")), "")


def cumleler(metin, sinir=0):
    parcalar = re.split(r'(?<=[.!?])\s+(?=["“(A-ZÇĞİÖŞÜ0-9])', sade(metin.strip().split("\n\n")[0]))
    sonuc = parcalar[0]
    for p in parcalar[1:]:
        if len(sonuc) + len(p) + 1 > sinir:
            break
        sonuc += " " + p
    return sonuc


KISA_ISTEK = 45
KOMUT = re.compile(r"\s*<command-(name|message)>")
HATIRLATMA = re.compile(r"\A(?:\s*<system-reminder>.*?</system-reminder>)+\s*", re.S)
ETIKET = re.compile(r"</?pasted_content\b[^>]*>|<!-- reply \d+ -->")
SISTEM = re.compile(r"\s*<[a-z]+-[a-z-]+[\s>]")
SEKME = re.compile(r'^\s*• tabId (\S+): "(.*)" \("(.*)"\)\s*$', re.M)
KARE = re.compile(r"(?:coordinate frame: |[Ss]creenshot size: |screenshot \()(\d{2,5})x(\d{2,5})")
RESIM = {"image/jpeg", "image/png", "image/webp"}
PROJE = re.compile(r"(?:" + re.escape(EV) + r"|" + re.escape(EV.replace("\\", "/")) + r"|~|\$HOME)[/\\](?!Library[/\\]|Applications[/\\]|Pictures[/\\]|Movies[/\\]|Music[/\\]|Public[/\\]|AppData[/\\])[^/.\s\"'\\][^/\s\"'\\]*[/\\]([^/.\s\"'\\][^/\s\"'\\]*)[/\\]")


def kullanici_metni(metin):
    metin = HATIRLATMA.sub("", metin)
    return "" if SISTEM.match(metin) else ETIKET.sub("", metin).strip()


class Dokum:
    def __init__(self, yol, baslangic, sinir, yan=False):
        self.yan = yan
        self.yol = yol
        self.baslangic = baslangic
        self.sinir = sinir
        self.konum = None
        self.sifirla()

    def sifirla(self):
        self.metinler = []
        self.acik = {}
        self.arka = {}
        self.biten = set()
        self.istek = ""
        self.oncesi = None
        self.sordu = ""
        self.adimlar = []
        self.plan = []
        self.son = None
        self.projeler = Counter()
        self.gelen = []
        self.kuyruk = None
        self.sekme = None
        self.goruntu = None
        self.token = kalite.bos_token()
        self._token_mesajlar = {}
        self.dosyalar = []
        self.okumalar = Counter()
        self.ardisik_hata = 0
        self.toplam_hata = 0
        self.son_duzenleme = 0
        self.son_test = 0
        self.son_derleme = 0
        self.test_basarisiz = False
        self.gizli = []

    def proje(self):
        ad, adet = next(iter(self.projeler.most_common(1)), ("", 0))
        return ad if adet >= 5 else ""

    def yeni_tur(self):
        self.acik.clear()
        self.adimlar, self.plan, self.son = [], [], None
        self.dosyalar = []
        self.okumalar.clear()
        self.ardisik_hata = 0
        self.son_duzenleme = 0
        self.son_test = 0
        self.son_derleme = 0
        self.test_basarisiz = False
        self.gizli = []

    def analiz(self):
        return {
            "dosyalar": self.dosyalar,
            "okuma_sayilari": dict(self.okumalar),
            "ardisik_hata": self.ardisik_hata,
            "toplam_hata": self.toplam_hata,
            "son_duzenleme": self.son_duzenleme,
            "son_test": self.son_test,
            "son_derleme": self.son_derleme,
            "test_basarisiz": self.test_basarisiz,
            "gizli": self.gizli,
            "token": self.token,
        }

    def gelen_ekle(self, metin, zaman):
        yalin = re.sub(r"[\s\u200b\ufeff]+", "", metin)
        self.gelen = (self.gelen + [[zaman, len(yalin), yalin[:80]]])[-8:]

    def yazilan(self, metin, ekle, zaman):
        metin = HATIRLATMA.sub("", metin)
        komut = KOMUT.match(metin)
        if komut:
            ad, ek = (re.search(rf"<command-{e}>(.*)</command-{e}>", metin, re.S) for e in ("name", "args"))
            if not ad:
                return False
            ad, ek = ad.group(1).strip(), " " + ek.group(1) if ek else ""
            if ":" in ad:
                self.gelen_ekle("/" + ad.rpartition(":")[2] + ek, zaman)
            metin = ad + ek
            if komut.group(1) == "name":
                self.gelen_ekle(metin, zaman)
                return False
        else:
            metin = kullanici_metni(metin)
        if not metin:
            return False
        self.istek_al(metin, ekle, zaman)
        return True

    def istek_al(self, metin, ekle=False, zaman=0):
        self.gelen_ekle(metin, zaman)
        metin = sade(metin)
        if ekle and self.istek:
            self.istek = (self.istek + "\n" + metin)[:3000]
            return
        self.oncesi = None
        if len(metin) < KISA_ISTEK:
            soru = self.sordu or son_soru(self.metinler[-1][1] if self.metinler else "")
            if soru or self.istek:
                self.oncesi = {"kim": "claude" if soru else "sen", "metin": (soru or self.istek)[:600]}
        self.sordu = ""
        self.yeni_tur()
        self.istek = metin[:3000]

    def oku(self):
        try:
            boy = os.path.getsize(self.yol)
            with open(self.yol, "rb") as f:
                if self.konum is None or boy < self.konum:
                    self.sifirla()
                    self.konum = self.basi_bul(f, boy)
                if boy == self.konum:
                    return
                f.seek(self.konum)
                veri = f.read(boy - self.konum)
        except OSError:
            return
        son = veri.rfind(b"\n") + 1
        self.konum += son
        for satir in veri[:son].splitlines():
            if any(t in satir for t in TURLER + TURLER_BOSLUKLU):
                try:
                    self.isle(json.loads(satir))
                except (ValueError, TypeError, KeyError, AttributeError):
                    pass

    def basi_bul(self, f, boy):
        konum = boy
        while konum > 0 and boy - konum < self.sinir:
            konum = max(0, konum - PARCA)
            f.seek(konum)
            bul = re.search(rb'"timestamp": ?"([^"]+)"', f.read(PARCA))
            if bul and ms(bul.group(1).decode()) < self.baslangic:
                break
        if konum:
            f.seek(konum)
            f.readline()
            konum = f.tell()
        return konum

    def isle(self, d):
        tur = d.get("type")
        if tur == "queue-operation":
            metin = str(d.get("content") or "")
            self.biten.update(re.findall(r"<task-id>([^<]+)</task-id>", metin))
            if not metin or kullanici_metni(metin):
                if d.get("operation") == "enqueue":
                    self.kuyruk = {"zaman": ms(d.get("timestamp")), "acik": True}
                elif self.kuyruk:
                    self.kuyruk = {**self.kuyruk, "acik": False}
            return
        ek = d.get("attachment") or {}
        if tur == "attachment" and ek.get("type") == "queued_command" and ek.get("commandMode") == "prompt" and not ek.get("isMeta"):
            p = ek.get("prompt")
            p = p if isinstance(p, str) else " ".join(c.get("text", "") for c in p or [] if isinstance(c, dict))
            p = kullanici_metni(p)
            if p:
                self.istek_al(p, True, ms(d.get("timestamp")))
            return
        if (d.get("isSidechain") and not self.yan) or d.get("isCompactSummary") or tur not in ("assistant", "user"):
            return
        zaman = ms(d.get("timestamp"))
        mesaj = d.get("message") or {}
        icerik = mesaj.get("content")
        if tur == "assistant":
            if isinstance(mesaj.get("usage"), dict):
                msg_id = mesaj.get("id") or d.get("requestId") or d.get("uuid")
                self.token = kalite.token_mesaj_ekle(self.token, self._token_mesajlar, msg_id, mesaj["usage"])
            for c in icerik if isinstance(icerik, list) else []:
                if c.get("type") == "text" and c.get("text", "").strip():
                    self.metinler = (self.metinler + [(zaman, c["text"])])[-12:]
                elif c.get("type") == "tool_use":
                    g = c.get("input") or {}
                    ad = c.get("name", "")
                    tur_, is_ = islem(ad, g)
                    self.plan = plan_guncelle(self.plan, ad, g)
                    self.projeler.update(set(PROJE.findall(json.dumps(g, ensure_ascii=False))))
                    if tur_ == "kod":
                        for duz_yol in duzenlenen_dosya(ad, g):
                            if duz_yol not in self.dosyalar:
                                self.dosyalar.append(duz_yol)
                        self.son_duzenleme = max(self.son_duzenleme, zaman)
                        for bulgu in kalite.gizli_tara(json.dumps(g, ensure_ascii=False)):
                            if bulgu not in self.gizli:
                                self.gizli.append(bulgu)
                    elif tur_ == "oku" and isinstance(g, dict):
                        okunan = g.get("file_path") or g.get("Path") or g.get("path")
                        if okunan:
                            self.okumalar[str(okunan)] += 1
                    elif tur_ == "test":
                        self.son_test = max(self.son_test, zaman)
                        self.test_basarisiz = False
                    elif tur_ == "derle":
                        self.son_derleme = max(self.son_derleme, zaman)
                    if ad.endswith("__wrap_up"):
                        self.sordu = sade(str(g.get("ask") or ""))
                    self.acik[c["id"]] = {
                        "id": c["id"],
                        "ad": ad,
                        "tur": tur_,
                        "is": is_,
                        "komut": str(g.get("command") or "") if ad in ("Bash", "Monitor") else "",
                        "soru": soru_metni(g),
                        "zaman": zaman,
                    }
                    if tarayici_mi(ad):
                        yapilan = self.acik[c["id"]]["tarayici"] = hareketler(ad, g)
                        if self.sekme and self.sekme["acik"] and hareket_metni(yapilan):
                            self.sekme.update(hareket=hareket_metni(yapilan), zaman=zaman)
                    if tur_:
                        self.son = self.acik[c["id"]]
                    if tur_ and tur_ != "bekle":
                        if self.adimlar and self.adimlar[-1]["tur"] == tur_:
                            self.adimlar[-1]["adet"] += 1
                        else:
                            self.adimlar = (self.adimlar + [{"tur": tur_, "adet": 1}])[-40:]
            return
        if isinstance(icerik, str):
            self.acik.clear()
            if "<task-id>" in icerik:
                self.biten.update(re.findall(r"<task-id>([^<]+)</task-id>", icerik))
            elif not d.get("isMeta"):
                self.yazilan(icerik, False, zaman)
            return
        sonuc = d.get("toolUseResult")
        ilk = True
        for c in icerik or []:
            if not isinstance(c, dict):
                continue
            if c.get("type") == "tool_result":
                arac = self.acik.pop(c.get("tool_use_id"), None) or {"ad": "", "is": ""}
                if c.get("is_error") is True:
                    self.ardisik_hata += 1
                    self.toplam_hata += 1
                    if arac.get("tur") == "test":
                        self.test_basarisiz = True
                else:
                    self.ardisik_hata = 0
                if arac.get("tarayici"):
                    self.sekme_bak(arac["tarayici"], c.get("content"), zaman)
                if isinstance(sonuc, dict):
                    self.arka_ekle(sonuc, arac, zaman)
            elif c.get("type") == "text" and not d.get("isMeta") and self.yazilan(c.get("text", ""), not ilk, zaman):
                ilk = False

    def sekme_bak(self, yapilan, icerik, zaman):
        parcalar = [p for p in (icerik if isinstance(icerik, list) else [{"type": "text", "text": str(icerik or "")}]) if isinstance(p, dict)]
        metin = "\n".join(str(p.get("text") or "") for p in parcalar)
        eski = self.sekme or {}
        no = (re.findall(r"Executed on tabId: (\S+)", metin) or [eski.get("no")])[-1]
        if not no:
            return
        liste = {k: (a, u) for k, a, u in SEKME.findall(metin.rpartition("Available tabs:")[2])}
        if no in re.findall(r"Closed tab ([\w-]+)", metin) or ("Available tabs:" in metin and no not in liste):
            if eski.get("no") == no:
                self.sekme = {**eski, "acik": False, "zaman": zaman}
            return
        if no != eski.get("no"):
            eski = {"no": no, "ad": "", "adres": "", "resim": 0, "imlec": None, "kare": None}
            self.goruntu = None
        ad, adres = liste.get(no, (eski["ad"], eski["adres"]))
        s = self.sekme = {**eski, "ad": ad[:160], "adres": re.sub(r"^\w+://(www\.)?|[?#].*", "", adres)[:160], "acik": True, "zaman": zaman, "hareket": hareket_metni(yapilan) or eski.get("hareket", "")}
        yakin = any(k == "zoom" for k, _ in yapilan) and len(yapilan) == 1
        for p in parcalar:
            if p.get("type") == "text":
                m = re.match(r"\[\w+(?::(\w+))?\] ", str(p.get("text")))
                yakin = m.group(1) == "zoom" if m else yakin
                k = KARE.search(str(p.get("text"))) if not yakin else None
                if k:
                    s["kare"] = [int(k.group(1)), int(k.group(2))]
            elif p.get("type") == "image" and not yakin:
                kaynak = p.get("source") or {}
                if kaynak.get("media_type") in RESIM and kaynak.get("data"):
                    self.goruntu = (kaynak["media_type"], kaynak["data"])
                    s["resim"] = zaman
        for k, g in yapilan:
            yer = g.get("coordinate")
            if k == "navigate":
                s["imlec"] = None
            elif k != "scroll" and isinstance(yer, list) and len(yer) == 2 and all(isinstance(n, (int, float)) for n in yer):
                s["imlec"] = yer

    def sekme_ver(self):
        if not self.sekme or not self.sekme["acik"]:
            return None
        s = {k: v for k, v in self.sekme.items() if k not in ("acik", "kare", "imlec")}
        x, y, w, h = (*(self.sekme["imlec"] or (0, 0)), *(self.sekme["kare"] or (0, 0)))
        s["imlec"] = [round(x / w, 4), round(y / h, 4)] if self.sekme["imlec"] and w and h and 0 <= x <= w and 0 <= y <= h else None
        s["suruyor"] = any(a.get("tarayici") for a in self.acik.values())
        return s

    def arka_ekle(self, sonuc, arac, zaman):
        if arac["ad"] == "TaskStop":
            self.biten.add(sonuc.get("task_id") or sonuc.get("taskId"))
        elif sonuc.get("backgroundTaskId"):
            self.arka[sonuc["backgroundTaskId"]] = {**arac, "tur": komut_turu(arac.get("komut")), "cikti": str(sonuc.get("backgroundOutputPath") or ""), "zaman": zaman}
        elif sonuc.get("status") == "async_launched":
            kimlik = sonuc.get("agentId") or sonuc.get("taskId")
            self.arka[kimlik] = {**arac, "tur": "ajan", "is": sonuc.get("description") or arac["is"], "zaman": zaman}
        elif arac["ad"] == "Monitor" and sonuc.get("taskId"):
            self.arka[sonuc["taskId"]] = {**arac, "tur": "bekle", "zaman": zaman}

    def arkadakiler(self, kabuk):
        acik = [a for k, a in self.arka.items() if k not in self.biten and a["zaman"] >= self.baslangic]
        komut = [a for a in acik if a["tur"] != "ajan"]
        ajan = [a for a in acik if a["tur"] == "ajan"] + [a for a in self.acik.values() if a["ad"] in ("Agent", "Task", "Workflow")]
        return ajan + (komut[-kabuk:] if kabuk else [])


def soru_metni(girdi):
    sorular = girdi.get("questions")
    if isinstance(sorular, list) and sorular and isinstance(sorular[0], dict):
        return str(sorular[0].get("question") or "")
    return ""


def durum_bul(canli, mesgul, soru, engelli, arka, bitis, bakis):
    if canli and soru:
        return "bekliyor"
    if canli and mesgul:
        return "calisiyor"
    if canli and arka:
        return "arkada"
    if engelli:
        return "bekliyor"
    if bitis and bitis > (bakis or 0):
        return "bitti"
    return "bosta"


class Okuyucu:
    def __init__(self):
        self.dokumler = {}
        self.masa = {}
        self.kilit = threading.Lock()
        self.son = (0, None)
        self.surec = ({}, {})
        self.yanlar = {}
        self.okunan = set()
        self.kunyeler = {}
        self.goruntuler = {}

    def surecler(self):
        komut, cocuk, kabuk = sistem.surec_listesi()
        self.surec = (komut, cocuk)
        return komut, kabuk

    def masaustu(self):
        gorulen = set()
        for yol in glob.glob(os.path.join(MASAUSTU, "*", "*", "local_*.json")):
            gorulen.add(yol)
            try:
                damga = os.stat(yol).st_mtime_ns
            except OSError:
                continue
            if self.masa.get(yol, (0,))[0] != damga:
                d = json_oku(yol)
                if isinstance(d, dict):
                    self.masa[yol] = (damga, d)
        for yol in set(self.masa) - gorulen:
            del self.masa[yol]
        return [d for _, d in self.masa.values()]

    def dokum(self, oturum, baslangic, canli):
        d = self.dokumler.get(oturum)
        if not d or d.baslangic != baslangic:
            yollar = glob.glob(os.path.join(PROJELER, "*", glob.escape(oturum) + ".jsonl"))
            if not yollar:
                return None
            d = self.dokumler[oturum] = Dokum(max(yollar, key=os.path.getmtime), baslangic, CANLI_SINIR if canli else KAPALI_SINIR)
        d.oku()
        return d

    def ajan(self, d_, arac):
        klasor = os.path.join(d_.yol[:-6], "subagents")
        for yol in glob.glob(os.path.join(glob.escape(klasor), "*.meta.json")):
            if yol not in self.kunyeler:
                self.kunyeler[yol] = (json_oku(yol) or {}).get("toolUseId")
            if self.kunyeler[yol] != arac.get("id"):
                continue
            kayit = yol[: -len(".meta.json")] + ".jsonl"
            if not os.path.exists(kayit):
                return None
            y = self.yanlar.setdefault(kayit, Dokum(kayit, 0, KAPALI_SINIR, True))
            y.oku()
            self.okunan.add(kayit)
            return y
        return None

    def is_yaz(self, d_, arac, kabuklar):
        komut, cocuk = self.surec
        sonuc = {"tur": arac["tur"], "is": arac["is"], "zaman": arac["zaman"], "neden": ""}
        if arac.get("komut"):
            sonuc["komut"] = maske(re.sub(r"\s+", " ", arac["komut"]).strip())[:240]
            sonuc["cikti"] = son_satirlar(arac.get("cikti"))
            iz = sikistir(arac["komut"])[:120]
            for pid in kabuklar:
                if iz and iz in sikistir(komut.get(pid, "")):
                    tur, sonuc["neden"] = canli_tur(pid, arac["komut"], komut, cocuk)
                    sonuc["tur"] = tur or sonuc["tur"]
                    break
        if arac["tur"] == "ajan":
            y = self.ajan(d_, arac)
            if y:
                sonuc["adim"] = sum(a["adet"] for a in y.adimlar)
                sonuc["alt"] = {"tur": y.son["tur"], "is": y.son["is"]} if y.son else None
        return sonuc

    def durum(self):
        with self.kilit:
            if time.time() - self.son[0] > 0.9:
                self.son = (time.time(), self.topla())
            return self.son[1]

    def topla(self):
        simdi = time.time() * 1000
        komut, kabuk = self.surecler()
        canlilar = {}
        for yol in glob.glob(os.path.join(KAYIT, "*.json")):
            k = json_oku(yol)
            if not isinstance(k, dict):
                continue
            kimlik = k.get("hostSessionId") or k.get("sessionId")
            if kimlik and "claude" in komut.get(k.get("pid"), "") and IZ not in komut[k["pid"]]:
                canlilar[kimlik] = k
        self.okunan.clear()
        kayitlar = {d["sessionId"]: d for d in self.masaustu() if d.get("sessionId")}
        secilen = [
            k for k, d in kayitlar.items()
            if not d.get("isArchived") and (k in canlilar or simdi - (d.get("lastActivityAt") or 0) < YAKIN_MS)
        ] + [k for k in canlilar if k not in kayitlar]
        oturumlar = [self.oturum(k, kayitlar.get(k, {}), canlilar.get(k), kabuk) for k in secilen]
        kullanilan = {o["dokum"] for o in oturumlar}
        for k in set(self.dokumler) - kullanilan:
            del self.dokumler[k]
        self.goruntuler = {k: v for k, v in self.goruntuler.items() if k in secilen}
        self.yanlar = {k: v for k, v in self.yanlar.items() if k in self.okunan}
        ekstra_harita = {}
        for o in CODEX.topla(komut, simdi):
            ekstra_harita[o["id"]] = o
        for o in ANTIGRAVITY.topla(simdi):
            ekstra_harita[o["id"]] = o
        for o in KOPRU.oturumlar():
            ekstra_harita[o["id"]] = o
        oturumlar.extend(ekstra_harita.values())
        kalite.cakisma_bul(oturumlar)
        oturumlar.sort(key=lambda o: o["acilis"])
        self.simi_kim_tutuyor(oturumlar)
        akis = sorted((m for o in oturumlar for m in o.pop("satirlar")), key=lambda m: -m["zaman"])
        return {"zaman": simdi, "oturumlar": oturumlar, "akis": akis[:14]}

    def simi_kim_tutuyor(self, oturumlar):
        isler = [(o, i) for o in oturumlar for i in [o["simdi"]] + o["arka"] if i and o["durum"] in ("calisiyor", "arkada")]
        tutan = next((o for o, i in isler if i["tur"] in ("sim", "test")), None)
        for o, i in isler:
            if i["tur"] == "bekle" and i["neden"] == "simulator" and tutan and tutan is not o:
                i["tutan"] = tutan["ad"]

    def oturum(self, kimlik, d, k, kabuk):
        cli = (k or {}).get("sessionId") or d.get("cliSessionId") or kimlik
        d_ = self.dokum(cli, (k or {}).get("startedAt") or 0, bool(k))
        acik = list(d_.acik.values()) if d_ else []
        metinler = d_.metinler if d_ else []
        kabuklar = kabuk.get((k or {}).get("pid"), [])
        arka = [self.is_yaz(d_, a, kabuklar) for a in d_.arkadakiler(len(kabuklar))] if d_ and k else []
        bakan = [d_] + [self.ajan(d_, a) for a in d_.arkadakiler(0) if k] if d_ else []
        bakan = max((x for x in bakan if x and x.sekme and x.sekme["acik"]), key=lambda x: x.sekme["zaman"], default=None)
        self.goruntuler[kimlik] = bakan.goruntu if bakan else None
        ozet = d.get("postTurnSummary") or {}
        kutu = d.get("answerBox") or {}
        guncel = ozet.get("summarizes_uuid") == d.get("lastAssistantUuid")
        mesgul = (k or {}).get("status") == "busy"
        soru = next((a["soru"] or "Waiting for your choice" for a in acik if a["ad"] in SORU_ARACLARI), "")
        if (k or {}).get("status") == "waiting":
            soru = soru or "Waiting for your permission"
        if guncel and not mesgul:
            istenen = kutu.get("ask") or ozet.get("needs_action") or ""
        else:
            istenen = ""
        bitis = d.get("lastTurnEdgeAt") or (k or {}).get("statusUpdatedAt") or 0
        durum = durum_bul(bool(k), mesgul, soru, bool(istenen), arka, bitis, d.get("lastFocusedAt"))
        son_metin = metinler[-1][1] if metinler else ""
        ad = d.get("title") or (k or {}).get("name") or os.path.basename((k or {}).get("cwd") or "") or "session"
        if durum == "bekliyor":
            ekran = sade(soru or kutu.get("ask") or son_soru(son_metin) or istenen)
        else:
            ekran = cumleler(son_metin, 320) or sade(ozet.get("status_detail") or "") or (d_.istek[:300] if d_ else "")
        simdi = None
        if mesgul and d_:
            suren = next((a for a in acik if a["tur"]), None)
            simdi = self.is_yaz(d_, suren or d_.son, kabuklar) if suren or d_.son else {"tur": "dusun", "is": "", "zaman": (k or {}).get("statusUpdatedAt") or 0, "neden": ""}
            simdi["suruyor"] = bool(suren)
        elif durum == "arkada":
            simdi = {**arka[0], "suruyor": True}
        yer = (d.get("cwd") or (k or {}).get("cwd") or "").rstrip("/\\")
        sinir = time.time() * 1000 - 45 * 60 * 1000
        return {
            "id": kimlik,
            "saglayici": "claude",
            "kilitli": bool(soru),
            "dokum": cli,
            "ad": ad,
            "klasor": "" if yer == EV else sistem.yol_sonu(yer),
            "cwd": yer,
            "proje": d_.proje() if d_ else "",
            "gelen": d_.gelen if d_ else [],
            "kuyruk": d_.kuyruk if d_ else None,
            "canli": bool(k),
            "durum": durum,
            "ekran": ekran or "…",
            "simdi": simdi,
            "adimlar": d_.adimlar[-14:] if d_ else [],
            "plan": d_.plan if d_ else [],
            "sekme": bakan.sekme_ver() if bakan else None,
            "arka": arka,
            "istek": d_.istek if d_ else "",
            "oncesi": d_.oncesi if d_ else None,
            "sonuc": son_metin[:6000],
            "beri": (k or {}).get("statusUpdatedAt") or bitis,
            "bitis": bitis,
            "acilis": d.get("createdAt") or (k or {}).get("startedAt") or 0,
            "token": kalite.token_ozet(d_.token if d_ else None),
            "kalite": kalite.kalite_degerlendir(d_.analiz() if d_ else None, durum),
            "cakisma": [],
            "yanitlanabilir": bool(not sistem.MACOS and not k and sistem.claude_yolu() and yer and os.path.isdir(yer) and not kimlik.startswith("local_")),
            "satirlar": [{"kim": ad, "zaman": z, "metin": cumleler(m, 80)} for z, m in metinler[-4:] if z > sinir],
        }


def yaz_json(yol, veri):
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    gecici = yol + ".yeni"
    with open(gecici, "w", encoding="utf-8") as f:
        json.dump(veri, f, ensure_ascii=False)
    os.replace(gecici, yol)


def ayar_uygun(a):
    def metin(s, n):
        return isinstance(s, str) and 0 < len(s.strip()) and len(s) <= n

    if not isinstance(a, dict) or not isinstance(a.get("bolumler"), list) or not 1 <= len(a["bolumler"]) <= 6 or not isinstance(a.get("klasorler"), dict):
        return False
    if not all(isinstance(b, dict) and metin(b.get("id"), 24) and metin(b.get("ad"), 12) and metin(b.get("tema"), 24) and re.fullmatch(r"#[0-9a-fA-F]{6}", str(b.get("renk"))) for b in a["bolumler"]):
        return False
    kimler = [b["id"] for b in a["bolumler"]]
    kisiler = a.get("kisiler", {})
    if not isinstance(kisiler, dict) or not all(metin(k, 128) and metin(v, 24) for k, v in kisiler.items()):
        return False
    duzen = a.get("duzen", {})
    if not isinstance(duzen, dict) or not all(metin(k, 24) and isinstance(l, list) and len(l) <= 200 for k, l in duzen.items()):
        return False
    if not all(isinstance(p, list) and len(p) == 4 and metin(p[0], 24) and all(type(n) is int and 0 <= n < 100 for n in p[1:]) for l in duzen.values() for p in l):
        return False
    return len(set(kimler)) == len(kimler) and a.get("varsayilan") in kimler and all(metin(k, 255) and v in kimler for k, v in a["klasorler"].items())


def gorev_yaz(yol, kimlik, bolum):
    with BOLUM_KILIDI:
        a = json_oku(yol)
        if not ayar_uygun(a) or bolum not in [b["id"] for b in a["bolumler"]]:
            return False
        kisiler = {k: v for k, v in a.get("kisiler", {}).items() if k != kimlik}
        yeni = {**a, "kisiler": dict([*kisiler.items(), (kimlik, bolum)][-500:])}
        if not ayar_uygun(yeni):
            return False
        yaz_json(yol, yeni)
        return True


class Klasorler:
    def __init__(self):
        self.kap = {}

    def yeri(self, yol, dosyalar):
        ilk = ""
        for d in sorted(dosyalar, key=lambda d: -d[1])[:3]:
            try:
                with open(d[0], "rb") as f:
                    for satir in f.read(256 << 10).split(b"\n"):
                        if b'"cwd"' not in satir:
                            continue
                        try:
                            c = json.loads(satir).get("cwd")
                        except (ValueError, AttributeError):
                            continue
                        if isinstance(c, str) and c:
                            if re.sub(r"[^a-zA-Z0-9]", "-", c) == os.path.basename(yol):
                                return c
                            ilk = ilk or c
            except OSError:
                continue
        return ilk

    def ver(self, oturumlar):
        say, yerler = Counter(), {}
        for yol in glob.glob(os.path.join(PROJELER, "*")):
            dosyalar = []
            for d in glob.glob(os.path.join(glob.escape(yol), "*.jsonl")):
                try:
                    dosyalar.append((d, os.stat(d).st_mtime))
                except OSError:
                    continue
            if not dosyalar:
                continue
            if not self.kap.get(yol):
                self.kap[yol] = self.yeri(yol, dosyalar)
            yer = self.kap[yol].rstrip("/\\")
            if yer and yer != EV and "/scratch-workspaces/" not in yer and "\\scratch-workspaces\\" not in yer and "/worktrees/" not in yer and "\\worktrees\\" not in yer:
                ad = sistem.yol_sonu(yer)
                say[ad] += len(dosyalar)
                yerler[ad] = max(yerler.get(ad, (0, "")), (len(dosyalar), yer))
        for o in oturumlar:
            cwd = (o.get("cwd") or "").rstrip("/\\")
            if cwd and cwd != EV and "/scratch-workspaces/" not in cwd and "\\scratch-workspaces\\" not in cwd and "/worktrees/" not in cwd and "\\worktrees\\" not in cwd:
                ad = sistem.yol_sonu(cwd)
                if ad:
                    say[ad] += 1
                    yerler.setdefault(ad, (1, cwd))
                    continue
            if o.get("proje") and o["proje"] not in say:
                say[o["proje"]] = 1
        return [{"ad": k, "n": n, "yol": yerler.get(k, (0, ""))[1]} for k, n in say.most_common(200)]


def yerel_limit_ozeti(oturumlar):
    if not oturumlar:
        return []
    dolu, baglam = max((t["son_baglam"] / t["pencere"], t["son_baglam"]) if (t := o.get("token") or {}).get("pencere") else (0, 0) for o in oturumlar)
    tum_girdi = sum(
        int((o.get("token") or {}).get("girdi") or 0)
        + int((o.get("token") or {}).get("onbellek") or 0)
        + int((o.get("token") or {}).get("onbellek_yaz") or 0)
        for o in oturumlar
    )
    onbellek = sum(int((o.get("token") or {}).get("onbellek") or 0) for o in oturumlar)
    cache_yuzde = int(round((onbellek / tum_girdi) * 100)) if tum_girdi > 0 else 0
    gecen = sum(1 for o in oturumlar if (o.get("kalite") or {}).get("hal") == "pass")
    kalite_yuzde = int(round((gecen / len(oturumlar)) * 100))
    sonuc = []
    if dolu:
        sonuc.append({"tur": "local_context", "grup": "local", "yuzde": min(100, round(dolu * 100)), "biter": None, "model": "Context", "detay": f"{baglam // 1000}k ctx"})
    sonuc.extend([
        {"tur": "local_cache", "grup": "local", "yuzde": cache_yuzde, "biter": None, "model": "Cache", "detay": f"{cache_yuzde}% hit"},
        {"tur": "local_quality", "grup": "local", "yuzde": kalite_yuzde, "biter": None, "model": "Quality", "detay": f"{gecen}/{len(oturumlar)} pass"},
    ])
    return sonuc


class Arsiv:
    def __init__(self, yol):
        self.yol = yol
        self.kilit = threading.Lock()
        d = json_oku(yol)
        self.kayit = d if isinstance(d, dict) else {}

    def yaz(self, yeni):
        yaz_json(self.yol, yeni)
        self.kayit = yeni

    def degistir(self, kimlik, ekle, oturumlar):
        with self.kilit:
            yeni = {k: v for k, v in self.kayit.items() if k != kimlik}
            if ekle:
                o = next((o for o in oturumlar if o["id"] == kimlik), None)
                if not o or o["durum"] in ("calisiyor", "arkada"):
                    return False
                yeni[kimlik] = o["bitis"]
            self.yaz(yeni)
            return True

    def ayir(self, veri):
        with self.kilit:
            donen = {o["id"] for o in veri["oturumlar"] if o["id"] in self.kayit and (o["durum"] in ("calisiyor", "arkada") or o["bitis"] > self.kayit[o["id"]])}
            if donen:
                self.yaz({k: v for k, v in self.kayit.items() if k not in donen})
            icerde = [o for o in veri["oturumlar"] if o["id"] in self.kayit]
            return {**veri, "oturumlar": [o for o in veri["oturumlar"] if o["id"] not in self.kayit], "arsiv": [{"id": o["id"], "ad": o["ad"]} for o in icerde]}


BOLUM_KILIDI = threading.Lock()
ANAHTAR = secrets.token_hex(24)
OKUYUCU = Okuyucu()
ARSIVCI = Arsiv(ARSIV)


class Sunucu(ThreadingHTTPServer):
    request_queue_size = 128


class Istek(BaseHTTPRequestHandler):
    def yabanci(self):
        return self.headers.get("Host", "").rsplit(":", 1)[0] not in ("127.0.0.1", "localhost")

    def yetkisiz(self):
        return self.yabanci() or self.headers.get("X-Kontrol") != ANAHTAR

    def do_POST(self):
        if self.yetkisiz():
            try:
                boy = min(int(self.headers.get("Content-Length") or 0), 64 << 10)
                if boy > 0:
                    self.rfile.read(boy)
            except (ValueError, OSError):
                pass
            return self.send_error(403)
        if self.path == "/bolumler":
            try:
                a = json.loads(self.rfile.read(min(int(self.headers.get("Content-Length") or 0), 256 << 10)))
                if not ayar_uygun(a):
                    return self.send_error(400)
                with BOLUM_KILIDI:
                    yaz_json(BOLUMLER, a)
            except ValueError:
                return self.send_error(400)
            except OSError:
                return self.send_error(500)
            return self.ver(b"{}", "application/json")
        if self.path == "/limit":
            return self.ver(b"{}", "application/json") if LIMIT.gir() else self.send_error(409)
        if self.path in ("/olay", "/event"):
            try:
                d = json.loads(self.rfile.read(min(int(self.headers.get("Content-Length") or 0), 256 << 10)))
            except ValueError:
                return self.send_error(400)
            tamam, bilgi = KOPRU.olay_al(d)
            if not tamam:
                return self.send_error(400)
            return self.ver(json.dumps({"id": bilgi}, ensure_ascii=False).encode("utf-8", "replace"), "application/json")
        if self.path in ("/cevap", "/reply"):
            try:
                d = json.loads(self.rfile.read(min(int(self.headers.get("Content-Length") or 0), 16 << 10)))
                oid, metin = str(d["id"]), str(d["metin"])
            except (ValueError, KeyError, TypeError):
                return self.send_error(400)
            if KOPRU.var_mi(oid):
                tamam = KOPRU.cevap_ekle(oid, metin)
            else:
                hedef = next((o for o in OKUYUCU.durum()["oturumlar"] if o.get("id") == oid), None)
                if hedef and hedef.get("saglayici") == "claude" and hedef.get("yanitlanabilir"):
                    tamam = claude_cli_cevapla(hedef.get("dokum") or oid, hedef.get("cwd") or "", metin)
                else:
                    tamam = KOPRU.cevap_ekle(oid, metin)
            if not tamam:
                return self.send_error(400)
            return self.ver(b"{}", "application/json")
        if self.path in ("/ise_al", "/hire"):
            try:
                d = json.loads(self.rfile.read(min(int(self.headers.get("Content-Length") or 0), 16 << 10)))
                kayit = KOPRU.ise_al_ekle(d.get("saglayici") or d.get("provider"), d.get("klasor") or d.get("cwd"), d.get("metin") or d.get("prompt"))
            except (ValueError, TypeError):
                return self.send_error(400)
            if not kayit:
                return self.send_error(400)
            return self.ver(json.dumps(kayit, ensure_ascii=False).encode("utf-8", "replace"), "application/json")
        if self.path in ("/denetle", "/gate"):
            try:
                d = json.loads(self.rfile.read(min(int(self.headers.get("Content-Length") or 0), 16 << 10)))
                onay = d.get("onay") or []
                if not d.get("cwd") or not isinstance(onay, list):
                    return self.send_error(400)
            except (ValueError, AttributeError):
                return self.send_error(400)
            rapor = kalite.calisma_alani_denetle(d["cwd"], onay=onay)
            return self.ver(json.dumps(rapor, ensure_ascii=False).encode("utf-8", "replace"), "application/json")
        if self.path not in ("/arsiv", "/gorev"):
            return self.send_error(404)
        try:
            d = json.loads(self.rfile.read(min(int(self.headers.get("Content-Length") or 0), 4096)))
            tamam = gorev_yaz(BOLUMLER, d["id"], d["bolum"]) if self.path == "/gorev" else ARSIVCI.degistir(str(d["id"]), d["ekle"] is True, OKUYUCU.durum()["oturumlar"])
        except (ValueError, KeyError, TypeError):
            return self.send_error(400)
        except OSError:
            return self.send_error(500)
        if not tamam:
            return self.send_error(409)
        self.ver(b"{}", "application/json")

    def do_GET(self):
        if self.yabanci():
            return self.send_error(403)
        yol = self.path.split("?")[0]
        if yol in ("/durum", "/ekran", "/bolumler", "/notlar", "/not", "/limit", "/cevaplar", "/replies", "/baglam", "/context", "/ise_al", "/hire") and self.yetkisiz():
            return self.send_error(403)
        if yol in ("/ise_al", "/hire"):
            qs = parse_qs(urlsplit(self.path).query)
            saglayici = (qs.get("saglayici") or qs.get("provider") or [""])[0]
            tuket = (qs.get("al") or qs.get("claim") or ["0"])[0] in ("1", "true", "yes")
            return self.ver(json.dumps({"isler": KOPRU.ise_al_al(saglayici, tuket)}, ensure_ascii=False).encode("utf-8", "replace"), "application/json")
        if yol == "/durum":
            return self.ver(json.dumps(ARSIVCI.ayir(OKUYUCU.durum()), ensure_ascii=False).encode("utf-8", "replace"), "application/json")
        if yol in ("/cevaplar", "/replies"):
            sid = (parse_qs(urlsplit(self.path).query).get("id") or [""])[0]
            cevaplar = KOPRU.cevaplari_al(sid)
            return self.ver(json.dumps({"cevaplar": cevaplar}, ensure_ascii=False).encode("utf-8", "replace"), "application/json")
        if yol in ("/baglam", "/context"):
            qs = parse_qs(urlsplit(self.path).query)
            klasor = (qs.get("folder") or qs.get("klasor") or [""])[0]
            konu = (qs.get("topic") or qs.get("konu") or [""])[0]
            cwd = (qs.get("cwd") or [""])[0]
            try:
                sinir = max(200, min(8000, int((qs.get("limit") or qs.get("sinir") or ["1800"])[0])))
            except ValueError:
                sinir = 1800
            paket = kalite.baglam_paketi(klasor, konu, OKUYUCU.durum()["oturumlar"], NOTLAR.ver(), NOTLAR.oku, sinir, cwd=cwd or None)
            return self.ver(json.dumps(paket, ensure_ascii=False).encode("utf-8", "replace"), "application/json")
        if yol == "/ekran":
            resim = OKUYUCU.goruntuler.get((parse_qs(urlsplit(self.path).query).get("id") or [""])[0])
            try:
                return self.ver(base64.b64decode(resim[1]), resim[0]) if resim else self.send_error(404)
            except ValueError:
                return self.send_error(404)
        if yol == "/bolumler":
            a = json_oku(BOLUMLER)
            return self.ver(json.dumps({"ayar": a if ayar_uygun(a) else None, "klasorler": KLASORLER.ver(OKUYUCU.durum()["oturumlar"]), "saglayicilar": KOPRU.saglayici_durumu()}, ensure_ascii=False).encode("utf-8", "replace"), "application/json")
        if yol == "/notlar":
            return self.ver(json.dumps(NOTLAR.ver(), ensure_ascii=False).encode("utf-8", "replace"), "application/json")
        if yol == "/limit":
            veri = dict(LIMIT.ver())
            veri["yerel"] = yerel_limit_ozeti(OKUYUCU.durum()["oturumlar"])
            return self.ver(json.dumps(veri, ensure_ascii=False).encode("utf-8", "replace"), "application/json")
        if yol == "/not":
            metin = NOTLAR.oku((parse_qs(urlsplit(self.path).query).get("yol") or [""])[0])
            return self.send_error(404) if metin is None else self.ver(metin.encode("utf-8", "replace"), "text/plain")
        dosya = os.path.realpath(os.path.join(WEB, yol.lstrip("/") or "index.html"))
        tip = TIPLER.get(os.path.splitext(dosya)[1])
        if not tip or not dosya.startswith(os.path.realpath(WEB) + os.sep) or not os.path.isfile(dosya):
            return self.send_error(404)
        with open(dosya, "rb") as f:
            self.ver(f.read(), tip)

    def ver(self, govde, tip):
        self.send_response(200)
        self.send_header("Content-Type", tip + "; charset=utf-8")
        self.send_header("Content-Length", str(len(govde)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(govde)

    def log_message(self, *a):
        pass


LIMIT = Limit()
NOTLAR = Notlar()
KLASORLER = Klasorler()
KOPRU = Kopru()
CODEX = CodexOkuyucu()
ANTIGRAVITY = AntigravityOkuyucu()


def ebeveyn_bekle():
    sys.stdin.read()
    LIMIT.birak()
    sistem.sunucu_bilgi_sil()
    os._exit(0)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--kapi", type=int, default=0)
    p.add_argument("--uygulama", action="store_true")
    p.add_argument("--yaz", action="store_true")
    p.add_argument("--arsiv")
    p.add_argument("--kasa")
    p.add_argument("--bolumler")
    a = p.parse_args()
    if a.arsiv:
        ARSIVCI = Arsiv(a.arsiv)
    if a.bolumler:
        BOLUMLER = a.bolumler
    if a.kasa:
        NOTLAR = Notlar(os.path.expanduser(a.kasa))
    if a.yaz:
        print(json.dumps(OKUYUCU.durum(), ensure_ascii=False, indent=1))
        sys.exit()
    for deneme in range(20):
        try:
            s = Sunucu(("127.0.0.1", a.kapi if deneme < 19 else 0), Istek)
            break
        except OSError:
            time.sleep(0.25)
    s.daemon_threads = True
    adres = f"http://127.0.0.1:{s.server_address[1]}"
    sistem.sunucu_bilgi_yaz(adres, ANAHTAR)
    atexit.register(sistem.sunucu_bilgi_sil)
    print(f"{adres}/?k={ANAHTAR}", flush=True)
    if a.uygulama:
        threading.Thread(target=ebeveyn_bekle, daemon=True).start()
    s.serve_forever()
