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

EKRAN = {"tap": "tapping the screen", "swipe": "swiping the screen", "touch_path": "dragging a finger", "touch2_path": "trying two fingers", "text": "typing", "press_key": "pressing a key",
         "screenshot": "taking a screenshot", "inspect": "reading the screen", "launch": "opening the app", "attach": "connecting to the simulator", "detach": "leaving the simulator", "button": "pressing a device button",
         "rotate": "rotating the device", "open_url": "opening a link", "set_appearance": "switching light or dark mode"}
FARE = {"left_click": "clicking", "double_click": "double-clicking", "type": "typing", "key": "pressing a key", "screenshot": "taking a screenshot", "scroll": "scrolling the page", "zoom": "taking a closer look", "wait": "waiting for the page", "hover": "hovering"}
SESSIZ = re.compile(r"ToolSearch|update_plan|wrap_up|mark_chapter|MarkChapter|ScheduleWakeup|TaskStop|TaskCreate|TaskUpdate|TaskList|TaskGet|TodoWrite|Skill|AskUserQuestion|ExitPlanMode|EnterPlanMode|SendUserFile|ccd_|ListAgents|SendMessage|dismiss_task|request_access|visualize|Cron|update_steps|update_focus|enter_plan_mode|exit_plan_mode|ask_question|manage_task|send_message")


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
    return os.path.basename(str(yol or "").rstrip("/\\"))


_PATCH_DOSYA = re.compile(r"^\*\*\* (?:Update|Add|Delete) File:\s*(.+?)\s*$", re.M)


def duzenlenen_dosya(ad, g):
    g = g if isinstance(g, dict) else {}
    if ad in ("Edit", "Write", "MultiEdit", "NotebookEdit", "edit_file", "write_file", "replace_file_content", "multi_replace_file_content"):
        yol = g.get("file_path") or g.get("notebook_path") or g.get("Path") or g.get("path") or g.get("TargetFile")
        return [str(yol)] if yol else []
    if ad == "apply_patch":
        ham = str(g.get("patch") or g.get("input") or g.get("command") or "")
        return [m.strip() for m in _PATCH_DOSYA.findall(ham) if m.strip()]
    return []


def islem(ad, g):
    g = g if isinstance(g, dict) else {}
    metin = lambda k: str(g.get(k) or "")
    if ad in ("Bash", "run_command", "shell", "exec_command", "shell_command"):
        cmd = metin("command") or metin("CommandLine") or metin("cmd")
        if not cmd and isinstance(g.get("command"), list):
            cmd = " ".join(str(x) for x in g["command"])
        return komut_turu(cmd), metin("description") or metin("toolSummary")
    if ad in ("Monitor",):
        return "bekle", metin("description")
    if ad in ("Read", "NotebookRead", "read_file", "view_file"):
        return "oku", dosya(g.get("file_path") or g.get("Path") or g.get("path") or g.get("AbsolutePath"))
    if ad in ("Grep", "Glob", "LS", "list_dir", "find_by_name", "grep_search", "search_files"):
        return "oku", metin("pattern") or metin("Query") or dosya(g.get("path") or g.get("Path") or g.get("SearchPath"))
    if ad in ("Edit", "Write", "MultiEdit", "NotebookEdit", "edit_file", "write_file", "replace_file_content", "multi_replace_file_content"):
        return "kod", dosya(g.get("file_path") or g.get("notebook_path") or g.get("Path") or g.get("path") or g.get("TargetFile"))
    if ad == "apply_patch":
        dosyalar = duzenlenen_dosya(ad, g)
        return "kod", dosya(dosyalar[0]) if dosyalar else "patch"
    if ad in ("Agent", "Task", "Workflow", "invoke_subagent", "spawn_agent", "run_workflow"):
        return "ajan", metin("description") or metin("Role") or metin("Description")
    if ad in ("WebSearch", "search_web"):
        return "web", metin("query")
    if ad in ("WebFetch", "read_url_content"):
        return "web", re.sub(r"^https?://(?:www\.)?([^/]+).*", r"\1", metin("url") or metin("Url"), flags=re.S)
    if ad == "browser_subagent":
        return "tarayici", metin("Role") or metin("TaskName")
    if "iOS_Simulator" in ad:
        if ad.endswith("build"):
            return "derle", ""
        is_ = EKRAN.get(metin("action"), "using the simulator")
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
    "navigate": "opening a page", "preview_start": "opening a page", "tabs_create_mcp": "opening a new tab", "tabs_create": "opening a new tab",
    "screenshot": "looking at the screen", "zoom": "taking a closer look", "left_click": "clicking", "right_click": "right-clicking", "double_click": "double-clicking",
    "triple_click": "clicking", "left_click_drag": "dragging", "hover": "hovering", "type": "typing", "key": "pressing a key",
    "scroll": "scrolling", "scroll_to": "scrolling", "wait": "waiting for the page", "find": "searching the page", "read_page": "reading the page",
    "get_page_text": "reading the page", "javascript_tool": "running code on the page", "form_input": "filling in a form", "file_upload": "uploading a file",
    "resize_window": "resizing the window", "read_console_messages": "checking for errors", "read_network_requests": "checking network requests",
    "tabs_close_mcp": "closing the tab", "tabs_close": "closing the tab",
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
    g = g if isinstance(g, dict) else {}
    if ad == "TodoWrite" and isinstance(g.get("todos"), list):
        return [{"ad": str(t.get("content") or ""), "hal": t.get("status")} for t in g["todos"] if isinstance(t, dict)]
    if ad == "update_steps" and isinstance(g.get("steps"), list):
        cevir = {"done": "completed", "in_progress": "in_progress", "pending": "pending", "skipped": "completed", "failed": "pending"}
        return [{"ad": str(t.get("title") or t.get("content") or ""), "hal": cevir.get(t.get("status"), "pending")} for t in g["steps"] if isinstance(t, dict)]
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
