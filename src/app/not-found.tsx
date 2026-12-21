import Footer from '@/components/Layout/Footer';
import NavBar from '@/components/Layout/NavBar';
import SkipLink, { MAIN_CONTENT_ID } from '@/components/Layout/SkipLink';
import Link from '@/components/Utility/Link';
import { ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pageTitles');
  return { title: t('notFound'), robots: { index: false } };
}

/* Next's built-in 404 has no landmarks or site navigation, and it follows the
   system's dark scheme on its own, which left white text on this site's light
   ground. This one sits in the same frame as every other page. */
export default async function NotFound() {
  const t = await getTranslations('notFound');

  const links = [
    { href: '/', label: t('home') },
    { href: '/news', label: t('news') },
    { href: '/contact', label: t('contact') }
  ];

  return (
    <>
      <SkipLink />
      <NavBar />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="outline-none">
        <section className="page-shell">
          <div className="mx-auto max-w-3xl px-6 pb-28 pt-36 md:pt-44">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.34em] text-accent-700">
              {t('eyebrow')}
            </p>
            <h1 className="mt-5 text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.025em] text-ink-900 md:text-[3rem] md:leading-[1.06]">
              {t('title')}
            </h1>
            <p className="mt-6 text-base leading-8 text-ink-700 md:text-lg">
              {t('body')}
            </p>

            <ul className="mt-10 border-t border-accent-600/25">
              {links.map((link) => (
                <li key={link.href} className="border-b border-accent-600/25">
                  <Link
                    href={link.href}
                    className="group flex items-center justify-between gap-4 py-5 text-base font-medium text-ink-900 transition-colors hover:text-primary-600"
                  >
                    {link.label}
                    <ArrowUpRight
                      size={16}
                      aria-hidden
                      className="shrink-0 text-ink-500 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-600"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
