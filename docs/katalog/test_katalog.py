import os
import tempfile
import unittest

import katalog


class KatalogTesti(unittest.TestCase):
    def setUp(self):
        self.klasor = tempfile.TemporaryDirectory()
        self.addCleanup(self.klasor.cleanup)
        eski = katalog.NOTLAR
        katalog.NOTLAR = os.path.join(self.klasor.name, "notlar.json")
        self.addCleanup(setattr, katalog, "NOTLAR", eski)

    def test_yaz_oku(self):
        for metin in ("ilk", "ikinci ğüş"):
            katalog.not_yaz({"id": "sokak/cop", "ad": "Çöp", "durum": "duzelt", "metin": metin})
        katalog.not_yaz({"id": "sokak/bank", "ad": "Bank", "durum": "tamam", "metin": ""})
        n = katalog.notlari_oku()
        self.assertEqual((len(n), n["sokak/cop"]["metin"], n["sokak/bank"]["durum"]), (2, "ikinci ğüş", "tamam"))

    def test_bozuk_dosya_ezilmez(self):
        with open(katalog.NOTLAR, "w") as f:
            f.write("{yarım")
        with self.assertRaises(ValueError):
            katalog.not_yaz({"id": "sokak/cop", "ad": "Çöp", "durum": "duzelt", "metin": "x"})
        with open(katalog.NOTLAR) as f:
            self.assertEqual(f.read(), "{yarım")

    def test_uygunluk(self):
        iyi = {"id": "sokak/cop", "ad": "Çöp", "durum": "duzelt", "metin": "x"}
        self.assertTrue(katalog.not_uygun(iyi))
        for ek in ({"id": "cop"}, {"id": "../a"}, {"durum": "sil"}, {"metin": 3}, {"metin": "x" * 4001}, {"ad": None}):
            self.assertFalse(katalog.not_uygun({**iyi, **ek}), ek)
        self.assertFalse(katalog.not_uygun([]))

    def test_dosya_siniri(self):
        self.assertTrue(katalog.dosya_bul("/canli/varlik.js"))
        for yol in ("/canli/../sunucu.py", "/canli//etc/passwd", "/baska/varlik.js", "/canli", "/katalog.py"):
            self.assertIsNone(katalog.dosya_bul(yol), yol)


if __name__ == "__main__":
    unittest.main()
