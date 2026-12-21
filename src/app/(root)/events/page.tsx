import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pageTitles');
  return { title: t('events') };
}

export default async function Events() {
  const t = await getTranslations('events');

  return (
    <section className="page-shell">
      <div className="mx-auto max-w-5xl px-6 pb-24 pt-36 text-center text-ink-900 md:pt-40">
        <span className="chip-accent">{t('chip')}</span>
        <h1 className="mt-6 text-4xl font-semibold text-ink-900 text-glow md:text-5xl">
          {t('title')}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-sm text-ink-700 md:text-base">
          {t('intro')}
        </p>
      </div>
    </section>
  );
}
