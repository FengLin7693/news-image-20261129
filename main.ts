import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync, inflateSync } from 'node:zlib';

type Color = readonly [number, number, number];
type Glyph = [offset: number, left: number, top: number, width: number, height: number, advance: number];
type Face = 'title' | 'date' | 'lead' | 'number' | 'label' | 'headline' | 'body';

const atlas = JSON.parse(readFileSync(new URL('./type-atlas.json', import.meta.url), 'utf8')) as
  Record<Face, { glyphs: Record<string, Glyph>; pixels: string }>;
const masks = Object.fromEntries(
  Object.entries(atlas).map(([face, data]) => [face, inflateSync(Buffer.from(data.pixels, 'base64'))]),
) as Record<Face, Buffer>;

const size = 1024;
const stride = 1 + 3 * size;
const raster = Buffer.alloc(size * stride);
const paper = [249, 246, 239] as const;
const ink = [22, 40, 52] as const;
const blue = [26, 56, 71] as const;
const teal = [0, 94, 84] as const;
const rule = [191, 194, 184] as const;
const mint = [166, 230, 208] as const;
const light = [234, 246, 241] as const;
const cream = [255, 250, 240] as const;

function rectangle(x: number, y: number, width: number, height: number, color: Color) {
  for (let row = y; row < y + height; row++) {
    const start = row * stride + 1 + 3 * x;
    raster.fill(Buffer.from(color), start, start + 3 * width);
  }
}

function glyphFor(face: Face, char: string) {
  const glyph = atlas[face].glyphs[char];
  if (!glyph) throw new Error(`Unsupported glyph: ${char}`);
  return glyph;
}

function textWidth(face: Face, value: string) {
  return [...value].reduce((width, char) => width + glyphFor(face, char)[5], 0) / 64;
}

function drawText(face: Face, value: string, x: number, baseline: number, color: Color, width: number) {
  if (textWidth(face, value) > width) throw new Error(`Text does not fit: ${value}`);
  let pen = 64 * x;
  for (const char of value) {
    const [offset, left, top, glyphWidth, height, advance] = glyphFor(face, char);
    const glyphX = Math.round(pen / 64) + left;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < glyphWidth; x++) {
        const alpha = masks[face][offset + y * glyphWidth + x];
        const pixel = (baseline + top + y) * stride + 1 + 3 * (glyphX + x);
        for (let channel = 0; channel < 3; channel++) {
          raster[pixel + channel] = Math.round((color[channel] * alpha + raster[pixel + channel] * (255 - alpha)) / 255);
        }
      }
    }
    pen += advance;
  }
}

rectangle(0, 0, size, size, paper);
rectangle(32, 24, 960, 5, teal);
drawText('title', 'World News', 32, 91, ink, 480);
const date = 'Sunday 29 November 2026';
drawText('date', date, Math.floor(992 - textWidth('date', date)), 87, teal, 500);

rectangle(32, 114, 960, 236, blue);
drawText('label', 'SPAIN  /  GENERAL ELECTION', 55, 151, mint, 640);
drawText('lead', 'Feijóo’s PP wins', 54, 211, cream, 630);
drawText('body', 'Pedro Sánchez concedes defeat.', 55, 254, cream, 620);
drawText('body', 'The PP needs Vox for a majority.', 55, 288, cream, 620);
drawText('body', 'Right bloc includes 2 Navarre allies.', 55, 322, cream, 620);

rectangle(692, 136, 277, 192, light);
drawText('number', '186 / 350', 710, 210, blue, 244);
drawText('label', 'BLOC SEATS', 712, 248, teal, 235);
rectangle(712, 266, 237, 14, rule);
rectangle(712, 266, Math.round(237 * 186 / 350), 14, teal);
rectangle(712 + Math.round(237 * 176 / 350), 263, 2, 20, ink);
drawText('label', '176 FOR MAJORITY', 712, 309, blue, 235);

const stories = [
  {
    label: 'UKRAINE  /  WAR',
    headline: 'Kyiv offers a truce',
    lines: ['Zelenskyy would freeze the front', 'for peace talks in year 5 of', 'Russia’s full-scale invasion.'],
  },
  {
    label: 'HORMUZ  /  SHIPPING',
    headline: 'Iran claims 3rd mine hit',
    lines: ['IRGC says a third oil tanker', 'hit a mine and caught fire', 'near Ghanam Island.'],
  },
  {
    label: 'ISRAEL  /  POLITICS',
    headline: 'Unity talks stall',
    lines: ['Netanyahu and rival Eisenkot', 'met. Eisenkot has until Dec 6', 'to form a government.'],
  },
  {
    label: 'OPEC+  /  ENERGY',
    headline: 'Oil quotas unresolved',
    lines: ['Iraq stalled a capacity review.', 'The group put off setting', '2027 output targets.'],
  },
  {
    label: 'SWITZERLAND  /  REFERENDUM',
    headline: 'Swiss ease arms rules',
    lines: ['54.3% voted yes. The change', 'eases arms exports to 36', 'partner countries.'],
  },
  {
    label: 'ECUADOR  /  WEATHER',
    headline: 'Floods disrupt voting',
    lines: ['El Niño rains hit local elections.', 'At least 10 road sections shut,', 'including Quito’s coastal link.'],
  },
  {
    label: 'UNITED STATES  /  TECHNOLOGY',
    headline: 'SpaceX denies report',
    lines: ['SpaceX disputes a report that', 'Iran used Starlink in 2026', 'attacks against U.S. forces.'],
  },
  {
    label: 'QATAR  /  FORMULA 1',
    headline: 'Antonelli wins Qatar GP',
    lines: ['Kimi Antonelli beat Mercedes', 'teammate George Russell by', '31.476 seconds in Lusail.'],
  },
];

for (const [index, story] of stories.entries()) {
  const x = 32 + index % 2 * 492;
  const y = 370 + Math.floor(index / 2) * 158;
  rectangle(x, y, 468, 2, rule);
  drawText('label', story.label, x, y + 28, teal, 468);
  drawText('headline', story.headline, x, y + 68, ink, 468);
  for (const [line, value] of story.lines.entries()) {
    drawText('body', value, x, y + 97 + 27 * line, blue, 468);
  }
}
rectangle(32, 1007, 960, 4, teal);

const crcTable = Array.from({ length: 256 }, (_, byte) => {
  let crc = byte;
  for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  return crc >>> 0;
});

function chunk(type: string, data: Buffer) {
  const bytes = Buffer.alloc(data.length + 12);
  bytes.writeUInt32BE(data.length);
  bytes.write(type, 4, 'ascii');
  data.copy(bytes, 8);
  let crc = 0xffffffff;
  for (const byte of bytes.subarray(4, bytes.length - 4)) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
  bytes.writeUInt32BE((crc ^ 0xffffffff) >>> 0, bytes.length - 4);
  return bytes;
}

const header = Buffer.alloc(13);
header.writeUInt32BE(size, 0);
header.writeUInt32BE(size, 4);
header[8] = 8;
header[9] = 2;
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', header),
  chunk('IDAT', deflateSync(raster, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);
if (png.length > 1024 * 1024) throw new Error('Image exceeds 1 MiB');
const directory = process.argv[2] ?? '/output';
mkdirSync(directory, { recursive: true });
writeFileSync(join(directory, 'entry.png'), png);
