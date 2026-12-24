import Cocoa

enum Gonderici {
    static let kimlik = "com.anthropic.claudefordesktop"

    static func al(_ e: AXUIElement, _ a: String) -> CFTypeRef? {
        var v: CFTypeRef?
        AXUIElementCopyAttributeValue(e, a as CFString, &v)
        return v
    }

    static func kutular(_ e: AXUIElement, _ derin: Int, _ l: inout [AXUIElement]) {
        if derin > 80 { return }
        if al(e, "AXRole") as? String == "AXTextArea", (al(e, "AXDOMClassList") as? [String] ?? []).contains("ProseMirror") {
            l.append(e)
            return
        }
        for c in al(e, "AXChildren") as? [AXUIElement] ?? [] { kutular(c, derin + 1, &l) }
    }

    static func sayfa(_ e: AXUIElement, _ id: String, onek: Bool = false, _ derin: Int = 0) -> AXUIElement? {
        if derin > 14 { return nil }
        if al(e, "AXRole") as? String == "AXWebArea" {
            let son = (al(e, "AXURL") as? URL)?.lastPathComponent ?? ""
            return (onek ? son.hasPrefix(id) : son == id) ? e : nil
        }
        for c in al(e, "AXChildren") as? [AXUIElement] ?? [] { if let s = sayfa(c, id, onek: onek, derin + 1) { return s } }
        return nil
    }

    static func pencereler(_ u: AXUIElement) -> [AXUIElement] {
        if let l = al(u, "AXWindows") as? [AXUIElement], !l.isEmpty { return l }
        return al(u, "AXMainWindow").map { [$0 as! AXUIElement] } ?? []
    }

    static func satirlar(_ e: AXUIElement, _ ad: String, _ derin: Int, _ l: inout [AXUIElement]) {
        if derin > 40 { return }
        if al(e, "AXRole") as? String == "AXLink" {
            let t = al(e, "AXTitle") as? String ?? "", m = t.isEmpty ? al(e, "AXDescription") as? String ?? "" : t
            if m == ad { l.insert(e, at: 0) } else if m.hasPrefix(ad + " ") { l.append(e) }
            return
        }
        for c in al(e, "AXChildren") as? [AXUIElement] ?? [] { satirlar(c, ad, derin + 1, &l) }
    }

    static func satirVar(_ u: AXUIElement, _ ad: String) -> Bool {
        if ad.isEmpty { return false }
        var l: [AXUIElement] = []
        for p in pencereler(u) { satirlar(p, ad, 0, &l) }
        return !l.isEmpty
    }

    static func sessizAc(_ u: AXUIElement, _ id: String, _ ad: String) -> Bool {
        if ad.isEmpty { return false }
        let son = Date().addingTimeInterval(6)
        while Date() < son {
            var l: [AXUIElement] = []
            for p in pencereler(u) { satirlar(p, ad, 0, &l) }
            for s in l.prefix(4) {
                AXUIElementPerformAction(s, "AXPress" as CFString)
                if bekle(1.2, { pencereler(u).contains { sayfa($0, id) != nil } }) { return true }
            }
            usleep(150_000)
        }
        return false
    }

    static func kutu(_ u: AXUIElement, _ id: String) -> AXUIElement? {
        for p in pencereler(u) {
            guard let s = sayfa(p, id) else { continue }
            var l: [AXUIElement] = []
            kutular(s, 0, &l)
            return l.count == 1 ? l[0] : nil
        }
        return nil
    }

    static func diyalog(_ e: AXUIElement, _ derin: Int = 0) -> Bool {
        if derin > 80 { return false }
        if ["AXApplicationDialog", "AXApplicationAlertDialog"].contains(al(e, "AXSubrole") as? String ?? "") { return true }
        return (al(e, "AXChildren") as? [AXUIElement] ?? []).contains { diyalog($0, derin + 1) }
    }

    static func soruVar(_ u: AXUIElement) -> Bool { pencereler(u).contains { diyalog($0) } }

    static func yalin(_ s: String) -> String { String(s.unicodeScalars.filter { !CharacterSet.whitespacesAndNewlines.contains($0) && !["\u{200B}", "\u{FEFF}"].contains($0) }) }
    static func icerik(_ k: AXUIElement) -> String { yalin(al(k, "AXValue") as? String ?? "") }

    static func bekle(_ sn: Double, _ kosul: () -> Bool) -> Bool {
        let son = Date().addingTimeInterval(sn)
        while Date() < son { if kosul() { return true }; usleep(120_000) }
        return kosul()
    }

    static func tus(_ pid: pid_t, _ kod: CGKeyCode, _ bayrak: CGEventFlags = [], _ metin: String? = nil) {
        let kaynak = CGEventSource(stateID: .privateState)
        for basili in [true, false] {
            guard let o = CGEvent(keyboardEventSource: kaynak, virtualKey: kod, keyDown: basili) else { return }
            o.flags = bayrak
            if let metin { let u = Array(metin.utf16); o.keyboardSetUnicodeString(stringLength: u.count, unicodeString: u) }
            o.postToPid(pid)
        }
        usleep(9_000)
    }

    static func onde() -> pid_t? { DispatchQueue.main.sync { NSWorkspace.shared.frontmostApplication?.processIdentifier } }
    static func oneGel() { AXUIElementSetAttributeValue(AXUIElementCreateApplication(getpid()), "AXFrontmost" as CFString, kCFBooleanTrue) }

    static func ac(_ u: URL) { DispatchQueue.main.sync { _ = NSWorkspace.shared.open(u) } }

    static func yeniAdres(_ klasor: String) -> URL? {
        klasor.addingPercentEncoding(withAllowedCharacters: .alphanumerics).flatMap { URL(string: "claude://code/new?folder=" + $0) }
    }

    static func klasorEtiketi(_ m: String, _ ad: String) -> Bool {
        guard let i = m.firstIndex(where: { $0 == ":" || $0 == "\u{FF1A}" }), m.distance(from: m.startIndex, to: i) <= 16 else { return false }
        return m[m.index(after: i)...].trimmingCharacters(in: .whitespaces) == ad
    }

    static func klasorSecili(_ e: AXUIElement, _ ad: String, _ derin: Int = 0) -> Bool {
        if derin > 80 { return false }
        if al(e, "AXRole") as? String == "AXPopUpButton" { return ["AXTitle", "AXDescription"].contains { klasorEtiketi(al(e, $0) as? String ?? "", ad) } }
        return (al(e, "AXChildren") as? [AXUIElement] ?? []).contains { klasorSecili($0, ad, derin + 1) }
    }

    static func iseAl(_ klasor: String, _ metin: String, one: (Bool) -> Void) -> String {
        guard klasor.hasPrefix("/"), !metin.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else { return "hata" }
        return gonder("epitaxy", metin, ad: "", klasor: klasor, one: one, kilitli: { false })
    }

    static func gonder(_ id: String, _ ham: String, ad: String, klasor: String? = nil, enter: Bool = true, one: (Bool) -> Void = { _ in }, kilitli: () -> Bool) -> String {
        let metin = ham.replacingOccurrences(of: "\r\n", with: "\n").trimmingCharacters(in: .whitespacesAndNewlines)
        guard klasor != nil || id.range(of: "^local_[A-Za-z0-9-]{1,64}$", options: .regularExpression) != nil, metin.count <= 4000,
              let adres = klasor.map(yeniAdres) ?? URL(string: "claude://code/continue?session=\(id)") else { return "hata" }
        if metin.isEmpty { ac(adres); return "acildi" }
        guard AXIsProcessTrusted() else {
            DispatchQueue.main.sync {
                NSPasteboard.general.clearContents()
                NSPasteboard.general.setString(metin, forType: .string)
                _ = AXIsProcessTrustedWithOptions([kAXTrustedCheckOptionPrompt.takeUnretainedValue() as String: true] as CFDictionary)
            }
            return "izin"
        }
        if kilitli() { return "kilit" }
        guard let uyg = NSRunningApplication.runningApplications(withBundleIdentifier: kimlik).first else { ac(adres); return "bulunamadi" }
        let pid = uyg.processIdentifier, u = AXUIElementCreateApplication(pid)
        AXUIElementSetAttributeValue(u, "AXManualAccessibility" as CFString, kCFBooleanTrue)
        defer { AXUIElementSetAttributeValue(u, "AXManualAccessibility" as CFString, kCFBooleanFalse) }
        if kutu(u, id) == nil { for p in pencereler(u) { AXUIElementPerformAction(p, "AXRaise" as CFString) } }
        if klasor != nil || !bekle(4, { kutu(u, id) != nil || satirVar(u, ad) }) || !bekle(1, { kutu(u, id) != nil }) {
            if klasor != nil || !sessizAc(u, id, ad) {
                let bizdeydi = onde() == getpid()
                one(true)
                let bekci = DispatchSource.makeTimerSource(queue: .global(qos: .userInteractive))
                bekci.schedule(deadline: .now(), repeating: 0.03)
                bekci.setEventHandler { if bizdeydi, onde() == pid { oneGel() } }
                bekci.resume()
                defer { bekci.cancel(); one(false) }
                ac(adres)
                _ = bekle(12, { kutu(u, id) != nil || (klasor != nil && soruVar(u)) })
                usleep(klasor == nil ? 600_000 : 1_500_000)
                if klasor != nil, soruVar(u) {
                    bekci.cancel()
                    one(false)
                    usleep(60_000)
                    for p in pencereler(u) { AXUIElementPerformAction(p, "AXRaise" as CFString) }
                    AXUIElementSetAttributeValue(u, "AXFrontmost" as CFString, kCFBooleanTrue)
                    guard bekle(90, { !soruVar(u) }) else { return "guven" }
                    if bizdeydi { oneGel() }
                }
            }
            guard bekle(8, { kutu(u, id) != nil }) else { return "bulunamadi" }
            usleep(300_000)
        }
        if let klasor {
            let k = (klasor as NSString).lastPathComponent
            guard bekle(8, { pencereler(u).contains { sayfa($0, id).map { klasorSecili($0, k) } ?? false } }) else { return "klasor" }
        }
        guard let k = kutu(u, id) else { return "bulunamadi" }
        guard icerik(k).isEmpty else { return "taslak" }
        AXUIElementSetAttributeValue(k, "AXFocused" as CFString, kCFBooleanTrue)
        guard bekle(2, { al(k, "AXFocused") as? Bool == true }) else { return "bulunamadi" }
        let sonKelime = metin.split(whereSeparator: \.isWhitespace).last ?? "", yazilacak = metin + (sonKelime.hasPrefix("/") || sonKelime.hasPrefix("@") ? " " : "")
        AXUIElementSetAttributeValue(k, "AXValue" as CFString, yazilacak as CFString)
        guard bekle(3, { icerik(k) == yalin(metin) }), let son = kutu(u, id), CFEqual(son, k), al(k, "AXFocused") as? Bool == true else { return "yarim" }
        if !enter { return "yazildi" }
        if kilitli() { AXUIElementSetAttributeValue(k, "AXValue" as CFString, "" as CFString); return "kilit" }
        usleep(250_000)
        tus(pid, 36)
        if klasor != nil { return bekle(12, { pencereler(u).contains { sayfa($0, "local_", onek: true) != nil } }) ? "gonderildi" : "yarim" }
        return bekle(4, { kutu(u, id).map { icerik($0).isEmpty } ?? false }) ? "gonderildi" : "yarim"
    }
}
