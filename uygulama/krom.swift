import Cocoa
import IOKit.pwr_mgt
import os

final class Krom {
    static let kimlik = "com.google.Chrome"
    let haber: ([String: Any]) -> Void
    weak var pencere: NSWindow?
    weak var sahne: NSView?
    var sonYer = CGRect.zero
    var sonDeneme = Date.distantPast
    var elleYay = true
    var pid: pid_t = 0
    var hedef: AXUIElement?
    var eski = CGRect.zero
    var alan = CGRect.zero
    var pay = NSEdgeInsets()
    var yay = false
    var kod = ""
    var kimlikNo = ""
    var jsHal = "bilinmiyor"
    var sonHata = 0
    var mesgul = false
    var tam = false
    var fare: Timer?
    let gecis = OSAllocatedUnfairLock<(uyg: AXUIElement, pencere: AXUIElement, alan: CGRect)?>(uncheckedState: nil)
    var kapan: CFMachPort?
    var bekleyen = false
    var yonZamani = Date.distantPast
    static let isaret: Int64 = 0x51D1
    var izleyen: NSObjectProtocol?
    static let kenar: CGFloat = 8
    static let betik = (try? String(contentsOf: Bundle.main.resourceURL!.appendingPathComponent("krom.js"), encoding: .utf8)) ?? ""
    var gorunur = false
    var bizDurdurduk = false
    var bekle = Date.distantPast
    var saat: Timer?
    var yerlesti = false
    var acma = 0
    let baslik = NSView()
    var izinli = false
    var acik: Bool { hedef != nil }

    init(pencere: NSWindow?, sahne: NSView?, haber: @escaping ([String: Any]) -> Void) {
        self.pencere = pencere
        self.sahne = sahne
        self.haber = haber
        izleyen = NSWorkspace.shared.notificationCenter.addObserver(forName: NSWorkspace.didActivateApplicationNotification, object: nil, queue: .main) { [weak self] _ in self?.katman() }
    }

    static func oynuyor(_ pid: pid_t) -> Bool {
        var r: Unmanaged<CFDictionary>?
        guard IOPMCopyAssertionsByProcess(&r) == kIOReturnSuccess, let d = r?.takeRetainedValue() as? [NSNumber: [[String: Any]]] else { return false }
        return (d[NSNumber(value: pid)] ?? []).contains { $0["AssertName"] as? String == "Video Wake Lock" }
    }

    static func asil() -> NSRunningApplication? { NSRunningApplication.runningApplications(withBundleIdentifier: kimlik).first { $0.activationPolicy == .regular } }

    static func kutu(_ p: AXUIElement) -> CGRect? {
        guard let k = Gonderici.al(p, "AXPosition"), let b = Gonderici.al(p, "AXSize") else { return nil }
        var n = CGPoint.zero, s = CGSize.zero
        AXValueGetValue(k as! AXValue, .cgPoint, &n)
        AXValueGetValue(b as! AXValue, .cgSize, &s)
        return CGRect(origin: n, size: s)
    }

    static func tasi(_ p: AXUIElement, _ r: CGRect) {
        var n = r.origin, s = r.size
        let k = AXValueCreate(.cgPoint, &n)!, b = AXValueCreate(.cgSize, &s)!
        AXUIElementSetAttributeValue(p, "AXSize" as CFString, b)
        AXUIElementSetAttributeValue(p, "AXPosition" as CFString, k)
        AXUIElementSetAttributeValue(p, "AXSize" as CFString, b)
    }

    static func ekranaCevir(_ r: NSRect) -> CGRect {
        CGRect(x: r.minX, y: (NSScreen.screens.first?.frame.maxY ?? 0) - r.maxY, width: r.width, height: r.height)
    }

    static func medyaTusu() {
        for a in [0xa, 0xb] {
            NSEvent.otherEvent(with: .systemDefined, location: .zero, modifierFlags: NSEvent.ModifierFlags(rawValue: UInt(a << 8)), timestamp: 0, windowNumber: 0, context: nil, subtype: 8, data1: (16 << 16) | (a << 8), data2: -1)?.cgEvent?.post(tap: .cghidEventTap)
        }
    }

    func getir(_ bitti: @escaping (String) -> Void, _ deneme: Int = 0) {
        guard AXIsProcessTrusted() else {
            _ = AXIsProcessTrustedWithOptions([kAXTrustedCheckOptionPrompt.takeUnretainedValue() as String: true] as CFDictionary)
            return bitti("izin")
        }
        guard let yol = NSWorkspace.shared.urlForApplication(withBundleIdentifier: Self.kimlik) else { return bitti("yok") }
        let bekleAc = { [self] in
            if acma > 12 { acma = 0; return bitti("penceresiz") }
            acma += 1
            if acma == 1 { NSWorkspace.shared.openApplication(at: yol, configuration: NSWorkspace.OpenConfiguration()) }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { self.getir(bitti) }
        }
        guard let u = Self.asil() else { return bekleAc() }
        pid = u.processIdentifier
        let a = AXUIElementCreateApplication(pid)
        guard let p = Gonderici.pencereler(a).first(where: { Gonderici.al($0, "AXSubrole") as? String == "AXStandardWindow" }), let k = Self.kutu(p) else { return bekleAc() }
        acma = 0
        if Gonderici.al(p, "AXFullScreen") as? Bool == true {
            if deneme > 5 { return bitti("tam") }
            if deneme == 0 { AXUIElementSetAttributeValue(p, "AXFullScreen" as CFString, kCFBooleanFalse) }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { self.getir(bitti, deneme + 1) }
            return
        }
        if deneme > 0 && !yerlesti {
            yerlesti = true
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.9) { self.getir(bitti, 1) }
            return
        }
        yerlesti = false
        AXUIElementSetAttributeValue(p, "AXMinimized" as CFString, kCFBooleanFalse)
        hedef = p
        eski = k
        bizDurdurduk = false
        yay = false
        kod = ""
        jsHal = "bilinmiyor"
        kimlikNo = ""
        izinIste()
        pay = Self.payBul(p, k)
        saat = Timer.scheduledTimer(withTimeInterval: 0.7, repeats: true) { [weak self] _ in self?.bak() }
        fare = Timer.scheduledTimer(withTimeInterval: 0.04, repeats: true) { [weak self] _ in self?.fareBak() }
        kapanKur()
        bitti("oldu")
    }

    func izinIste(_ sor: Bool = true) {
        DispatchQueue.global().async {
            let h = NSAppleEventDescriptor(bundleIdentifier: Self.kimlik)
            let s = AEDeterminePermissionToAutomateTarget(h.aeDesc, typeWildCard, typeWildCard, sor)
            DispatchQueue.main.async {
                self.izinli = s == noErr
                if self.izinli { if self.jsHal == "izin" { self.jsHal = "bilinmiyor" } } else if s != OSStatus(procNotFound) { self.jsHal = "izin" }
            }
        }
    }

    static func sekmeler(_ bitti: @escaping (Any?) -> Void) {
        guard let pid = asil()?.processIdentifier else { return bitti([String]()) }
        DispatchQueue.global(qos: .utility).async {
            var l: [String]?
            let h = NSAppleEventDescriptor(bundleIdentifier: kimlik)
            if AEDeterminePermissionToAutomateTarget(h.aeDesc, typeWildCard, typeWildCard, false) == noErr, let r = sor(pid, ozellik("ID  ", hepsi("CrTb", hepsi("cwin")))).0 { l = liste(r).flatMap(liste).compactMap(\.stringValue) }
            DispatchQueue.main.async { bitti(l) }
        }
    }

    static func payBul(_ p: AXUIElement, _ k: CGRect) -> NSEdgeInsets {
        var en = CGRect.zero
        func gez(_ e: AXUIElement, _ derin: Int) {
            if derin > 8 { return }
            for c in Gonderici.al(e, "AXChildren") as? [AXUIElement] ?? [] {
                guard let r = kutu(c), r.width > k.width * 0.5, r.height > k.height * 0.5 else { continue }
                if r.minY > k.minY + 20, en == .zero || r.minY >= en.minY { en = r }
                if Gonderici.al(c, "AXRole") as? String != "AXWebArea" { gez(c, derin + 1) }
            }
        }
        gez(p, 0)
        if en == .zero { return NSEdgeInsets(top: 87, left: 0, bottom: 0, right: 0) }
        return NSEdgeInsets(top: en.minY - k.minY, left: en.minX - k.minX, bottom: max(0, k.maxY - en.maxY), right: max(0, k.maxX - en.maxX))
    }

    static func dort(_ s: String) -> FourCharCode { s.utf8.reduce(0) { $0 << 8 | FourCharCode($1) } }

    static func nesne(_ tur: String, _ bicim: String, _ sec: NSAppleEventDescriptor, _ icinde: NSAppleEventDescriptor) -> NSAppleEventDescriptor {
        let r = NSAppleEventDescriptor.record()
        r.setDescriptor(NSAppleEventDescriptor(typeCode: dort(tur)), forKeyword: dort("want"))
        r.setDescriptor(NSAppleEventDescriptor(enumCode: dort(bicim)), forKeyword: dort("form"))
        r.setDescriptor(sec, forKeyword: dort("seld"))
        r.setDescriptor(icinde, forKeyword: dort("from"))
        return r.coerce(toDescriptorType: dort("obj ")) ?? r
    }

    static func ozellik(_ ad: String, _ n: NSAppleEventDescriptor) -> NSAppleEventDescriptor { nesne("prop", "prop", NSAppleEventDescriptor(typeCode: dort(ad)), n) }

    static func hepsi(_ tur: String, _ icinde: NSAppleEventDescriptor = .null()) -> NSAppleEventDescriptor {
        var h = dort("all ")
        return nesne(tur, "indx", NSAppleEventDescriptor(descriptorType: dort("abso"), bytes: &h, length: 4)!, icinde)
    }

    static func liste(_ d: NSAppleEventDescriptor) -> [NSAppleEventDescriptor] {
        d.descriptorType == dort("list") ? (0..<d.numberOfItems).compactMap { d.atIndex($0 + 1) } : [d]
    }

    static func sor(_ pid: pid_t, _ n: NSAppleEventDescriptor, js: String? = nil) -> (NSAppleEventDescriptor?, Int) {
        let o = NSAppleEventDescriptor(eventClass: dort(js == nil ? "core" : "CrSu"), eventID: dort(js == nil ? "getd" : "ExJa"), targetDescriptor: NSAppleEventDescriptor(processIdentifier: pid), returnID: -1, transactionID: 0)
        o.setParam(n, forKeyword: dort("----"))
        if let js { o.setParam(NSAppleEventDescriptor(string: js), forKeyword: dort("JvSc")) }
        do {
            let r = try o.sendEvent(options: [.waitForReply, .neverInteract], timeout: 2)
            let h = Int(r.paramDescriptor(forKeyword: dort("errn"))?.int32Value ?? 0)
            return (h == 0 ? r.paramDescriptor(forKeyword: dort("----")) : nil, h)
        } catch { return (nil, (error as NSError).code) }
    }

    static func numaraBul(_ pid: pid_t, _ k: CGRect) -> (String, Int) {
        let (n, h) = sor(pid, ozellik("ID  ", hepsi("cwin"))), (b, h2) = sor(pid, ozellik("pbnd", hepsi("cwin")))
        guard let n, let b else { return ("", h != 0 ? h : h2) }
        let l = zip(liste(n), liste(b)).compactMap { a, d -> (String, CGFloat)? in
            guard let no = a.stringValue, let r = dortgen(d) else { return nil }
            return (no, uzaklik(r, k))
        }
        return (l.min { $0.1 < $1.1 }?.0 ?? "", 0)
    }

    static func dortgen(_ d: NSAppleEventDescriptor) -> CGRect? {
        guard let v = d.coerce(toDescriptorType: dort("qdrt"))?.data, v.count == 8 else { return nil }
        let s = v.withUnsafeBytes { h in (0..<4).map { CGFloat(h.loadUnaligned(fromByteOffset: $0 * 2, as: Int16.self)) } }
        return CGRect(x: s[1], y: s[0], width: s[3] - s[1], height: s[2] - s[0])
    }

    func js(_ s: String) -> String? {
        guard !kimlikNo.isEmpty else { return nil }
        let (r, h) = Self.sor(pid, Self.ozellik("acTa", Self.nesne("cwin", "ID  ", NSAppleEventDescriptor(string: kimlikNo), .null())), js: s)
        sonHata = h
        jsHal = h == 0 ? "acik" : h == -1743 ? "izin" : h == 12 ? "kapali" : jsHal
        return h == 0 ? r?.stringValue ?? "" : nil
    }

    func bak() {
        guard let p = hedef, !mesgul else { return }
        guard let k = Self.kutu(p) else { sil(); return haber(["konukGitti": true]) }
        mesgul = true
        defer { mesgul = false }
        if gorunur, Gonderici.al(p, "AXFullScreen") as? Bool != true, !Self.yakin(k, sonYer) { yerlestir() }
        guard Date() > bekle else { return }
        var d: [String: Any] = [:]
        if !izinli, Date() > sonDeneme.addingTimeInterval(4) {
            sonDeneme = Date()
            izinIste(false)
        }
        if izinli, jsHal == "acik" || Date() > sonDeneme.addingTimeInterval(4) {
            sonDeneme = Date()
            if kimlikNo.isEmpty {
                let (n, h) = Self.numaraBul(pid, Self.kutu(p) ?? k)
                kimlikNo = n
                if h == -1743 { jsHal = "izin" }
            }
            var c = js("window.__sin && __sin.s === 2 ? __sin.hal() : 'yok'")
            if c == "yok" { _ = js(Self.betik); c = js("window.__sin && __sin.s === 2 ? __sin.hal() : 'yok'") }
            if c == nil, !kimlikNo.isEmpty, [-1712, -600, -609].contains(sonHata) { return }
            if let c, let v = try? JSONSerialization.jsonObject(with: Data(c.utf8)) as? [String: Any] { d = v }
        }
        let o = d["dur"].map { ($0 as? Bool) == false } ?? Self.oynuyor(pid)
        if o { bizDurdurduk = false }
        d["dur"] = !o
        d["konuk"] = true
        d["js"] = jsHal
        d["t"] = d["t"] ?? -1
        d["sure"] = d["sure"] ?? 0
        let y = d["yay"] as? Bool ?? (jsHal == "acik" ? false : elleYay)
        d["yay"] = y
        if y != yay { yay = y; yerlestir() }
        if let v = try? JSONSerialization.data(withJSONObject: d, options: .sortedKeys) { let s = String(decoding: v, as: UTF8.self); if s != kod { kod = s; haber(d) } }
        if gorunur { katman(false) }
    }

    static func uzaklik(_ a: CGRect, _ b: CGRect) -> CGFloat { abs(a.minX - b.minX) + abs(a.minY - b.minY) + abs(a.width - b.width) + abs(a.height - b.height) }

    static func yakin(_ a: CGRect, _ b: CGRect, _ pay: CGFloat = 16) -> Bool { uzaklik(a, b) < pay }

    static func kurtar() {
        let k = UserDefaults.standard
        guard let e = k.string(forKey: "kromEski"), let y = k.string(forKey: "kromYer") else { return }
        k.removeObject(forKey: "kromEski")
        k.removeObject(forKey: "kromYer")
        guard AXIsProcessTrusted(), let u = asil() else { return }
        let yer = NSRectFromString(y)
        if let p = Gonderici.pencereler(AXUIElementCreateApplication(u.processIdentifier)).first(where: { kutu($0).map { yakin($0, yer) } ?? false }) { tasi(p, NSRectFromString(e)) }
    }

    func yerlestir() {
        guard let p = hedef, gorunur, alan.width > 0, Gonderici.al(p, "AXFullScreen") as? Bool != true else { return }
        let n = Self.kenar
        let r = yay ? CGRect(x: alan.minX - pay.left - n, y: alan.minY - pay.top, width: alan.width + pay.left + pay.right + 2 * n, height: alan.height + pay.top + pay.bottom + n) : alan.insetBy(dx: -n, dy: -n)
        if let k = Self.kutu(p), !Self.yakin(k, r, 3) { Self.tasi(p, r) }
        sonYer = Self.kutu(p) ?? r
        UserDefaults.standard.set(NSStringFromRect(eski), forKey: "kromEski")
        UserDefaults.standard.set(NSStringFromRect(sonYer), forKey: "kromYer")
    }

    static func ekrandakiler() -> [[String: Any]] {
        CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID) as? [[String: Any]] ?? []
    }

    static func cerceve(_ w: [String: Any]) -> CGRect { (w["kCGWindowBounds"] as? [String: Any]).flatMap { CGRect(dictionaryRepresentation: $0 as CFDictionary) } ?? .zero }

    func delik(_ v: Bool) {
        guard let w = pencere, let s = sahne else { return }
        if v, let c = w.contentView?.superview {
            let b = w.styleMask.contains(.titled) ? w.frame.height - w.contentLayoutRect.height : 0
            baslik.wantsLayer = true
            baslik.layer?.backgroundColor = NSColor(white: 0.16, alpha: 1).cgColor
            baslik.frame = NSRect(x: 0, y: c.isFlipped ? 0 : c.bounds.height - b, width: c.bounds.width, height: b)
            c.addSubview(baslik, positioned: .below, relativeTo: nil)
        } else { baslik.removeFromSuperview() }
        w.isOpaque = !v
        w.backgroundColor = v ? .clear : .windowBackgroundColor
        s.wantsLayer = true
        guard v, let kat = s.layer else { s.layer?.mask = nil; w.invalidateShadow(); return }
        let m = CAShapeLayer(), y = CGMutablePath()
        let d = s.convert(w.convertFromScreen(NSRect(x: alan.minX, y: (NSScreen.screens.first?.frame.maxY ?? 0) - alan.maxY, width: alan.width, height: alan.height)), from: nil)
        y.addRect(s.bounds)
        y.addRect(kat.contentsAreFlipped() == s.isFlipped ? d : NSRect(x: d.minX, y: s.bounds.height - d.maxY, width: d.width, height: d.height))
        m.frame = s.bounds
        m.path = y
        m.fillRule = .evenOdd
        kat.mask = m
        w.invalidateShadow()
    }

    func fareBak() {
        guard let w = pencere else { return }
        let f = NSEvent.mouseLocation, ust = NSScreen.screens.first?.frame.maxY ?? 0
        let v = gorunur && alan.contains(CGPoint(x: f.x, y: ust - f.y))
        if w.ignoresMouseEvents != v, NSEvent.pressedMouseButtons == 0 { yonKur(v) }
    }

    func yonKur(_ v: Bool) {
        guard let w = pencere, w.ignoresMouseEvents != v else { return }
        w.ignoresMouseEvents = v
        yonZamani = Date()
    }

    func kapanKur() {
        guard kapan == nil, let t = CGEvent.tapCreate(tap: .cgSessionEventTap, place: .headInsertEventTap, options: .defaultTap, eventsOfInterest: 1 << CGEventType.leftMouseDown.rawValue | 1 << CGEventType.leftMouseUp.rawValue, callback: { _, tur, o, b in
            guard let b, tur == .leftMouseDown || tur == .leftMouseUp else { return Unmanaged.passUnretained(o) }
            return Unmanaged<Krom>.fromOpaque(b).takeUnretainedValue().yonelt(tur, o) ? Unmanaged.passUnretained(o) : nil
        }, userInfo: Unmanaged.passUnretained(self).toOpaque()) else { return }
        CGEvent.tapEnable(tap: t, enable: false)
        kapan = t
        let i = Thread {
            CFRunLoopAddSource(CFRunLoopGetCurrent(), CFMachPortCreateRunLoopSource(nil, t, 0), .commonModes)
            CFRunLoopRun()
        }
        i.qualityOfService = .userInteractive
        i.start()
    }

    func gecisKur(_ v: Bool) {
        let g = v ? hedef.map { p in
            let u = AXUIElementCreateApplication(pid)
            AXUIElementSetMessagingTimeout(u, 0.1)
            return (uyg: u, pencere: p, alan: alan)
        } : nil
        gecis.withLockUnchecked { $0 = g }
        if let kapan { CGEvent.tapEnable(tap: kapan, enable: g != nil) }
    }

    func yonelt(_ tur: CGEventType, _ o: CGEvent) -> Bool {
        if o.getIntegerValueField(.eventSourceUserData) == Self.isaret {
            if tur == .leftMouseDown { bekleyen = false }
            return true
        }
        if tur == .leftMouseUp { return bekleyen ? !yolla(o) : true }
        guard let g = gecis.withLockUnchecked({ $0 }) else { return true }
        let ic = g.alan.contains(o.location), s = DispatchSemaphore(value: 0)
        var hazir = false
        DispatchQueue.main.async {
            if self.gorunur { self.yonKur(ic) }
            hazir = self.yonZamani.timeIntervalSinceNow < -0.1
            s.signal()
        }
        guard s.wait(timeout: .now() + 0.25) == .success else { return true }
        if ic, NSApp.isActive, Gonderici.al(g.uyg, "AXFrontmost") != nil {
            AXUIElementSetAttributeValue(g.pencere, "AXMain" as CFString, kCFBooleanTrue)
            AXUIElementSetAttributeValue(g.uyg, "AXFrontmost" as CFString, kCFBooleanTrue)
            let son = Date().addingTimeInterval(0.25)
            while Date() < son, NSApp.isActive || Gonderici.al(g.uyg, "AXFrontmost") as? Bool != true { usleep(4000) }
        } else if hazir { return true }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.045) { s.signal() }
        _ = s.wait(timeout: .now() + 0.25)
        usleep(15000)
        bekleyen = yolla(o)
        return !bekleyen
    }

    func yolla(_ o: CGEvent) -> Bool {
        guard let k = o.copy() else { return false }
        k.setIntegerValueField(.eventSourceUserData, value: Self.isaret)
        if o.type == .leftMouseDown { CGEvent(mouseEventSource: nil, mouseType: .mouseMoved, mouseCursorPosition: o.location, mouseButton: .left)?.post(tap: .cghidEventTap) }
        k.post(tap: .cghidEventTap)
        return true
    }

    func katman(_ cagri: Bool = true) {
        guard let w = pencere else { return }
        let on = NSWorkspace.shared.frontmostApplication?.processIdentifier
        gecisKur(acik && gorunur && (on == pid || on == getpid()))
        guard acik, gorunur, on == pid || on == getpid() else {
            if w.level != .normal {
                w.level = .normal
                if let on, on != getpid() { for t in [0, 0.15] { DispatchQueue.main.asyncAfter(deadline: .now() + t) { [weak self] in self?.altina(on) } } }
            }
            return
        }
        let k: NSWindow.Level = tam && on == pid ? NSWindow.Level(rawValue: NSWindow.Level.mainMenu.rawValue + 1) : .floating
        if w.level != k { w.level = k }
        guard let p = hedef else { return }
        let ic = alan.insetBy(dx: 20, dy: 20)
        let ilk = Self.ekrandakiler().first { ($0["kCGWindowLayer"] as? Int) == 0 && ($0["kCGWindowOwnerPID"] as? pid_t) != getpid() && Self.cerceve($0).intersects(ic) }
        if cagri || (ilk?["kCGWindowOwnerPID"] as? pid_t) != pid { AXUIElementPerformAction(p, "AXRaise" as CFString) }
    }

    func altina(_ on: pid_t) {
        guard let w = pencere, w.level == .normal, NSWorkspace.shared.frontmostApplication?.processIdentifier == on else { return }
        if let n = Self.ekrandakiler().last(where: { ($0["kCGWindowOwnerPID"] as? pid_t) == on && ($0["kCGWindowLayer"] as? Int) == 0 && Self.cerceve($0).height > 100 })?["kCGWindowNumber"] as? Int { w.order(.below, relativeTo: n) }
    }

    func goster(_ v: Bool) {
        guard acik else { return }
        let once = gorunur, on = NSWorkspace.shared.frontmostApplication?.processIdentifier
        gorunur = v
        if v { yerlestir(); delik(true); katman(); fareBak(); return }
        delik(false)
        pencere?.ignoresMouseEvents = false
        katman()
        if once, on == pid || on == getpid() { pencere?.makeKeyAndOrderFront(nil); Gonderici.oneGel() }
    }

    func sayfa(_ v: Bool) {
        if jsHal == "acik" { _ = js("__sin.cevir()"); kod = "" } else { elleYay = !elleYay }
        bak()
    }

    func sar(_ n: Int) { _ = js("__sin.sar(\(n))") }

    func cevir(_ dur: Bool, geri: Int = 0) {
        if acik, jsHal == "acik", js(dur ? "'' + __sin.dur()" : "'' + __sin.oynat(\(geri))") == "true" { kod = ""; return bak() }
        guard acik, Self.oynuyor(pid) == dur else { return }
        if !dur && !bizDurdurduk { return haber(["konukTikla": true]) }
        bekle = Date().addingTimeInterval(4)
        Self.medyaTusu()
        kod = ""
        haber(["konuk": true, "js": jsHal, "yay": yay, "t": -1, "sure": 0, "dur": dur])
        DispatchQueue.main.asyncAfter(deadline: .now() + 3) { [weak self] in
            guard let self, self.acik else { return }
            let o = Self.oynuyor(self.pid)
            self.bizDurdurduk = dur && !o
            if o == dur {
                Self.medyaTusu()
                self.haber(["konukHata": true])
            }
        }
        if dur { bizDurdurduk = true }
    }

    func sil() {
        saat?.invalidate()
        fare?.invalidate()
        saat = nil
        fare = nil
        if hedef != nil { for a in ["kromEski", "kromYer"] { UserDefaults.standard.removeObject(forKey: a) } }
        gorunur = false
        if hedef != nil { delik(false); katman(); pencere?.ignoresMouseEvents = false }
        hedef = nil
    }

    func birak() {
        guard let p = hedef else { return }
        if jsHal == "acik" { _ = js("window.__sin && __sin.ac(false)") }
        Self.tasi(p, eski)
        sil()
    }
}
