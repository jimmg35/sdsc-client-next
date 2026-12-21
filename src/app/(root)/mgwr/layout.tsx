import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

// The MGWR page is a client component, which cannot name itself; this layout
// gives it its title.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pageTitles');
  return { title: t('mgwr') };
}

export default function MgwrLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
