'use client';

import type { ComponentProps } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';

type LinkProps = ComponentProps<typeof NextLink>;

/**
 * next/link, fetching its page when the reader reaches for the link instead of
 * when the link scrolls into view.
 *
 * Next's default prefetches every link on screen. On this static export a
 * prefetch is the whole target page (its payload, which the host serves
 * uncompressed, plus its JavaScript), and digesting it runs on the main
 * thread. The home page links to ten routes, so arriving there or scrolling it
 * meant parsing ten pages the reader mostly never opened, while the hero was
 * still animating in. A pointer over the link, keyboard focus on it or a
 * finger landing on it comes a few hundred milliseconds before the click,
 * which is enough to have the page ready.
 */
const Link = ({
  href,
  prefetch,
  onMouseEnter,
  onFocus,
  onTouchStart,
  ...rest
}: LinkProps) => {
  const router = useRouter();

  const prefetchOnIntent = () => {
    if (prefetch === false || typeof href !== 'string') return;
    if (!href.startsWith('/') || href.startsWith('//')) return;
    router.prefetch(href);
  };

  return (
    <NextLink
      {...rest}
      href={href}
      prefetch={false}
      onMouseEnter={(event) => {
        onMouseEnter?.(event);
        prefetchOnIntent();
      }}
      onFocus={(event) => {
        onFocus?.(event);
        prefetchOnIntent();
      }}
      onTouchStart={(event) => {
        onTouchStart?.(event);
        prefetchOnIntent();
      }}
    />
  );
};

export default Link;
