import json
import os
import tempfile
import threading
import types
import unittest
import urllib.error
import urllib.request

import islem
import kopru
import limit
import notlar
import sunucu


def satir(tur, icerik, sn, **ek):
    return json.dumps({"type": tur, "timestamp": f"2026-01-01T00:00:{sn:02d}Z", "message": {"content": icerik}, **ek}) + "\n"


def arac(kimlik, ad, **girdi):
    return [{"type": "tool_use", "id": kimlik, "name": ad, "input": girdi}]


def cevap(kimlik):
    return [{"type": "tool_result", "tool_use_id": kimlik, "content": ""}]


class IslemTesti(unittest.TestCase):
    def test_komut_turu(self):
        for komut, tur in (
            ("cd ~/a; cat scripts/test.sh; grep -n xcodebuild b | head", "oku"),
            ("~/.claude/araclar/xcb test -scheme A -destination 'platform=iOS Simulator'", "test"),
            ("cd ~/a && ~/.claude/araclar/xcb build-for-testing -scheme A", "derle"),
            ("scripts/testflight.sh 21; date", "yukle"),
            ("xcrun simctl list devices booted | grep Booted", "oku"),
            ("xcrun simctl boot X", "sim"),
            ("cd ~/a; git add -A && git commit -m 'test'", "git"),
            ("git log --oneline | head", "oku"),
            ("python3 - <<'E'\nopen('a','w').write('xcodebuild test')\nE", "kod"),
            ("cat > a.py <<'E'\nx\nE", "kod"),
            ("sleep 20", "bekle"),
            ("python3 rapor.py", "terminal"),
        ):
            self.assertEqual(islem.komut_turu(komut), tur, komut)

    def test_canli_surec_komuttan_onceliklidir(self):
        komut = {1: "zsh -c x", 2: "/bin/bash /u/.claude/araclar/xcb test -destination platform=iOS Simulator", 3: "sleep 5", 4: "/usr/bin/xcodebuild -jobs 4 test -scheme A"}
        self.assertEqual(islem.canli_tur(1, "", komut, {1: [2], 2: [3]}), ("bekle", "simulator"))
        self.assertEqual(islem.canli_tur(1, "", komut, {1: [2], 2: [4]}), ("test", ""))

    def test_is_listesi(self):
        plan = islem.plan_guncelle([], "mcp__ccd_turn__update_plan", {"items": [{"content": "a", "status": "in_progress"}, {"content": "b", "status": "pending"}]})
        self.assertEqual([p["hal"] for p in islem.plan_guncelle(plan, "mcp__ccd_turn__update_plan", {"advance": True})], ["completed", "in_progress"])
        self.assertEqual([p["hal"] for p in islem.plan_guncelle(plan, "mcp__ccd_turn__wrap_up", {})], ["completed", "completed"])

    def test_gizli_deger_maskelenir(self):
        self.assertNotIn("abcdef123456", islem.maske("API_KEY=abcdef123456 curl -H 'Authorization: Bearer abcdef123456'"))


class DokumTesti(unittest.TestCase):
    def setUp(self):
        self.f = tempfile.NamedTemporaryFile("w", suffix=".jsonl", encoding="utf-8", delete=False)
        self.addCleanup(os.unlink, self.f.name)
        self.addCleanup(self.f.close)
        self.d = sunucu.Dokum(self.f.name, 0, 1 << 20)

    def ekle(self, *satirlar):
        self.f.write("".join(satirlar))
        self.f.flush()
        self.d.oku()

    def test_arka_plan_isi_bildirim_gelince_biter(self):
        self.ekle(satir("assistant", arac("t1", "Bash", description="Derle"), 1), satir("user", cevap("t1"), 2, toolUseResult={"backgroundTaskId": "b1"}))
        self.assertEqual([a["is"] for a in self.d.arkadakiler(1)], ["Derle"])
        self.assertEqual(self.d.arkadakiler(0), [])
        self.ekle(json.dumps({"type": "queue-operation", "content": "<task-id>b1</task-id>"}) + "\n")
        self.assertEqual(self.d.arkadakiler(1), [])

    def test_son_istek_kullanicinin_sozudur(self):
        self.ekle(satir("user", "ilk istek", 1), satir("user", "This session is being continued", 2, isCompactSummary=True))
        self.assertEqual(self.d.istek, "ilk istek")
        self.ekle(json.dumps({"type": "attachment", "attachment": {"type": "queued_command", "commandMode": "prompt", "prompt": "araya giren istek"}}) + "\n")
        self.assertEqual(self.d.istek, "ilk istek\naraya giren istek")
        self.ekle(json.dumps({"type": "attachment", "attachment": {"type": "queued_command", "commandMode": "task-notification", "prompt": "bildirim"}}) + "\n")
        self.assertEqual(self.d.istek, "ilk istek\naraya giren istek")

    def test_kisa_cevap_neye_verildigini_tasir(self):
        self.ekle(satir("user", "ödeme ekranını sadeleştir ve bütün dillerde dene lütfen", 1))
        self.assertIsNone(self.d.oncesi)
        self.ekle(satir("assistant", [{"type": "text", "text": "Bitti. Yayına göndereyim mi? Dosyalar hazır."}], 2), satir("user", "evet", 3))
        self.assertEqual((self.d.istek, self.d.oncesi), ("evet", {"kim": "claude", "metin": "Yayına göndereyim mi?"}))
        self.ekle(satir("assistant", arac("w1", "mcp__ccd_turn__wrap_up", ask="Hangisi önce?"), 4), satir("user", "ilki", 5))
        self.assertEqual(self.d.oncesi["metin"], "Hangisi önce?")
        self.ekle(satir("assistant", [{"type": "text", "text": "Tamam."}], 6), satir("user", "sağ ol", 7))
        self.assertEqual(self.d.oncesi, {"kim": "sen", "metin": "ilki"})

    def test_gonderilen_mesajin_ulastigi_kayittan_gorulur(self):
        kuyruk = lambda islem, sn, **ek: json.dumps({"type": "queue-operation", "operation": islem, "timestamp": f"2026-01-01T00:00:{sn:02d}Z", **ek}) + "\n"
        self.ekle(kuyruk("enqueue", 1))
        self.assertTrue(self.d.kuyruk["acik"])
        self.ekle(kuyruk("enqueue", 2, content="<task-notification>x"), kuyruk("remove", 3, content="iki satır\n👍"))
        self.assertEqual((self.d.kuyruk["zaman"] % 60000, self.d.kuyruk["acik"], self.d.gelen), (1000, False, []))
        self.ekle(satir("user", "iki satır\n👍", 3))
        self.assertEqual((self.d.gelen[0][0] % 60000, *self.d.gelen[0][1:]), (3000, 9, "ikisatır👍"))

    def test_egik_cizgili_komut_ulasti_sayilir(self):
        self.ekle(satir("user", "ödeme ekranını sadeleştir ve bütün dillerde dene lütfen", 1))
        self.ekle(satir("user", "<command-name>/compact</command-name>\n<command-message>compact</command-message>\n<command-args>kısa tut</command-args>", 2))
        self.assertEqual(self.d.gelen[-1][1:], [15, "/compactkısatut"])
        self.assertTrue(self.d.istek.startswith("ödeme"))
        self.ekle(satir("user", "<command-message>a:denetle</command-message>\n<command-name>/a:denetle</command-name>", 3))
        self.assertEqual([g[2] for g in self.d.gelen[-2:]], ["/denetle", "/a:denetle"])
        self.assertEqual(self.d.istek, "/a:denetle")
        self.ekle(satir("user", "<local-command-stdout>x</local-command-stdout>", 4))
        self.assertEqual((len(self.d.gelen), self.d.istek), (4, "/a:denetle"))

    def test_etiketle_baslayan_mesaj_okunur(self):
        hatirlatma = "<system-reminder>\nnot\n</system-reminder>\n"
        for n, (ham, beklenen) in enumerate((
            (hatirlatma + hatirlatma + "ilk isteğim bu", "ilk isteğim bu"),
            ('<pasted_content id="1a">\nhata kaydı\n</pasted_content>\nbunu düzelt', "hata kaydı bunu düzelt"),
            ("<!-- reply 1 -->\n> alıntı satırı\n\nbu ne demek", "alıntı satırı bu ne demek"),
            ("<div> neden kayıyor", "<div> neden kayıyor"),
        )):
            self.ekle(satir("user", ham if n else [{"type": "text", "text": ham}], n))
            self.assertEqual((self.d.istek, len(self.d.gelen)), (beklenen, n + 1))
        for ham in (hatirlatma, hatirlatma + "<side-sessions-event>x</side-sessions-event>", '<cross-session-message from="a">x</cross-session-message>', "<bash-input>ls</bash-input>"):
            self.ekle(satir("user", ham, 5))
        self.assertEqual((self.d.istek, len(self.d.gelen)), ("<div> neden kayıyor", 4))
        self.ekle(satir("user", hatirlatma + "<command-name>/compact</command-name>", 6))
        self.assertEqual(self.d.gelen[-1][2], "/compact")
        kuyruk = lambda islem, **k: json.dumps({"type": "queue-operation", "operation": islem, "timestamp": "2026-12-09T08:00:06Z", **k}, separators=(",", ":")) + "\n"
        self.ekle(kuyruk("enqueue", content=hatirlatma + "<side-sessions-event>x"))
        self.assertIsNone(self.d.kuyruk)
        self.ekle(kuyruk("enqueue", content="<pasted_content>x</pasted_content>"))
        self.assertTrue(self.d.kuyruk["acik"])
        self.ekle(kuyruk("dequeue"))
        self.assertFalse(self.d.kuyruk["acik"])

    def test_en_cok_dokunulan_proje(self):
        yol = os.path.join(sunucu.EV, "Desktop")
        self.ekle(*[satir("assistant", arac(f"p{i}", "Read", file_path=f"{yol}/defter/a.md"), i) for i in range(3)])
        self.assertEqual(self.d.proje(), "")
        self.ekle(*[satir("assistant", arac(f"q{i}", "Bash", command=f"cd ~/Desktop/yelken/ && ls {yol}/yelken/x"), i + 5) for i in range(5)])
        self.assertEqual(self.d.proje(), "yelken")

    def sekme_sonucu(self, kimlik, sn, *metinler, resim=None):
        parcalar = [{"type": "text", "text": m} for m in metinler]
        if resim:
            parcalar.append({"type": "image", "source": {"type": "base64", "media_type": "image/jpeg", "data": resim}})
        return satir("user", [{"type": "tool_result", "tool_use_id": kimlik, "content": parcalar}], sn)

    def test_actigi_sekme_ve_goruntusu(self):
        k, liste = "mcp__claude-in-chrome__", '\n\nTab Context:\n- Executed on tabId: 7\n- Available tabs:\n  • tabId 7: "Bir "tırnaklı" sayfa" ("https://www.ornek.com/a/b?gizli=1#x")'
        self.ekle(satir("assistant", arac("n", k + "navigate", url="https://ornek.com"), 1), self.sekme_sonucu("n", 2, "Navigated", liste))
        s = self.d.sekme_ver()
        self.assertEqual((s["no"], s["ad"], s["adres"], s["resim"], s["suruyor"]), ("7", 'Bir "tırnaklı" sayfa', "ornek.com/a/b", 0, False))
        toplu = [{"name": "computer", "input": {"action": "left_click", "coordinate": [100, 50]}}, {"name": "computer", "input": {"action": "screenshot"}}]
        self.ekle(satir("assistant", arac("b", k + "browser_batch", actions=toplu), 3))
        self.assertEqual((self.d.sekme_ver()["hareket"], self.d.sekme_ver()["suruyor"]), ("clicking, looking at the screen", True))
        self.ekle(self.sekme_sonucu("b", 4, "[computer:left_click] Clicked", "[computer:screenshot] Successfully captured screenshot (1000x500, jpeg)", resim="QUJD"))
        self.assertEqual((self.d.sekme_ver()["imlec"], self.d.goruntu[1]), ([0.1, 0.1], "QUJD"))
        self.ekle(satir("assistant", arac("z", k + "computer", action="zoom"), 5), self.sekme_sonucu("z", 6, "zoom (300x200, jpeg)", resim="WFla"))
        self.assertEqual(self.d.goruntu[1], "QUJD")
        self.ekle(satir("assistant", arac("c", k + "tabs_close_mcp", tabId=7), 7), self.sekme_sonucu("c", 8, "Closed tab 7. Group is now empty (auto-removed).", "\n\nTab Context:\n- Available tabs:\n"))
        self.assertIsNone(self.d.sekme_ver())

    def test_ajan_kabuk_olmadan_da_sayilir(self):
        self.ekle(satir("assistant", arac("t1", "Agent"), 1), satir("user", cevap("t1"), 2, toolUseResult={"status": "async_launched", "agentId": "a1", "description": "Araştır"}))
        self.assertEqual([a["tur"] for a in self.d.arkadakiler(0)], ["ajan"])

    def test_onceki_surecten_kalan_is_sayilmaz(self):
        self.d.baslangic = sunucu.ms("2026-01-01T00:00:30Z")
        self.d.arka["eski"] = {"tur": "komut", "is": "x", "zaman": sunucu.ms("2026-01-01T00:00:01Z")}
        self.assertEqual(self.d.arkadakiler(3), [])

    def test_yarim_satir_tamamlaninca_okunur(self):
        s = satir("assistant", [{"type": "text", "text": "Merhaba"}], 1)
        self.ekle(s[:20])
        self.assertEqual(self.d.metinler, [])
        self.ekle(s[20:])
        self.assertEqual(self.d.metinler[-1][1], "Merhaba")

    def test_bozuk_satir_atlanir(self):
        self.ekle('{"type":"user", bozuk\n', satir("assistant", [{"type": "text", "text": "Sürüyor"}], 1))
        self.assertEqual(len(self.d.metinler), 1)

    def test_beklenmeyen_bicim_sonrakileri_kaybettirmez(self):
        for n, bozuk in enumerate((satir("assistant", arac("t", "mcp__ccd_turn__update_plan", done=2), 1), satir("assistant", [{"type": "text", "text": None}], 1), satir("user", 5, 1), json.dumps({"type": "user", "message": "x"}) + "\n", satir("assistant", [{"type": "tool_use", "name": "Read", "input": {}}], 1))):
            self.ekle(bozuk, satir("assistant", [{"type": "text", "text": f"Mesaj {n}"}], 2))
            self.assertEqual(self.d.metinler[-1][1], f"Mesaj {n}", bozuk)

    def test_ayni_mesaj_bir_kez_sayilir(self):
        def mesaj(kimlik, sn, cikti=5):
            return json.dumps({"type": "assistant", "timestamp": f"2026-01-01T00:00:{sn:02d}Z", "message": {"id": kimlik, "content": [], "usage": {"input_tokens": 10, "output_tokens": cikti}}}) + "\n"
        self.ekle(mesaj("m1", 1, 5), mesaj("m2", 2, 12), mesaj("m1", 3, 25))
        self.assertEqual(self.d.token["girdi"], 20)
        self.assertEqual(self.d.token["cikti"], 37)


class OkuyucuTesti(unittest.TestCase):
    def test_bozuk_oturum_dosyasi_digerlerini_durdurmaz(self):
        with tempfile.TemporaryDirectory() as k:
            os.makedirs(os.path.join(k, "a", "b"))
            for ad, veri in (("1.json", {"pid": 1}), ("2.json", [1]), ("3.json", {"pid": 1, "sessionId": "iyi"}), ("a/b/local_1.json", [1])):
                with open(os.path.join(k, ad), "w") as f:
                    json.dump(veri, f)
            eski = sunucu.KAYIT, sunucu.MASAUSTU, sunucu.CODEX, sunucu.ANTIGRAVITY, sunucu.KOPRU
            sunucu.KAYIT = sunucu.MASAUSTU = k
            sunucu.CODEX, sunucu.ANTIGRAVITY, sunucu.KOPRU = kopru.CodexOkuyucu(k), kopru.AntigravityOkuyucu(k), kopru.Kopru()
            try:
                o = sunucu.Okuyucu()
                o.surecler = lambda: ({1: "claude"}, {})
                self.assertEqual([x["id"] for x in o.topla()["oturumlar"]], ["iyi"])
            finally:
                sunucu.KAYIT, sunucu.MASAUSTU, sunucu.CODEX, sunucu.ANTIGRAVITY, sunucu.KOPRU = eski

    def test_biten_yardimci_bellekten_silinir(self):
        with tempfile.TemporaryDirectory() as k:
            os.makedirs(os.path.join(k, "p", "o1", "subagents"))
            for ad, metin in (("o1.jsonl", satir("assistant", arac("t1", "Agent"), 1)), ("o1/subagents/a.meta.json", json.dumps({"toolUseId": "t1"})), ("o1/subagents/a.jsonl", satir("assistant", [{"type": "text", "text": "x"}], 1, isSidechain=True))):
                with open(os.path.join(k, "p", ad), "w") as f:
                    f.write(metin)
            with open(os.path.join(k, "1.json"), "w") as f:
                json.dump({"pid": 1, "sessionId": "o1", "status": "busy"}, f)
            eski = sunucu.PROJELER, sunucu.KAYIT, sunucu.MASAUSTU, sunucu.CODEX, sunucu.ANTIGRAVITY, sunucu.KOPRU
            sunucu.PROJELER = sunucu.KAYIT = sunucu.MASAUSTU = k
            sunucu.CODEX, sunucu.ANTIGRAVITY, sunucu.KOPRU = kopru.CodexOkuyucu(k), kopru.AntigravityOkuyucu(k), kopru.Kopru()
            try:
                o = sunucu.Okuyucu()
                o.surecler = lambda: ({1: "claude"}, {})
                o.topla()
                self.assertEqual(len(o.yanlar), 1)
                with open(os.path.join(k, "p", "o1.jsonl"), "a") as f:
                    f.write(satir("user", cevap("t1"), 2))
                with open(os.path.join(k, "1.json"), "w") as f:
                    json.dump({"pid": 1, "sessionId": "o1", "status": "idle"}, f)
                o.topla()
                self.assertEqual(o.yanlar, {})
            finally:
                sunucu.PROJELER, sunucu.KAYIT, sunucu.MASAUSTU, sunucu.CODEX, sunucu.ANTIGRAVITY, sunucu.KOPRU = eski


class KapiTesti(unittest.TestCase):
    def setUp(self):
        class Sahte:
            goruntuler = {}

            def durum(self):
                return {"oturumlar": [{"id": "a", "ad": "Yarım \ud83d", "proje": ""}], "akis": []}

        k = tempfile.TemporaryDirectory()
        self.addCleanup(k.cleanup)
        for ad, yeni in (("OKUYUCU", Sahte()), ("ARSIVCI", sunucu.Arsiv(os.path.join(k.name, "a.json"))), ("PROJELER", k.name), ("BOLUMLER", os.path.join(k.name, "b.json")), ("NOTLAR", notlar.Notlar(k.name))):
            self.addCleanup(setattr, sunucu, ad, getattr(sunucu, ad))
            setattr(sunucu, ad, yeni)
        self.s = sunucu.Sunucu(("127.0.0.1", 0), sunucu.Istek)
        self.s.daemon_threads = True
        threading.Thread(target=self.s.serve_forever, daemon=True).start()
        self.addCleanup(self.s.server_close)
        self.addCleanup(self.s.shutdown)

    def sor(self, yol, anahtar=None, govde=None):
        r = urllib.request.Request(f"http://127.0.0.1:{self.s.server_address[1]}{yol}", govde, {"X-Kontrol": anahtar} if anahtar else {})
        try:
            with urllib.request.urlopen(r, timeout=5) as c:
                return c.status, c.read()
        except urllib.error.HTTPError as h:
            h.close()
            return h.code, b""

    def test_veri_anahtarsiz_verilmez(self):
        for anahtar in (None, "1", sunucu.ANAHTAR[:-1]):
            for yol in ("/durum", "/durum?x", "/ekran?id=a", "/bolumler", "/notlar", "/not?yol=a"):
                self.assertEqual(self.sor(yol, anahtar)[0], 403, yol)
            for yol in ("/bolumler", "/arsiv", "/gorev"):
                self.assertEqual(self.sor(yol, anahtar, b"{}")[0], 403, yol)
        for yol in ("/", "/ofis.js"):
            self.assertEqual(self.sor(yol)[0], 200, yol)
        for yol in ("/bolumler", "/notlar"):
            self.assertEqual(self.sor(yol, sunucu.ANAHTAR)[0], 200, yol)

    def test_yarim_emoji_cevabi_dusurmez(self):
        durum, govde = self.sor("/durum", sunucu.ANAHTAR)
        self.assertEqual((durum, json.loads(govde)["oturumlar"][0]["ad"]), (200, "Yarım ?"))


class DurumTesti(unittest.TestCase):
    def test_oncelik(self):
        b = sunucu.durum_bul
        self.assertEqual(b(True, True, "Hangisi?", False, [], 5, 1), "bekliyor")
        self.assertEqual(b(True, True, "", False, [1], 5, 1), "calisiyor")
        self.assertEqual(b(True, False, "", False, [1], 5, 1), "arkada")
        self.assertEqual(b(False, False, "", True, [], 5, 9), "bekliyor")
        self.assertEqual(b(False, False, "", False, [], 5, 1), "bitti")
        self.assertEqual(b(False, False, "", False, [], 5, 9), "bosta")

    def test_cumle_ortadan_kesilmez(self):
        m = "1.0.4 kuruldu. Testler sürüyor. Sonra bakacağım."
        self.assertEqual(sunucu.cumleler(m), "1.0.4 kuruldu.")
        self.assertEqual(sunucu.cumleler(m, 32), "1.0.4 kuruldu. Testler sürüyor.")

    def test_sade_metin(self):
        self.assertEqual(sunucu.sade("**Bitti.** [a.md](x/a.md) ve `kod_adi`"), "Bitti. a.md ve kod_adi")


class ArsivTesti(unittest.TestCase):
    def test_gider_kalir_ve_yeni_iste_doner(self):
        with tempfile.TemporaryDirectory() as k:
            yol = os.path.join(k, "alt", "arsiv.json")
            o = lambda durum, bitis: {"id": "a", "ad": "A", "durum": durum, "bitis": bitis}
            a = sunucu.Arsiv(yol)
            self.assertFalse(a.degistir("a", True, [o("calisiyor", 5)]))
            self.assertFalse(a.degistir("yok", True, [o("bosta", 5)]))
            self.assertTrue(a.degistir("a", True, [o("bitti", 5)]))
            a = sunucu.Arsiv(yol)
            v = a.ayir({"oturumlar": [o("bosta", 5)], "akis": []})
            self.assertEqual((v["oturumlar"], v["arsiv"]), ([], [{"id": "a", "ad": "A"}]))
            self.assertEqual(len(a.ayir({"oturumlar": [o("calisiyor", 5)]})["oturumlar"]), 1)
            self.assertEqual(sunucu.Arsiv(yol).kayit, {})
            a.degistir("a", True, [o("bitti", 5)])
            self.assertEqual(a.ayir({"oturumlar": [o("bitti", 9)]})["arsiv"], [])
            a.degistir("a", True, [o("bitti", 9)])
            a.degistir("a", False, [])
            self.assertEqual(a.kayit, {})


class NotTesti(unittest.TestCase):
    def setUp(self):
        k = tempfile.TemporaryDirectory()
        self.addCleanup(k.cleanup)
        self.kasa = os.path.join(k.name, "kasa")
        self.yaz("a/bir.md", "[[iki]] [[b/iki#baslik|ad]] `[[uc]]` ![x](https://x.y/uc.md)")
        self.yaz("b/iki.md", "[git](../a/bir.md) [git](<uc bir.md>) [git](uc%20bir.md)")
        self.yaz("b/uc bir.md", "[[yok]]")
        self.yaz("uc.md", "```\n[[iki]]\n```")
        self.yaz(".obsidian/graph.json", json.dumps({"colorGroups": [{"query": "path:b", "color": {"rgb": 0x102030}}]}))
        self.yaz(".gizli/sir.md", "[[iki]]")
        with open(os.path.join(k.name, "sir.md"), "w") as f:
            f.write("disarida")
        self.n = notlar.Notlar(self.kasa)

    def yaz(self, yol, metin):
        tam = os.path.join(self.kasa, yol)
        os.makedirs(os.path.dirname(tam), exist_ok=True)
        with open(tam, "w") as f:
            f.write(metin)

    def test_ag(self):
        v = self.n.ver()
        ad = [n[0] for n in v["notlar"]]
        self.assertEqual(sorted(ad), ["a/bir.md", "b/iki.md", "b/uc bir.md", "uc.md"])
        self.assertEqual({frozenset((ad[a], ad[b])) for a, b in v["baglar"]}, {frozenset(("a/bir.md", "b/iki.md")), frozenset(("b/iki.md", "b/uc bir.md"))})
        g = {x["ad"]: x for x in v["gruplar"]}
        self.assertEqual((g["b"]["renk"], g["b"]["n"], g[""]["n"]), ("#102030", 2, 1))

    def test_buluttan_inen_not_yeniden_okunur(self):
        s = os.stat(os.path.join(self.kasa, "a/bir.md"))
        self.n.kasa = self.kasa
        bulutta = types.SimpleNamespace(st_flags=notlar.BULUTTA, st_mtime_ns=s.st_mtime_ns, st_size=s.st_size)
        self.assertEqual(self.n.bag("a/bir.md", bulutta)[0], [])
        self.assertEqual(self.n.bag("a/bir.md", s)[0], ["iki", "b/iki"])

    def test_karma_adli_notun_basligi_metinden_gelir(self):
        self.assertEqual(notlar.basligi("r/" + "ab12" * 8 + ".md", "ek satir\n---\n{\"a\": 1}\n---\n\n# Bitti *oldu*\n"), "Bitti oldu")
        self.assertEqual(notlar.basligi("r/Durum.md", "# x"), "Durum")

    def test_yalniz_kasadaki_not_okunur(self):
        self.assertEqual(self.n.oku("b/uc bir.md"), "[[yok]]")
        for yol in ("../sir.md", ".gizli/sir.md", "/etc/hosts", ""):
            self.assertIsNone(self.n.oku(yol), yol)
        if os.name == "nt":
            try:
                os.symlink(os.path.join(self.kasa, "..", "sir.md"), os.path.join(self.kasa, "bag.md"))
            except OSError:
                return
        else:
            os.symlink(os.path.join(self.kasa, "..", "sir.md"), os.path.join(self.kasa, "bag.md"))
        self.n.son = (0, None)
        self.assertIsNone(self.n.oku("bag.md"))

    def test_kasa_yoksa(self):
        self.assertEqual(notlar.Notlar(self.kasa + "x").ver(), {"hal": "yok"})
        self.assertIsNone(notlar.kasa_bul(self.kasa + "/yok.json"))
        self.yaz("o.json", json.dumps({"vaults": {"1": {"path": "/x", "ts": 9}, "2": {"path": "/y", "ts": 1, "open": True}}}))
        self.assertEqual(notlar.kasa_bul(os.path.join(self.kasa, "o.json")), "/y")


class BolumTesti(unittest.TestCase):
    def test_ayar_denetimi(self):
        b = {"id": "a", "ad": "OKUL", "renk": "#ff00aa", "tema": "ogrenme"}
        iyi = {"bolumler": [b], "klasorler": {"tez": "a"}, "varsayilan": "a"}
        self.assertTrue(sunucu.ayar_uygun(iyi))
        for kotu in (None, [], {}, {**iyi, "bolumler": []}, {**iyi, "bolumler": [b, b]}, {**iyi, "bolumler": [{**b, "renk": "red"}]}, {**iyi, "bolumler": [{**b, "ad": "x" * 13}]}, {**iyi, "klasorler": {"tez": "yok"}}, {**iyi, "varsayilan": "yok"}, {**iyi, "kisiler": []}, {**iyi, "kisiler": {"local_1": 3}}):
            self.assertFalse(sunucu.ayar_uygun(kotu), kotu)
        self.assertTrue(sunucu.ayar_uygun({**iyi, "duzen": {"a": [["masa", 1, 2, 0], ["puf", 9, 9, 0]], "eski": []}}))
        for kotu in ([], {"a": {}}, {"a": [["masa", 1, 2]]}, {"a": [["masa", 1, -2, 0]]}, {"a": [["masa", 1.5, 2, 0]]}, {"a": [["masa", True, 2, 0]]}, {"a": [[3, 1, 2, 0]]}, {"a": [["puf", 1, 1, 0]] * 201}, {"": []}):
            self.assertFalse(sunucu.ayar_uygun({**iyi, "duzen": kotu}), kotu)

    def test_gorev_yalniz_kisiyi_degistirir(self):
        with tempfile.TemporaryDirectory() as k:
            yol = os.path.join(k, "bolumler.json")
            self.assertFalse(sunucu.gorev_yaz(yol, "local_1", "a"))
            self.assertFalse(os.path.exists(yol))
            iyi = {"bolumler": [{"id": i, "ad": i, "renk": "#ff00aa", "tema": "oyun"} for i in "ab"], "klasorler": {"tez": "a"}, "varsayilan": "a"}
            sunucu.yaz_json(yol, iyi)
            self.assertTrue(sunucu.gorev_yaz(yol, "local_1", "a"))
            self.assertTrue(sunucu.gorev_yaz(yol, "local_1", "b"))
            self.assertEqual(sunucu.json_oku(yol), {**iyi, "kisiler": {"local_1": "b"}})
            for kimlik, bolum in (("local_2", "yok"), ("", "a"), (5, "a"), ("local_2", None)):
                self.assertFalse(sunucu.gorev_yaz(yol, kimlik, bolum))
            self.assertEqual(sunucu.json_oku(yol)["kisiler"], {"local_1": "b"})
            for i in range(510):
                sunucu.gorev_yaz(yol, f"local_{i}", "a")
            self.assertEqual(len(sunucu.json_oku(yol)["kisiler"]), 500)

    def test_klasor_sayilari(self):
        with tempfile.TemporaryDirectory() as k:
            for ad, yer, n in (("p1", "/u/Projects/tez", 2), ("p2", "/x/tez", 1), ("p3", sunucu.EV, 4), ("p4", "/u/scratch-workspaces/a/b", 1)):
                os.makedirs(os.path.join(k, ad))
                for i in range(n):
                    with open(os.path.join(k, ad, f"{i}.jsonl"), "w") as f:
                        f.write('{"type": "x"}\n' + json.dumps({"cwd": yer}) + "\n")
            eski, sunucu.PROJELER = sunucu.PROJELER, k
            try:
                self.assertEqual(sunucu.Klasorler().ver([{"proje": "yan"}, {"proje": "tez"}, {"proje": ""}]), [{"ad": "tez", "n": 3, "yol": "/u/Projects/tez"}, {"ad": "yan", "n": 1, "yol": ""}])
            finally:
                sunucu.PROJELER = eski

    def test_proje_her_klasorde_bulunur(self):
        for metin, ad in ((f"{sunucu.EV}/Documents/kod/a.py", "kod"), ("cd ~/Developer/oyun/src", "oyun"), ("$HOME/code/web/x", "web"), (f"{sunucu.EV}/Library/Caches/x/", ""), ("~/.claude/skills/x/", "")):
            self.assertEqual(next((a for a in sunucu.PROJE.findall(metin)), ""), ad, metin)



class LimitTesti(unittest.TestCase):
    def sahte(self, klasor, rapor, girili):
        if os.name == "nt":
            import sys
            py = os.path.join(klasor, "sahte_claude.py")
            with open(py, "w", encoding="utf-8") as f:
                f.write(
                    "import json, os, sys\n"
                    f"with open({os.path.join(klasor, 'say')!r}, 'ab') as s: s.write(b'x\\n')\n"
                    f"if len(sys.argv) > 1 and sys.argv[1] == 'auth': print({json.dumps(json.dumps({'loggedIn': girili}))})\n"
                    f"else: print('bozuk'); print({json.dumps(json.dumps({'type': 'assistant', **rapor}))})\n"
                )
            yol = os.path.join(klasor, "claude.cmd")
            with open(yol, "w", encoding="utf-8") as f:
                f.write(f'@echo off\r\n"{sys.executable}" "{py}" %*\r\n')
            return limit.Limit(lambda: yol)
        yol = os.path.join(klasor, "claude")
        with open(yol, "w") as f:
            f.write("#!/bin/sh\necho x >> " + klasor + "/say\nif [ \"$1\" = auth ]; then echo '" + json.dumps({"loggedIn": girili}) + "'; else echo bozuk; echo '" + json.dumps({"type": "assistant", **rapor}) + "'; fi\n")
        os.chmod(yol, 0o755)
        return limit.Limit(lambda: yol)

    def test_haller(self):
        satir = {"kind": "session", "group": "session", "percent": 80, "resets_at": "2026-01-01T00:00:00Z", "scope": None}
        model = {"kind": "weekly_scoped", "group": "weekly", "percent": 130, "resets_at": None, "scope": {"surface": None, "model": {"display_name": "Fable"}}}
        rapor = lambda l: {"usage_report": {"rate_limits": l}}
        for r, girili, hal in ((rapor({"limits": [satir, model]}), True, "tamam"), (rapor({"limits": []}), True, "plan"), (rapor(None), True, "hata"), (rapor({"limits": None}), True, "hata"), ({}, True, "plan"), ({}, False, "giris")):
            with tempfile.TemporaryDirectory() as k:
                v = self.sahte(k, r, girili).ver()
                self.assertEqual(v["hal"], hal, r)
                if hal == "tamam":
                    self.assertEqual([(l["tur"], l["yuzde"], l["model"], l["biter"]) for l in v["limitler"]], [("session", 80, "", "2026-01-01T00:00:00Z"), ("weekly_scoped", 100, "Fable", None)])
        self.assertEqual(limit.Limit(lambda: None).ver()["hal"], "yok")

    def test_eski_veri_kalir_giris_bitince_yenilenir(self):
        with tempfile.TemporaryDirectory() as k:
            l = self.sahte(k, {"usage_report": {"rate_limits": {"limits": [{"kind": "session", "percent": 5}]}}}, True)
            say = lambda: os.path.getsize(os.path.join(k, "say")) // 2
            ilk = l.ver()
            self.assertEqual(l.ver(), ilk)
            self.assertEqual(say(), 1)
            self.assertTrue(l.gir())
            l.giris.wait()
            self.assertGreaterEqual(l.ver()["zaman"], ilk["zaman"])
            self.assertEqual(say(), 3)
            self.sahte(k, {"usage_report": {"rate_limits": None}}, True)
            l.son = 0
            self.assertEqual(l.ver()["limitler"], ilk["limitler"])

    def test_soru_kendisi_oturum_sayilmaz(self):
        with tempfile.TemporaryDirectory() as k:
            for pid, kimlik in ((1, "asil"), (2, "soru")):
                with open(os.path.join(k, f"{pid}.json"), "w") as f:
                    json.dump({"pid": pid, "sessionId": kimlik}, f)
            o = sunucu.Okuyucu()
            o.surecler = lambda: ({1: "/x/claude --resume a", 2: "/x/claude " + " ".join(limit.SORU)}, {})
            o.masaustu = lambda: []
            eski = sunucu.KAYIT, sunucu.CODEX, sunucu.ANTIGRAVITY, sunucu.KOPRU
            sunucu.KAYIT = k
            sunucu.CODEX, sunucu.ANTIGRAVITY, sunucu.KOPRU = kopru.CodexOkuyucu(k), kopru.AntigravityOkuyucu(k), kopru.Kopru()
            try:
                self.assertEqual([x["id"] for x in o.topla()["oturumlar"]], ["asil"])
            finally:
                sunucu.KAYIT, sunucu.CODEX, sunucu.ANTIGRAVITY, sunucu.KOPRU = eski


if __name__ == "__main__":
    unittest.main()
