import glob
import json
import os
import re
import shutil
import subprocess
import threading
import time
from collections import Counter
from datetime import datetime

import sistem
from islem import duzenlenen_dosya, islem, plan_guncelle
from kalite import bos_token, gizli_tara, kalite_degerlendir, token_ekle, token_ozet

YAKIN_MS = 12 * 3600 * 1000
GECERLI_DURUMLAR = {"calisiyor", "arkada", "bekliyor", "bitti", "bosta"}
TTL_SANIYE = 1800
_PARCA_BOY = 4 << 20
_CANLI_SINIR = 8 << 20
_IZINLI_YOL = re.compile(r"^[A-Za-z]:[\\/]|^/")


def _ms(iso):
    if isinstance(iso, (int, float)):
        return float(iso) * 1000 if iso < 1e12 else float(iso)
    try:
        return datetime.fromisoformat(str(iso).replace("Z", "+00:00")).timestamp() * 1000
    except (AttributeError, ValueError, TypeError):
        return 0


def _yalin_damga(metin):
    yalin = re.sub(r"[\s\u200b\ufeff]+", "", str(metin or ""))
    return [len(yalin), yalin[:80]]


def _klasoru(yol):
    son = sistem.yol_sonu(yol)
    return yol[: -len(son)].rstrip("/\\") if "." in son else yol


def _guvenli_metin(deger, sinir=3000):
    if deger is None:
        return ""
    return str(deger).strip()[:sinir]


def _adim_ekle(adimlar, tur):
    if not tur or tur == "bekle":
        return adimlar
    if adimlar and adimlar[-1]["tur"] == tur:
        adimlar[-1]["adet"] += 1
        return adimlar
    return (adimlar + [{"tur": tur, "adet": 1}])[-40:]


_CLAUDE_KIMLIK = re.compile(r"^[A-Za-z0-9_-]{4,128}$")


def claude_cli_cevapla(oturum_id, cwd, metin):
    oturum_id = _guvenli_metin(oturum_id, 128)
    cwd = _guvenli_metin(cwd, 512)
    metin = _guvenli_metin(metin, 4000)
    if not _CLAUDE_KIMLIK.match(oturum_id) or not metin or not cwd or not os.path.isdir(cwd):
        return False
    yol = sistem.claude_yolu()
    if not yol:
        return False
    try:
        subprocess.Popen(
            sistem.komut_hazirla(yol, "--resume", oturum_id, "-p", metin),
            cwd=cwd,
            stdin=subprocess.DEVNULL,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            **sistem.subprocess_gizli(),
        )
        return True
    except OSError:
        return False


class Kopru:
    def __init__(self, ttl=TTL_SANIYE, alim_yolu=None):
        self.ttl = ttl
        self.alim_yolu = alim_yolu or os.path.join(sistem.uygulama_verisi(), "alimlar.json")
        self.kilit = threading.Lock()
        self._oturumlar = {}
        self._cevaplar = {}
        self._alimlar = self._alim_yukle()

    def _alim_yukle(self):
        try:
            with open(self.alim_yolu, "r", encoding="utf-8") as f:
                veri = json.load(f)
            return veri if isinstance(veri, list) else []
        except (OSError, ValueError):
            return []

    def _alim_kaydet(self):
        try:
            os.makedirs(os.path.dirname(self.alim_yolu), exist_ok=True)
            gecici = self.alim_yolu + ".yeni"
            with open(gecici, "w", encoding="utf-8") as f:
                json.dump(self._alimlar, f, ensure_ascii=False)
            os.replace(gecici, self.alim_yolu)
        except OSError:
            pass

    def olay_al(self, veri):
        if not isinstance(veri, dict):
            return False, "Invalid payload"
        kimlik = _guvenli_metin(veri.get("id") or veri.get("session_id"), 128)
        if not kimlik:
            return False, "Missing session id"
        saglayici = _guvenli_metin(veri.get("saglayici") or veri.get("provider") or "external", 32).lower()
        simdi_ms = time.time() * 1000
        zaman = _ms(veri.get("zaman") or veri.get("timestamp")) or simdi_ms
        durum = _guvenli_metin(veri.get("durum") or veri.get("status") or "calisiyor", 24).lower()
        if durum not in GECERLI_DURUMLAR:
            durum = "calisiyor"
        cwd = _guvenli_metin(veri.get("cwd") or "", 512)
        klasor = _guvenli_metin(veri.get("klasor") or veri.get("folder") or sistem.yol_sonu(cwd), 128)
        ad = _guvenli_metin(veri.get("ad") or veri.get("title") or klasor or kimlik, 120)

        with self.kilit:
            eski = self._oturumlar.get(kimlik, {})
            dosyalar = veri.get("dosyalar") or veri.get("files") or (eski.get("_analiz", {}).get("dosyalar") or [])
            if not isinstance(dosyalar, list):
                dosyalar = []
            token_ham = veri.get("token") or veri.get("tokens")
            token = eski.get("_analiz", {}).get("token") or bos_token()
            if isinstance(token_ham, dict):
                if any(k in token_ham for k in ("girdi", "cikti", "onbellek", "onbellek_yaz")):
                    token = {
                        "girdi": int(token_ham.get("girdi") or 0),
                        "cikti": int(token_ham.get("cikti") or 0),
                        "onbellek": int(token_ham.get("onbellek") or 0),
                        "onbellek_yaz": int(token_ham.get("onbellek_yaz") or 0),
                    }
                else:
                    token = token_ekle(dict(token), token_ham)

            analiz = {
                "dosyalar": list(dict.fromkeys(str(d) for d in dosyalar if d))[:50],
                "okuma_sayilari": eski.get("_analiz", {}).get("okuma_sayilari", {}),
                "ardisik_hata": int(veri.get("ardisik_hata") if veri.get("ardisik_hata") is not None else eski.get("_analiz", {}).get("ardisik_hata", 0)),
                "son_duzenleme": float(veri.get("son_duzenleme") if veri.get("son_duzenleme") is not None else eski.get("_analiz", {}).get("son_duzenleme", zaman if dosyalar else 0)),
                "son_test": float(veri.get("son_test") if veri.get("son_test") is not None else eski.get("_analiz", {}).get("son_test", 0)),
                "son_derleme": float(veri.get("son_derleme") if veri.get("son_derleme") is not None else eski.get("_analiz", {}).get("son_derleme", 0)),
                "test_basarisiz": bool(veri.get("test_basarisiz") if veri.get("test_basarisiz") is not None else eski.get("_analiz", {}).get("test_basarisiz", False)),
                "gizli": veri.get("gizli") if isinstance(veri.get("gizli"), list) else eski.get("_analiz", {}).get("gizli", []),
                "token": token,
            }
            kal = veri.get("kalite")
            if isinstance(kal, dict) and kal.get("hal") in ("pass", "warn", "fail"):
                kalite = {
                    "hal": kal["hal"],
                    "dosya_sayisi": int(kal.get("dosya_sayisi", len(analiz["dosyalar"]))),
                    "dosyalar": [sistem.yol_posix(d) for d in (kal.get("dosyalar") or analiz["dosyalar"])[:15]],
                    "test_gecti": kal.get("test_gecti"),
                    "derleme_gecti": kal.get("derleme_gecti"),
                    "gizli_bulgu": int(kal.get("gizli_bulgu", len(analiz["gizli"]))),
                    "uyarilar": list(kal.get("uyarilar") or []),
                    "oneriler": list(kal.get("oneriler") or []),
                }
            else:
                kalite = kalite_degerlendir(analiz, durum)

            arac_ham = veri.get("simdi") or veri.get("current_tool")
            simdi_is = eski.get("simdi")
            if isinstance(arac_ham, dict):
                simdi_is = {
                    "tur": _guvenli_metin(arac_ham.get("tur") or "terminal", 24),
                    "is": _guvenli_metin(arac_ham.get("is") or "", 160),
                    "zaman": _ms(arac_ham.get("zaman")) or zaman,
                    "neden": _guvenli_metin(arac_ham.get("neden") or "", 64),
                    "suruyor": bool(arac_ham.get("suruyor", durum in ("calisiyor", "arkada"))),
                }
            elif isinstance(arac_ham, str) and arac_ham.strip():
                tur_, is_ = islem(arac_ham.strip(), veri.get("tool_input") or {})
                simdi_is = {"tur": tur_ or "terminal", "is": is_ or arac_ham.strip(), "zaman": zaman, "neden": "", "suruyor": durum in ("calisiyor", "arkada")}
            elif durum not in ("calisiyor", "arkada"):
                simdi_is = None

            plan = veri.get("plan") if isinstance(veri.get("plan"), list) else eski.get("plan", [])
            adimlar = list(eski.get("adimlar") or [])
            if simdi_is and veri.get("simdi") or veri.get("current_tool"):
                adimlar = _adim_ekle(adimlar, simdi_is["tur"])

            ekran = _guvenli_metin(veri.get("ekran") or veri.get("summary") or veri.get("question") or eski.get("ekran") or "…", 500)
            sonuc = _guvenli_metin(veri.get("sonuc") or veri.get("result") or eski.get("sonuc") or "", 6000)
            istek = _guvenli_metin(veri.get("istek") or veri.get("prompt") or eski.get("istek") or "", 3000)
            bitis = zaman if durum in ("bitti", "bekliyor") else eski.get("bitis", zaman)
            gelen = list(eski.get("gelen") or [])
            satirlar = list(eski.get("satirlar") or [])
            if ekran and ekran != "…" and (not satirlar or satirlar[-1]["metin"] != ekran[:80]):
                satirlar = (satirlar + [{"kim": ad, "zaman": zaman, "metin": ekran[:80]}])[-4:]

            kayit = {
                "id": kimlik,
                "saglayici": saglayici,
                "kilitli": False,
                "dokum": kimlik,
                "ad": ad,
                "klasor": klasor,
                "cwd": cwd,
                "proje": _guvenli_metin(veri.get("proje") or klasor, 128),
                "gelen": gelen,
                "kuyruk": eski.get("kuyruk"),
                "canli": durum in ("calisiyor", "arkada", "bekliyor"),
                "durum": durum,
                "ekran": ekran,
                "simdi": simdi_is,
                "adimlar": adimlar[-14:],
                "plan": plan,
                "sekme": None,
                "arka": [],
                "istek": istek,
                "oncesi": None,
                "sonuc": sonuc,
                "beri": zaman if eski.get("durum") != durum else eski.get("beri", zaman),
                "bitis": bitis,
                "acilis": eski.get("acilis", zaman),
                "token": token_ozet(token),
                "kalite": kalite,
                "cakisma": [],
                "yanitlanabilir": True,
                "satirlar": satirlar,
                "_analiz": analiz,
                "_son_goruldu": time.time(),
            }
            self._oturumlar[kimlik] = kayit
            return True, kimlik

    def cevap_ekle(self, kimlik, metin):
        kimlik = _guvenli_metin(kimlik, 128)
        metin = _guvenli_metin(metin, 4000)
        if not kimlik or not metin:
            return False
        zaman = time.time() * 1000
        with self.kilit:
            self._cevaplar.setdefault(kimlik, []).append({"id": kimlik, "metin": metin, "zaman": zaman})
            self._cevaplar[kimlik] = self._cevaplar[kimlik][-50:]
            o = self._oturumlar.get(kimlik)
            if o is not None:
                o["kuyruk"] = {"zaman": zaman, "acik": True}
                o["_son_goruldu"] = time.time()
        return True

    def cevaplari_al(self, kimlik):
        kimlik = _guvenli_metin(kimlik, 128)
        if not kimlik:
            return []
        with self.kilit:
            cevaplar = self._cevaplar.pop(kimlik, [])
            o = self._oturumlar.get(kimlik)
            if o is not None and cevaplar:
                o["gelen"] = (o["gelen"] + [[c["zaman"], *_yalin_damga(c["metin"])] for c in cevaplar])[-8:]
                o["kuyruk"] = {"zaman": cevaplar[-1]["zaman"], "acik": False}
            return cevaplar

    def ise_al_ekle(self, saglayici, klasor, metin, baslat=True):
        saglayici = _guvenli_metin(saglayici or "external", 32).lower()
        klasor = _guvenli_metin(klasor, 512)
        metin = _guvenli_metin(metin, 4000)
        if not klasor or not metin:
            return None
        kayit = {
            "id": f"hire_{int(time.time() * 1000)}",
            "saglayici": saglayici,
            "klasor": klasor,
            "metin": metin,
            "zaman": time.time() * 1000,
            "durum": "kuyruk",
        }
        if baslat and os.path.isdir(klasor):
            if saglayici == "claude":
                yol = sistem.claude_yolu()
                if yol:
                    try:
                        p = subprocess.Popen(
                            sistem.komut_hazirla(yol, "-p", metin),
                            cwd=klasor,
                            stdin=subprocess.DEVNULL,
                            stdout=subprocess.DEVNULL,
                            stderr=subprocess.DEVNULL,
                            **sistem.subprocess_gizli(),
                        )
                        kayit["durum"] = "baslatildi"
                        kayit["pid"] = p.pid
                        return kayit
                    except OSError:
                        pass
            elif saglayici == "codex":
                codex_bin = shutil.which("codex")
                if codex_bin:
                    try:
                        p = subprocess.Popen(
                            sistem.komut_hazirla(codex_bin, "exec", metin),
                            cwd=klasor,
                            stdin=subprocess.DEVNULL,
                            stdout=subprocess.DEVNULL,
                            stderr=subprocess.DEVNULL,
                            **sistem.subprocess_gizli(),
                        )
                        kayit["durum"] = "baslatildi"
                        kayit["pid"] = p.pid
                        return kayit
                    except OSError:
                        pass
        with self.kilit:
            self._alimlar.append(kayit)
            self._alimlar = self._alimlar[-50:]
            self._alim_kaydet()
        return kayit

    def ise_al_al(self, saglayici=None, tuket=False):
        hedef = _guvenli_metin(saglayici or "", 32).lower()
        with self.kilit:
            secilen = [dict(a) for a in self._alimlar if not hedef or a.get("saglayici") == hedef]
            if tuket and secilen:
                kimler = {a["id"] for a in secilen}
                self._alimlar = [a for a in self._alimlar if a.get("id") not in kimler]
                self._alim_kaydet()
            return secilen

    def ise_al_listele(self):
        return self.ise_al_al(tuket=False)

    def saglayici_durumu(self):
        with self.kilit:
            mcp_bagli = sorted({str(v.get("saglayici")) for v in self._oturumlar.values() if v.get("saglayici")})
        return {
            "claude_cli": bool(sistem.claude_yolu()),
            "codex_cli": bool(shutil.which("codex")),
            "mcp_bagli": mcp_bagli,
        }

    def var_mi(self, kimlik):
        with self.kilit:
            return kimlik in self._oturumlar

    def oturumlar(self, simdi_s=None):
        simdi_s = time.time() if simdi_s is None else simdi_s
        sonuc = []
        with self.kilit:
            bayat = [k for k, v in self._oturumlar.items() if simdi_s - v.get("_son_goruldu", 0) > self.ttl]
            for k in bayat:
                del self._oturumlar[k]
            for v in self._oturumlar.values():
                temiz = {k: val for k, val in v.items() if not k.startswith("_")}
                temiz["satirlar"] = list(v.get("satirlar") or [])
                temiz["gelen"] = list(v.get("gelen") or [])
                temiz["cakisma"] = []
                sonuc.append(temiz)
        return sonuc


class _JsonlOturum:
    def __init__(self, yol):
        self.yol = yol
        self.konum = None
        self.sifirla()

    def sifirla(self):
        self.acik = {}
        self.adimlar = []
        self.plan = []
        self.son_is = None
        self.istek = ""
        self.sonuc = ""
        self.cwd = ""
        self.ad = ""
        self.acilis = 0
        self.son_zaman = 0
        self.bitis = 0
        self.token = bos_token()
        self.dosyalar = []
        self.okumalar = Counter()
        self.ardisik_hata = 0
        self.son_duzenleme = 0
        self.son_test = 0
        self.son_derleme = 0
        self.test_basarisiz = False
        self.gizli = []
        self.satirlar = []
        self.gelen = []
        self.bekliyor = False

    def oku(self, isle_fn):
        try:
            boy = os.path.getsize(self.yol)
            with open(self.yol, "rb") as f:
                if self.konum is None or boy < self.konum:
                    self.sifirla()
                    if boy > _CANLI_SINIR:
                        f.seek(boy - _CANLI_SINIR)
                        f.readline()
                    self.konum = f.tell()
                if boy == self.konum:
                    return
                f.seek(self.konum)
                veri = f.read(boy - self.konum)
        except OSError:
            return
        son = veri.rfind(b"\n") + 1
        self.konum += son
        for satir in veri[:son].splitlines():
            if not satir.strip():
                continue
            try:
                d = json.loads(satir)
            except (ValueError, TypeError):
                continue
            if isinstance(d, dict):
                try:
                    isle_fn(self, d)
                except (KeyError, TypeError, ValueError, AttributeError):
                    pass

    def _dosya_ekle(self, yol, zaman):
        if yol and yol not in self.dosyalar:
            self.dosyalar.append(yol)
        if yol:
            self.son_duzenleme = max(self.son_duzenleme, zaman)

    def _arac_cagri(self, cagri_id, ad, girdi, zaman):
        tur_, is_ = islem(ad, girdi)
        self.plan = plan_guncelle(self.plan, ad, girdi)
        self.acik[cagri_id] = {"id": cagri_id, "ad": ad, "tur": tur_, "is": is_, "zaman": zaman}
        if tur_:
            self.son_is = {"tur": tur_, "is": is_, "zaman": zaman, "neden": "", "suruyor": True}
            self.adimlar = _adim_ekle(self.adimlar, tur_)
        if tur_ == "kod":
            duz = duzenlenen_dosya(ad, girdi)
            for y in duz:
                self._dosya_ekle(y, zaman)
            if not duz:
                self.son_duzenleme = max(self.son_duzenleme, zaman)
            for f in gizli_tara(json.dumps(girdi, ensure_ascii=False)):
                if f not in self.gizli:
                    self.gizli.append(f)
        elif tur_ == "oku" and isinstance(girdi, dict):
            okunan = girdi.get("file_path") or girdi.get("Path") or girdi.get("path") or girdi.get("AbsolutePath")
            if okunan:
                self.okumalar[str(okunan)] += 1
        elif tur_ == "test":
            self.son_test = max(self.son_test, zaman)
            self.test_basarisiz = False
        elif tur_ == "derle":
            self.son_derleme = max(self.son_derleme, zaman)

    def _arac_sonuc(self, cagri_id, hata_mi):
        arac = self.acik.pop(cagri_id, None)
        if hata_mi:
            self.ardisik_hata += 1
            if arac and arac.get("tur") == "test":
                self.test_basarisiz = True
        else:
            self.ardisik_hata = 0

    def analiz(self):
        return {
            "dosyalar": self.dosyalar,
            "okuma_sayilari": dict(self.okumalar),
            "ardisik_hata": self.ardisik_hata,
            "son_duzenleme": self.son_duzenleme,
            "son_test": self.son_test,
            "son_derleme": self.son_derleme,
            "test_basarisiz": self.test_basarisiz,
            "gizli": self.gizli,
            "token": self.token,
        }


class CodexOkuyucu:
    def __init__(self, kok=None):
        self.kok = kok
        self.kayitlar = {}

    def _isle(self, o, d):
        zaman = _ms(d.get("timestamp")) or time.time() * 1000
        if not o.acilis:
            o.acilis = zaman
        o.son_zaman = max(o.son_zaman, zaman)
        tur = d.get("type")
        p = d.get("payload") if isinstance(d.get("payload"), dict) else {}
        if tur == "session_meta":
            o.cwd = str(p.get("cwd") or o.cwd)
            if p.get("id"):
                o.ad = o.ad or sistem.yol_sonu(o.cwd) or str(p["id"])[:16]
            return
        if tur == "event_msg":
            ptur = p.get("type")
            if ptur == "token_count":
                bilgi = p.get("info") if isinstance(p.get("info"), dict) else {}
                son_k = bilgi.get("last_token_usage")
                if isinstance(son_k, dict):
                    onbellek = son_k.get("cached_input_tokens") or 0
                    o.token = token_ekle(o.token, {**son_k, "input_tokens": max(0, (son_k.get("input_tokens") or 0) - onbellek)})
            elif ptur == "agent_message" and p.get("message"):
                metin = str(p["message"]).strip()
                if metin:
                    o.sonuc = metin[:6000]
                    o.satirlar = (o.satirlar + [{"kim": o.ad or "codex", "zaman": zaman, "metin": metin[:80]}])[-4:]
            elif ptur == "user_message" and p.get("message"):
                metin = str(p["message"]).strip()
                if metin:
                    o.istek = metin[:3000]
                    o.gelen = (o.gelen + [[zaman, *_yalin_damga(metin)]])[-8:]
                    o.bitis = 0
            elif ptur == "task_complete":
                o.bitis = zaman
                o.acik.clear()
            return
        if tur == "response_item":
            ptur = p.get("type")
            if ptur == "message":
                rol = p.get("role")
                icerik = p.get("content")
                parcalar = icerik if isinstance(icerik, list) else []
                metin = " ".join(str(c.get("text") or "") for c in parcalar if isinstance(c, dict) and c.get("type") in ("input_text", "output_text", "text")).strip()
                if rol == "user" and metin:
                    o.istek = metin[:3000]
                    o.gelen = (o.gelen + [[zaman, *_yalin_damga(metin)]])[-8:]
                elif rol == "assistant" and metin:
                    o.sonuc = metin[:6000]
                    o.bitis = zaman
                    o.satirlar = (o.satirlar + [{"kim": o.ad or "codex", "zaman": zaman, "metin": metin[:80]}])[-4:]
            elif ptur == "function_call":
                ad = str(p.get("name") or "")
                cid = str(p.get("call_id") or p.get("id") or f"{zaman}")
                girdi = p.get("arguments")
                if isinstance(girdi, str):
                    try:
                        girdi = json.loads(girdi)
                    except ValueError:
                        girdi = {"command": girdi}
                o._arac_cagri(cid, ad, girdi if isinstance(girdi, dict) else {}, zaman)
            elif ptur == "function_call_output":
                cid = str(p.get("call_id") or "")
                cikti = str(p.get("output") or "")
                hata_mi = bool(re.search(r"(?i)(?:exit code[: ]+[1-9]|traceback|error:|failed)", cikti[:400]))
                o._arac_sonuc(cid, hata_mi)

    def topla(self, komut=None, simdi=None):
        kok = self.kok if self.kok is not None else sistem.codex_oturumlari()
        if not os.path.isdir(kok):
            return []
        simdi = time.time() * 1000 if simdi is None else simdi
        adaylar = []
        for yol in glob.glob(os.path.join(kok, "**", "*.jsonl"), recursive=True):
            try:
                mt = os.stat(yol).st_mtime * 1000
            except OSError:
                continue
            if simdi - mt < YAKIN_MS:
                adaylar.append((mt, yol))
        adaylar.sort(reverse=True)
        secilen = adaylar[:20]
        gorulen = set()
        canli_surec = any("codex" in str(c).lower() for c in (komut or {}).values())
        sonuc = []
        for mt, yol in secilen:
            gorulen.add(yol)
            o = self.kayitlar.setdefault(yol, _JsonlOturum(yol))
            o.oku(self._isle)
            ham_id = os.path.splitext(os.path.basename(yol))[0]
            kimlik = "codex_" + re.sub(r"[^A-Za-z0-9_-]", "-", ham_id)[:48]
            klasor = sistem.yol_sonu(o.cwd)
            ad = o.ad or klasor or ham_id[:16]
            yeni_mi = (simdi - mt) < 45_000
            if yeni_mi and (o.acik or canli_surec):
                durum = "calisiyor"
            elif o.bitis:
                durum = "bitti"
            else:
                durum = "bosta"
            ekran = (o.sonuc or o.istek or "…").strip().replace("\n", " ")[:320]
            simdi_is = None
            if durum == "calisiyor":
                simdi_is = o.son_is or {"tur": "dusun", "is": "", "zaman": o.son_zaman or mt, "neden": "", "suruyor": True}
            sonuc.append(
                {
                    "id": kimlik,
                    "saglayici": "codex",
                    "kilitli": False,
                    "dokum": kimlik,
                    "ad": ad,
                    "klasor": klasor,
                    "cwd": o.cwd,
                    "proje": klasor,
                    "gelen": list(o.gelen),
                    "kuyruk": None,
                    "canli": durum == "calisiyor",
                    "durum": durum,
                    "ekran": ekran,
                    "simdi": simdi_is,
                    "adimlar": o.adimlar[-14:],
                    "plan": o.plan,
                    "sekme": None,
                    "arka": [],
                    "istek": o.istek,
                    "oncesi": None,
                    "sonuc": o.sonuc,
                    "beri": o.son_zaman or mt,
                    "bitis": o.bitis or mt,
                    "acilis": o.acilis or mt,
                    "token": token_ozet(o.token),
                    "kalite": kalite_degerlendir(o.analiz(), durum),
                    "cakisma": [],
                    "yanitlanabilir": False,
                    "satirlar": list(o.satirlar),
                }
            )
        for y in set(self.kayitlar) - gorulen:
            del self.kayitlar[y]
        return sonuc


_USER_REQ = re.compile(r"<USER_REQUEST>\s*(.*?)\s*</USER_REQUEST>", re.S)
_USER_META = re.compile(r"<(?:ADDITIONAL_METADATA|USER_SETTINGS_CHANGE)>.*?</(?:ADDITIONAL_METADATA|USER_SETTINGS_CHANGE)>", re.S)
_MUTLAK_YOL = re.compile(r"""([A-Za-z]:\\[^\s"'<>|]+|/(?:Users|home|workspace|repos|app|var|opt)/[^\s"'<>|]+)""")


def _coz_args(args):
    if not isinstance(args, dict):
        return {}
    sonuc = {}
    for k, v in args.items():
        if isinstance(v, str) and len(v) >= 2 and v[0] in ('"', "[", "{"):
            try:
                sonuc[k] = json.loads(v)
                continue
            except ValueError:
                pass
        sonuc[k] = v
    return sonuc


def _kullanici_istegi(metin):
    if not isinstance(metin, str):
        return ""
    m = _USER_REQ.search(metin)
    if m:
        return m.group(1).strip()
    return _USER_META.sub("", metin).strip()


class AntigravityOkuyucu:
    def __init__(self, kok=None):
        self.kok = kok
        self.kayitlar = {}

    def _cwd_cikar(self, girdi):
        if not isinstance(girdi, dict):
            return ""
        for k in ("Cwd", "cwd", "Path", "path", "AbsolutePath", "TargetFile"):
            v = girdi.get(k)
            if isinstance(v, str) and _IZINLI_YOL.match(v):
                v = v.rstrip("/\\")
                return _klasoru(v)
        cmd = girdi.get("CommandLine") or girdi.get("command") or ""
        if isinstance(cmd, str):
            m = _MUTLAK_YOL.search(cmd)
            if m:
                return _klasoru(m.group(1).rstrip("/\\.,;"))
        return ""

    def _isle(self, o, d):
        zaman = _ms(d.get("created_at") or d.get("timestamp") or d.get("time")) or time.time() * 1000
        if not o.acilis:
            o.acilis = zaman
        o.son_zaman = max(o.son_zaman, zaman)
        tur = str(d.get("type") or d.get("role") or "").lower()

        if tur == "user_input":
            metin = _kullanici_istegi(d.get("content") or "")
            if metin:
                o.istek = metin[:3000]
                o.gelen = (o.gelen + [[zaman, *_yalin_damga(metin)]])[-8:]
                o.bitis = 0
                o.bekliyor = False
            return

        if tur == "planner_response":
            if any(isinstance(d.get(k), (int, float)) for k in ("input_tokens", "output_tokens", "cache_read_tokens", "cache_read_input_tokens")):
                o.token = token_ekle(o.token, d)
            araclar = d.get("tool_calls") if isinstance(d.get("tool_calls"), list) else []
            for idx, tc in enumerate(araclar):
                if not isinstance(tc, dict) or not tc.get("name"):
                    continue
                girdi = _coz_args(tc.get("args") or tc.get("input") or {})
                cid = str(tc.get("id") or f"{d.get('step_index', zaman)}_{idx}")
                if not o.cwd:
                    o.cwd = self._cwd_cikar(girdi)
                o._arac_cagri(cid, str(tc["name"]), girdi, zaman)
            icerik = d.get("content")
            if isinstance(icerik, str) and icerik.strip() and not araclar:
                o.sonuc = icerik.strip()[:6000]
                o.bitis = zaman
                o.acik.clear()
                o.satirlar = (o.satirlar + [{"kim": o.ad or "antigravity", "zaman": zaman, "metin": o.sonuc[:80]}])[-4:]
            return

        if tur == "generic":
            kod = d.get("exit_code")
            hata_mi = isinstance(kod, int) and kod != 0
            cid = str(d.get("tool_call_id") or "")
            if not cid and o.acik:
                cid = next(iter(o.acik))
            o._arac_sonuc(cid, hata_mi)
            return

        icerik = d.get("content") or d.get("text") or (d.get("message") or {}).get("content") if isinstance(d.get("message"), dict) else (d.get("content") or d.get("text"))
        if tur in ("user", "user_message"):
            metin = icerik if isinstance(icerik, str) else " ".join(str(c.get("text") or "") for c in icerik or [] if isinstance(c, dict))
            metin = _kullanici_istegi(metin)
            if metin:
                o.istek = metin[:3000]
                o.gelen = (o.gelen + [[zaman, *_yalin_damga(metin)]])[-8:]
                o.bitis = 0
                o.bekliyor = False
            return
        if tur in ("assistant", "model", "agent"):
            if isinstance(icerik, str) and icerik.strip():
                o.sonuc = icerik.strip()[:6000]
                o.bitis = zaman
                o.satirlar = (o.satirlar + [{"kim": o.ad or "antigravity", "zaman": zaman, "metin": o.sonuc[:80]}])[-4:]
            elif isinstance(icerik, list):
                for c in icerik:
                    if not isinstance(c, dict):
                        continue
                    ct = c.get("type")
                    if ct == "text" and str(c.get("text") or "").strip():
                        o.sonuc = str(c["text"]).strip()[:6000]
                        o.bitis = zaman
                        o.satirlar = (o.satirlar + [{"kim": o.ad or "antigravity", "zaman": zaman, "metin": o.sonuc[:80]}])[-4:]
                    elif ct in ("tool_use", "tool_call"):
                        ad = str(c.get("name") or "")
                        girdi = _coz_args(c.get("input") or c.get("args") or {})
                        cid = str(c.get("id") or f"{ad}_{zaman}")
                        if not o.cwd:
                            o.cwd = self._cwd_cikar(girdi)
                        o._arac_cagri(cid, ad, girdi, zaman)
        tool_ad = d.get("tool") or d.get("tool_name") or (d.get("tool_call") or {}).get("name")
        if tool_ad:
            girdi = _coz_args(d.get("args") or d.get("input") or (d.get("tool_call") or {}).get("args") or {})
            cid = str(d.get("tool_call_id") or d.get("id") or f"{tool_ad}_{zaman}")
            if not o.cwd:
                o.cwd = self._cwd_cikar(girdi)
            o._arac_cagri(cid, str(tool_ad), girdi, zaman)
        if tur in ("tool_result", "tool_response") or d.get("tool_result") is not None:
            cid = str(d.get("tool_call_id") or d.get("tool_use_id") or "")
            hata_mi = bool(d.get("is_error") or d.get("error"))
            o._arac_sonuc(cid, hata_mi)
        if isinstance(d.get("usage"), dict):
            o.token = token_ekle(o.token, d["usage"])

    def topla(self, simdi=None):
        kok = self.kok if self.kok is not None else sistem.antigravity_beyin()
        if not os.path.isdir(kok):
            return []
        simdi = time.time() * 1000 if simdi is None else simdi
        desen = os.path.join(kok, "*", ".system_generated", "logs", "transcript.jsonl")
        adaylar = []
        for yol in glob.glob(desen):
            try:
                mt = os.stat(yol).st_mtime * 1000
            except OSError:
                continue
            if simdi - mt < YAKIN_MS:
                adaylar.append((mt, yol))
        adaylar.sort(reverse=True)
        secilen = adaylar[:15]
        gorulen = set()
        sonuc = []
        for mt, yol in secilen:
            gorulen.add(yol)
            o = self.kayitlar.setdefault(yol, _JsonlOturum(yol))
            o.oku(self._isle)
            # .../<conv_id>/.system_generated/logs/transcript.jsonl
            conv_id = os.path.basename(os.path.dirname(os.path.dirname(os.path.dirname(yol))))
            kimlik = "agy_" + re.sub(r"[^A-Za-z0-9_-]", "-", conv_id)[:48]
            klasor = sistem.yol_sonu(o.cwd)
            ad = o.ad or klasor or f"AGY {conv_id[:8]}"
            yeni_mi = (simdi - mt) < 45_000
            if yeni_mi and o.acik:
                durum = "calisiyor"
            elif o.bekliyor:
                durum = "bekliyor"
            elif o.bitis:
                durum = "bitti"
            else:
                durum = "bosta"
            ekran = (o.sonuc or o.istek or "…").strip().replace("\n", " ")[:320]
            simdi_is = None
            if durum == "calisiyor":
                simdi_is = o.son_is or {"tur": "dusun", "is": "", "zaman": o.son_zaman or mt, "neden": "", "suruyor": True}
            sonuc.append(
                {
                    "id": kimlik,
                    "saglayici": "antigravity",
                    "kilitli": False,
                    "dokum": kimlik,
                    "ad": ad,
                    "klasor": klasor,
                    "cwd": o.cwd,
                    "proje": klasor,
                    "gelen": list(o.gelen),
                    "kuyruk": None,
                    "canli": durum == "calisiyor",
                    "durum": durum,
                    "ekran": ekran,
                    "simdi": simdi_is,
                    "adimlar": o.adimlar[-14:],
                    "plan": o.plan,
                    "sekme": None,
                    "arka": [],
                    "istek": o.istek,
                    "oncesi": None,
                    "sonuc": o.sonuc,
                    "beri": o.son_zaman or mt,
                    "bitis": o.bitis or mt,
                    "acilis": o.acilis or mt,
                    "token": token_ozet(o.token),
                    "kalite": kalite_degerlendir(o.analiz(), durum),
                    "cakisma": [],
                    "yanitlanabilir": False,
                    "satirlar": list(o.satirlar),
                }
            )
        for y in set(self.kayitlar) - gorulen:
            del self.kayitlar[y]
        return sonuc
