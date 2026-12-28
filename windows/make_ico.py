import os
import struct
import sys

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICNS = os.path.join(KOK, "uygulama", "simge.icns")
ICO = os.path.join(KOK, "windows", "simge.ico")
PNG_IMZA = b"\x89PNG\r\n\x1a\n"
ISTENEN = {
    b"ic11": 32,
    b"ic12": 64,
    b"ic07": 128,
    b"ic08": 256,
}


def png_boyut(veri):
    if len(veri) >= 24 and veri[:8] == PNG_IMZA and veri[12:16] == b"IHDR":
        return struct.unpack(">II", veri[16:24])
    return 0, 0


def icns_coz(yol):
    with open(yol, "rb") as f:
        ham = f.read()
    if ham[:4] != b"icns":
        raise ValueError("Invalid .icns header")
    resimler = {}
    i = 8
    while i + 8 <= len(ham):
        tur, boy = struct.unpack(">4sI", ham[i : i + 8])
        if boy < 8 or i + boy > len(ham):
            break
        parca = ham[i + 8 : i + boy]
        i += boy
        if tur in ISTENEN and parca[:8] == PNG_IMZA:
            en, _ = png_boyut(parca)
            boyut = en if en > 0 else ISTENEN[tur]
            resimler[boyut] = parca
    return [resimler[k] for k in sorted(resimler)]


def ico_yaz(pngler, hedef):
    if not pngler:
        raise ValueError("No PNG icon chunks found in .icns")
    baslik = struct.pack("<HHH", 0, 1, len(pngler))
    ofset = 6 + 16 * len(pngler)
    dizin = bytearray()
    govde = bytearray()
    for p in pngler:
        w, h = png_boyut(p)
        wb = 0 if w >= 256 else max(1, w)
        hb = 0 if h >= 256 else max(1, h)
        dizin += struct.pack("<BBBBHHII", wb, hb, 0, 0, 1, 32, len(p), ofset)
        govde += p
        ofset += len(p)
    os.makedirs(os.path.dirname(hedef), exist_ok=True)
    with open(hedef, "wb") as f:
        f.write(baslik + bytes(dizin) + bytes(govde))


def main():
    kaynak = sys.argv[1] if len(sys.argv) > 1 else ICNS
    hedef = sys.argv[2] if len(sys.argv) > 2 else ICO
    pngler = icns_coz(kaynak)
    ico_yaz(pngler, hedef)
    print(f"Wrote {hedef} ({len(pngler)} icons)")


if __name__ == "__main__":
    main()
