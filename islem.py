import json
import os
import re

HEREDOC = re.compile(r"<<-?\s*['\"]?(\w+)['\"]?[^\n]*\n.*?(?:\n\1\b|\Z)", re.S)
TIRNAK = re.compile(r"'[^']*'|\"[^\"]*\"")
GIZLI = re.compile(r"(?i)((?:key|token|secret|passw\w*|parola|sifre|bearer)[\w-]*[\"']?\s*[=: ]\s*)[^\s\"']{6,}")
RENKLI = re.compile(r"\x1b\[[0-9;?]*[A-Za-z]|[\x00-\x08\x0b-\x1f\x7f]")
XCODE = re.compile(r"(?:^|/)xcodebuild\s")
YUKLE = re.compile(r"altool|notarytool|iTMSTransporter|-exportArchive|fastlane\s+(?:beta|release|deliver|pilot)|testflight|vercel\b.*(?:deploy|--prod)|firebase\s+deploy|npm\s+publish")
TEST = re.compile(r"(?:xcb|xcodebuild)\b[^\n;|&]*\s(?:test|test-without-building)\b|pytest|unittest|(?:npm|yarn|pnpm|bun|swift|cargo|go|deno)\s+(?:run\s+)?test|scripts?/\S*test|jest|vitest|playwright\s+test")
DERLE = re.compile(r"xcodebuild|araclar/xcb|swiftc|swift\s+build|(?:npm|yarn|pnpm|bun)\s+(?:run\s+)?build|cargo\s+build|go\s+build|gradlew|\bmake\b|tsc\b|rojo\s+build|clang\b|yap\.sh")
SIM = re.compile(r"simctl|araclar/sim\b")
GIT = re.compile(r"(?:^|[;&|\n]\s*)(?:git\s+(?:-C\s+\S+\s+)?(?:commit|push|add|merge|tag)|gh\s+(?:pr|release|repo)\s+(?:create|merge|edit))")
YAZ = re.compile(r"sed\s+-i|(?:cat|tee)\s*>|\btee\s|\bpatch\b|write_text|open\([^)]*['\"]w")
AG = re.compile(r"\b(?:curl|wget)\b[^\n]*https?://(?!localhost|127\.)|yt-dlp|agent-reach")
OKU = re.compile(r"^(?:cd|ls|cat|head|tail|sed|grep|rg|find|wc|pwd|echo|stat|file|tree|awk|sort|uniq|cut|diff|git|true|date|S=\S*|du|which|jq|for|do|done)$")

EKRAN = {"tap": "ekrana dokunuyor", "swipe": "ekranı kaydırıyor", "touch_path": "parmağıyla sürüklüyor", "touch2_path": "iki parmakla deniyor", "text": "yazı yazıyor", "press_key": "tuşa basıyor",
         "screenshot": "ekran görüntüsü alıyor", "inspect": "ekrandakileri okuyor", "launch": "uygulamayı açıyor", "attach": "simülatöre bağlanıyor", "detach": "simülatörü bırakıyor", "button": "cihaz düğmesine basıyor",
         "rotate": "cihazı çeviriyor", "open_url": "bağlantı açıyor", "set_appearance": "açık/koyu görünümü değiştiriyor"}
FARE = {"left_click": "tıklıyor", "double_click": "çift tıklıyor", "type": "yazı yazıyor", "key": "tuşa basıyor", "screenshot": "ekran görüntüsü alıyor", "scroll": "sayfayı kaydırıyor", "zoom": "yakından bakıyor", "wait": "sayfayı bekliyor", "hover": "üstüne geliyor"}
SESSIZ = re.compile(r"ToolSearch|update_plan|wrap_up|mark_chapter|MarkChapter|ScheduleWakeup|TaskStop|TaskCreate|TaskUpdate|TaskList|TaskGet|TodoWrite|Skill|AskUserQuestion|ExitPlanMode|EnterPlanMode|SendUserFile|ccd_|ListAgents|SendMessage|dismiss_task|request_access|visualize|Cron")


def maske(metin):
    return GIZLI.sub(r"\1…", metin)


def komut_turu(komut):
    acik = TIRNAK.sub(" ' ", HEREDOC.sub(" ", komut or ""))
    kalan, yazan = [], False
    for p in re.split(r"&&|\|\||[;|\n]", acik):
        p = re.sub(r"^\s*(?:\w+=\S*\s+)*", "", p).strip()
        if not p:
            continue
        yazan = yazan or bool(YAZ.search(p))
        if GIT.search(p) or not (OKU.match(p.split()[0]) or re.search(r"simctl\s+list", p)):
            kalan.append(p)
    metin = "\n".join(kalan)
    for tur, desen in (("yukle", YUKLE), ("test", TEST), ("derle", DERLE), ("sim", SIM), ("git", GIT), ("web", AG)):
        if desen.search(metin):
            return tur
    if yazan or (kalan and YAZ.search(komut)):
        return "kod"
    if not kalan:
        return "oku"
    return "bekle" if all(k.startswith("sleep") for k in kalan) else "terminal"


def dosya(yol):
    return os.path.basename(str(yol or "").rstrip("/"))


def islem(ad, g):
    g = g if isinstance(g, dict) else {}
    metin = lambda k: str(g.get(k) or "")
    if ad == "Bash":
        return komut_turu(metin("command")), metin("description")
    if ad in ("Monitor",):
        return "bekle", metin("description")
    if ad in ("Read", "NotebookRead"):
        return "oku", dosya(g.get("file_path"))
    if ad in ("Grep", "Glob", "LS"):
        return "oku", metin("pattern") or dosya(g.get("path"))
    if ad in ("Edit", "Write", "MultiEdit", "NotebookEdit"):
        return "kod", dosya(g.get("file_path") or g.get("notebook_path"))
    if ad in ("Agent", "Task", "Workflow"):
        return "ajan", metin("description")
    if ad == "WebSearch":
        return "web", metin("query")
    if ad == "WebFetch":
        return "web", re.sub(r"^https?://(?:www\.)?([^/]+).*", r"\1", metin("url"), flags=re.S)
    if "iOS_Simulator" in ad:
        if ad.endswith("build"):
            return "derle", ""
        is_ = EKRAN.get(metin("action"), "simülatörü kullanıyor")
        return "sim", is_ + (f": {g.get('element') or g.get('marker')}" if g.get("element") or g.get("marker") else "")
    if "laude-in-chrome" in ad or "Claude_Browser" in ad:
        if g.get("url"):
            return "tarayici", re.sub(r"^https?://(?:www\.)?([^/]+).*", r"\1", metin("url"), flags=re.S)
        return "tarayici", FARE.get(metin("action"), "")
    if "computer-use" in ad:
        return "mac", FARE.get(metin("action"), "")
    if "Roblox" in ad:
        return "roblox", ""
    if SESSIZ.search(ad):
        return None, ""
    p = ad.split("__")
    return "baglanti", p[-1].replace("_", " ") if len(p) > 1 else ad


HAREKET = {
    "navigate": "sayfa açıyor", "preview_start": "sayfa açıyor", "tabs_create_mcp": "yeni sekme açıyor", "tabs_create": "yeni sekme açıyor",
    "screenshot": "ekrana bakıyor", "zoom": "yakından bakıyor", "left_click": "tıklıyor", "right_click": "sağ tıklıyor", "double_click": "çift tıklıyor",
    "triple_click": "tıklıyor", "left_click_drag": "sürüklüyor", "hover": "üstüne geliyor", "type": "yazı yazıyor", "key": "tuşa basıyor",
    "scroll": "kaydırıyor", "scroll_to": "kaydırıyor", "wait": "sayfayı bekliyor", "find": "sayfada arıyor", "read_page": "sayfayı okuyor",
    "get_page_text": "sayfayı okuyor", "javascript_tool": "sayfada kod çalıştırıyor", "form_input": "form dolduruyor", "file_upload": "dosya yüklüyor",
    "resize_window": "pencereyi boyutluyor", "read_console_messages": "hatalara bakıyor", "read_network_requests": "ağ isteklerine bakıyor",
    "tabs_close_mcp": "sekmeyi kapatıyor", "tabs_close": "sekmeyi kapatıyor",
}


def tarayici_mi(ad):
    return "laude-in-chrome" in ad or "Claude_Browser" in ad


def hareketler(ad, g):
    g = g if isinstance(g, dict) else {}
    ham = g.get("actions") if ad.endswith("browser_batch") else [{"name": ad, "input": g}]
    sonuc = []
    for h in ham if isinstance(ham, list) else []:
        if isinstance(h, dict) and isinstance(h.get("input"), dict):
            kisa = str(h.get("name") or "").split("__")[-1]
            sonuc.append((str(h["input"].get("action") or "") if kisa == "computer" else kisa, h["input"]))
    return sonuc


def hareket_metni(liste):
    adlar = [HAREKET[k] for k, _ in liste if k in HAREKET]
    return ", ".join(list(dict.fromkeys(adlar))[-3:])


def sikistir(metin):
    return re.sub(r"[\s'\"\\]+", "", metin)


def altlar(pid, cocuk):
    sonuc, yigin = [], [pid]
    while yigin:
        p = yigin.pop()
        for c in cocuk.get(p, []):
            sonuc.append(c)
            yigin.append(c)
    return sonuc


def sim_kilidi():
    try:
        with open("/tmp/xcb-slots/sim") as f:
            return int(f.read().strip() or 0)
    except (OSError, ValueError):
        return 0


def canli_tur(kabuk, metin, komut, cocuk):
    alt = [(p, komut.get(p, "")) for p in altlar(kabuk, cocuk)]
    for _, k in alt:
        if XCODE.search(k.split(" -", 1)[0] + " "):
            if "-exportArchive" in k:
                return "yukle", ""
            return ("test" if re.search(r"\s(?:test|test-without-building)(?:\s|$)", k) else "derle"), ""
        if re.search(r"altool|notarytool|iTMSTransporter|fastlane", k):
            return "yukle", ""
    for p, k in alt:
        if re.search(r"araclar/xcb\s", k):
            simli = "Simulator" in k and re.search(r"\stest(?:-without-building)?(?:\s|$)", k)
            return "bekle", "simulator" if simli and sim_kilidi() != p else "derleme"
        if re.search(r"araclar/sim\s+boot", k):
            return ("sim", "") if any("simctl boot" in x and "araclar" not in x for _, x in alt) else ("bekle", "simulator")
    uc = [k for p, k in alt if not cocuk.get(p)]
    if uc and all(re.match(r"(?:/bin/)?sleep\s", k) for k in uc):
        return "bekle", "simulator" if "simctl" in metin else ""
    return None, ""


def son_satirlar(yol, adet=4):
    if not yol or not re.search(r"/tasks/[\w-]+\.output$", yol):
        return []
    try:
        with open(yol, "rb") as f:
            f.seek(0, 2)
            f.seek(max(0, f.tell() - 4096))
            ham = f.read().decode("utf-8", "replace")
    except OSError:
        return []
    satirlar = [RENKLI.sub("", s.split("\r")[-1]).strip() for s in ham.split("\n")]
    return [maske(s)[:150] for s in satirlar if s][-adet:]


def plan_guncelle(plan, ad, g):
    if ad == "TodoWrite" and isinstance(g.get("todos"), list):
        return [{"ad": str(t.get("content") or ""), "hal": t.get("status")} for t in g["todos"] if isinstance(t, dict)]
    if ad.endswith("__wrap_up"):
        return [{**p, "hal": "completed"} for p in plan]
    if not ad.endswith("__update_plan"):
        return plan
    maddeler = g.get("items")
    if isinstance(maddeler, str):
        try:
            maddeler = json.loads(maddeler)
        except ValueError:
            maddeler = None
    if isinstance(maddeler, list):
        return [{"ad": str(t.get("content") or ""), "hal": t.get("status")} for t in maddeler if isinstance(t, dict)]
    plan = [dict(p) for p in plan]
    if g.get("advance"):
        for p in plan:
            if p["hal"] == "in_progress":
                p["hal"] = "completed"
        for p in plan:
            if p["hal"] == "pending":
                p["hal"] = "in_progress"
                break
    for n in g.get("done") or []:
        if isinstance(n, int) and 0 < n <= len(plan):
            plan[n - 1]["hal"] = "completed"
    n = g.get("start")
    if isinstance(n, int) and 0 < n <= len(plan):
        plan[n - 1]["hal"] = "in_progress"
    return plan
