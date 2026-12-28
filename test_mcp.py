import json
import os
import subprocess
import sys
import tempfile
import threading
import unittest

import kopru
import notlar
import sunucu


class McpE2ETesti(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        eski = (sunucu.KOPRU, sunucu.CODEX, sunucu.ANTIGRAVITY, sunucu.OKUYUCU, sunucu.NOTLAR)
        self.addCleanup(self._geri, eski)
        sunucu.KOPRU = kopru.Kopru(alim_yolu=os.path.join(self.tmp.name, "alimlar.json"))
        sunucu.CODEX = kopru.CodexOkuyucu(self.tmp.name)
        sunucu.ANTIGRAVITY = kopru.AntigravityOkuyucu(self.tmp.name)
        sunucu.NOTLAR = notlar.Notlar(self.tmp.name)
        ok = sunucu.Okuyucu()
        ok.surecler = lambda: ({}, {})
        sunucu.OKUYUCU = ok
        self.s = sunucu.Sunucu(("127.0.0.1", 0), sunucu.Istek)
        self.s.daemon_threads = True
        threading.Thread(target=self.s.serve_forever, daemon=True).start()
        self.addCleanup(self.s.server_close)
        self.addCleanup(self.s.shutdown)
        self.url = f"http://127.0.0.1:{self.s.server_address[1]}"

    def _geri(self, eski):
        sunucu.KOPRU, sunucu.CODEX, sunucu.ANTIGRAVITY, sunucu.OKUYUCU, sunucu.NOTLAR = eski

    def test_mcp_stdio_tum_araclar(self):
        env = dict(os.environ)
        env["SINDICATE_URL"] = self.url
        env["SINDICATE_KEY"] = sunucu.ANAHTAR
        istekler = [
            {"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}},
            {"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}},
            {"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "sindicate_report_status", "arguments": {"id": "agy_t", "provider": "antigravity", "cwd": self.tmp.name, "status": "calisiyor", "files": ["a.py"]}}},
            {"jsonrpc": "2.0", "id": 4, "method": "tools/call", "params": {"name": "sindicate_ask_user", "arguments": {"id": "agy_t", "provider": "antigravity", "question": "Proceed?"}}},
            {"jsonrpc": "2.0", "id": 5, "method": "tools/call", "params": {"name": "sindicate_check_collisions", "arguments": {"cwd": self.tmp.name, "files": ["a.py"], "session_id": "other"}}},
            {"jsonrpc": "2.0", "id": 6, "method": "tools/call", "params": {"name": "sindicate_quality_gate", "arguments": {"cwd": self.tmp.name, "session_id": "agy_t", "provider": "antigravity"}}},
            {"jsonrpc": "2.0", "id": 7, "method": "tools/call", "params": {"name": "sindicate_context_pack", "arguments": {"folder": "demo", "topic": "auth"}}},
            {"jsonrpc": "2.0", "id": 8, "method": "tools/call", "params": {"name": "sindicate_get_replies", "arguments": {"id": "agy_t"}}},
            {"jsonrpc": "2.0", "id": 9, "method": "tools/call", "params": {"name": "sindicate_get_hires", "arguments": {"provider": "antigravity", "claim": True}}},
        ]
        sunucu.KOPRU.cevap_ekle("agy_t", "Yes, ship it")
        sunucu.KOPRU.ise_al_ekle("antigravity", self.tmp.name, "Review PR", baslat=False)
        giris = "\n".join(json.dumps(x) for x in istekler) + "\n"
        r = subprocess.run(
            [sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "sindicate_mcp.py")],
            input=giris,
            text=True,
            capture_output=True,
            env=env,
            timeout=15,
        )
        self.assertEqual(r.returncode, 0, r.stderr)
        cevaplar = {json.loads(s)["id"]: json.loads(s) for s in r.stdout.splitlines() if s.strip()}
        self.assertEqual(len(cevaplar), 9)
        self.assertEqual(cevaplar[1]["result"]["serverInfo"]["name"], "sindicate-mcp")
        arac_adlari = {t["name"] for t in cevaplar[2]["result"]["tools"]}
        self.assertEqual(len(arac_adlari), 7)
        self.assertIn("sindicate_get_hires", arac_adlari)
        self.assertFalse(cevaplar[3]["result"]["isError"])
        self.assertFalse(cevaplar[4]["result"]["isError"])
        self.assertFalse(cevaplar[5]["result"]["isError"])
        self.assertFalse(cevaplar[6]["result"]["isError"])
        self.assertFalse(cevaplar[7]["result"]["isError"])
        replies_payload = json.loads(cevaplar[8]["result"]["content"][0]["text"])
        self.assertEqual(replies_payload["cevaplar"][0]["metin"], "Yes, ship it")
        hires_payload = json.loads(cevaplar[9]["result"]["content"][0]["text"])
        self.assertEqual(hires_payload["isler"][0]["metin"], "Review PR")


if __name__ == "__main__":
    unittest.main()
