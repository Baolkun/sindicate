import Cocoa
import WebKit

final class Televizyon: NSObject, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    static let betik = """
    (() => {
      const an = () => [...document.querySelectorAll("video")].filter((v) => v.readyState > 0).sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
      let son = "";
      const bildir = () => {
        const v = an(), d = v ? { t: Math.floor(v.currentTime), sure: isFinite(v.duration) ? Math.floor(v.duration) : 0, dur: v.paused || v.ended, en: v.videoWidth, alan: v.clientWidth * v.clientHeight } : { yok: true };
        const m = JSON.stringify(d);
        if (m !== son) { son = m; webkit.messageHandlers.hal.postMessage(d); }
      };
      window.__tv = {
        dur() { an()?.pause(); },
        oynat(geri) { const v = an(); if (!v) return; if (geri && !document.querySelector(".ad-showing")) v.currentTime = Math.max(0, v.currentTime - geri); v.play().catch(() => {}); },
        sar(n) { const v = an(); if (v && !document.querySelector(".ad-showing")) v.currentTime = Math.max(0, v.currentTime + n); },
      };
      for (const o of ["play", "pause", "ended", "loadedmetadata", "emptied"]) document.addEventListener(o, bildir, true);
      setInterval(bildir, 500);
    })();
    """
    static let youtube = """
    (() => {
      if (!/(^|\\.)youtube\\.com$/.test(location.hostname)) return;
      const s = document.createElement("style");
      s.textContent = `html.tv-video, html.tv-video body { overflow: hidden !important; }
        html.tv-video #movie_player { position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important; z-index: 2147483000 !important; background: #000; }
        html.tv-video ytd-app { visibility: hidden !important; }
        html.tv-video #movie_player { visibility: visible !important; }
        html.tv-video #movie_player .html5-video-container { width: 100% !important; height: 100% !important; }
        html.tv-video #movie_player video { left: 0 !important; top: 0 !important; width: 100% !important; height: 100% !important; object-fit: contain !important; }`;
      document.documentElement.append(s);
      window.__tvSayfa = false;
      let ayarli = "";
      const bak = () => {
        const video = location.pathname === "/watch" && !window.__tvSayfa, k = document.documentElement.classList;
        if (k.contains("tv-video") !== video) { k.toggle("tv-video", video); dispatchEvent(new Event("resize")); }
        const p = document.getElementById("movie_player"), l = p?.getAvailableQualityLevels?.() || [];
        if (!video || !l.length || document.querySelector(".ad-showing")) return;
        const boy = { hd2160: 2160, hd1440: 1440, hd1080: 1080, hd720: 720, large: 480 }, gerek = Math.min(innerHeight, innerWidth * 9 / 16) * devicePixelRatio;
        const uygun = l.filter((x) => boy[x]).sort((a, b) => boy[a] - boy[b]), sec = uygun.find((x) => boy[x] >= gerek) || uygun.at(-1), ad = location.search + sec;
        if (sec && ad !== ayarli) { ayarli = ad; p.setPlaybackQualityRange?.(sec, sec); }
      };
      window.__tvBak = bak;
      setInterval(bak, 700);
    })();
    """

    let web: WKWebView
    let dunya = WKContentWorld.world(name: "televizyon")
    unowned let sahne: WKWebView
    var kare: WKFrameInfo?
    var hal: [String: Any] = [:]
    var zaman = Date.distantPast
    lazy var krom = Krom(pencere: sahne.window, sahne: sahne) { [weak self] in self?.haber($0) }

    init(kap: NSView, sahne: WKWebView) {
        let ayar = WKWebViewConfiguration()
        ayar.mediaTypesRequiringUserActionForPlayback = []
        ayar.preferences.isElementFullscreenEnabled = false
        ayar.userContentController.addUserScript(WKUserScript(source: Self.betik, injectionTime: .atDocumentEnd, forMainFrameOnly: false, in: dunya))
        ayar.userContentController.addUserScript(WKUserScript(source: Self.youtube, injectionTime: .atDocumentEnd, forMainFrameOnly: true, in: .page))
        web = WKWebView(frame: .zero, configuration: ayar)
        self.sahne = sahne
        super.init()
        ayar.userContentController.add(self, contentWorld: dunya, name: "hal")
        web.customUserAgent = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15"
        web.navigationDelegate = self
        web.uiDelegate = self
        web.underPageBackgroundColor = .black
        web.allowsBackForwardNavigationGestures = true
        web.isHidden = true
        kap.addSubview(web)
    }

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        guard var d = m.body as? [String: Any] else { return }
        let ayni = kare.map { $0.isMainFrame == m.frameInfo.isMainFrame && $0.request.url == m.frameInfo.request.url } ?? false
        if d["yok"] != nil {
            guard ayni else { return }
            kare = nil
        } else if !ayni, kare != nil, Date().timeIntervalSince(zaman) < 3, (hal["dur"] as? Bool) == false || (hal["alan"] as? Double ?? 0) > (d["alan"] as? Double ?? 0) {
            return
        } else {
            kare = m.frameInfo
        }
        zaman = Date()
        hal = d
        d["ad"] = web.title ?? ""
        d["adres"] = web.url?.absoluteString ?? ""
        haber(d)
    }

    func haber(_ d: [String: Any]) {
        guard let v = try? JSONSerialization.data(withJSONObject: d) else { return }
        sahne.evaluateJavaScript("window.tvHaber?.(\(String(decoding: v, as: UTF8.self)))")
    }

    func video(_ js: String) {
        web.evaluateJavaScript("window.__tv?.\(js)", in: kare, in: dunya)
    }

    func emir(_ d: [String: Any], _ bitti: @escaping (Any?) -> Void) {
        let n = { (a: String) in CGFloat((d[a] as? NSNumber)?.doubleValue ?? 0) }
        switch d["is"] as? String {
        case "krom":
            return krom.getir { [self] s in
                if krom.acik { web.pauseAllMediaPlayback {}; goster(false) }
                bitti(s)
            }
        case "birak": krom.birak()
        case "yer" where krom.acik:
            if n("w") > 0, let p = sahne.window { krom.alan = Krom.ekranaCevir(p.convertToScreen(sahne.convert(NSRect(x: n("x"), y: sahne.isFlipped ? n("y") : sahne.bounds.height - n("y") - n("h"), width: n("w"), height: n("h")), to: nil))) }
            krom.goster(d["acik"] as? Bool ?? false)
        case "dur" where krom.acik:
            krom.cevir(true)
            return bitti(nil)
        case "oynat" where krom.acik: krom.cevir(false, geri: Int(n("geri")))
        case "sar" where krom.acik: krom.sar(Int(n("sn")))
        case "sayfa" where krom.acik: krom.sayfa(d["acik"] as? Bool ?? false)
        case "geri" where krom.acik: return bitti(false)
        case "sekmeler": return Krom.sekmeler(bitti)
        case "kromizin": kromIzin()
        case "tam": sahne.window?.toggleFullScreen(nil)
        case "yer":
            let boy = web.superview?.bounds.height ?? 0
            if n("w") > 0 { web.frame = NSRect(x: n("x"), y: boy - n("y") - n("h"), width: n("w"), height: n("h")) }
            goster(d["acik"] as? Bool ?? false)
        case "ac":
            guard let a = d["adres"] as? String, let u = URL(string: a), ["http", "https"].contains(u.scheme ?? ""), u.host != nil else { return bitti(false) }
            krom.birak()
            kare = nil
            web.load(URLRequest(url: u))
        case "dur":
            web.pauseAllMediaPlayback {}
            let k = WKSnapshotConfiguration()
            k.afterScreenUpdates = false
            guard !web.isHidden else { return bitti(nil) }
            return web.takeSnapshot(with: k) { r, _ in
                let b = r?.tiffRepresentation.flatMap(NSBitmapImageRep.init(data:))?.representation(using: .jpeg, properties: [.compressionFactor: 0.8])
                bitti(b.map { "data:image/jpeg;base64," + $0.base64EncodedString() })
            }
        case "oynat": video("oynat(\(Int(n("geri"))))")
        case "sar": video("sar(\(Int(n("sn"))))")
        case "geri": web.goBack()
        case "sayfa": web.evaluateJavaScript("window.__tvSayfa = \(d["acik"] as? Bool ?? false); window.__tvBak?.()")
        default: return bitti(false)
        }
        bitti(true)
    }

    func kromIzin() {
        let u = NSAlert()
        if krom.jsHal == "izin" {
            u.messageText = "macOS izni gerekiyor"
            u.informativeText = "Sistem Ayarları > Gizlilik ve Güvenlik > Otomasyon bölümünde Sindicate'in altındaki Google Chrome'u aç."
        } else {
            u.messageText = "Chrome'da bir ayar gerekiyor"
            u.informativeText = "Chrome öndeyken ekranın üstündeki menüden Görünüm > Geliştirici > Apple Events'ten JavaScript'e izin ver'i aç.\n\nBu ayar, Otomasyon izni verdiğin uygulamaların Chrome sayfalarında komut çalıştırmasını sağlar. İstediğin zaman aynı yerden kapatabilirsin."
        }
        u.addButton(withTitle: "Tamam")
        if let p = sahne.window { u.beginSheetModal(for: p) }
    }

    func goster(_ v: Bool) {
        if !v, let f = web.window?.firstResponder as? NSView, f.isDescendant(of: web) { web.window?.makeFirstResponder(sahne) }
        web.isHidden = !v
    }

    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(["http", "https", "about", "blob", "data"].contains(a.request.url?.scheme ?? "") ? .allow : .cancel)
    }

    func webView(_ w: WKWebView, didCommit n: WKNavigation!) {
        kare = nil
        hal = [:]
        haber(["sayfa": true, "adres": w.url?.absoluteString ?? "", "ad": w.title ?? ""])
    }

    func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
        haber(["bitti": true, "adres": w.url?.absoluteString ?? "", "ad": w.title ?? ""])
    }

    func hata(_ e: Error) {
        let k = (e as NSError).code
        if k != NSURLErrorCancelled && k != 102 { haber(["hata": e.localizedDescription]) }
    }
    func webView(_ w: WKWebView, didFail n: WKNavigation!, withError e: Error) { hata(e) }
    func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) { hata(e) }
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { kare = nil; haber(["hata": "Sayfa kapandı"]) }

    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures f: WKWindowFeatures) -> WKWebView? {
        let uc = { (u: URL?) in u?.host?.split(separator: ".").suffix(2).joined(separator: ".") }
        if a.navigationType == .linkActivated, let u = a.request.url, uc(u) == uc(w.url) { w.load(URLRequest(url: u)) }
        return nil
    }

    func webView(_ w: WKWebView, requestMediaCapturePermissionFor o: WKSecurityOrigin, initiatedByFrame f: WKFrameInfo, type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) {
        decisionHandler(.deny)
    }
}
