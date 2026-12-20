import { responsiveImage } from '@/lib/images';
import remarkHTML from 'remark-html';
import { remark } from 'remark';

const markdownToHTML = async (markdownString: string) => {
  const result = await remark().use(remarkHTML).process(markdownString);
  return withResponsiveImages(result.toString());
};

/* Article images are plain <img> tags, not next/image, so they would load
   the original (some are 1.3 MB PNGs). Give each one the resized copies to
   choose from, its real size so the page does not jump when it arrives, and
   lazy loading, since they all sit below the fold. */
const ARTICLE_IMAGE_SIZES = '(min-width: 768px) 48rem, 100vw';

const withResponsiveImages = (html: string) =>
  html.replace(/<img src="([^"]+)"([^>]*)>/g, (tag, src: string, rest) => {
    const image = responsiveImage(src);
    if (!image) return tag;
    return `<img src="${image.src}" srcset="${image.srcSet}" sizes="${ARTICLE_IMAGE_SIZES}" width="${image.width}" height="${image.height}" loading="lazy" decoding="async"${rest}>`;
  });

/* Every article body opens by repeating its own frontmatter title as an H1.
   Pages that set the headline themselves drop the duplicate rather than
   render it twice. Only a level-one heading in the first position is taken. */
const stripLeadingHeading = (markdownString: string) =>
  markdownString.replace(/^\s*#[^#\S\r\n][^\r\n]*(?:\r?\n)+/, '');

export { markdownToHTML, stripLeadingHeading };
