import glob
import json
import os
import subprocess
import threading
import time

import sistem

EV = sistem.EV
YERLER = [os.path.join(EV, "Library/Application Support/Claude/claude-code*", *ara, "claude.app/Contents/MacOS/claude") for ara in (["*"], ["*", "*"])]
KURULU = [os.path.join(EV, ".local/bin/claude"), "/opt/homebrew/bin/claude", "/usr/local/bin/claude"]
SORU = ["-p", "/usage", "--output-format", "stream-json", "--verbose", "--no-session-persistence", "--safe-mode", "--strict-mcp-config", "--tools", ""]
IZ = " ".join(SORU[:5])
ARALIK = 180
GIRIS_SURESI = 300


def claude_bul():
    return sistem.claude_yolu()


def ortam():
    return {k: v for k, v in os.environ.items() if not k.startswith("CLAUDE")}


def satirlar(cikti):
    for s in cikti.splitlines():
        try:
            rapor = json.loads(s).get("usage_report")
        except (ValueError, AttributeError):
            continue
        if isinstance(rapor, dict):
            sinirlar = (rapor.get("rate_limits") or {}).get("limits")
            if sinirlar is None:
                return None
            return [{"tur": str(l["kind"]), "grup": str(l.get("group") or ""), "yuzde": max(0, min(100, l["percent"])), "biter": l.get("resets_at"), "model": next((v["display_name"] for v in (l.get("scope") or {}).values() if isinstance(v, dict) and v.get("display_name")), "")} for l in sinirlar if isinstance(l.get("percent"), (int, float)) and l.get("kind")]
    raise LookupError


class Limit:
    def __init__(self, bul=claude_bul):
        self.bul = bul
        self.kilit = threading.Lock()
        self.veri = None
        self.son = 0
        self.giris = None

    def calistir(self, yol, *a):
        return subprocess.run(
            sistem.komut_hazirla(yol, *a),
            stdin=subprocess.DEVNULL,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            timeout=30,
            env=ortam(),
            cwd=sistem.calisma_dizini(),
            **sistem.subprocess_gizli(),
        ).stdout.decode("utf-8", "replace")

    def sor(self):
        yol = self.bul()
        if not yol:
            return {"hal": "yok"}
        try:
            l = satirlar(self.calistir(yol, *SORU))
            return {"hal": "hata"} if l is None else {"hal": "tamam" if l else "plan", "limitler": l, "zaman": time.time() * 1000}
        except LookupError:
            pass
        except (OSError, subprocess.SubprocessError, TypeError, AttributeError):
            return {"hal": "hata"}
        try:
            return {"hal": "plan" if json.loads(self.calistir(yol, "auth", "status")).get("loggedIn") else "giris"}
        except (OSError, subprocess.SubprocessError, ValueError, AttributeError):
            return {"hal": "hata"}

    def ver(self):
        with self.kilit:
            if self.giris and self.giris.poll() is not None:
                self.giris, self.son = None, 0
            if time.time() - self.son > ARALIK:
                yeni = self.sor()
                if not (yeni["hal"] == "hata" and self.veri and self.veri["hal"] == "tamam"):
                    self.veri = yeni
                self.son = time.time()
            return {**self.veri, "bekliyor": bool(self.giris)}

    def gir(self):
        with self.kilit:
            if self.giris and self.giris.poll() is None:
                return True
            yol = self.bul()
            if not yol:
                return False
            try:
                self.giris = subprocess.Popen(
                    sistem.komut_hazirla(yol, "auth", "login", "--claudeai"),
                    stdin=subprocess.DEVNULL,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                    env=ortam(),
                    cwd=sistem.calisma_dizini(),
                    **sistem.subprocess_gizli(),
                )
            except OSError:
                return False
            t = threading.Timer(GIRIS_SURESI, self.giris.kill)
            t.daemon = True
            t.start()
            return True

    def birak(self):
        if self.giris:
            self.giris.kill()
