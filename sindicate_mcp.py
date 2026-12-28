import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

sys.dont_write_bytecode = True
import kalite
import sistem

SUNUCU_SURUM = "1.9.0"
PROTOKOL_SURUM = "2024-11-05"


def _baglanti():
    url = os.environ.get("SINDICATE_URL", "").strip().rstrip("/")
    anahtar = os.environ.get("SINDICATE_KEY", "").strip()
    if url and anahtar:
        return url, anahtar
    try:
        with open(sistem.sunucu_bilgi_yolu(), "r", encoding="utf-8") as f:
            v = json.load(f)
        return str(v.get("url") or "").rstrip("/"), str(v.get("key") or "")
    except (OSError, ValueError, AttributeError):
        return "", ""


def _istek(yol, govde=None, timeout=5):
    url, anahtar = _baglanti()
    if not url or not anahtar:
        return None, "Sindicate server is not running (no connection info found)."
    tam = url + yol
    headers = {"X-Kontrol": anahtar}
    data = None
    if govde is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(govde, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(tam, data=data, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read().decode("utf-8", "replace")), None
    except urllib.error.HTTPError as e:
        e.close()
        return None, f"HTTP {e.code}"
    except (OSError, ValueError) as e:
        return None, str(e)


ARACLAR = [
    {
        "name": "sindicate_report_status",
        "description": "Report live agent session status, active tool, edited files, token usage, and quality summary to Sindicate.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "id": {"type": "string", "description": "Unique session ID."},
                "provider": {"type": "string", "description": "Agent name, e.g. antigravity, codex, claude."},
                "title": {"type": "string", "description": "Short human-readable session title."},
                "cwd": {"type": "string", "description": "Workspace directory path."},
                "status": {"type": "string", "enum": ["calisiyor", "arkada", "bekliyor", "bitti", "bosta"]},
                "summary": {"type": "string", "description": "Concise current status or last message."},
                "current_tool": {"type": "string", "description": "Current tool name being executed."},
                "files": {"type": "array", "items": {"type": "string"}, "description": "Files edited in this turn."},
                "tokens": {"type": "object", "description": "Optional token usage counts."},
            },
            "required": ["id", "provider"],
        },
    },
    {
        "name": "sindicate_ask_user",
        "description": "Send a question to the user in Sindicate's queue and optionally wait for a reply.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "id": {"type": "string"},
                "provider": {"type": "string"},
                "title": {"type": "string"},
                "cwd": {"type": "string"},
                "question": {"type": "string"},
                "wait_seconds": {"type": "number", "description": "Seconds to wait for user reply (0 to return immediately)."},
            },
            "required": ["id", "provider", "question"],
        },
    },
    {
        "name": "sindicate_get_replies",
        "description": "Retrieve and drain pending replies sent by the user from Sindicate for a session.",
        "inputSchema": {
            "type": "object",
            "properties": {"id": {"type": "string"}},
            "required": ["id"],
        },
    },
    {
        "name": "sindicate_check_collisions",
        "description": "Check whether other active sessions in Sindicate are editing the same workspace or files.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "cwd": {"type": "string"},
                "files": {"type": "array", "items": {"type": "string"}},
                "session_id": {"type": "string"},
            },
        },
    },
    {
        "name": "sindicate_quality_gate",
        "description": "Run a deterministic quality gate on a workspace (git diff secrets, merge conflicts, debug statements, blast radius, optional test command). Works even if Sindicate server is offline.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "cwd": {"type": "string"},
                "command": {"type": "string", "description": "Optional test/lint/typecheck command to run."},
                "session_id": {"type": "string", "description": "Optional session ID to report result back to Sindicate."},
                "provider": {"type": "string"},
            },
            "required": ["cwd"],
        },
    },
    {
        "name": "sindicate_get_hires",
        "description": "List or claim queued Hire tasks persisted by Sindicate for external agents.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "provider": {"type": "string", "description": "Optional provider filter (e.g. codex, antigravity)."},
                "claim": {"type": "boolean", "description": "Drain claimed tasks from the queue (default true)."},
            },
        },
    },
    {
        "name": "sindicate_context_pack",
        "description": "Fetch a compact token-saving context pack (active sessions, recent work, and matching Obsidian notes) for a folder and topic.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "folder": {"type": "string"},
                "topic": {"type": "string"},
                "cwd": {"type": "string", "description": "Optional workspace path for git status/log and symbol outline."},
                "limit": {"type": "integer", "description": "Max character length (default 1800)."},
            },
        },
    },
]


def _arac_sonuc(veri, hata=False):
    return {
        "content": [{"type": "text", "text": veri if isinstance(veri, str) else json.dumps(veri, ensure_ascii=False, indent=2)}],
        "isError": hata,
    }


def arac_cagir(ad, args):
    a = args if isinstance(args, dict) else {}
    if ad == "sindicate_report_status":
        v, h = _istek("/olay", a)
        return _arac_sonuc({"ok": False, "error": h}, True) if h else _arac_sonuc({"ok": True, **v})

    if ad == "sindicate_ask_user":
        olay = {
            "id": a.get("id"),
            "provider": a.get("provider", "external"),
            "title": a.get("title") or a.get("id"),
            "cwd": a.get("cwd", ""),
            "status": "bekliyor",
            "summary": a.get("question", ""),
        }
        v, h = _istek("/olay", olay)
        if h:
            return _arac_sonuc({"ok": False, "error": h}, True)
        bekle = float(a.get("wait_seconds") or 0)
        if bekle > 0:
            bitis = time.time() + min(bekle, 120)
            sid = urllib.parse.quote(str(a.get("id", "")))
            while time.time() < bitis:
                rv, rh = _istek(f"/cevaplar?id={sid}")
                if not rh and rv and rv.get("cevaplar"):
                    return _arac_sonuc({"ok": True, "replies": rv["cevaplar"]})
                time.sleep(1.0)
            return _arac_sonuc({"ok": True, "replies": [], "timed_out": True})
        return _arac_sonuc({"ok": True, "queued": True})

    if ad == "sindicate_get_replies":
        sid = urllib.parse.quote(str(a.get("id", "")))
        v, h = _istek(f"/cevaplar?id={sid}")
        return _arac_sonuc({"ok": False, "error": h}, True) if h else _arac_sonuc(v)

    if ad == "sindicate_check_collisions":
        v, h = _istek("/durum")
        if h:
            return _arac_sonuc({"ok": False, "error": h}, True)
        hedef_cwd = sistem.yol_posix(a.get("cwd") or "").lower().rstrip("/")
        hedef_dosyalar = {sistem.yol_posix(f).lower().lstrip("./") for f in (a.get("files") or [])}
        kendi = a.get("session_id")
        cakisanlar = []
        for o in (v or {}).get("oturumlar") or []:
            if o.get("id") == kendi or o.get("durum") not in ("calisiyor", "arkada"):
                continue
            o_cwd = sistem.yol_posix(o.get("cwd") or o.get("klasor") or "").lower().rstrip("/")
            o_dos = {sistem.yol_posix(f).lower().lstrip("./") for f in ((o.get("kalite") or {}).get("dosyalar") or [])}
            ortak = sorted(hedef_dosyalar & o_dos)
            if ortak or (hedef_cwd and o_cwd and (hedef_cwd == o_cwd or sistem.yol_sonu(hedef_cwd) == sistem.yol_sonu(o_cwd))):
                cakisanlar.append({"id": o.get("id"), "title": o.get("ad"), "provider": o.get("saglayici", "claude"), "shared_files": ortak})
        return _arac_sonuc({"collisions": cakisanlar})

    if ad == "sindicate_quality_gate":
        rapor = kalite.calisma_alani_denetle(a.get("cwd"), a.get("command"))
        if a.get("session_id"):
            _istek(
                "/olay",
                {
                    "id": a["session_id"],
                    "provider": a.get("provider", "external"),
                    "cwd": a.get("cwd", ""),
                    "files": rapor.get("dosyalar", []),
                    "kalite": {
                        "hal": rapor["hal"],
                        "dosya_sayisi": len(rapor.get("dosyalar", [])),
                        "dosyalar": rapor.get("dosyalar", [])[:15],
                        "test_gecti": rapor["test"]["gecti"] if rapor.get("test") else None,
                        "gizli_bulgu": len(rapor.get("gizli", [])),
                        "uyarilar": rapor.get("bulgular", []),
                        "oneriler": [],
                    },
                },
            )
        return _arac_sonuc(rapor, hata=False)

    if ad == "sindicate_get_hires":
        q = urllib.parse.urlencode(
            {
                "saglayici": a.get("provider", ""),
                "al": "1" if a.get("claim", True) else "0",
            }
        )
        v, h = _istek(f"/ise_al?{q}")
        return _arac_sonuc({"ok": False, "error": h}, True) if h else _arac_sonuc(v)

    if ad == "sindicate_context_pack":
        q = urllib.parse.urlencode(
            {
                "folder": a.get("folder", ""),
                "topic": a.get("topic", ""),
                "cwd": a.get("cwd", ""),
                "limit": int(a.get("limit") or 1800),
            }
        )
        v, h = _istek(f"/baglam?{q}")
        return _arac_sonuc({"ok": False, "error": h}, True) if h else _arac_sonuc(v)

    return _arac_sonuc(f"Unknown tool: {ad}", True)


def istek_isle(msg):
    if not isinstance(msg, dict):
        return None
    method = msg.get("method")
    mid = msg.get("id")
    params = msg.get("params") if isinstance(msg.get("params"), dict) else {}

    if method == "initialize":
        sonuc = {
            "protocolVersion": PROTOKOL_SURUM,
            "capabilities": {"tools": {}},
            "serverInfo": {"name": "sindicate-mcp", "version": SUNUCU_SURUM},
        }
        return {"jsonrpc": "2.0", "id": mid, "result": sonuc}
    if method == "notifications/initialized":
        return None
    if method == "ping":
        return {"jsonrpc": "2.0", "id": mid, "result": {}}
    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": mid, "result": {"tools": ARACLAR}}
    if method == "tools/call":
        return {"jsonrpc": "2.0", "id": mid, "result": arac_cagir(params.get("name"), params.get("arguments"))}
    if mid is None:
        return None
    return {"jsonrpc": "2.0", "id": mid, "error": {"code": -32601, "message": f"Method not found: {method}"}}


def main():
    for satir in sys.stdin:
        satir = satir.strip()
        if not satir:
            continue
        try:
            msg = json.loads(satir)
        except ValueError:
            cevap = {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error"}}
        else:
            cevap = istek_isle(msg)
        if cevap is not None:
            sys.stdout.write(json.dumps(cevap, ensure_ascii=False) + "\n")
            sys.stdout.flush()


if __name__ == "__main__":
    main()
