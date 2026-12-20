import { imageUrl } from './index';

/* next/image loader (next.config.ts images.loaderFile). Under `output:
   'export'` Next cannot resize on request, so this points each srcset entry
   at the copy scripts/optimize-images.mjs made for that width. */
export default function imageLoader({
  src,
  width
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  return imageUrl(src, width);
}
