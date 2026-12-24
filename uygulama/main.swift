import Cocoa
import WebKit

final class Pencere: NSWindow {
    var tam = false
    var donus = NSRect.zero
    var degisti: (() -> Void)?
    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { true }

    override func toggleFullScreen(_ s: Any?) {
        guard let e = screen ?? NSScreen.main else { return }
        tam.toggle()
        let ilk = firstResponder
        if tam {
            donus = frame
            setFrameAutosaveName("")
            styleMask = [.borderless, .miniaturizable, .closable, .resizable]
            setFrame(e.frame, display: true)
        } else {
            styleMask = [.titled, .closable, .miniaturizable, .resizable]
            title = "Sindicate"
            setFrame(donus, display: true)
            setFrameAutosaveName("ana")
        }
        NSApp.presentationOptions = tam ? [.autoHideMenuBar, .autoHideDock] : []
        makeFirstResponder(ilk)
        makeKeyAndOrderFront(nil)
        degisti?()
    }

    override func performClose(_ s: Any?) { if tam { toggleFullScreen(nil) }; super.performClose(s) }
    override func performMiniaturize(_ s: Any?) { if tam { toggleFullScreen(nil) }; super.performMiniaturize(s) }
}

final class Ekran: WKWebView {
    override func acceptsFirstMouse(for e: NSEvent?) -> Bool { true }
}

final class Uygulama: NSObject, NSApplicationDelegate, NSWindowDelegate, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandlerWithReply {
    let sunucu = Process()
    let giris = Pipe()
    let cikis = Pipe()
    var pencere: Pencere!
    var web: WKWebView!
    var tv: Televizyon!
    var bosta = false
    let serit = NSView()

    func applicationDidFinishLaunching(_ n: Notification) {
        menuKur()
        let ayar = WKWebViewConfiguration()
        ayar.mediaTypesRequiringUserActionForPlayback = []
        ayar.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "gonder")
        ayar.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "tv")
        web = Ekran(frame: .zero, configuration: ayar)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.underPageBackgroundColor = NSColor(red: 0.03, green: 0.02, blue: 0.06, alpha: 1)
        pencere = Pencere(contentRect: NSRect(x: 0, y: 0, width: 1440, height: 900),
                           styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        pencere.title = "Sindicate"
        pencere.isReleasedWhenClosed = false
        pencere.delegate = self
        pencere.contentMinSize = NSSize(width: 1100, height: 692)
        pencere.appearance = NSAppearance(named: .darkAqua)
        let kap = NSView(frame: pencere.contentLayoutRect)
        web.frame = kap.bounds
        web.autoresizingMask = [.width, .height]
        kap.addSubview(web)
        tv = Televizyon(kap: kap, sahne: web)
        pencere.contentView = kap
        pencere.collectionBehavior = [.fullScreenPrimary]
        pencere.degisti = { [weak self] in
            guard let self, let k = self.pencere.contentView else { return }
            let ust = self.pencere.tam ? self.pencere.screen?.safeAreaInsets.top ?? 0 : 0
            self.serit.frame = NSRect(x: 0, y: k.bounds.height - ust, width: k.bounds.width, height: ust)
            self.serit.isHidden = ust == 0
            self.web.frame = NSRect(x: 0, y: 0, width: k.bounds.width, height: k.bounds.height - ust)
            self.tv.krom.tam = self.pencere.tam
            self.web.evaluateJavaScript("window.tvYer?.();window.tvTam?.(\(self.pencere.tam));window.tamHal?.(\(self.pencere.tam))")
        }
        serit.wantsLayer = true
        serit.layer?.backgroundColor = NSColor.black.cgColor
        serit.isHidden = true
        serit.autoresizingMask = [.width, .minYMargin]
        kap.addSubview(serit)
        pencere.center()
        pencere.setFrameAutosaveName("ana")
        pencere.makeKeyAndOrderFront(nil)
        NSApp.activate()
        Krom.kurtar()
        baslat()
        Timer.scheduledTimer(withTimeInterval: 3, repeats: true) { [weak self] _ in
            let sure = CGEventSource.secondsSinceLastEventType(.combinedSessionState, eventType: CGEventType(rawValue: ~0)!)
            let yeni = sure > 900
            guard let self, yeni != self.bosta else { return }
            self.bosta = yeni
            self.web.evaluateJavaScript("window.sesBosta?.(\(yeni))")
        }
    }

    let sira = DispatchQueue(label: "gonder")
    var kok: URL?

    func oturum(_ id: String) -> [String: Any]? {
        guard let kok, let adres = URL(string: "/durum", relativeTo: kok) else { return nil }
        var istek = URLRequest(url: adres), v: Data?
        istek.setValue(kok.query.map { String($0.dropFirst(2)) }, forHTTPHeaderField: "X-Kontrol")
        let bitti = DispatchSemaphore(value: 0)
        URLSession.shared.dataTask(with: istek) { d, _, _ in v = d; bitti.signal() }.resume()
        bitti.wait()
        guard let v, let d = try? JSONSerialization.jsonObject(with: v) as? [String: Any] else { return nil }
        return (d["oturumlar"] as? [[String: Any]])?.first { $0["id"] as? String == id }
    }

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
        guard m.frameInfo.isMainFrame, m.frameInfo.securityOrigin.host == "127.0.0.1" else { return replyHandler("hata", nil) }
        if m.name == "tv" { return tv.emir(m.body as? [String: Any] ?? [:]) { replyHandler($0, nil) } }
        guard let d = m.body as? [String: String], let metin = d["metin"], let id = d["id"] ?? d["klasor"] else { return replyHandler("hata", nil) }
        let klasor = d["klasor"], one: (Bool) -> Void = { v in DispatchQueue.main.sync { self.pencere.level = v ? .floating : .normal; if !v { self.tv.krom.katman() } } }
        ortme(false)
        sira.async {
            let sonuc = klasor.map { Gonderici.iseAl($0, metin, one: one) } ?? Gonderici.gonder(id, metin, ad: self.oturum(id)?["ad"] as? String ?? "", one: one, kilitli: { self.oturum(id)?["kilitli"] as? Bool ?? true })
            DispatchQueue.main.async {
                self.ortme(true)
                replyHandler(sonuc, nil)
            }
        }
    }

    func ortme(_ v: Bool) {
        pencere.alphaValue = v ? 1 : 0.99
        pencere.isOpaque = v && !tv.krom.gorunur
    }

    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures f: WKWindowFeatures) -> WKWebView? {
        if let u = a.request.url, u.scheme == "https" { NSWorkspace.shared.open(u) }
        return nil
    }

    func pythonVar() -> Bool {
        let p = Process(), o = Pipe()
        p.executableURL = URL(fileURLWithPath: "/usr/bin/xcode-select")
        p.arguments = ["-p"]
        p.standardOutput = o
        p.standardError = Pipe()
        do { try p.run() } catch { return false }
        let yol = String(decoding: o.fileHandleForReading.readDataToEndOfFile(), as: UTF8.self).trimmingCharacters(in: .whitespacesAndNewlines)
        p.waitUntilExit()
        return p.terminationStatus == 0 && FileManager.default.isExecutableFile(atPath: yol + "/usr/bin/python3")
    }

    func baslat() {
        guard pythonVar() else {
            let u = NSAlert()
            u.messageText = "Apple's developer tools are needed"
            u.informativeText = "Sindicate uses Apple's free command line tools to read your sessions. Click Install and follow Apple's window. Sindicate starts by itself when the installation is done."
            u.addButton(withTitle: "Install")
            u.addButton(withTitle: "Cancel")
            guard u.runModal() == .alertFirstButtonReturn else { return NSApp.terminate(nil) }
            let p = Process()
            p.executableURL = URL(fileURLWithPath: "/usr/bin/xcode-select")
            p.arguments = ["--install"]
            try? p.run()
            web.loadHTMLString("<body style='background:#08050f;color:#ddd;font:20px -apple-system;display:grid;place-items:center;height:95vh;text-align:center'><p>Waiting for Apple's developer tools.<br>Sindicate starts by itself when they are installed.<br><br>If you closed Apple's window, quit Sindicate and open it again.</p>", baseURL: nil)
            Timer.scheduledTimer(withTimeInterval: 3, repeats: true) { [weak self] t in
                guard let self, self.pythonVar() else { return }
                t.invalidate()
                self.baslat()
            }
            return
        }
        sunucu.executableURL = URL(fileURLWithPath: "/usr/bin/python3")
        sunucu.arguments = [Bundle.main.resourcePath! + "/sunucu.py", "--uygulama", "--kapi", "8792"]
        sunucu.standardInput = giris
        sunucu.standardOutput = cikis
        cikis.fileHandleForReading.readabilityHandler = { [weak self] f in
            let satir = String(decoding: f.availableData, as: UTF8.self)
            f.readabilityHandler = nil
            DispatchQueue.main.async { self?.ac(URL(string: satir.trimmingCharacters(in: .whitespacesAndNewlines))) }
        }
        do { try sunucu.run() } catch { ac(nil) }
    }

    func ac(_ adres: URL?) {
        guard let adres, adres.host == "127.0.0.1" else {
            let u = NSAlert()
            u.messageText = "Sindicate could not start"
            u.informativeText = "The part that reads your sessions did not open. Quit the app and open it again."
            u.runModal()
            NSApp.terminate(nil)
            return
        }
        kok = adres
        web.load(URLRequest(url: URL(string: adres.absoluteString + "&ses")!))
    }

    func menuKur() {
        let ana = NSMenu(), uyg = NSMenuItem(), duz = NSMenuItem(), pen = NSMenuItem()
        uyg.submenu = NSMenu()
        uyg.submenu!.addItem(withTitle: "Hide Sindicate", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        uyg.submenu!.addItem(withTitle: "Quit Sindicate", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        duz.submenu = NSMenu(title: "Edit")
        duz.submenu!.addItem(withTitle: "Undo", action: Selector(("undo:")), keyEquivalent: "z")
        duz.submenu!.addItem(withTitle: "Cut", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
        duz.submenu!.addItem(withTitle: "Paste", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
        duz.submenu!.addItem(withTitle: "Copy", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
        duz.submenu!.addItem(withTitle: "Select All", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")
        pen.submenu = NSMenu(title: "Window")
        pen.submenu!.addItem(withTitle: "Minimize", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
        pen.submenu!.addItem(withTitle: "Close", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
        let tam = pen.submenu!.addItem(withTitle: "Enter Full Screen", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f")
        tam.keyEquivalentModifierMask = [.command, .control]
        [uyg, duz, pen].forEach(ana.addItem)
        NSApp.mainMenu = ana
    }

    func applicationShouldHandleReopen(_ a: NSApplication, hasVisibleWindows v: Bool) -> Bool {
        pencere.makeKeyAndOrderFront(nil)
        web.evaluateJavaScript("window.sesDurdur?.(false)")
        return true
    }

    func windowDidMove(_ n: Notification) { web.evaluateJavaScript("window.tvYer?.()") }
    func windowDidBecomeKey(_ n: Notification) { tv?.krom.katman() }
    func windowDidDeminiaturize(_ n: Notification) { tv.krom.katman() }
    func windowWillMiniaturize(_ n: Notification) { web.evaluateJavaScript("window.tvBirak?.()") }
    func applicationWillHide(_ n: Notification) { web.evaluateJavaScript("window.tvBirak?.()") }

    func windowWillClose(_ n: Notification) {
        web.evaluateJavaScript("window.tvBirak?.()")
        tv.web.pauseAllMediaPlayback {}
        web.evaluateJavaScript("window.sesDurdur?.(true)")
    }

    func applicationWillTerminate(_ n: Notification) {
        tv?.krom.birak()
        if sunucu.isRunning { sunucu.terminate() }
    }
}

let temsilci = Uygulama()
NSApplication.shared.delegate = temsilci
NSApplication.shared.setActivationPolicy(.regular)
NSApplication.shared.run()
