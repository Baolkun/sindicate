import assert from "node:assert";
const { kutuYeri } = await import("./web/tur.js");

const EN = 1440, BOY = 900, W = 360, H = 180;
for (const h of [null, [700, 400, 40, 60], [1100, 9, 320, 40], [12, 640, 520, 200], [300, 5, 40, 40], [0, 0, EN, BOY], [-30, 400, 40, 60], [1430, 880, 40, 60]]) {
  const [x, y] = kutuYeri(h, W, H, EN, BOY);
  assert(x >= 0 && y >= 0 && x + W <= EN && y + H <= BOY, `${h}`);
  if (h && h[2] < EN) assert(x >= h[0] + h[2] || x + W <= h[0] || y >= h[1] + h[3] || y + H <= h[1], `${h}`);
}
console.log("tamam");
