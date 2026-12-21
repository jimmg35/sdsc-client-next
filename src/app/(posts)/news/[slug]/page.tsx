import Avatar from '@/components/Utility/Avatar';
import Link from '@/components/Utility/Link';
import { markdownToHTML, stripLeadingHeading } from '@/lib/md';
import { getMemberById } from '@/lib/members';
import { getAllNews, getNewsBySlug } from '@/lib/news';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { notFound } from 'next/navigation';

type Props = Promise<{
  slug: string;
}>;

export async function generateMetadata(props: {
  params: Props;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const post = getNewsBySlug(slug);
  return post ? { title: post.title } : {};
}

export async function generateStaticParams() {
  const posts = getAllNews();
  return posts.map((post) => ({ slug: post.slug }));
}

export default async function PostPage(props: { params: Props }) {
  const { slug } = await props.params;
  const t = await getTranslations('news.detail');
  const format = await getFormatter();

  const post = getNewsBySlug(slug);

  if (!post) {
    notFound();
  }

  const publishedAt =
    post.date instanceof Date ? post.date : new Date(post.date);
  const mdHtmlContent = await markdownToHTML(stripLeadingHeading(post.content));

  /* The people behind the story are already in the frontmatter; the page has
     been dropping them. Unknown ids are skipped rather than left dangling. */
  const people = post.memberIds
    .map((memberId) => getMemberById(memberId))
    .filter((member): member is NonNullable<typeof member> => Boolean(member));

  return (
    <section className="page-shell">
      <div className="mx-auto max-w-3xl px-6 pb-28 pt-36 md:pt-40">
        <Link
          href="/news"
          className="group inline-flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-primary-600 transition-colors hover:text-primary-700"
        >
          <ArrowLeft
            size={16}
            className="transition-transform duration-300 group-hover:-translate-x-0.5"
          />
          {t('back')}
        </Link>

        <article className="mt-12">
          <header>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-primary-600">
              <time
                dateTime={publishedAt.toISOString()}
                className="tabular-nums"
              >
                {format.dateTime(publishedAt, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </time>
              <span aria-hidden className="h-px w-8 bg-accent-600/45" />
              <span className="tracking-[0.18em] text-ink-500">
                {post.author}
              </span>
            </div>

            <h1 className="mt-6 text-[2rem] font-semibold leading-[1.15] tracking-[-0.025em] text-ink-900 md:text-[3rem] md:leading-[1.08]">
              {post.title}
            </h1>

            {/* Standfirst. Set larger than the body so the eye lands here
                first, and ruled off from it. */}
            <p className="mt-7 border-b border-accent-600/25 pb-9 text-lg leading-8 text-ink-700 md:text-xl md:leading-9">
              {post.description}
            </p>
          </header>

          {post.thumbnail && (
            /* A clip is portrait phone footage, so its frame stands upright on
               a phone, where a 16:9 box would leave it a sliver. The frame
               clips its contents, the player's focus outline included, so the
               frame draws that outline instead. */
            <figure
              className={`relative mt-10 w-full overflow-hidden rounded-2xl border border-accent-600/25 bg-accent-200 has-[video:focus-visible]:outline-3 has-[video:focus-visible]:outline-offset-2 has-[video:focus-visible]:outline-primary-500 ${
                post.video ? 'aspect-[3/4] sm:aspect-[16/10]' : 'aspect-[16/9]'
              }`}
            >
              {/* Artwork ranges from wide photographs to transparent agency
                  logos, so an over-scaled blurred copy fills the frame and the
                  real image is contained on top of it — the same treatment the
                  home page index uses for its tiles. */}
              <Image
                src={post.thumbnail}
                alt=""
                aria-hidden
                fill
                sizes="(max-width: 768px) 100vw, 48rem"
                className="scale-125 object-cover opacity-70 blur-2xl saturate-150"
              />
              {post.video ? (
                /* Sized to the clip rather than the frame, so the controls
                   span the picture, not the blurred margins beside it. Not
                   autoplayed: it plays when the reader asks. */
                <>
                  <video
                    className="absolute inset-y-0 left-1/2 aspect-[3/4] h-full -translate-x-1/2 bg-black object-contain focus-visible:outline-none"
                    poster={post.thumbnail}
                    aria-label={post.title}
                    aria-describedby={
                      post.videoDescription
                        ? 'post-video-description'
                        : undefined
                    }
                    controls
                    playsInline
                    preload="none"
                  >
                    <source src={post.video} type="video/mp4" />
                  </video>
                  {post.videoDescription && (
                    <p id="post-video-description" className="sr-only">
                      {post.videoDescription}
                    </p>
                  )}
                </>
              ) : (
                <Image
                  src={post.thumbnail}
                  alt={post.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 48rem"
                  className="object-contain object-center"
                  priority
                />
              )}
            </figure>
          )}

          <div
            className="article-prose prose prose-base mt-10 max-w-none md:prose-lg"
            dangerouslySetInnerHTML={{ __html: mdHtmlContent }}
          />

          {post.sourceUrl && (
            <a
              href={post.sourceUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="group mt-12 flex items-center justify-between gap-6 border-y border-accent-600/25 py-6 text-[0.7rem] font-semibold uppercase tracking-[0.26em] text-primary-600 transition-colors hover:text-primary-700"
            >
              {t('viewSource')}
              <ArrowUpRight
                size={18}
                className="shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          )}
        </article>

        {people.length > 0 && (
          <section className="mt-16">
            <h2 className="flex items-center gap-4 text-[0.7rem] font-semibold uppercase tracking-[0.34em] text-accent-700">
              <span
                aria-hidden
                className="h-px w-10 bg-gradient-to-r from-transparent to-accent-600/55"
              />
              {t('inThisStory')}
            </h2>

            <ul className="mt-7 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {people.map((member) => (
                <li key={member.id}>
                  <Link
                    href={`/member/${member.id}`}
                    className="group -mx-3 flex items-center gap-4 rounded-2xl px-3 py-3 transition-colors duration-300 hover:bg-primary-50/60"
                  >
                    <Avatar
                      src={member.thumbnail}
                      size={48}
                      alt={`${member.name} portrait`}
                      variant="soft"
                      className="shrink-0 group-hover:scale-[1.04]"
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-ink-900 transition-colors duration-300 group-hover:text-primary-600">
                        {member.name}
                      </span>
                      <span className="mt-0.5 block truncate text-xs leading-5 text-ink-500">
                        {member.title}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <Link
          href="/news"
          className="group mt-16 flex items-center gap-2 border-t border-accent-600/25 pt-7 text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-primary-600 transition-colors hover:text-primary-700"
        >
          <ArrowLeft
            size={16}
            className="transition-transform duration-300 group-hover:-translate-x-0.5"
          />
          {t('back')}
        </Link>
      </div>
    </section>
  );
}
