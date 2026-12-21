import { ADMINISTRATIVE_EMAIL } from '@/lib/contact';
import { ArrowUpRight, Mail } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

const RULE = 'border-accent-600/25';

const FSU_ACCESSIBILITY_URL = 'https://digitalaccessibility.fsu.edu/';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pageTitles');
  return { title: t('accessibility') };
}

/* The site's accessibility statement: the standard it is held to, what has
   been done to meet it, what falls outside it, and where to report a barrier.
   Linked from the footer of every page. */
export default async function Accessibility() {
  const t = await getTranslations('accessibilityStatement');

  const measures = [
    t('measure1'),
    t('measure2'),
    t('measure3'),
    t('measure4'),
    t('measure5'),
    t('measure6')
  ];
  const limits = [t('limit1'), t('limit2'), t('limit3')];

  return (
    <section className="page-shell">
      <div className="mx-auto max-w-3xl px-6 pb-28 pt-36 md:pt-40">
        <header>
          <p className="flex items-center gap-4 text-[0.7rem] font-semibold uppercase tracking-[0.34em] text-accent-700 md:text-xs md:tracking-[0.42em]">
            <span
              aria-hidden
              className="h-px w-10 bg-gradient-to-r from-transparent to-accent-600/55"
            />
            {t('chip')}
          </p>
          <h1 className="mt-5 text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.025em] text-ink-900 md:text-[3rem] md:leading-[1.06]">
            {t('title')}
          </h1>
          <p className="mt-6 text-base leading-8 text-ink-700 md:text-lg md:leading-9">
            {t('intro')}
          </p>
        </header>

        <Section title={t('standardTitle')}>
          <p>{t('standardBody')}</p>
        </Section>

        <Section title={t('measuresTitle')}>
          <ul className="list-disc space-y-3 pl-5 marker:text-accent-600">
            {measures.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Section>

        <Section title={t('limitsTitle')}>
          <ul className="list-disc space-y-3 pl-5 marker:text-accent-600">
            {limits.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Section>

        <Section title={t('feedbackTitle')}>
          <p>{t('feedbackBody')}</p>
          <a
            href={`mailto:${ADMINISTRATIVE_EMAIL}`}
            className="mt-5 inline-flex max-w-full items-center gap-3 font-medium text-primary-600 underline underline-offset-4 transition-colors hover:text-primary-700"
          >
            <Mail size={18} aria-hidden className="shrink-0" />
            <span className="min-w-0 break-words">
              {t('feedbackEmail', { email: ADMINISTRATIVE_EMAIL })}
            </span>
          </a>
        </Section>

        <Section title={t('fsuTitle')}>
          <p>{t('fsuBody')}</p>
          <a
            href={FSU_ACCESSIBILITY_URL}
            className="mt-5 inline-flex items-center gap-2 font-medium text-primary-600 underline underline-offset-4 transition-colors hover:text-primary-700"
          >
            {t('fsuLink')}
            <ArrowUpRight size={16} aria-hidden className="shrink-0" />
          </a>
        </Section>

        <p className={`mt-14 border-t ${RULE} pt-6 text-sm text-ink-500`}>
          {t('reviewed')}
        </p>
      </div>
    </section>
  );
}

function Section({
  title,
  children
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`mt-14 border-t ${RULE} pt-10`}>
      <h2 className="text-xl font-semibold tracking-[-0.01em] text-ink-900 md:text-2xl">
        {title}
      </h2>
      <div className="mt-5 text-base leading-8 text-ink-700">{children}</div>
    </section>
  );
}
