import GAPageView from '@/components/Analytics/GAPageView';
import DevTools from '@/components/DevTools';
import easternEgg from '@/lib/easterneggs';
import { gaInitScript } from '@/lib/ga';
import { motionInitScript } from '@/lib/motion';
import { SITE_PALETTE, themeInitScript } from '@/lib/theme';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { IBM_Plex_Sans } from 'next/font/google';
import './globals.css';

const inter = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['100', '200', '300', '400', '500', '600', '700'],
  // Exposed so the per-script stacks in globals.css can keep Latin text on
  // this face. Deliberately not --font-sans, which Tailwind v4 already defines
  // in its theme.
  variable: '--font-latin'
});

// Every page names itself first, so tabs, history and screen readers can tell
// pages apart (WCAG 2.4.2); the home page alone is just the centre's name.
const SITE_NAME = 'Spatial Data Science Center';

export const metadata: Metadata = {
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: 'Welcome to the SDSC!',
  icons: {
    // src/app/favicon.ico is auto-linked by Next as the legacy fallback, so it
    // is deliberately not repeated here. The SVG carries its own
    // prefers-color-scheme rule and flips the mark to white on dark browser
    // chrome; engines without SVG favicon support (Safari < 16.4) fall back to
    // the .ico above it.
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
    apple: '/apple-icon.png'
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The theme script mutates <html> before React hydrates, which is the point
    // of it — suppressHydrationWarning stops React objecting to its own markup
    // not matching.
    <html lang="en" data-palette={SITE_PALETTE} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: motionInitScript }} />
        {/* Plain inline script rather than next/script: this has to run before
            hydration so window.gtag already exists when GAPageView and the
            MGWR download handler call it. It also loads gtag.js, deliberately
            late; see GTAG_LOAD_DELAY_MS. */}
        <script dangerouslySetInnerHTML={{ __html: gaInitScript }} />
      </head>
      <body className={`${inter.className} ${inter.variable} antialiased`}>
        {/* useSearchParams needs a suspense boundary under output: 'export'. */}
        <Suspense fallback={null}>
          <GAPageView />
        </Suspense>
        <div hidden dangerouslySetInnerHTML={{ __html: easternEgg }} />
        {/* No Vercel Analytics: the site is served from sdsc.fsu.edu, where
            its /_vercel/insights script 404s on every page. GA covers it. */}
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
        <DevTools />
      </body>
    </html>
  );
}
