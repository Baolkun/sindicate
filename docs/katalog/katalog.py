import argparse
import json
import os
import re
import sys
import threading
import time
import webbrowser

BURA = os.path.dirname(os.path.abspath(__file__))
KOK = os.path.dirname(os.path.dirname(BURA))
sys.path.insert(0, KOK)

import sunucu

NOTLAR = os.path.join(BURA, "notlar.json")
KOPYA = os.path.join(KOK, ".claude/worktrees/cila")
DURUMLAR = ("bakilmadi", "duzelt", "tamam")
KILIT = threading.Lock()


def notlari_oku():
    if not os.path.exists(NOTLAR):
        return {}
    with open(NOTLAR) as f:
        return json.load(f)


def not_uygun(n):
    return (
        isinstance(n, dict)
        and isinstance(n.get("id"), str)
        and re.fullmatch(r"[\w-]{1,40}/[\w-]{1,60}", n["id"])
        and isinstance(n.get("ad"), str)
        and len(n["ad"]) <= 120
        and n.get("durum") in DURUMLAR
        and isinstance(n.get("metin"), str)
        and len(n["metin"]) <= 4000
    )


def not_yaz(n):
    with KILIT:
        hepsi = notlari_oku()
        hepsi[n["id"]] = {"ad": n["ad"], "durum": n["durum"], "metin": n["metin"], "zaman": int(time.time())}
        sunucu.yaz_json(NOTLAR, hepsi)


def dosya_bul(yol):
    if yol in ("/", "/eksik.js"):
        return os.path.join(BURA, yol[1:] or "index.html")
    parca = yol.split("/", 2)
    kok = {"canli": os.path.join(KOK, "web"), "yeni": os.path.join(KOPYA, "web")}.get(parca[1])
    if not kok or len(parca) < 3:
        return None
    kok = os.path.realpath(kok)
    dosya = os.path.realpath(os.path.join(kok, parca[2]))
    return dosya if dosya.startswith(kok + os.sep) and os.path.isfile(dosya) else None


class Istek(sunucu.Istek):
    def json_ver(self, veri):
        self.ver(json.dumps(veri, ensure_ascii=False).encode(), "application/json")

    def do_GET(self):
        if self.yabanci():
            return self.send_error(403)
        yol = self.path.split("?")[0]
        if yol == "/notlar":
            if self.headers.get("X-Kontrol") != "1":
                return self.send_error(403)
            try:
                return self.json_ver({"notlar": notlari_oku(), "kopya": os.path.isdir(os.path.join(KOPYA, "web")), "kopyaYolu": os.path.relpath(KOPYA, KOK)})
            except (OSError, ValueError):
                return self.send_error(500)
        dosya = dosya_bul(yol)
        tip = dosya and sunucu.TIPLER.get(os.path.splitext(dosya)[1])
        if not tip:
            return self.send_error(404)
        with open(dosya, "rb") as f:
            self.ver(f.read(), tip)

    def do_POST(self):
        if self.yabanci() or self.headers.get("X-Kontrol") != "1":
            return self.send_error(403)
        if self.path != "/notlar":
            return self.send_error(404)
        try:
            n = json.loads(self.rfile.read(min(int(self.headers.get("Content-Length") or 0), 64 << 10)))
        except ValueError:
            return self.send_error(400)
        if not not_uygun(n):
            return self.send_error(400)
        try:
            not_yaz(n)
        except (OSError, ValueError):
            return self.send_error(500)
        self.json_ver({})


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--kapi", type=int, default=8788)
    p.add_argument("--kopya", default=KOPYA)
    p.add_argument("--sessiz", action="store_true")
    a = p.parse_args()
    KOPYA = os.path.abspath(a.kopya)
    adres = f"http://127.0.0.1:{a.kapi}/"
    try:
        s = sunucu.Sunucu(("127.0.0.1", a.kapi), Istek)
    except OSError:
        s = None
    if not a.sessiz:
        webbrowser.open(adres)
    if not s:
        sys.exit(f"{adres} zaten dolu, büyük ihtimalle katalog açık.")
    s.daemon_threads = True
    print(f"Asset kataloğu: {adres}\nKapatmak için bu pencereyi kapat.", flush=True)
    s.serve_forever()
