// Writes resized WebP copies of every JPEG and PNG under public/img for
// next/image to serve through src/lib/images/loader.ts. The site is a static
// export on a plain Apache share, so nothing resizes images on request:
// before this, a 76px story avatar downloaded a 2,000px original and the
// member directory pulled about 4 MB of portraits.
//
//   node scripts/optimize-images.mjs
//
// `yarn dev` and `yarn build` run it first. It writes two things, both
// git-ignored:
//   public/_img/<path>.<ext>-<width>.webp  one per width in WIDTHS that is
//                                          narrower than the original, plus
//                                          one at the original's own width
//                                          when that is under the largest
//   src/lib/images/manifest.json           { "/img/a.jpg": [w, h, [widths]] }
//
// A copy newer than its original is kept, so a rerun only redoes new or
// changed images, and copies whose original is gone are deleted. If sharp
// will not load, the manifest comes out empty and every image falls back to
// its original file: slower, never broken.
import fs from 'node:fs/promises';
import path from 'node:path';

// Keep in step with images.imageSizes + images.deviceSizes in
// next.config.ts. A width missing here still works, since the loader takes
// the next size up, it just serves a slightly larger file.
const WIDTHS = [64, 96, 128, 256, 384, 640, 828, 1200, 1920];
const SOURCE_DIR = path.join('public', 'img');
const OUTPUT_DIR = path.join('public', '_img');
const MANIFEST = path.join('src', 'lib', 'images', 'manifest.json');
const CONCURRENCY = 4;

const started = Date.now();
const sharp = await loadSharp();
const sources = await listImages(SOURCE_DIR);
const manifest = {};
const expected = new Set();
let written = 0;

if (sharp) {
  await runPool(sources, CONCURRENCY, async (file) => {
    // EXIF orientations 5-8 store the picture turned a quarter, and
    // .rotate() below stands it up, so its displayed width is the stored
    // height.
    const meta = await sharp(file).metadata();
    const turned = (meta.orientation ?? 1) >= 5;
    const width = turned ? meta.height : meta.width;
    const height = turned ? meta.width : meta.height;
    const widths = WIDTHS.filter((w) => w < width);
    if (width <= WIDTHS.at(-1)) widths.push(width);

    const sourceTime = (await fs.stat(file)).mtimeMs;
    const url = toUrl(file);
    for (const w of widths) {
      const out = path.join('public', variantUrl(url, w));
      expected.add(path.resolve(out));
      if ((await mtime(out)) > sourceTime) continue;
      await fs.mkdir(path.dirname(out), { recursive: true });
      await sharp(file)
        .rotate()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: 78, alphaQuality: 90, smartSubsample: true })
        .toFile(out);
      written += 1;
    }
    manifest[url] = [width, height, widths];
  });
  await removeStale(OUTPUT_DIR);
}

const sorted = Object.fromEntries(
  Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b))
);
await fs.mkdir(path.dirname(MANIFEST), { recursive: true });
await writeIfChanged(MANIFEST, `${JSON.stringify(sorted, null, 2)}\n`);
console.log(
  `optimize-images: ${Object.keys(sorted).length} images, ${written} copies written, ${expected.size - written} up to date (${((Date.now() - started) / 1000).toFixed(1)}s)`
);

// Must match variantPath() in src/lib/images/index.ts. The original's
// extension stays in the name so a.jpg and a.png cannot collide, joined with
// a dash so Apache does not read it as a second extension.
function variantUrl(url, width) {
  return `/_img${url.replace(/^\/img/, '')}-${width}.webp`;
}

function toUrl(file) {
  return `/${path.relative('public', file).split(path.sep).join('/')}`;
}

async function loadSharp() {
  try {
    return (await import('sharp')).default;
  } catch (error) {
    console.warn(
      `optimize-images: sharp did not load (${error.message}); images will be served as they are.`
    );
    return null;
  }
}

async function listImages(dir) {
  const found = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await listImages(full)));
    else if (/\.(jpe?g|png)$/i.test(entry.name)) found.push(full);
  }
  return found;
}

async function mtime(file) {
  try {
    return (await fs.stat(file)).mtimeMs;
  } catch {
    return 0;
  }
}

async function removeStale(dir) {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await removeStale(full);
      if ((await fs.readdir(full)).length === 0) await fs.rmdir(full);
    } else if (!expected.has(path.resolve(full))) {
      await fs.unlink(full);
    }
  }
}

// Rewriting an unchanged manifest would make `next dev` reload for nothing.
async function writeIfChanged(file, text) {
  try {
    if ((await fs.readFile(file, 'utf8')) === text) return;
  } catch {}
  await fs.writeFile(file, text);
}

async function runPool(items, size, work) {
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) await work(items[next++]);
    })
  );
}
