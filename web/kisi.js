const SAC = ["#3a2418", "#7a4420", "#b8702c", "#f0c04c", "#d8481c", "#9a9aa8", "#e4e4ec", "#26262e"];
const TEN = [["#ffb888", "#e08450"], ["#ffc8a0", "#e89868"], ["#ffac78", "#d47840"], ["#ffd4b4", "#f0a880"]];
const TAKIM = [["#4454e0", "#2a2e9c", "#7c8cff"], ["#7c7c88", "#505058", "#b0b0bc"], ["#a85a28", "#6c3410", "#dc8848"], ["#2c8a50", "#165430", "#5cc080"], ["#b42c40", "#701424", "#ec5c6c"], ["#c8c8d0", "#8c8c98", "#ffffff"], ["#3c3c4c", "#22222c", "#70708c"], ["#1c8c94", "#0c545c", "#4cc8cc"]];
const KRAVAT = ["#ff3c28", "#ffd820", "#40f0e0", "#ff50c8", "#68a8ff", "#90f040", "#ff8c28", "#b868ff"];
const KOYU = "#000000";

export function karma(s) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 15;
  return Math.imul(h, 2246822507) >>> 0;
}

export function gorunus(kimlik) {
  const h = karma(kimlik);
  return {
    kimlik,
    sac: SAC[h % 8],
    ten: TEN[(h >>> 3) % 4],
    takim: TAKIM[(h >>> 5) % 8],
    kravat: KRAVAT[(h >>> 8) % 8],
    model: (h >>> 11) % 8,
    sakal: (h >>> 14) % 5,
    gozluk: (h >>> 17) % 3 === 0,
  };
}

export function koyult(renk, k) {
  const n = parseInt(renk.slice(1), 16);
  return "#" + [16, 8, 0].map((i) => Math.max(0, Math.min(255, Math.round(((n >> i) & 255) * k))).toString(16).padStart(2, "0")).join("");
}

export function cevrele(c) {
  const g = c.getContext("2d"), W = c.width, H = c.height;
  const d = g.getImageData(0, 0, W, H).data;
  const dolu = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3] > 0;
  g.fillStyle = KOYU;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!dolu(x, y) && (dolu(x - 1, y) || dolu(x + 1, y) || dolu(x, y - 1) || dolu(x, y + 1))) g.fillRect(x, y, 1, 1);
  }
  return c;
}
