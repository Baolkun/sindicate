import argparse
import json
import os
import sys
import urllib.error
import urllib.request

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if KOK not in sys.path:
    sys.path.insert(0, KOK)

sys.dont_write_bytecode = True
import kalite
import sistem


def _cakisma_sor(cwd):
    url = os.environ.get("SINDICATE_URL", "").strip().rstrip("/")
    anahtar = os.environ.get("SINDICATE_KEY", "").strip()
    if not (url and anahtar):
        try:
            with open(sistem.sunucu_bilgi_yolu(), "r", encoding="utf-8") as f:
                v = json.load(f)
            url = str(v.get("url") or "").rstrip("/")
            anahtar = str(v.get("key") or "")
        except (OSError, ValueError, AttributeError):
            return []
    if not (url and anahtar):
        return []
    req = urllib.request.Request(f"{url}/durum", headers={"X-Kontrol": anahtar})
    try:
        with urllib.request.urlopen(req, timeout=3) as r:
            veri = json.loads(r.read().decode("utf-8", "replace"))
    except (OSError, ValueError, urllib.error.HTTPError):
        return []
    hedef = sistem.yol_sonu(cwd).lower()
    cakisanlar = []
    for o in (veri.get("oturumlar") or []):
        if o.get("durum") in ("calisiyor", "arkada") and sistem.yol_sonu(o.get("cwd") or o.get("klasor") or "").lower() == hedef:
            cakisanlar.append(f"{o.get('ad')} ({o.get('saglayici', 'claude')})")
    return cakisanlar


def _ozet_yaz(rapor, cakisanlar):
    etiket = rapor["hal"].upper()
    print(f"[Sindicate Quality Gate] {etiket} ({len(rapor['dosyalar'])} files, +{rapor['satir_eklenen']}/-{rapor['satir_silinen']})")
    for b in rapor.get("bulgular") or []:
        print(f"  - {b}")
    if cakisanlar:
        print(f"  - Active sessions in same workspace: {', '.join(cakisanlar)}")


def main():
    p = argparse.ArgumentParser(description="Sindicate deterministic quality gate hook")
    p.add_argument("--cwd", default=".")
    p.add_argument("--command", default=None)
    p.add_argument("--strict", action="store_true", help="Exit non-zero on WARN as well as FAIL")
    p.add_argument("--json", action="store_true", help="Output JSON report")
    p.add_argument("--check-collisions", action="store_true", help="Warn if another active session shares the workspace")
    p.add_argument("--claude-stop-hook", action="store_true", help="Run in Claude Code Stop hook JSON mode")
    p.add_argument("--run-checks", action="store_true", help="Also run the .sindicate.json checks in Claude Code Stop hook mode")
    args = p.parse_args()

    cwd = args.cwd
    if args.claude_stop_hook:
        ham = sys.stdin.read().strip()
        if ham:
            try:
                veri = json.loads(ham)
            except ValueError:
                veri = None
            if isinstance(veri, dict):
                if veri.get("stop_hook_active"):
                    return 0
                cwd = str(veri.get("cwd") or cwd)

    rapor = kalite.calisma_alani_denetle(cwd, args.command, onay=not args.claude_stop_hook or args.run_checks or ())
    cakisanlar = _cakisma_sor(cwd) if args.check_collisions else []
    engelle = rapor["hal"] == "fail" or (args.strict and rapor["hal"] == "warn")

    if args.claude_stop_hook:
        if engelle:
            neden = "; ".join(rapor.get("bulgular") or ["Quality gate failed."])
            print(json.dumps({"decision": "block", "reason": f"Sindicate quality gate ({rapor['hal'].upper()}): {neden}"}, ensure_ascii=False))
        return 0

    if args.json:
        cikti = {**rapor, "cakisanlar": cakisanlar}
        print(json.dumps(cikti, ensure_ascii=False, indent=2))
    else:
        _ozet_yaz(rapor, cakisanlar)
    return 1 if engelle else 0


if __name__ == "__main__":
    sys.exit(main())
