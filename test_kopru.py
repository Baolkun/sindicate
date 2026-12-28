import json
import os
import tempfile
import threading
import time
import unittest
import urllib.error
import urllib.request

import islem
import kopru
import notlar
import sistem
import sunucu


class SistemTesti(unittest.TestCase):
    def test_yol_yardimcilari(self):
        self.assertEqual(sistem.yol_sonu(r"D:\proj\sindicate\\"), "sindicate")
        self.assertEqual(sistem.yol_sonu("/Users/a/demo/"), "demo")
        self.assertEqual(sistem.yol_posix(r"a\b\c.py"), "a/b/c.py")

    def test_sunucu_bilgi_yaz_ve_sil(self):
        with tempfile.TemporaryDirectory() as k:
            yol = os.path.join(k, "server.json")
            sistem.sunucu_bilgi_yaz("http://127.0.0.1:9999/", "abc", yol)
            with open(yol, "r", encoding="utf-8") as f:
                v = json.load(f)
            self.assertEqual(v["url"], "http://127.0.0.1:9999")
            self.assertEqual(v["key"], "abc")
            self.assertEqual(v["pid"], os.getpid())
            sistem.sunucu_bilgi_sil(yol)
            self.assertFalse(os.path.exists(yol))


class IslemAracTesti(unittest.TestCase):
    def test_codex_ve_antigravity_araclari(self):
        self.assertEqual(islem.islem("read_file", {"Path": r"D:\a\b.py"}), ("oku", "b.py"))
        self.assertEqual(islem.islem("edit_file", {"Path": r"D:\a\c.js"}), ("kod", "c.js"))
        self.assertEqual(islem.islem("run_command", {"CommandLine": "pytest -q"}), ("test", ""))
        self.assertEqual(islem.islem("invoke_subagent", {"Role": "Researcher"}), ("ajan", "Researcher"))
        self.assertEqual(islem.islem("apply_patch", {"patch": "*** Update File: src/app.py\n@@\n"}), ("kod", "app.py"))
        self.assertEqual(islem.duzenlenen_dosya("apply_patch", {"patch": "*** Add File: x.py\n*** Update File: y.py\n"}), ["x.py", "y.py"])
        plan = islem.plan_guncelle([], "update_steps", {"steps": [{"title": "Build", "status": "done"}, {"title": "Test", "status": "in_progress"}]})
        self.assertEqual(plan, [{"ad": "Build", "hal": "completed"}, {"ad": "Test", "hal": "in_progress"}])


class KopruTesti(unittest.TestCase):
    def test_olay_ttl_ve_cevap_kuyrugu(self):
        k = kopru.Kopru(ttl=1)
        ok, sid = k.olay_al({"id": "agy_1", "provider": "antigravity", "title": "Fix bug", "cwd": r"D:\proj\demo", "status": "bekliyor", "summary": "Which option?"})
        self.assertTrue(ok)
        self.assertEqual(sid, "agy_1")
        oturumlar = k.oturumlar()
        self.assertEqual(len(oturumlar), 1)
        self.assertEqual(oturumlar[0]["saglayici"], "antigravity")
        self.assertTrue(oturumlar[0]["yanitlanabilir"])

        self.assertTrue(k.cevap_ekle("agy_1", "Go with A"))
        bekleyen = k.oturumlar()[0]
        self.assertEqual((bekleyen["gelen"], bekleyen["kuyruk"]["acik"]), ([], True))
        cevaplar = k.cevaplari_al("agy_1")
        alinan = k.oturumlar()[0]
        self.assertEqual((len(alinan["gelen"]), alinan["kuyruk"]["acik"]), (1, False))
        self.assertEqual(len(cevaplar), 1)
        self.assertEqual(cevaplar[0]["metin"], "Go with A")
        self.assertEqual(k.cevaplari_al("agy_1"), [])

        alim = k.ise_al_ekle("codex", r"D:\proj\demo", "Write tests")
        self.assertIsNotNone(alim)
        self.assertEqual(len(k.ise_al_listele()), 1)

        # TTL expiry
        self.assertEqual(k.oturumlar(time.time() + 10), [])


class PullAdaptersTesti(unittest.TestCase):
    def test_codex_okuyucu(self):
        with tempfile.TemporaryDirectory() as k:
            yol = os.path.join(k, "rollout-abc.jsonl")
            satirlar = [
                {"type": "session_meta", "timestamp": "2026-12-28T10:00:00Z", "payload": {"id": "abc", "cwd": "/repo/myproj"}},
                {"type": "event_msg", "timestamp": "2026-12-28T10:00:01Z", "payload": {"type": "user_message", "message": "Add login"}},
                {"type": "response_item", "timestamp": "2026-12-28T10:00:02Z", "payload": {"type": "function_call", "call_id": "c1", "name": "apply_patch", "arguments": json.dumps({"patch": "*** Update File: auth.py\n"})}},
                {"type": "response_item", "timestamp": "2026-12-28T10:00:03Z", "payload": {"type": "function_call_output", "call_id": "c1", "output": "ok"}},
                {"type": "event_msg", "timestamp": "2026-12-28T10:00:04Z", "payload": {"type": "token_count", "info": {"last_token_usage": {"input_tokens": 800, "output_tokens": 200, "cached_input_tokens": 300}}}},
                {"type": "event_msg", "timestamp": "2026-12-28T10:00:05Z", "payload": {"type": "task_complete"}},
            ]
            with open(yol, "w", encoding="utf-8") as f:
                f.writelines(json.dumps(s) + "\n" for s in satirlar)
            res = kopru.CodexOkuyucu(k).topla()
            self.assertEqual(len(res), 1)
            self.assertEqual(res[0]["saglayici"], "codex")
            self.assertEqual(res[0]["klasor"], "myproj")
            self.assertEqual((res[0]["token"]["toplam"], res[0]["token"]["girdi"]), (1000, 500))
            self.assertFalse(res[0]["yanitlanabilir"])
            self.assertEqual(res[0]["kalite"]["dosya_sayisi"], 1)

    def test_antigravity_okuyucu(self):
        with tempfile.TemporaryDirectory() as k:
            log_dir = os.path.join(k, "conv1234", ".system_generated", "logs")
            os.makedirs(log_dir)
            yol = os.path.join(log_dir, "transcript.jsonl")
            satirlar = [
                {"type": "user", "timestamp": "2026-12-28T10:00:00Z", "content": "Refactor parser"},
                {"type": "assistant", "timestamp": "2026-12-28T10:00:01Z", "content": [{"type": "tool_use", "id": "t1", "name": "edit_file", "input": {"Path": "/repo/app/parser.py"}}]},
                {"type": "tool_result", "timestamp": "2026-12-28T10:00:02Z", "tool_call_id": "t1", "is_error": False},
                {"type": "assistant", "timestamp": "2026-12-28T10:00:03Z", "content": "Done refactoring parser."},
            ]
            with open(yol, "w", encoding="utf-8") as f:
                f.writelines(json.dumps(s) + "\n" for s in satirlar)
            res = kopru.AntigravityOkuyucu(k).topla()
            self.assertEqual(len(res), 1)
            self.assertEqual(res[0]["id"], "agy_conv1234")
            self.assertEqual(res[0]["saglayici"], "antigravity")
            self.assertEqual(res[0]["durum"], "bitti")
            self.assertEqual(res[0]["kalite"]["dosya_sayisi"], 1)

    def test_antigravity_gercek_sema(self):
        with tempfile.TemporaryDirectory() as k:
            log_dir = os.path.join(k, "real9999", ".system_generated", "logs")
            os.makedirs(log_dir)
            yol = os.path.join(log_dir, "transcript.jsonl")
            satirlar = [
                {
                    "step_index": 0,
                    "type": "USER_INPUT",
                    "created_at": "2026-12-28T10:00:00Z",
                    "content": "<USER_REQUEST>\nFix build script\n</USER_REQUEST>\n<ADDITIONAL_METADATA>time</ADDITIONAL_METADATA>",
                },
                {
                    "step_index": 1,
                    "type": "PLANNER_RESPONSE",
                    "created_at": "2026-12-28T10:00:01Z",
                    "input_tokens": 1200,
                    "cache_read_tokens": 8000,
                    "output_tokens": 300,
                    "tool_calls": [
                        {"name": "edit_file", "args": {"Path": json.dumps(r"D:\proj\demo\build.py")}},
                    ],
                },
                {
                    "step_index": 2,
                    "type": "GENERIC",
                    "created_at": "2026-12-28T10:00:02Z",
                    "exit_code": 0,
                    "content": "Updated",
                },
                {
                    "step_index": 3,
                    "type": "PLANNER_RESPONSE",
                    "created_at": "2026-12-28T10:00:03Z",
                    "input_tokens": 500,
                    "cache_read_tokens": 9000,
                    "output_tokens": 100,
                    "content": "All done fixing build.py.",
                },
            ]
            with open(yol, "w", encoding="utf-8") as f:
                f.writelines(json.dumps(s) + "\n" for s in satirlar)
            res = kopru.AntigravityOkuyucu(k).topla()
            self.assertEqual(len(res), 1)
            s = res[0]
            self.assertEqual(s["istek"], "Fix build script")
            self.assertEqual(s["sonuc"], "All done fixing build.py.")
            self.assertEqual(s["klasor"], "demo")
            self.assertEqual(s["durum"], "bitti")
            self.assertEqual(s["token"]["onbellek"], 17000)
            self.assertEqual(s["token"]["toplam"], 19100)
            self.assertEqual(s["kalite"]["dosya_sayisi"], 1)

    def test_klasor_ve_yerel_limit(self):
        with tempfile.TemporaryDirectory() as tmp:
            eski, sunucu.PROJELER = sunucu.PROJELER, tmp
            try:
                kl = sunucu.Klasorler().ver([{"cwd": r"D:\proj\alpha", "proje": "alpha"}, {"cwd": r"D:\proj\alpha", "proje": "alpha"}])
            finally:
                sunucu.PROJELER = eski
        self.assertEqual(kl[0]["ad"], "alpha")
        self.assertEqual(kl[0]["n"], 2)
        yerel = sunucu.yerel_limit_ozeti([{"token": {"girdi": 1000, "onbellek": 9000, "toplam": 10000}, "kalite": {"hal": "pass"}}])
        self.assertEqual([y["yuzde"] for y in yerel], [90, 100])


class KopruKapiTesti(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        eski = (sunucu.KOPRU, sunucu.CODEX, sunucu.ANTIGRAVITY, sunucu.OKUYUCU, sunucu.NOTLAR)
        self.addCleanup(self._geri, eski)
        sunucu.KOPRU = kopru.Kopru()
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

    def _geri(self, eski):
        sunucu.KOPRU, sunucu.CODEX, sunucu.ANTIGRAVITY, sunucu.OKUYUCU, sunucu.NOTLAR = eski

    def sor(self, yol, anahtar=None, govde=None):
        headers = {}
        if anahtar:
            headers["X-Kontrol"] = anahtar
        data = None
        if govde is not None:
            headers["Content-Type"] = "application/json"
            data = json.dumps(govde).encode("utf-8")
        r = urllib.request.Request(f"http://127.0.0.1:{self.s.server_address[1]}{yol}", data, headers)
        try:
            with urllib.request.urlopen(r, timeout=5) as c:
                return c.status, json.loads(c.read().decode("utf-8"))
        except urllib.error.HTTPError as h:
            h.close()
            return h.code, None

    def test_yetki_ve_uc_noktalar(self):
        for yol in ("/olay", "/cevap", "/denetle", "/ise_al"):
            self.assertEqual(self.sor(yol, None, {})[0], 403)
        for yol in ("/cevaplar?id=x", "/baglam?folder=a"):
            self.assertEqual(self.sor(yol, None)[0], 403)

        kod, veri = self.sor("/olay", sunucu.ANAHTAR, {"id": "codex_9", "provider": "codex", "cwd": self.tmp.name, "status": "bekliyor", "summary": "Approve?"})
        self.assertEqual((kod, veri["id"]), (200, "codex_9"))

        kod, _ = self.sor("/cevap", sunucu.ANAHTAR, {"id": "codex_9", "metin": "Approved"})
        self.assertEqual(kod, 200)

        kod, veri = self.sor("/cevaplar?id=codex_9", sunucu.ANAHTAR)
        self.assertEqual(kod, 200)
        self.assertEqual(veri["cevaplar"][0]["metin"], "Approved")

        kod, veri = self.sor("/baglam?folder=" + os.path.basename(self.tmp.name), sunucu.ANAHTAR)
        self.assertEqual(kod, 200)
        self.assertIn("metin", veri)

        kod, veri = self.sor("/denetle", sunucu.ANAHTAR, {"cwd": self.tmp.name})
        self.assertEqual(kod, 200)
        self.assertIn(veri["hal"], ("pass", "warn", "fail"))

        iz = os.path.join(self.tmp.name, "calisti")
        komut = f"echo x > {iz}"
        with open(os.path.join(self.tmp.name, ".sindicate.json"), "w", encoding="utf-8") as f:
            json.dump({"checks": [komut]}, f)
        _, veri = self.sor("/denetle", sunucu.ANAHTAR, {"cwd": self.tmp.name, "command": komut})
        self.assertEqual((veri["onay_bekleyen"], os.path.exists(iz)), ([komut], False))
        self.sor("/denetle", sunucu.ANAHTAR, {"cwd": self.tmp.name, "onay": [komut]})
        self.assertTrue(os.path.exists(iz))


if __name__ == "__main__":
    unittest.main()
