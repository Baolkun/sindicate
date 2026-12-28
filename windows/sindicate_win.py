import argparse
import os
import shutil
import subprocess
import sys
import tempfile
import time
import webbrowser

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SUNUCU = os.path.join(KOK, "sunucu.py")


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
    if proc.poll() is not None:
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


def main():
    p = argparse.ArgumentParser(description="Launch Sindicate on Windows")
    p.add_argument("--port", type=int, default=8792)
    p.add_argument("--browser", action="store_true", help="Open in default browser instead of app window")
    args = p.parse_args()

    kwargs = {}
    if sys.platform == "win32" and hasattr(subprocess, "CREATE_NO_WINDOW"):
        kwargs["creationflags"] = subprocess.CREATE_NO_WINDOW

    proc = subprocess.Popen(
        [sys.executable, SUNUCU, "--uygulama", "--kapi", str(args.port)],
        cwd=KOK,
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=sys.stderr,
        text=True,
        encoding="utf-8",
        **kwargs,
    )
    try:
        url = proc.stdout.readline().strip() if proc.stdout else ""
        if not url.startswith("http://127.0.0.1:"):
            raise RuntimeError(f"Sindicate server did not report a local URL (got: {url!r})")
        print(f"Sindicate running at {url}", flush=True)

        if not args.browser and _pywebview_ac(url):
            return

        if not args.browser:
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
        while proc.poll() is None:
            time.sleep(0.5)
    except KeyboardInterrupt:
        pass
    finally:
        _kapat(proc)


if __name__ == "__main__":
    main()
