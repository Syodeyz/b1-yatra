// Draws the app icon (a yellow town sign with "B1") without any image library.
import { deflateSync, crc32 } from "node:zlib";
import { writeFileSync } from "node:fs";
const rr = (x, y, x0, y0, x1, y1, r) => {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.max(x0 + r, Math.min(x1 - r, x)), cy = Math.max(y0 + r, Math.min(y1 - r, y));
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
};
const B = (x, y) => (rr(x, y, .22, .33, .49, .52, .09) || rr(x, y, .22, .48, .51, .69, .1) || (x >= .22 && x <= .32 && y >= .33 && y <= .69))
  && !rr(x, y, .30, .395, .415, .465, .035) && !rr(x, y, .30, .545, .43, .625, .04);
const one = (x, y) => (x >= .655 && x <= .735 && y >= .33 && y <= .69) || (y >= .33 && y <= .5 && x >= .57 && x <= .7 && Math.abs((y - .33) - (.7 - x) * .8) < .055);
const color = (x, y) => {
  if (B(x, y) || one(x, y)) return [17, 17, 17];
  if (rr(x, y, .1, .22, .9, .8, .07)) return rr(x, y, .125, .245, .875, .775, .05) && !rr(x, y, .145, .265, .855, .755, .035) ? [17, 17, 17] : [255, 207, 26];
  return [0, 80, 158];
};
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length); body.copy(out, 4); out.writeUInt32BE(crc32(body) >>> 0, body.length + 4); return out;
};
for (const n of [180, 512]) {
  const raw = Buffer.alloc(n * (n * 3 + 1));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const s = [0, 0, 0];
    for (const a of [.17, .5, .83]) for (const b of [.17, .5, .83]) color((x + a) / n, (y + b) / n).forEach((c, i) => (s[i] += c / 9));
    s.forEach((c, i) => (raw[y * (n * 3 + 1) + 1 + x * 3 + i] = Math.round(c)));
  }
  const head = Buffer.alloc(13); head.writeUInt32BE(n, 0); head.writeUInt32BE(n, 4); head[8] = 8; head[9] = 2;
  writeFileSync(new URL(`../public/icon-${n}.png`, import.meta.url),
    Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
}
