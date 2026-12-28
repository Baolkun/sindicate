import glob
import json
import os
import shutil
import subprocess
import sys

WINDOWS = sys.platform == "win32"
MACOS = sys.platform == "darwin"
EV = os.path.expanduser("~")
_SUNUCU_DOSYA = "server.json"


def _appdata(ad):
    if MACOS:
        return os.path.join(EV, "Library", "Application Support", ad)
    if WINDOWS:
        kok = os.environ.get("APPDATA") or os.path.join(EV, "AppData", "Roaming")
        return os.path.join(kok, ad)
    kok = os.environ.get("XDG_CONFIG_HOME") or os.path.join(EV, ".config")
    return os.path.join(kok, ad)


def uygulama_verisi(ad="Kontrol Merkezi"):
    if MACOS:
        return os.path.join(EV, "Library", "Application Support", ad)
    if WINDOWS:
        kok = os.environ.get("APPDATA") or os.path.join(EV, "AppData", "Roaming")
        return os.path.join(kok, "Sindicate" if ad == "Kontrol Merkezi" else ad)
    kok = os.environ.get("XDG_CONFIG_HOME") or os.path.join(EV, ".config")
    return os.path.join(kok, "sindicate" if ad == "Kontrol Merkezi" else ad.lower())


def claude_masaustu():
    return os.path.join(_appdata("Claude"), "claude-code-sessions")


def obsidian_ayari():
    return os.path.join(_appdata("obsidian"), "obsidian.json")


def codex_oturumlari():
    kok = os.environ.get("CODEX_HOME") or os.path.join(EV, ".codex")
    return os.path.join(kok, "sessions")


def antigravity_beyin():
    kok = os.environ.get("ANTIGRAVITY_HOME") or os.path.join(EV, ".gemini", "antigravity")
    return os.path.join(kok, "brain")


def sunucu_bilgi_yolu():
    return os.path.join(uygulama_verisi(), _SUNUCU_DOSYA)


def sunucu_bilgi_yaz(url, anahtar, yol=None):
    hedef = yol or sunucu_bilgi_yolu()
    os.makedirs(os.path.dirname(hedef), exist_ok=True)
    gecici = hedef + ".yeni"
    veri = {"url": url.rstrip("/"), "key": anahtar, "pid": os.getpid()}
    with open(gecici, "w", encoding="utf-8") as f:
        json.dump(veri, f, ensure_ascii=False)
    if not WINDOWS:
        try:
            os.chmod(gecici, 0o600)
        except OSError:
            pass
    os.replace(gecici, hedef)
    return hedef


def sunucu_bilgi_sil(yol=None):
    hedef = yol or sunucu_bilgi_yolu()
    try:
        with open(hedef, "r", encoding="utf-8") as f:
            veri = json.load(f)
        if veri.get("pid") == os.getpid():
            os.remove(hedef)
    except (OSError, ValueError, AttributeError):
        pass


def yol_sonu(yol):
    return yol_posix(yol).rstrip("/").rsplit("/", 1)[-1]


def yol_posix(yol):
    return str(yol or "").replace("\\", "/")


def calisma_dizini():
    return EV if os.path.isdir(EV) else os.getcwd()


def subprocess_gizli():
    if WINDOWS and hasattr(subprocess, "CREATE_NO_WINDOW"):
        return {"creationflags": subprocess.CREATE_NO_WINDOW}
    return {}


def komut_hazirla(yol, *args):
    if WINDOWS and str(yol).lower().endswith((".cmd", ".bat")):
        return ["cmd", "/c", yol, *args]
    return [yol, *args]


def claude_yolu():
    yerler = []
    if MACOS:
        yerler.extend(
            os.path.join(EV, "Library/Application Support/Claude/claude-code*", *ara, "claude.app/Contents/MacOS/claude")
            for ara in (["*"], ["*", "*"])
        )
        kurulu = [os.path.join(EV, ".local/bin/claude"), "/opt/homebrew/bin/claude", "/usr/local/bin/claude"]
    elif WINDOWS:
        yerel = os.environ.get("LOCALAPPDATA") or os.path.join(EV, "AppData", "Local")
        dolasmali = os.environ.get("APPDATA") or os.path.join(EV, "AppData", "Roaming")
        yerler.extend(
            os.path.join(yerel, "AnthropicClaude", *ara, "claude.exe")
            for ara in (["*"], ["*", "*"])
        )
        kurulu = [
            os.path.join(dolasmali, "npm", "claude.cmd"),
            os.path.join(EV, ".local", "bin", "claude.exe"),
            os.path.join(yerel, "Programs", "claude", "claude.exe"),
        ]
    else:
        kurulu = [os.path.join(EV, ".local/bin/claude"), "/usr/local/bin/claude", "/usr/bin/claude"]

    bulunan = max((y for k in yerler for y in glob.glob(k) if os.path.isfile(y) and os.access(y, os.X_OK)), key=os.path.getmtime, default=None)
    if bulunan:
        return bulunan
    for y in kurulu:
        if os.path.isfile(y) and (WINDOWS or os.access(y, os.X_OK)):
            return y
    return shutil.which("claude")


def codex_yolu():
    if WINDOWS:
        kurulu = [os.path.join(os.environ.get("APPDATA") or os.path.join(EV, "AppData", "Roaming"), "npm", "codex.cmd")]
    else:
        kurulu = ["/opt/homebrew/bin/codex", "/usr/local/bin/codex", os.path.join(EV, ".local/bin/codex")]
    return shutil.which("codex") or next((y for y in kurulu if os.path.isfile(y) and os.access(y, os.X_OK)), None)


def _surec_listesi_posix():
    ps_bin = "/bin/ps" if os.path.exists("/bin/ps") else (shutil.which("ps") or "ps")
    try:
        cikti = subprocess.run(
            [ps_bin, "-axo", "pid=,ppid=,command="],
            capture_output=True,
            text=True,
            errors="replace",
            timeout=5,
        ).stdout
    except (OSError, subprocess.SubprocessError):
        return {}, {}, {}
    komut, cocuk, kabuk = {}, {}, {}
    for satir in cikti.splitlines():
        p = satir.split(None, 2)
        if len(p) < 3:
            continue
        try:
            pid, ppid = int(p[0]), int(p[1])
        except ValueError:
            continue
        komut[pid] = p[2]
        cocuk.setdefault(ppid, []).append(pid)
        if "/shell-snapshots/" in p[2]:
            kabuk.setdefault(ppid, []).append(pid)
    return komut, cocuk, kabuk


def _surec_listesi_windows():
    ps_komut = (
        "Get-CimInstance Win32_Process | "
        "Select-Object ProcessId,ParentProcessId,CommandLine | "
        "ConvertTo-Json -Compress"
    )
    try:
        r = subprocess.run(
            ["powershell", "-NoProfile", "-NonInteractive", "-Command", ps_komut],
            capture_output=True,
            text=True,
            errors="replace",
            timeout=5,
            **subprocess_gizli(),
        )
        ham = (r.stdout or "").strip()
        if not ham:
            return {}, {}, {}
        veri = json.loads(ham)
        if isinstance(veri, dict):
            veri = [veri]
    except (OSError, ValueError, subprocess.SubprocessError):
        return {}, {}, {}
    komut, cocuk, kabuk = {}, {}, {}
    kabuk_adlari = ("powershell.exe", "pwsh.exe", "cmd.exe", "bash.exe", "sh.exe")
    for s in veri if isinstance(veri, list) else []:
        if not isinstance(s, dict):
            continue
        try:
            pid = int(s.get("ProcessId") or 0)
            ppid = int(s.get("ParentProcessId") or 0)
        except (TypeError, ValueError):
            continue
        if not pid:
            continue
        cmd = str(s.get("CommandLine") or "")
        komut[pid] = cmd
        cocuk.setdefault(ppid, []).append(pid)
        kucuk = cmd.lower()
        if any(ad in kucuk for ad in kabuk_adlari):
            kabuk.setdefault(ppid, []).append(pid)
    return komut, cocuk, kabuk


def surec_listesi():
    return _surec_listesi_windows() if WINDOWS else _surec_listesi_posix()
