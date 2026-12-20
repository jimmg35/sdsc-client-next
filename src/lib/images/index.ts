import manifest from './manifest.json';

/* Resized WebP copies of the images under public/img, written by
   scripts/optimize-images.mjs before every dev and build run. The manifest
   holds each original's size and the widths it was copied at; an image not
   in it (added since, or sharp unavailable) is served as it is. */

type Entry = [width: number, height: number, widths: number[]];

const images = manifest as unknown as Record<string, Entry>;

/* Must match variantUrl() in scripts/optimize-images.mjs. */
const variantPath = (src: string, width: number) =>
  `/_img${src.replace(/^\/img/, '')}-${width}.webp`;

/* The copy for a requested width: that width when it was made, else the next
   one up, else the largest there is. */
const imageUrl = (src: string, width: number) => {
  const entry = images[src];
  if (!entry) return src;
  const widths = entry[2];
  return variantPath(src, widths.find((w) => w >= width) ?? widths.at(-1)!);
};

/* Everything a plain <img> needs to pick its own size, for images that do
   not go through next/image (the Markdown article bodies). */
const responsiveImage = (src: string) => {
  const entry = images[src];
  if (!entry) return null;
  const [width, height, widths] = entry;
  return {
    width,
    height,
    src: imageUrl(src, 828),
    srcSet: widths.map((w) => `${variantPath(src, w)} ${w}w`).join(', ')
  };
};

export { imageUrl, responsiveImage };
