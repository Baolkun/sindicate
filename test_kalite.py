import os
import subprocess
import sys
import tempfile
import unittest

import kalite


class GizliTaramaTesti(unittest.TestCase):
    def test_gercek_kalip_yakalanir_ve_maskelenir(self):
        fake_aws = "AKIA" + "IOSFODNN7EXAMPLE"
        fake_gh = "ghp_" + "a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8"
        metin = f'aws = "{fake_aws}"\ntoken = "{fake_gh}"\napi_key = "supersecretvalue12345"\n'
        bulgular = kalite.gizli_tara(metin)
        turler = {b["tur"] for b in bulgular}
        self.assertIn("aws_key", turler)
        self.assertIn("github_token", turler)
        self.assertIn("hardcoded_secret", turler)
        for b in bulgular:
            self.assertNotIn(fake_aws, b["ornek"])
            self.assertNotIn(fake_gh, b["ornek"])
            self.assertNotIn("supersecretvalue12345", b["ornek"])
            self.assertTrue(b["ornek"].endswith("…"))

    def test_ornek_deger_atlanir(self):
        metin = 'api_key = "your_example_placeholder_key"\npassword = "changeme_please_123"\n'
        self.assertEqual(kalite.gizli_tara(metin), [])


class TokenTesti(unittest.TestCase):
    def test_toplam_ve_onbellek_orani(self):
        t = kalite.bos_token()
        kalite.token_ekle(t, {"input_tokens": 1000, "output_tokens": 500, "cache_read_input_tokens": 9000})
        ozet = kalite.token_ozet(t)
        self.assertEqual(ozet["toplam"], 10500)
        self.assertEqual(ozet["verim"], 90)
        self.assertEqual(ozet["uyari"], "")

    def test_yuksek_kullanim_uyarisi(self):
        t = kalite.token_ekle(kalite.bos_token(), {"input_tokens": 250000, "output_tokens": 5000})
        ozet = kalite.token_ozet(t)
        self.assertIn("High token usage", ozet["uyari"])

    def test_dusuk_onbellek_uyarisi(self):
        t = kalite.token_ekle(kalite.bos_token(), {"input_tokens": 50000, "cache_read_input_tokens": 1000})
        ozet = kalite.token_ozet(t)
        self.assertIn("Low cache hit rate", ozet["uyari"])


class KaliteDegerlendirmeTesti(unittest.TestCase):
    def test_temiz_duzenleme_ve_test(self):
        k = kalite.kalite_degerlendir(
            {"dosyalar": ["a.py"], "son_duzenleme": 100, "son_test": 200, "son_derleme": 200},
            durum="bitti",
        )
        self.assertEqual(k["hal"], "pass")
        self.assertTrue(k["test_gecti"])
        self.assertTrue(k["derleme_gecti"])

    def test_testsiz_bitis_uyari_verir(self):
        k = kalite.kalite_degerlendir({"dosyalar": ["a.py"], "son_duzenleme": 100}, durum="bitti")
        self.assertEqual(k["hal"], "warn")
        self.assertFalse(k["test_gecti"])

    def test_gizli_ve_test_hatasi_fail_verir(self):
        k1 = kalite.kalite_degerlendir({"gizli": [{"tur": "aws_key", "ornek": "AKIA…"}]}, durum="calisiyor")
        self.assertEqual(k1["hal"], "fail")
        k2 = kalite.kalite_degerlendir({"dosyalar": ["a.py"], "son_duzenleme": 10, "son_test": 20, "test_basarisiz": True})
        self.assertEqual(k2["hal"], "fail")

    def test_dongu_ve_tekrar_okuma(self):
        k = kalite.kalite_degerlendir({"ardisik_hata": 4, "okuma_sayilari": {"src/main.py": 5}})
        self.assertEqual(k["hal"], "fail")
        self.assertTrue(any("Retry loop" in u for u in k["uyarilar"]))
        self.assertTrue(any("Repeated reads" in u for u in k["uyarilar"]))


class CakismaTesti(unittest.TestCase):
    def test_ayni_dosya_cakismasi(self):
        oturumlar = [
            {"id": "a", "ad": "Claude", "saglayici": "claude", "durum": "calisiyor", "cwd": "/repo", "kalite": {"hal": "pass", "dosyalar": ["/repo/app.py"], "uyarilar": []}},
            {"id": "b", "ad": "Codex", "saglayici": "codex", "durum": "calisiyor", "cwd": "/repo", "kalite": {"hal": "pass", "dosyalar": ["/repo/app.py"], "uyarilar": []}},
            {"id": "c", "ad": "Idle", "saglayici": "antigravity", "durum": "bosta", "cwd": "/repo", "kalite": {"hal": "pass", "dosyalar": ["/repo/app.py"], "uyarilar": []}},
        ]
        kalite.cakisma_bul(oturumlar)
        self.assertEqual(len(oturumlar[0]["cakisma"]), 1)
        self.assertEqual(oturumlar[0]["cakisma"][0]["id"], "b")
        self.assertEqual(oturumlar[0]["kalite"]["hal"], "warn")
        self.assertEqual(oturumlar[2]["cakisma"], [])


class CalismaAlaniDenetleTesti(unittest.TestCase):
    def test_git_depo_denetimi(self):
        with tempfile.TemporaryDirectory() as k:
            subprocess.run(["git", "init"], cwd=k, capture_output=True, check=True)
            subprocess.run(["git", "config", "user.email", "test@example.com"], cwd=k, capture_output=True, check=True)
            subprocess.run(["git", "config", "user.name", "Test"], cwd=k, capture_output=True, check=True)
            dosya = os.path.join(k, "app.py")
            with open(dosya, "w", encoding="utf-8") as f:
                f.write("x = 1\n")
            subprocess.run(["git", "add", "."], cwd=k, capture_output=True, check=True)
            subprocess.run(["git", "commit", "-m", "init"], cwd=k, capture_output=True, check=True)

            # Clean edit + passing check command
            with open(dosya, "w", encoding="utf-8") as f:
                f.write("x = 2\n")
            ok = kalite.calisma_alani_denetle(k, [sys.executable, "-c", "print('ok')"])
            self.assertEqual(ok["hal"], "pass")
            self.assertTrue(ok["test"]["gecti"])
            self.assertIn("app.py", ok["dosyalar"])

            # Secret + conflict marker -> fail
            fake_aws = "AKIA" + "IOSFODNN7EXAMPLE"
            with open(dosya, "w", encoding="utf-8") as f:
                f.write(f"KEY = '{fake_aws}'\n<<<<<<< HEAD\nbreakpoint()\n")
            bad = kalite.calisma_alani_denetle(k, [sys.executable, "-c", "import sys; sys.exit(1)"])
            self.assertEqual(bad["hal"], "fail")
            self.assertFalse(bad["test"]["gecti"])
            self.assertTrue(len(bad["gizli"]) >= 1)


class BaglamPaketiTesti(unittest.TestCase):
    def test_uzunluk_siniri_ve_eslesme(self):
        oturumlar = [
            {"id": "1", "ad": "Auth fix", "saglayici": "codex", "klasor": "myapp", "durum": "calisiyor", "kalite": {"dosyalar": ["auth.py"]}},
            {"id": "2", "ad": "UI polish", "saglayici": "claude", "klasor": "myapp", "durum": "bitti", "ekran": "Cleaned layout " * 20, "bitis": 100},
        ]
        notlar = {"hal": "tamam", "notlar": [["notes/myapp-auth.md", 0, 1, "MyApp Auth Design"]]}
        paket = kalite.baglam_paketi("myapp", "auth", oturumlar, notlar, lambda _: "Use JWT tokens " * 30, sinir=260)
        self.assertLessEqual(len(paket["metin"]), 260)
        self.assertEqual(len(paket["aktif"]), 1)
        self.assertEqual(len(paket["son_biten"]), 1)
        self.assertEqual(len(paket["notlar"]), 1)


if __name__ == "__main__":
    unittest.main()
