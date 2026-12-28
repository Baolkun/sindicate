import json
import os
import re
import threading
import time
from urllib.parse import unquote

import sistem

EV = sistem.EV
OBSIDIAN = sistem.obsidian_ayari()
EN_COK = 4000
OKU = 256 << 10
BULUTTA = 0x40000000
RENKLER = ["#3b82f6", "#10b981", "#f59e0b", "#a855f7", "#ff6b93", "#40f0e0", "#90f040", "#ff8a3c"]
WIKI = re.compile(r"!?\[\[([^\]\[|#^]+)[^\]\[]*\]\]")
MD = re.compile(r"\]\(<?([^)<>]+?\.md)(?:#[^)<>]*)?>?\)", re.I)
ON = re.compile(r"\A\s*(?:[^\n]{0,200}\n){0,3}?---\n.*?\n---\n", re.S)
KARMA = re.compile(r"^[0-9a-f-]{16,}$", re.I)
KOD = re.compile(r"^(```|~~~).*?^\1|`[^`\n]+`", re.S | re.M)


def kasa_bul(ayar=OBSIDIAN):
    try:
        with open(ayar, "rb") as f:
            kasalar = json.load(f)["vaults"].values()
        return max(kasalar, key=lambda k: (bool(k.get("open")), k.get("ts") or 0))["path"]
    except (OSError, ValueError, KeyError, TypeError, AttributeError):
        return None


def baglari(metin):
    metin = KOD.sub(" ", metin)
    return [m.strip() for m in WIKI.findall(metin)], [unquote(m.strip()) for m in MD.findall(metin) if "://" not in m]


def basligi(yol, metin):
    ad = os.path.basename(yol)[:-3]
    if not KARMA.match(ad):
        return ad
    satirlar = (re.sub(r"^#+\s*|[*`_]{1,3}|\[\[|\]\]", "", s).strip() for s in ON.sub("", metin, count=1).splitlines())
    return next((s[:90] for s in satirlar if s and s != "---"), ad)


class Notlar:
    def __init__(self, kasa=None):
        self.sabit = kasa
        self.kasa = None
        self.kap = {}
        self.kilit = threading.Lock()
        self.son = (0, None)

    def tara(self):
        l = []
        hatalar = []
        for kok, klasorler, dosyalar in os.walk(self.kasa, onerror=hatalar.append):
            klasorler[:] = [k for k in klasorler if not k.startswith(".") and k != "node_modules"]
            for d in dosyalar:
                if d.lower().endswith(".md") and not d.startswith("."):
                    yol = os.path.join(kok, d)
                    try:
                        s = os.stat(yol, follow_symlinks=False)
                    except OSError:
                        continue
                    l.append((os.path.relpath(yol, self.kasa).replace("\\", "/"), s))
        if not l and any(isinstance(h, PermissionError) for h in hatalar):
            raise PermissionError
        l.sort(key=lambda n: -n[1].st_mtime)
        return l

    def bag(self, yol, s):
        eski = self.kap.get(yol)
        if eski and eski[0] == (s.st_mtime_ns, s.st_size):
            return eski[1]
        b = ([], [], os.path.basename(yol)[:-3])
        if getattr(s, "st_flags", 0) & BULUTTA:
            return b
        try:
            with open(os.path.join(self.kasa, *yol.split("/")), "rb") as f:
                metin = f.read(OKU).decode("utf-8", "replace")
                b = (*baglari(metin), basligi(yol, metin))
        except OSError:
            return b
        self.kap[yol] = ((s.st_mtime_ns, s.st_size), b)
        return b

    def renkler(self, gruplar):
        try:
            with open(os.path.join(self.kasa, ".obsidian/graph.json"), "rb") as f:
                kurallar = [(k["query"][5:].strip().strip('"'), "#%06x" % (k["color"]["rgb"] & 0xFFFFFF)) for k in json.load(f)["colorGroups"] if k["query"].startswith("path:")]
        except (OSError, ValueError, KeyError, TypeError, AttributeError):
            kurallar = []
        d = {g: next((r for ad, r in kurallar if ad and g and ad.rstrip("/").lower() == g.lower()), None) for g in gruplar}
        bos = [r for r in RENKLER if r not in d.values()] or RENKLER
        i = 0
        for g in gruplar:
            if not d[g]:
                d[g] = bos[i % len(bos)]
                i += 1
        return d

    def topla(self):
        self.kasa = self.sabit or kasa_bul()
        if not self.kasa or not os.path.isdir(self.kasa):
            return {"hal": "yok"}
        try:
            hepsi = self.tara()
        except PermissionError:
            return {"hal": "izin"}
        l = hepsi[:EN_COK]
        yerler = {y[:-3].lower(): i for i, (y, _) in enumerate(l)}
        adlar = {}
        for i, (y, _) in enumerate(l):
            adlar.setdefault(os.path.basename(y)[:-3].lower(), i)
        baglar = set()
        basliklar = []
        for i, (y, s) in enumerate(l):
            wiki, md, ad = self.bag(y, s)
            basliklar.append(ad)
            for hedef in wiki:
                a = os.path.normpath(hedef).replace("\\", "/").lower()
                a = a[:-3] if a.endswith(".md") else a
                j = yerler.get(a, adlar.get(os.path.basename(a)))
                if j is not None and j != i:
                    baglar.add((min(i, j), max(i, j)))
            for hedef in md:
                a = os.path.normpath(os.path.join(os.path.dirname(y), hedef)).replace("\\", "/")[:-3].lower()
                j = yerler.get(a, yerler.get(os.path.normpath(hedef).replace("\\", "/")[:-3].lower()))
                if j is not None and j != i:
                    baglar.add((min(i, j), max(i, j)))
        self.kap = {y: self.kap[y] for y, _ in l if y in self.kap}
        say = {}
        for y, _ in l:
            g = y.split("/")[0] if "/" in y else ""
            say[g] = say.get(g, 0) + 1
        gruplar = sorted(say, key=lambda g: (-say[g], g))
        renk = self.renkler(gruplar)
        sira = {g: i for i, g in enumerate(gruplar)}
        return {
            "hal": "tamam",
            "kasa": os.path.basename(os.path.normpath(self.kasa)),
            "toplam": len(hepsi),
            "gruplar": [{"ad": g, "renk": renk[g], "n": say[g]} for g in gruplar],
            "notlar": [[y, sira[y.split("/")[0] if "/" in y else ""], int(s.st_mtime * 1000), ad] for (y, s), ad in zip(l, basliklar)],
            "baglar": sorted(baglar),
        }

    def ver(self):
        with self.kilit:
            if time.monotonic() - self.son[0] > 10 or not self.son[1]:
                self.son = (time.monotonic(), self.topla())
            return self.son[1]

    def oku(self, yol):
        yol = str(yol or "").replace("\\", "/")
        v = self.ver()
        if v["hal"] != "tamam" or not any(n[0] == yol for n in v["notlar"]):
            return None
        tam = os.path.realpath(os.path.join(self.kasa, *yol.split("/")))
        if not tam.startswith(os.path.realpath(self.kasa) + os.sep):
            return None
        try:
            with open(tam, "rb") as f:
                return f.read(OKU).decode("utf-8", "replace")
        except OSError:
            return None
