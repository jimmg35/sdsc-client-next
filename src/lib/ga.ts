type GtagFunction = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: GtagFunction;
  }
}

// The measurement ID is public either way — it ships in the page source — so
// hardcoding the fallback costs nothing and stops analytics disappearing
// silently. With output: 'export' NEXT_PUBLIC_* is inlined at build time, so an
// unset variable strips the tag from every generated page with no error.
// `||` rather than `??` on purpose: a build arg that resolves to an empty
// string has to fall back too, not compile in an empty id.
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-9ZMSB9D51X';

// How long after the page's load event gtag.js waits before loading. It is
// about 180 KB of script, and running it holds the main thread for a few
// hundred milliseconds on an ordinary laptop. Loaded as soon as the page
// hydrated, that landed on top of the home hero's entrance animation and the
// reader's first scroll. Nothing is lost while it waits: commands queue in
// dataLayer and replay when it arrives. The one cost is a visit that ends
// before then (within roughly three seconds of the page loading) going
// unrecorded.
const GTAG_LOAD_DELAY_MS = 3000;

// Runs synchronously in <head>, so window.gtag is defined before React
// hydrates and before gtag.js arrives — commands queue into dataLayer and
// replay once it loads. send_page_view is off because GAPageView owns
// page_view for the first paint as well as every client-side route change.
// It also schedules gtag.js itself: once per document, since App Router
// navigations never reload the page.
export const gaInitScript = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}', { anonymize_ip: true, send_page_view: false });
addEventListener('load', function () {
  setTimeout(function () {
    var load = function () {
      var script = document.createElement('script');
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=${GA_ID}';
      document.head.appendChild(script);
    };
    if (window.requestIdleCallback) requestIdleCallback(load, { timeout: 2000 });
    else load();
  }, ${GTAG_LOAD_DELAY_MS});
});
`;

function gtag(...args: unknown[]): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return;
  }
  window.gtag(...args);
}

export function trackPageView(path: string): void {
  if (typeof window === 'undefined') {
    return;
  }

  gtag('event', 'page_view', {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
    send_to: GA_ID
  });
}

export function trackMGWRDownload(
  platform: 'windows' | 'macos',
  url: string,
  version?: string
): void {
  gtag('event', 'mgwr_download', {
    software: 'MGWR',
    platform,
    link_url: url,
    version
  });
}
