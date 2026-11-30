const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const W = 1024, H = 1024, stride = W * 3 + 1;
const canvas = Buffer.alloc(stride * H);
const colors = {
  paper: [249, 246, 239], ink: [22, 40, 52], blue: [26, 56, 71],
  teal: [0, 94, 84], grey: [191, 194, 184], mint: [166, 230, 208],
  pale: [234, 246, 241], cream: [255, 250, 240]
};
const atlas = JSON.parse(fs.readFileSync(path.join(__dirname, 'type-atlas.json'), 'utf8'));
for (const face of Object.values(atlas)) {
  face.mask = zlib.inflateSync(Buffer.from(face.pixels, 'base64'));
}
function rect(x, y, width, height, color) {
  for (let yy = y; yy < y + height; yy++) {
    for (let xx = x; xx < x + width; xx++) {
      const p = yy * stride + 1 + xx * 3;
      canvas[p] = color[0]; canvas[p + 1] = color[1]; canvas[p + 2] = color[2];
    }
  }
}
function textWidth(text, faceName) {
  const face = atlas[faceName];
  let advance = 0;
  for (const char of text) {
    const glyph = face.glyphs[char];
    if (!glyph) throw new Error(`Missing glyph ${JSON.stringify(char)} in ${faceName}`);
    advance += glyph[5];
  }
  return advance / 64;
}
function drawText(text, faceName, x, baseline, color, maxWidth, rightAligned = false) {
  const face = atlas[faceName];
  const width = textWidth(text, faceName);
  if (width > maxWidth) throw new Error(`Text exceeds allowed width: ${text}`);
  let pen = rightAligned ? x - width : x;
  for (const char of text) {
    const [offset, left, top, gw, gh, advance] = face.glyphs[char];
    const gx = Math.round(pen + left), gy = baseline - top;
    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        const alpha = face.mask[offset + y * gw + x];
        if (!alpha) continue;
        const px = gx + x, py = gy + y;
        if (px < 0 || px >= W || py < 0 || py >= H) continue;
        const p = py * stride + 1 + px * 3;
        for (let c = 0; c < 3; c++) {
          canvas[p + c] = Math.round((color[c] * alpha + canvas[p + c] * (255 - alpha)) / 255);
        }
      }
    }
    pen += advance / 64;
  }
}
rect(0, 0, W, H, colors.paper);
rect(32, 24, 960, 5, colors.teal);
drawText('World News', 'title', 32, 91, colors.ink, 480);
drawText('Sunday 29 November 2026', 'date', 992, 87, colors.teal, 500, true);
rect(32, 114, 960, 236, colors.blue);
drawText('SPAIN / GENERAL ELECTION', 'label', 55, 151, colors.mint, 640);
drawText("Feijóo's PP wins", 'lead', 54, 211, colors.cream, 630);
['Pedro Sánchez concedes defeat.', 'The PP needs Vox for a majority.', 'Right bloc includes 2 Navarre allies.']
  .forEach((line, i) => drawText(line, 'body', 55, 254 + i * 34, colors.cream, 630));
rect(692, 136, 277, 192, colors.pale);
drawText('186 / 350', 'number', 710, 210, colors.blue, 244);
drawText('BLOC SEATS', 'label', 712, 248, colors.teal, 235);
rect(712, 266, 237, 14, colors.grey);
rect(712, 266, Math.round(237 * 186 / 350), 14, colors.teal);
rect(712 + Math.round(237 * 176 / 350), 263, 2, 20, colors.ink);
drawText('176 FOR MAJORITY', 'label', 712, 309, colors.blue, 235);
const stories = [
  ['UKRAINE / WAR', 'Kyiv offers a truce', 'Zelenskyy would freeze the front', 'for peace talks in year 5 of', "Russia's full-scale invasion."],
  ['HORMUZ / SHIPPING', 'Iran claims 3rd mine hit', 'IRGC says a third oil tanker', 'hit a mine and caught fire', 'near Ghanam Island.'],
  ['ISRAEL / POLITICS', 'Unity talks stall', 'Netanyahu and rival Eisenkot', 'met. Eisenkot has until Dec 6', 'to form a government.'],
  ['OPEC+ / ENERGY', 'Oil quotas unresolved', 'Iraq stalled a capacity review.', 'The group put off setting', '2027 output targets.'],
  ['SWITZERLAND / REFERENDUM', 'Swiss ease arms rules', '54.3% voted yes. The change', 'eases arms exports to 36', 'partner countries.'],
  ['ECUADOR / WEATHER', 'Floods disrupt voting', 'El Niño rains hit local elections.', 'At least 10 road sections shut,', "including Quito's coastal link."],
  ['UNITED STATES / TECHNOLOGY', 'SpaceX denies report', 'SpaceX disputes a report that', 'Iran used Starlink in 2026', 'attacks against U.S. forces.'],
  ['QATAR / FORMULA 1', 'Antonelli wins Qatar GP', 'Kimi Antonelli beat Mercedes', 'teammate George Russell by', '31.476 seconds in Lusail.']
];
stories.forEach((story, i) => {
  const x = i % 2 ? 524 : 32, y = 370 + Math.floor(i / 2) * 158;
  rect(x, y, 468, 2, colors.grey);
  drawText(story[0], 'label', x, y + 28, colors.teal, 468);
  drawText(story[1], 'headline', x, y + 68, colors.ink, 468);
  for (let j = 0; j < 3; j++) drawText(story[j + 2], 'body', x, y + 97 + j * 27, colors.blue, 468);
});
rect(32, 1007, 960, 4, colors.teal);

const crcTable = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let crc = i;
  for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xEDB88320 : 0);
  crcTable[i] = crc >>> 0;
}
function chunk(type, data) {
  const name = Buffer.from(type, 'ascii');
  const result = Buffer.alloc(12 + data.length);
  result.writeUInt32BE(data.length, 0);
  name.copy(result, 4); data.copy(result, 8);
  let crc = 0xFFFFFFFF;
  for (const byte of Buffer.concat([name, data])) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
  result.writeUInt32BE((crc ^ 0xFFFFFFFF) >>> 0, 8 + data.length);
  return result;
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 2;
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(canvas, { level: 9 })), chunk('IEND', Buffer.alloc(0))
]);
if (png.length > 1048576) throw new Error(`PNG exceeds 1 MiB: ${png.length} bytes`);
const outputDir = process.argv[2] || '/output';
fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, 'entry.png'), png);
