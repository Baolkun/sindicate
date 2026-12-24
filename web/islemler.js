import { S, tuval, kutu, izdusum, blok, yuzey, duvarX, cizgi, kure, silindir, karis, cokgen, donel, konturlu } from "./cizim.js";
import { koyult } from "./kisi.js";
import { masaustu } from "./masaustu.js";

export const ISLEM = {
  dusun: ["Thinking", "thinking", "#c8a8ff", "Deciding the next step or writing you a reply."],
  oku: ["Reading files", "reading files", "#8cc8ff", "Looking through files. This step changes nothing."],
  kod: ["Writing code", "writing code", "#ffd24a", "Editing files or creating new ones."],
  terminal: ["In the terminal", "in terminal", "#58ff90", "Running a terminal command on your Mac."],
  derle: ["Building", "building", "#ff9a4c", "Turning the code into a working app."],
  test: ["Testing", "testing", "#40f0e0", "Checking the code with automated tests."],
  sim: ["In the simulator", "in simulator", "#ff70c0", "Trying the app on a virtual phone on your Mac."],
  yukle: ["Uploading", "uploading", "#ff7a6c", "Sending the build to Apple or to the web."],
  ajan: ["With a helper", "with a helper", "#a0b4ff", "Gave the work to a helper agent and is waiting for the result."],
  web: ["Researching", "researching", "#5cd0ff", "Getting information from the web."],
  tarayici: ["In the browser", "in browser", "#ffb040", "Opening and using a web page."],
  mac: ["On the Mac", "on the Mac", "#d0d4e8", "Using an app on your Mac."],
  roblox: ["In Roblox", "in Roblox", "#90f040", "Working in Roblox Studio."],
  bekle: ["Waiting", "waiting", "#d8c090", "Waiting for something to finish."],
  git: ["Saving to Git", "saving to Git", "#ff9070", "Saving the changes to the Git history."],
  baglanti: ["Using a tool", "using a tool", "#c8bcf4", "Using a tool connected to Claude."],
};

export function islemAdi(i, adet = 1) {
  const [ad, kisa, renk, ac] = ISLEM[i.tur] || ISLEM.terminal;
  if (i.tur === "ajan" && adet > 1) return { ad: `${adet} helpers`, kisa: `${adet} helpers`, renk, ac: "Split the work between helper agents and is waiting for the results." };
  if (i.tur === "bekle" && i.neden) return { ad: "Waiting in line", kisa: "in line", renk, ac: i.neden === "derleme" ? "Other builds are running. It starts when its turn comes." : i.tutan ? `"${i.tutan}" is using the simulator. It starts when the simulator is free.` : "It starts when the simulator is free." };
  return { ad, kisa, renk, ac };
}

const SIMGE = {
  dusun: ["  #####  ", " #     # ", "# + + + #", " #     # ", "  #####  ", "    ##   ", "   #     ", " #       ", "         "],
  oku: ["#### ####", "#  # #  #", "#++###++#", "#  # #  #", "#++###++#", "#  # #  #", "#### ####", "    #    ", "         "],
  kod: ["      ## ", "     #++#", "    #++# ", "   #++#  ", "  #++#   ", " #++#    ", " ###     ", " #       ", "#########"],
  terminal: ["#########", "#       #", "# +     #", "#  +    #", "# +     #", "#   +++ #", "#       #", "#########", "         "],
  derle: ["   ###   ", " ####### ", " ##   ## ", "##  +  ##", "## +++ ##", "##  +  ##", " ##   ## ", " ####### ", "   ###   "],
  test: ["  #####  ", " #     # ", " #    +# ", " #   ++# ", " #+ ++ # ", " #+++  # ", " # +   # ", " #     # ", " ####### "],
  sim: ["  #####  ", "  #   #  ", "  #++ #  ", "  #++ #  ", "  #   #  ", "  # ++#  ", "  #   #  ", "  ## ##  ", "  #####  "],
  yukle: ["    #    ", "   ###   ", "  #####  ", "   ###   ", "   ###   ", "         ", "#  +++  #", "#       #", "#########"],
  ajan: ["    +    ", "    #    ", " ####### ", " #     # ", "## + + ##", "## + + ##", " #     # ", " ####### ", "  #   #  "],
  web: ["  #####  ", " #  #  # ", "#  # #  #", "#########", "#  # #  #", "#########", "#  # #  #", " #  #  # ", "  #####  "],
  tarayici: ["#########", "#+ + + ##", "#########", "#       #", "#  +    #", "#  ++   #", "#  +++  #", "#  + +  #", "#########"],
  mac: ["#########", "#       #", "# +++   #", "# +++   #", "#       #", "#########", "    #    ", "  #####  ", "         "],
  roblox: ["   ###   ", "   #+#   ", "   ###   ", " ####### ", " ## # ## ", " ## # ## ", "   ###   ", "   # #   ", "  ## ##  "],
  bekle: [" ####### ", "  #   #  ", "  #+++#  ", "   #+#   ", "    #    ", "   #+#   ", "  # + #  ", "  #+++#  ", " ####### "],
  git: ["    #    ", "    #    ", "  #####  ", "   ###   ", "    #    ", "#########", "#  +++  #", "#       #", "#########"],
  baglanti: ["  #   #  ", "  #   #  ", " ####### ", " #  +  # ", " #  +  # ", "  #####  ", "    #    ", "    #    ", "    ##   "],
};
export function simgeCiz(g, tur, x, y, renk = (ISLEM[tur] || ISLEM.terminal)[2], ak = "#ffffff") {
  (SIMGE[tur] || SIMGE.terminal).forEach((s, j) => [...s].forEach((h, i) => { if (h !== " ") kutu(g, x + i, y + j, 1, 1, h === "+" ? ak : renk); }));
}
export function simge(tur, kat) {
  const c = tuval(15, 15), g = c.getContext("2d"), r = (ISLEM[tur] || ISLEM.terminal)[2];
  kutu(g, 0, 0, 15, 15, S); kutu(g, 1, 1, 13, 13, koyult(r, 0.26)); kutu(g, 1, 1, 13, 1, koyult(r, 0.55)); kutu(g, 1, 13, 13, 1, koyult(r, 0.14));
  simgeCiz(g, tur, 3, 3, r);
  c.className = "simge"; c.style.width = c.style.height = 15 * kat + "px"; c.setAttribute("aria-hidden", "true");
  return c;
}

const GRI = ["#686880", "#444458", "#2c2c3c"], AK = ["#ffffff", "#d0d0dc", "#a0a0b4"], uc = (r) => [r, koyult(r, 0.68), koyult(r, 0.44)];
function ekranli(g, P, govde = GRI) {
  blok(g, P, 5, 6, 0, 18, 8, 1, govde); blok(g, P, 12, 8, 1, 4, 3, 4, govde); blok(g, P, 2, 8, 5, 24, 4, 18, govde, karis(govde[0], "#ffffff", 0.5));
  duvarX(g, P, 4, 20, 12, 7, 14, "#080c18");
  return (a, z, w, h, r) => duvarX(g, P, 4 + a, w, 12, 7 + z, h, r);
}
const klavye = (g, P, t) => { blok(g, P, 5, 17, 0, 18, 7, 1, ["#c8c8d8", "#8c8ca0", "#646478"]); for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { const [x, y] = P(6.5 + i * 2, 18.5 + j * 2, 1); kutu(g, x, y, 1, 1, (i * 5 + j * 3 + Math.floor(t / 140)) % 11 === 0 ? "#ffd24a" : "#505064"); } };

const SAHNE = {
  terminal(g, P, t) {
    const D = ekranli(g, P), n = Math.floor(t / 420) % 9; klavye(g, P, t);
    const son = Math.min(5, n);
    for (let i = 0; i < son; i++) { D(1, 11 - i * 2.4, 1, 1, "#ffffff"); D(3, 11 - i * 2.4, [9, 13, 6, 14, 10][i], 1, i % 2 ? "#38c868" : "#58ff90"); }
    if (Math.floor(t / 260) % 2) D(1, 11 - son * 2.4 + (son > 4 ? 2 : 0), 3, 1.6, "#58ff90");
  },
  kod(g, P, t) {
    const D = ekranli(g, P), R = ["#ff70b0", "#ffd24a", "#58d8f0", "#90f040"], n = Math.floor(t / 90) % 74; klavye(g, P, t * 1.6);
    D(0, 0, 3, 14, "#141c34"); let k = n;
    [[0, 5, 6], [2, 8, 4], [4, 4, 7], [4, 9, 0], [2, 6, 5], [0, 3, 0]].forEach(([a, b, c], i) => { const z = 12 - i * 2.2, u = Math.min(k, b); if (u > 0) D(4 + a, z, u, 1, R[i % 4]); k -= b; const v = Math.min(k, c); if (v > 0) D(5 + a + b, z, v, 1, R[(i + 2) % 4]); k -= c; });
  },
  oku(g, P, t) {
    blok(g, P, 2, 5, 0, 24, 18, 2, uc("#3868d8"), "#90b8ff"); yuzey(g, P, 3, 6, 3, 10.5, 16, "#fff8e8"); yuzey(g, P, 14.5, 6, 3, 10.5, 16, "#f0e4cc");
    for (let i = 0; i < 6; i++) { yuzey(g, P, 4.5, 8 + i * 2.2, 3, [7, 6, 7, 5, 7, 4][i], 0.9, "#a89c88"); yuzey(g, P, 16, 8 + i * 2.2, 3, [7, 7, 5, 7, 6, 7][i], 0.9, "#a89c88"); }
    const u = (t % 1800) / 700; if (u < 1) { const a = Math.PI * u, dx = Math.cos(a) * 10, h = Math.sin(a) * 9, p = [P(14, 6, 3), P(14 + dx, 6, 3 + h), P(14 + dx, 22, 3 + h), P(14, 22, 3)]; for (let i = 0; i <= 20; i++) cizgi(g, [p[0][0] + ((p[1][0] - p[0][0]) * i) / 20, p[0][1] + ((p[1][1] - p[0][1]) * i) / 20], [p[3][0] + ((p[2][0] - p[3][0]) * i) / 20, p[3][1] + ((p[2][1] - p[3][1]) * i) / 20], i > 18 ? "#a89c88" : "#ffffff"); }
    const s = Math.floor(t / 180) % 8, [x, y] = P(8 + s, 15, 12); for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const n = Math.hypot(i, j); if (n < 5.4) { g.globalAlpha = n < 3.6 ? 0.45 : 1; kutu(g, x + i, y + j, 1, 1, n < 3.6 ? "#c0f0ff" : n < 4.6 ? "#ffd24a" : S); } } g.globalAlpha = 1; cizgi(g, [x + 4, y + 4], [x + 9, y + 9], "#8c4c24"); cizgi(g, [x + 5, y + 4], [x + 10, y + 9], "#c87840");
  },
  derle(g, P, t) {
    const n = Math.floor(t / 260) % 13, R = ["#ff5048", "#ffd24a", "#40c8f0", "#70e060"]; blok(g, P, 4, 4, 0, 20, 20, 1, ["#8c8ca4", "#5c5c74", "#404054"]);
    const yer = []; for (let z = 0; z < 3; z++) for (let i = 0; i < (z === 2 ? 1 : 4); i++) yer.push(z === 2 ? [9.5, 9.5, z] : [5 + (i % 2) * 9, 5 + (i >> 1) * 9, z]);
    const par = (x, y, z, r) => { blok(g, P, x, y, z, 9, 9, 6, uc(r), karis(r, "#ffffff", 0.5)); const [a, b] = P(x + 4.5, y + 4.5, z + 6); kutu(g, a - 2, b - 2, 5, 2, S); kutu(g, a - 1, b - 2, 3, 1, karis(r, "#ffffff", 0.4)); };
    yer.slice(0, n).forEach(([x, y, z], i) => par(x, y, 1 + z * 6, R[(i * 3 + z) % 4]));
    if (n < yer.length) { const [x, y, z] = yer[n], h = Math.round((1 - ((t / 260) % 1)) * 9); par(x, y, 1 + z * 6 + h, R[(n * 3 + z) % 4]); }
    else if (Math.floor(t / 130) % 2) [[4, 8], [56, 12], [12, 2], [50, 3]].forEach(([x, y]) => { kutu(g, x - 1, y, 3, 1, "#ffffff"); kutu(g, x, y - 1, 1, 3, "#ffffff"); });
  },
  test(g, P, t) {
    blok(g, P, 3, 11, 0, 22, 3, 26, ["#d89458", "#9c5c2c", "#6c3c1c"], "#ffc890"); duvarX(g, P, 5, 18, 14, 2, 21, "#ffffff"); blok(g, P, 10, 11, 25, 8, 4, 3, ["#e8e8f4", "#a0a0b4", "#707084"]);
    const n = Math.floor(t / 450) % 6; for (let i = 0; i < 4; i++) { const z = 17 - i * 5; duvarX(g, P, 6.5, 4, 14, z, 4, "#504868"); duvarX(g, P, 7.5, 2, 14, z + 1, 2, "#ffffff"); duvarX(g, P, 12, [9, 7, 9, 6][i], 14, z + 1, 1.6, i < n ? "#90a8a0" : "#c8c8d8"); if (i < n) { const [x, y] = P(8, 14, z + 2); [[-1, 0], [0, 1], [1, 0], [2, -1], [3, -2], [0, 0], [1, -1], [2, -2]].forEach(([a, b]) => kutu(g, x + a, y + b, 1, 1, "#10b888")); } }
    if (n < 4) { const [x, y] = P(20, 14, 17 - n * 5 + Math.floor(t / 110) % 2); cizgi(g, [x, y], [x + 7, y - 7], "#ffd24a"); cizgi(g, [x + 1, y], [x + 8, y - 7], "#c88820"); kutu(g, x, y, 1, 1, S); }
  },
  sim(g, P, t) {
    blok(g, P, 6, 9, 0, 16, 3, 30, ["#8c8ca4", "#1c1c28", "#101018"], "#c8c8dc"); const D = (a, z, w, h, r) => duvarX(g, P, 7.5 + a, w, 12, 2 + z, h, r), e = Math.floor(t / 1500) % 3;
    D(0, 0, 13, 26, ["#fff4f8", "#142048", "#f4fff8"][e]);
    if (e === 0) { D(0, 21, 13, 5, "#ff70c0"); for (let i = 0; i < 3; i++) { D(1.5, 15 - i * 6, 4, 4, ["#ffb040", "#58d8f0", "#90e060"][i]); D(6.5, 16.5 - i * 6, 5, 1.4, "#806878"); } }
    if (e === 1) { [5, 9, 7, 13, 16].forEach((h, i) => D(1.5 + i * 2.1, 3, 1.5, h, ["#40f0e0", "#ff70c0"][i % 2])); D(1.5, 21, 8, 2, "#ffffff"); }
    if (e === 2) { D(3, 12, 7, 9, "#50c878"); D(4, 13, 5, 7, "#a0f0b8"); D(2, 7, 9, 1.4, "#406050"); D(3, 2, 7, 3, "#50c878"); }
    D(4, 24.6, 5, 1, S);
    const u = (t % 1500) / 1500, [x, y] = P(15 + e, 12, 7 + e * 4); if (u > 0.55) { const r = Math.floor((u - 0.55) * 14); g.globalAlpha = 1 - (u - 0.55) * 2; for (let i = 0; i < 20; i++) kutu(g, x + Math.cos(i / 3.18) * r, y + Math.sin(i / 3.18) * r, 1, 1, "#ff3090"); g.globalAlpha = 1; }
    const q = u > 0.5 ? 0 : Math.round((0.5 - u) * 12); [[0, 0, 4, 8, S], [1, 1, 2, 7, "#ffd4b4"], [1, 1, 2, 1, "#fff0e4"], [1, 6, 10, 8, S], [2, 7, 8, 6, "#ffc09c"], [2, 7, 2, 1, "#ffd4b4"], [5, 7, 1, 3, "#d08868"], [7, 7, 1, 3, "#d08868"], [4, 10, 5, 1, "#e8a484"], [10, 8, 2, 4, S], [10, 9, 1, 2, "#ffc09c"], [3, 13, 8, 5, S], [4, 14, 6, 4, "#4454e0"], [4, 14, 6, 1, "#ffffff"], [8, 15, 2, 3, "#2c38a8"]].forEach(([a, b, w, h, r]) => kutu(g, x + a + q, y + b + q, w, h, r));
  },
  yukle(g, P, t) {
    blok(g, P, 5, 5, 0, 18, 18, 2, ["#a0a0b8", "#646480", "#44445c"], "#e0e0f0"); const u = (t % 2600) / 2600, h = u < 0.35 ? 0 : Math.round(((u - 0.35) / 0.65) ** 2 * 60), s = u < 0.35 && Math.floor(t / 70) % 2, [a, y0] = P(14, 14, 2), x = a + s, y = y0 - h;
    for (let i = 0; i < 7; i++) { const f = (t / 500 + i / 7) % 1, r = 2 + f * 5; if (u > 0.2) { g.globalAlpha = 0.7 * (1 - f); kutu(g, a - r / 2 + Math.sin(i * 2.4) * f * 20, y0 - 1 + Math.cos(i * 1.7) * f * 5, r, r * 0.7, "#e8e0f8"); } } g.globalAlpha = 1;
    if (y > -30) { if (u > 0.2) { const f = 5 + Math.floor(t / 60) % 4; kutu(g, x - 2, y, 5, f, "#ff6a30"); kutu(g, x - 1, y, 3, f - 1, "#ffd24a"); kutu(g, x, y, 1, f - 3, "#ffffff"); } konturlu(g, (k) => { const kanat = (i, j, r) => { const p = (m, z) => [Math.round(x + (i - j) * m), Math.round(y + (i + j) * m * 0.5 - z)]; cokgen(k, [p(4, 7), p(8, 1), p(8, -1), p(4, 2)], r); cizgi(k, p(4, 7), p(8, 1), karis(r, "#ffffff", 0.25)); };
      kanat(-1, 0, "#d83040"); kanat(0, -1, "#902030");
      donel(k, x, y, 31, (j) => (j < 2 ? 3 : j < 21 ? 5 : 5 - (j - 21) * 0.5), (j) => (j < 2 ? ["#9898b0", "#606078", "#38384c"] : j > 20 ? ["#ff7868", "#e83848", "#981c30"] : ["#ffffff", "#d0d0e4", "#8080a4"]));
      kutu(k, x - 2, y - 16, 3, 5, "#50506c"); kutu(k, x - 3, y - 15, 5, 3, "#50506c"); kutu(k, x - 2, y - 15, 3, 3, "#58b8f0"); kutu(k, x - 2, y - 15, 1, 1, "#a0e8ff"); kutu(k, x, y - 13, 1, 1, "#2850a0");
      kanat(1, 0, "#e83848"); kanat(0, 1, "#a82438"); }); }
  },
  ajan(g, P, t) { [[6, 6, 0], [20, 8, 1], [11, 19, 2]].forEach(([x, y, i]) => { const [a, b] = P(x, y, 0), z = Math.floor(t / 260 + i * 1.4) % 4 === 0 ? 2 : 0; g.globalAlpha = 0.35; kutu(g, a - 6, b - 2, 13, 4, S); g.globalAlpha = 1; masaustu(g, "robot" + (Math.floor(t / 400 + i) % 2), true, a, b - z); }); const n = Math.floor(t / 200) % 12; for (let i = 0; i < 3; i++) if ((n + i * 4) % 12 < 7) { const [a, b] = P([6, 20, 11][i], [6, 8, 19][i], 16); kutu(g, a - 1, b - 1, 3, 3, S); kutu(g, a, b, 1, 1, "#ffd24a"); } },
  web(g, P, t) {
    const [a, b] = P(14, 14, 0); silindir(g, a, b + 1, 9, 2, ["#c88858", "#8c5028", "#5c3014"], "#e8b080"); kutu(g, a - 1, b - 5, 3, 5, S); kutu(g, a, b - 5, 1, 5, "#ffd24a"); const y0 = b - 17, R = 13, d = t / 90;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const n = Math.hypot(i, j); if (n > R + 0.3) continue; if (n > R - 0.8) { kutu(g, a + i, y0 + j, 1, 1, S); continue; } const lat = j / R, lon = Math.asin(i / Math.sqrt(R * R - j * j + 0.01)) * 9 + d, k = Math.sin(lon * 0.33 + lat * 2) + Math.sin(lon * 0.21 - lat * 5) * 0.8 + Math.cos(lat * 7 + lon * 0.1) * 0.4, g0 = i + j > 9 ? 2 : i + j < -8 ? 0 : 1; kutu(g, a + i, y0 + j, 1, 1, Math.abs(lat) > 0.88 ? "#ffffff" : k > 0.45 ? ["#90f080", "#48c060", "#2c8048"][g0] : ["#80d0ff", "#3890e8", "#2458b0"][g0]); }
    for (let i = 0; i < 46; i++) { const u = (i / 46) * 6.283, x = Math.cos(u) * 17, y = Math.sin(u) * 5 - x * 0.25; if (Math.sin(u) > -0.15) kutu(g, a + x, y0 + y, 1, 1, "#d8c8ff"); } const u = (t / 500) % 6.283, x = Math.cos(u) * 17, y = Math.sin(u) * 5 - x * 0.25; if (Math.sin(u) > -0.15) { kutu(g, a + x - 2, y0 + y - 2, 5, 5, S); kutu(g, a + x - 1, y0 + y - 1, 3, 3, "#ffd24a"); }
  },
  tarayici(g, P, t) { const D = ekranli(g, P), k = Math.floor(t / 900) % 3; klavye(g, P, 0); D(0, 0, 20, 14, "#f8f8ff"); D(0, 11.5, 20, 2.5, "#ffb040"); [["#ff5048", 1], ["#ffffff", 3], ["#50c878", 5]].forEach(([r, x]) => D(x, 12.2, 1, 1, r)); D(8, 12, 10, 1.2, "#ffffff"); D(1.5, 4.5, 7, 5.5, ["#60a8ff", "#ff70b0", "#70d880"][k]); D(10, 9, 8, 1, "#505068"); D(10, 7, 6, 1, "#a0a0b8"); D(10, 5, 7, 1, "#a0a0b8"); D(1.5, 1.5, 6, 1.6, k === 1 ? "#ff8a20" : "#c0c0d4"); imlec(g, P, t); },
  mac(g, P, t) { const D = ekranli(g, P, ["#f4f4fc", "#b8b8cc", "#84849c"]); klavye(g, P, t); D(0, 0, 20, 14, "#5040b0"); D(0, 0, 20, 5, "#e060a0"); D(0, 12.6, 20, 1.4, "#ffffff"); D(3, 3, 9, 7, "#ffffff"); D(3, 8.6, 9, 1.4, "#c8c8dc"); D(4, 9, 1, 0.9, "#ff5048"); D(5, 0.6, 10, 1.8, "#d8d0f0"); imlec(g, P, t); },
  roblox(g, P, t) {
    yuzey(g, P, 3, 3, 0, 22, 22, "#38a848", "#50c858", 0.4); const u = (t % 1100) / 1100, z = u < 0.6 ? Math.round(Math.sin((u / 0.6) * Math.PI) * 9) : 0; g.globalAlpha = 0.4; yuzey(g, P, 8, 11, 0, 13, 7, S); g.globalAlpha = 1;
    blok(g, P, 9, 11, z, 5, 6, 7, uc("#4058e8")); blok(g, P, 14, 11, z, 5, 6, 7, uc("#4058e8")); duvarX(g, P, 9, 10, 17, z, 2, "#1c1c30"); const k = z > 3 ? 7 : 0, kol = (a) => { blok(g, P, a, 11, z + 7 + k, 5, 6, 9, uc("#ffd040"), "#fff0a0"); blok(g, P, a, 11, z + 7 + k + (k ? 0 : 5), 5, 6, 4, uc("#ff4830"), "#ff9880"); duvarX(g, P, a, 5, 17, z + (k ? 21 : 9), 1, "#b08818"); duvarX(g, P, a + 1, 1, 17, z + (k ? 22 : 7), 2, "#b08818"); duvarX(g, P, a + 3, 1, 17, z + (k ? 22 : 7), 2, "#b08818"); };
    kol(4); blok(g, P, 9, 11, z + 7, 10, 6, 9, uc("#ff4830"), "#ff9880"); duvarX(g, P, 12, 4, 17, z + 10, 3, "#ffffff"); duvarX(g, P, 9, 10, 17, z + 7, 1, "#3c3c58"); kol(19); blok(g, P, 10, 10, z + 16, 8, 8, 8, uc("#ffd850"), "#fff4b0");
    [11.5, 15].forEach((x) => { const [a, b] = P(x, 18, z + 22); kutu(g, a, b, 1, 2, S); }); cizgi(g, P(12, 18, z + 18), P(16, 18, z + 18), "#8c4810");
  },
  bekle(g, P, t) {
    const [a, b] = P(14, 14, 0), u = (t % 6000) / 6000, W = (j) => (j < 11 ? 8 - Math.round(Math.max(0, j - 3) * 0.95) : 1 + Math.round(Math.max(0, Math.min(7, (j - 11) * 0.95))));
    silindir(g, a, b + 2, 11, 3, ["#e0a060", "#a86430", "#6c3c18"], "#ffd098"); for (let j = 0; j < 22; j++) { const w = W(j), y = b - 23 + j; kutu(g, a - w - 1, y, 2 * w + 3, 1, S); kutu(g, a - w, y, 2 * w + 1, 1, "#7898c8"); kutu(g, a - w, y, 1, 1, "#ffffff"); const dolu = j < 11 ? j > 2 + u * 8 : j > 21 - u * 8; if (dolu) kutu(g, a - w + 1, y, Math.max(1, 2 * w - 1), 1, j % 3 ? "#ffd24a" : "#ffe88c"); }
    if (u < 0.96) for (let j = 11; j < 21 - u * 8; j++) if ((j + Math.floor(t / 70)) % 3) kutu(g, a, b - 23 + j, 1, 1, "#ffd24a"); [[-10, 0], [9, 0]].forEach(([i]) => { kutu(g, a + i - 1, b - 24, 3, 25, S); kutu(g, a + i, b - 24, 1, 24, "#e0a060"); }); silindir(g, a, b - 22, 11, 3, ["#e0a060", "#a86430", "#6c3c18"], "#ffd098");
  },
  git(g, P, t) {
    const u = (t % 1700) / 1700, h = Math.round((1 - Math.min(1, u * 1.5)) * 22); blok(g, P, 4, 5, 0, 20, 18, 11, ["#5c3820", "#c47c44", "#8c5028"], "#ffc890"); yuzey(g, P, 6, 7, 11, 16, 14, "#28140a");
    if (h > 0) { duvarX(g, P, 8, 12, 14, 5 + h, 15, S); duvarX(g, P, 9, 10, 14, 6 + h, 13, "#ffffff"); [2, 5, 8].forEach((z) => duvarX(g, P, 10.5, 7, 14, 6 + h + z, 1, "#a0a0b8")); duvarX(g, P, 10.5, 3, 14, 15 + h, 2, "#ff9070"); }
    duvarX(g, P, 4, 20, 23, 0, 11, "#c47c44"); cizgi(g, P(4, 23, 11), P(24, 23, 11), "#ffc890"); cizgi(g, P(4, 23, 0), P(24, 23, 0), S); cizgi(g, P(4, 23, 0), P(4, 23, 11), S); duvarX(g, P, 9, 10, 23, 4, 4, S); duvarX(g, P, 10, 8, 23, 5, 2, "#ffe0b0"); if (!h && Math.floor(t / 120) % 2) { const [x, y] = P(14, 14, 18); [[-1, 0], [0, 1], [1, 0], [2, -1], [3, -2]].forEach(([i, j]) => kutu(g, x + i * 2 - 2, y + j * 2, 2, 2, "#58ff90")); }
  },
  dusun(g, P, t) {
    const [a, b] = P(14, 14, 0), k = Math.round(Math.sin(t / 600) * 1.5); blok(g, P, 5, 5, 0, 18, 18, 2, uc("#6c50b8"), "#c8a8ff"); [[0, -5, 2], [3, -10, 3]].forEach(([x, y, r]) => { kure(g, a + x, b + y + k * 0.5, r + 1, r + 1, [S], 0, 0); kure(g, a + x, b + y + k * 0.5, r, r, ["#a898d8", "#e8e0ff", "#ffffff"], 1, 0); });
    const B = [[-9, -24, 8, 7], [9, -24, 8, 7], [0, -28, 10, 8], [0, -21, 11, 6]]; B.forEach(([x, y, rx, ry]) => kure(g, a + x, b + y + k, rx + 1, ry + 1, [S], 0, 0)); B.forEach(([x, y, rx, ry]) => kure(g, a + x, b + y + k, rx, ry, ["#b0a0e0", "#e0d8fc", "#ffffff"], 1, 0)); const n = Math.floor(t / 320) % 4; for (let i = 0; i < 3; i++) kutu(g, a - 8 + i * 6, b - 25 + k - (n === i ? 2 : 0), 4, 4, n === i ? "#8c48e0" : "#6c5898");
  },
  baglanti(g, P, t) {
    const X = (a, w, z, h, r) => duvarX(g, P, a, w, 19, z, h, r);
    blok(g, P, 3, 9, 0, 10, 10, 12, uc("#8c7cff"), "#d0c8ff"); for (const y of [11, 13, 15]) yuzey(g, P, 5, y, 12, 6, 1, "#5040b0"); X(4.5, 7, 6, 4, "#1c1840"); X(5.5, 4, 8, 1, "#a8fff0"); X(5.5, 2, 7, 1, "#8c7cff"); X(5, 1, 2, 2, "#58ff90"); X(7, 1, 2, 2, "#ffd24a"); X(10, 2, 2, 2, "#1c1840");
    blok(g, P, 17, 9, 0, 8, 10, 12, uc("#40c8b8"), "#a8fff0"); blok(g, P, 19, 12, 12, 4, 3, 2, GRI, "#a0a0b8"); X(18.5, 5, 3, 6, "#0c3c38"); X(19.5, 1, 5, 3, "#a8fff0"); X(21.5, 1, 5, 3, "#a8fff0"); X(18.5, 5, 10, 1, "#186460");
    for (const z of [6, 7]) cizgi(g, P(13, 19, z), P(17, 19, z), "#30284c"); const n = Math.floor(t / 160) % 5; for (let i = 0; i < 5; i++) { const [x, y] = P(12 + i * 1.6, 19, 7); kutu(g, x, y, 2, 2, i === n ? "#ffffff" : "#ffd24a"); }
  },
};
function imlec(g, P, t) { const u = t / 700, [x, y] = P(13 + Math.sin(u) * 6, 12, 13 + Math.cos(u * 1.3) * 3.5); [[1, 0], [2, 1], [3, 2], [4, 3], [5, 4], [3, 5], [1, 6]].forEach(([w, j]) => { kutu(g, x - 1, y + j, w + 2, 1, S); }); [[1, 1], [2, 2], [3, 3], [2, 4], [1, 5]].forEach(([w, j]) => kutu(g, x, y + j, w, 1, "#ffffff")); }

export const SW = 72, SH = 66;
export function islemSahnesi(g, tur, t) {
  const r = (ISLEM[tur] || ISLEM.terminal)[2], P = izdusum(36, 33, [1, 0.5], [-1, 0.5]);
  for (let y = 0; y < SH; y++) kutu(g, 0, y, SW, 1, karis("#0c0820", koyult(r, 0.36), Math.floor((y / SH) * 6) / 6));
  for (let i = 0; i < 7; i++) { const y = SH - ((t / 60 + i * 23) % (SH + 6)); g.globalAlpha = 0.5; kutu(g, (i * 29 + 7) % SW, y, 1, 1, r); } g.globalAlpha = 1;
  blok(g, P, 0, 0, -4, 28, 28, 4, ["#40366c", "#2c2450", "#1c1638"], r); for (let i = 7; i < 28; i += 7) { cizgi(g, P(i, 0, 0), P(i, 28, 0), "#352c5c"); cizgi(g, P(0, i, 0), P(28, i, 0), "#352c5c"); }
  (SAHNE[tur] || SAHNE.terminal)(g, P, t);
}
