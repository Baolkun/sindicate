# Sindicate

Claude Code oturumlarını piksel bir şehirde çalışan insanlar olarak gösteren Mac uygulaması. Çalışan masasında yazar, işi biten ya da soru soran merdivenden inip kaldırımda sıraya girer.

*A Mac app that shows your Claude Code sessions as people working in a pixel art city. The interface is in Turkish for now.*

![Ofis](docs/resim/ofis.png)

## Neler yapar

- **Departmanlar.** İlk açılışta klasörlerine bakıp bir şehir önerir. Departmanları sen seçer, adlandırır, renklendirirsin; en çok altı bina açılır, listede üstte olan en büyük binaya oturur.
- **Klasöre göre eşya.** Odalar klasör adlarından döşenir: `weather` geçen klasör küre, `music` gitar, `shop` alışveriş arabası getirir.
- **Sunucu odası.** Obsidian kullanıyorsan notların odanın ortasında döner. Odaya tıklayınca notların haritası açılır.
- **Sıra.** Biten işler sırayla önüne gelir, "Tamam" deyince sıradaki gelir. Oturuma buradan cevap da yazabilirsin.
- **Monitör.** Çalışırken video izlersin, bir oturum seni beklediğinde video durur.

![Not haritası](docs/resim/harita.png)

## Gerekenler

- macOS 14 ya da yenisi
- Claude masaüstü uygulaması (Code sekmesi) ya da terminaldeki Claude Code
- Apple'ın komut satırı araçları: `xcode-select --install`

## Kurulum

```bash
git clone https://github.com/Baolkun/sindicate.git
cd sindicate
./uygulama/yap.sh
open ~/Applications/Sindicate.app
```

`yap.sh` uygulamayı kendi Mac'inde derler ve `~/Applications` klasörüne koyar.

## İzinler

Mac bunları ilk gerektiğinde sorar. Vermezsen yalnız o özellik çalışmaz.

| İzin | Ne için |
| --- | --- |
| Erişilebilirlik | Oturuma buradan mesaj göndermek, Chrome penceresini monitöre yerleştirmek |
| Masaüstü ya da Belgeler | Obsidian notların o klasördeyse haritayı çizmek |
| Chrome otomasyonu | Monitördeki Chrome videosunu durdurup başlatmak |

## Gizlilik

Oturumların ve notların Mac'inden çıkmaz. Uygulama `~/.claude` içindeki oturum kayıtlarını ve Obsidian notlarını yalnız okur, değiştirmez. Kendi ayarlarını `~/Library/Application Support/Kontrol Merkezi/` klasöründe tutar. Sunucu yalnız `127.0.0.1` adresinde açılır.

## Geliştirme

```bash
python3 test_sunucu.py
node test_bolumler.mjs
node test_televizyon.mjs
python3 sunucu.py --kapi 8793
```

Son komuttan sonra tarayıcıda `http://127.0.0.1:8793` adresini aç. Çizimler `web/` içinde, düz JavaScript; ek paket yok.
