// Phone photos can carry the GPS position where they were taken. Public images must not.
// Check (runs before every build): node scripts/image-location.mjs
// Clean JPEGs without re-encoding:  node scripts/image-location.mjs --fix
import fs from 'node:fs';
import path from 'node:path';

const fix = process.argv.includes('--fix');

/** True when any embedded TIFF/EXIF block holds coordinates, or XMP text names them. */
export function hasLocation(data) {
  if (/GPSL(?:at|ong)itude/.test(data.toString('latin1'))) return true;
  for (const [magic, little] of [['II*\0', true], ['MM\0*', false]]) {
    for (let start = data.indexOf(magic, 0, 'latin1'); start !== -1; start = data.indexOf(magic, start + 4, 'latin1')) {
      const u16 = at => at + 2 > data.length ? 0 : little ? data.readUInt16LE(at) : data.readUInt16BE(at);
      const u32 = at => at + 4 > data.length ? 0 : little ? data.readUInt32LE(at) : data.readUInt32BE(at);
      const tags = offset => Array.from({ length: Math.min(u16(start + offset), 200) }, (_, index) => {
        const entry = start + offset + 2 + index * 12;
        return { tag: u16(entry), value: u32(entry + 8) };
      });
      const gps = tags(u32(start + 4)).find(entry => entry.tag === 0x8825);
      if (gps && tags(gps.value).some(entry => entry.tag === 2 || entry.tag === 4)) return true;
    }
  }
  return false;
}

/** Keeps the picture and its colour profile. Drops EXIF, XMP, IPTC, comments and appended extras. */
export function stripJpeg(data) {
  if (data[0] !== 0xff || data[1] !== 0xd8) throw new Error('not a JPEG; export it again without location');
  const keep = [data.subarray(0, 2)];
  let at = 2;
  while (at < data.length) {
    if (data[at] !== 0xff) throw new Error('unreadable JPEG');
    while (data[at + 1] === 0xff) at++;
    const marker = data[at + 1];
    if (marker === 0xd9) return Buffer.concat([...keep, data.subarray(at, at + 2)]);
    let end = at + 2 + data.readUInt16BE(at + 2);
    // Scan data runs until the next real marker; FF00 and RST0-7 belong to it.
    if (marker === 0xda) while (end < data.length && !(data[end] === 0xff && data[end + 1] !== 0 && !(data[end + 1] >= 0xd0 && data[end + 1] <= 0xd7))) end++;
    const app = marker >= 0xe0 && marker <= 0xef;
    const needed = marker === 0xe0 || marker === 0xee || (marker === 0xe2 && data.toString('latin1', at + 4, at + 15) === 'ICC_PROFILE');
    if (marker !== 0xfe && (!app || needed)) keep.push(data.subarray(at, end));
    at = end;
  }
  throw new Error('JPEG has no end marker');
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const found = [];
  for (const name of fs.readdirSync('public', { recursive: true })) {
    if (!/\.(jpe?g|png|webp|avif|heic|tiff?)$/i.test(name) || name.split(path.sep).includes('previews')) continue;
    const file = path.join('public', name);
    const data = fs.readFileSync(file);
    if (!hasLocation(data)) continue;
    if (fix) fs.writeFileSync(file, stripJpeg(data));
    found.push(file);
  }
  if (found.length && !fix) {
    console.error(`${found.length} public image(s) contain a GPS location:\n${found.join('\n')}\nRun "npm run images:clean-location" before you commit them.`);
    process.exit(1);
  }
  console.log(fix ? `Removed location data from ${found.length} image(s).` : 'Image location PASS: no public image carries GPS data.');
}
