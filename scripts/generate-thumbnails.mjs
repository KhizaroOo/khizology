import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

// Derived previews only: originals remain untouched for full artwork viewing.
const output = 'public/images/previews';
await fs.mkdir(output, { recursive: true });
const manifest = {};
const generated = new Set();
const queue = [];
for (const folder of ['artworks', 'Monsters', 'site']) {
  for (const name of (await fs.readdir(`public/images/${folder}`)).sort()) {
    if (!/\.(png|jpe?g|webp)$/i.test(name)) continue;
    if (folder === 'site' && name !== 'creative-01.png') continue;
    const source = `/images/${folder}/${name}`;
    manifest[source] = []; // Fixes the manifest order before the parallel work starts.
    queue.push({ folder, source });
  }
}
async function make(data, filename, size) {
  generated.add(filename);
  const file = path.join(output, filename);
  try { await fs.access(file); }
  catch { await sharp(data).rotate().resize({ ...size, withoutEnlargement: true }).webp({ quality: 82 }).toFile(file); }
}
async function work() {
  for (let item = queue.shift(); item; item = queue.shift()) {
    const { folder, source } = item;
    const data = await fs.readFile(`public${source}`);
    const hash = createHash('sha256').update(data).update('webp-q82-v1').digest('hex').slice(0, 16);
    const meta = await sharp(data).metadata();
    const widths = [...new Set((folder === 'Monsters' ? [160] : [320, 640]).map(w => Math.min(w, meta.width)))];
    for (const width of widths) {
      const filename = `${hash}-${width}.webp`;
      await make(data, filename, { width });
      manifest[source].push({ width, src: `/images/previews/${filename}` });
    }
    // The gallery dialog shows this copy instead of a multi-megabyte original.
    if (folder === 'artworks') await make(data, `${hash}-large.webp`, { width: 1600, height: 1600, fit: 'inside' });
  }
}
await Promise.all([work(), work(), work(), work()]);
// Prune only this generator's obsolete filenames, never originals or other files.
for (const name of await fs.readdir(output)) {
  if (/^[a-f0-9]{16}-(?:\d+|large)\.webp$/.test(name) && !generated.has(name)) await fs.unlink(path.join(output, name));
}
await fs.writeFile('src/data/imagePreviews.json', JSON.stringify(manifest));
console.log(`Generated reusable previews for ${Object.keys(manifest).length} images.`);
