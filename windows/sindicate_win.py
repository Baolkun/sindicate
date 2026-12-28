import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request
import webbrowser

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if KOK not in sys.path:
    sys.path.insert(0, KOK)

import sistem

SUNUCU = os.path.join(KOK, "sunucu.py")


def _surec_canli(pid):
    if not isinstance(pid, int) or pid <= 0:
        return False
    if sys.platform == "win32":
        try:
            import ctypes
            PROCESS_QUERY_LIMITED_INFORMATION = 0x1000
            handle = ctypes.windll.kernel32.OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, False, pid)
            if not handle:
                return False
            kod = ctypes.c_ulong()
            ok = ctypes.windll.kernel32.GetExitCodeProcess(handle, ctypes.byref(kod))
            ctypes.windll.kernel32.CloseHandle(handle)
            return bool(ok and kod.value == 259)  # STILL_ACTIVE
        except Exception:
            return False
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False


def _mevcut_ornek():
    try:
        with open(sistem.sunucu_bilgi_yolu(), "r", encoding="utf-8") as f:
            v = json.load(f)
        if _surec_canli(v.get("pid")) and str(v.get("url") or "").startswith("http://127.0.0.1:") and v.get("key"):
            return f"{v['url'].rstrip('/')}/?k={v['key']}", v["url"].rstrip("/"), v["key"]
    except (OSError, ValueError, AttributeError):
        pass
    return None, "", ""


def _bildirim_gonder(baslik, mesaj):
    if sys.platform != "win32":
        return
    b = str(baslik or "Sindicate").replace("'", "''")[:80]
    m = str(mesaj or "").replace("'", "''")[:180]
    ps = (
        "Add-Type -AssemblyName System.Windows.Forms; "
        "$n = New-Object System.Windows.Forms.NotifyIcon; "
        "$n.Icon = [System.Drawing.SystemIcons]::Information; "
        "$n.Visible = $true; "
        f"$n.ShowBalloonTip(4000, '{b}', '{m}', [System.Windows.Forms.ToolTipIcon]::Info); "
        "Start-Sleep -Milliseconds 4200; "
        "$n.Dispose()"
    )
    try:
        subprocess.Popen(
            ["powershell", "-NoProfile", "-WindowStyle", "Hidden", "-Command", ps],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            **sistem.subprocess_gizli(),
        )
    except OSError:
        pass


def _bildirim_izleyici(base_url, anahtar, dur):
    gorulen = set()
    ilk = True
    while not dur.is_set():
        req = urllib.request.Request(f"{base_url}/durum", headers={"X-Kontrol": anahtar})
        try:
            with urllib.request.urlopen(req, timeout=4) as r:
                veri = json.loads(r.read().decode("utf-8", "replace"))
            for o in veri.get("oturumlar") or []:
                oid = o.get("id")
                ad = o.get("ad") or oid
                durum = o.get("durum")
                kal_hal = (o.get("kalite") or {}).get("hal")
                cak = len(o.get("cakisma") or [])
                anahtarlar = []
                if durum == "bekliyor":
                    anahtarlar.append((f"{oid}:bekliyor:{o.get('ekran', '')[:40]}", f"{ad} needs your input", o.get("ekran", "")))
                elif durum == "bitti":
                    anahtarlar.append((f"{oid}:bitti:{o.get('bitis', 0)}", f"{ad} finished", o.get("ekran", "")))
                if kal_hal == "fail":
                    uyari = ((o.get("kalite") or {}).get("uyarilar") or ["Quality gate failed"])[0]
                    anahtarlar.append((f"{oid}:fail:{uyari}", f"Quality gate FAIL: {ad}", uyari))
                if cak:
                    anahtarlar.append((f"{oid}:cakisma:{cak}", f"File collision: {ad}", f"Colliding with {cak} active session(s)."))
                for key, baslik, mesaj in anahtarlar:
                    if key not in gorulen:
                        gorulen.add(key)
                        if not ilk:
                            _bildirim_gonder(baslik, mesaj)
            ilk = False
        except (OSError, ValueError, urllib.error.HTTPError):
            pass
        dur.wait(5)


def _tarayici_bul():
    adaylar = [
        shutil.which("msedge"),
        shutil.which("chrome"),
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    ]
    for a in adaylar:
        if a and os.path.isfile(a):
            return a
    return None


def _pywebview_ac(url):
    try:
        import webview  # type: ignore
    except ImportError:
        return False
    webview.create_window("Sindicate", url, width=1440, height=900, min_size=(1100, 692), background_color="#08060f")
    webview.start()
    return True


def _kapat(proc):
    if proc is None or proc.poll() is not None:
        return
    try:
        if proc.stdin:
            proc.stdin.close()
    except OSError:
        pass
    try:
        proc.wait(timeout=3)
    except subprocess.TimeoutExpired:
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except subprocess.TimeoutExpired:
            proc.kill()


def _pencere_ac(url, browser_only=False):
    if not browser_only and _pywebview_ac(url):
        return
    if not browser_only:
        tarayici = _tarayici_bul()
        if tarayici:
            profil = tempfile.mkdtemp(prefix="sindicate-profile-")
            try:
                pencere = subprocess.Popen(
                    [tarayici, f"--app={url}", "--window-size=1440,900", f"--user-data-dir={profil}", "--no-first-run"],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
                pencere.wait()
                return
            finally:
                shutil.rmtree(profil, ignore_errors=True)
    webbrowser.open(url)
    print("Press Ctrl+C to stop Sindicate.", flush=True)
    while True:
        time.sleep(0.5)


def main():
    p = argparse.ArgumentParser(description="Launch Sindicate on Windows")
    p.add_argument("--port", type=int, default=8792)
    p.add_argument("--browser", action="store_true", help="Open in default browser instead of app window")
    p.add_argument("--new-instance", action="store_true", help="Start a new server even if one is already running")
    p.add_argument("--no-notify", action="store_true", help="Disable Windows desktop notifications")
    args = p.parse_args()

    if not args.new_instance:
        mevcut_url, _, _ = _mevcut_ornek()
        if mevcut_url:
            print(f"Reusing running Sindicate instance at {mevcut_url}", flush=True)
            try:
                _pencere_ac(mevcut_url, args.browser)
            except KeyboardInterrupt:
                pass
            return

    proc = subprocess.Popen(
        [sys.executable, SUNUCU, "--uygulama", "--kapi", str(args.port)],
        cwd=KOK,
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=sys.stderr,
        text=True,
        encoding="utf-8",
        **sistem.subprocess_gizli(),
    )
    dur = threading.Event()
    try:
        url = proc.stdout.readline().strip() if proc.stdout else ""
        if not url.startswith("http://127.0.0.1:"):
            raise RuntimeError(f"Sindicate server did not report a local URL (got: {url!r})")
        print(f"Sindicate running at {url}", flush=True)

        if not args.no_notify and sys.platform == "win32" and "?k=" in url:
            base_url, anahtar = url.split("/?k=", 1)
            t = threading.Thread(target=_bildirim_izleyici, args=(base_url, anahtar, dur), daemon=True)
            t.start()

        _pencere_ac(url, args.browser)
    except KeyboardInterrupt:
        pass
    finally:
        dur.set()
        _kapat(proc)


if __name__ == "__main__":
    main()
