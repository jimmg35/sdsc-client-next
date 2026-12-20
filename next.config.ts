import type { NextConfig } from 'next';
import withMDX from '@next/mdx';
import createNextIntlPlugin from 'next-intl/plugin';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

type ChunkPathData = { chunk?: { name?: string | null } };

const nextConfig: NextConfig = {
  /* config options here */
  output: 'export',
  pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
  reactStrictMode: true,
  transpilePackages: ['next-mdx-remote'],
  trailingSlash: true,
  // Client chunks for dynamic routes are named after their folder, e.g.
  // _next/static/chunks/app/(root)/member/[slug]/page-*.js. sdsc.fsu.edu 404s
  // on those bracketed paths after the WebDAV upload, which crashes every
  // member/news/announcement detail page, so write them as _slug_ instead.
  webpack: (config, { isServer, dev }) => {
    if (!isServer && !dev) {
      const filename = config.output.filename;
      config.output.filename = (
        pathData: ChunkPathData,
        assetInfo?: unknown
      ) => {
        const template: string =
          typeof filename === 'function'
            ? filename(pathData, assetInfo)
            : filename;
        const name = pathData.chunk?.name;
        return name && /[[\]]/.test(name)
          ? template.replace('[name]', name.replace(/[[\]]/g, '_'))
          : template;
      };
    }
    return config;
  }
};

// A static export cannot resize images on request, so the copies are made
// ahead of time (scripts/optimize-images.mjs) and the loader points each
// srcset entry at one. The two lists are trimmed from Next's defaults so that
// script writes 9 copies per image rather than 16; keep its WIDTHS in step
// with them.
const builtImages: NextConfig['images'] = {
  loader: 'custom',
  loaderFile: './src/lib/images/loader.ts',
  imageSizes: [64, 96, 128, 256, 384],
  deviceSizes: [640, 828, 1200, 1920]
};

// `next dev --turbopack` does not pick up images.loaderFile (on Windows, at
// least: every <Image> fails with "missing loader prop"), so the dev server
// serves the originals, as the whole site did before.
const devImages: NextConfig['images'] = { unoptimized: true };

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

export default function config(phase: string) {
  return withNextIntl(
    withMDX({
      extension: /\.mdx?$/
    })({
      ...nextConfig,
      images: phase === PHASE_DEVELOPMENT_SERVER ? devImages : builtImages
    })
  );
}
