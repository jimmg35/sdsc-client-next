// src/lib/posts.ts
import matter from 'gray-matter';
import fs from 'fs';
import path from 'path';

const newsDirectory = path.join(process.cwd(), 'src', 'contents', 'news');

export interface NewsData {
  slug: string;
  title: string;
  date: Date;
  author: string;
  memberIds: string[];
  description: string;
  thumbnail?: string;
  /** A clip shown in place of the thumbnail on the post, which is its poster. */
  video?: string;
  /** What the clip shows, in words, for anyone who cannot see it (WCAG
   * 1.2.1). Read out with the player; say whether it has sound. */
  videoDescription?: string;
  sourceUrl?: string;
  content: string;
}

export interface RecentNewsWindow {
  months: number;
  windowStart: Date;
  windowEnd: Date;
  posts: NewsData[];
}

/* No placeholder image: a post without artwork simply has no thumbnail, and
   every surface that shows one checks for it first. A clip is optional the
   same way. */
const parseMediaPath = (value: unknown) =>
  typeof value === 'string' && value.trim() ? value.trim() : undefined;

export const parseContentDate = (value: string | Date) => {
  if (value instanceof Date) {
    return value;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
  }

  return new Date(value);
};

export function getAllNews(): NewsData[] {
  const fileNames = fs.readdirSync(newsDirectory);

  const posts = fileNames.map((fileName) => {
    const filePath = path.join(newsDirectory, fileName);
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const { data, content } = matter(fileContents);
    return {
      slug: fileName.replace(/\.mdx?$/, ''),
      title: data.title,
      date: parseContentDate(data.date),
      author: data.author,
      memberIds: Array.isArray(data.memberIds)
        ? data.memberIds.filter(
            (memberId: unknown): memberId is string =>
              typeof memberId === 'string'
          )
        : [],
      description: data.description,
      thumbnail: parseMediaPath(data.thumbnail),
      video: parseMediaPath(data.video),
      videoDescription: parseMediaPath(data.videoDescription),
      sourceUrl: data.sourceUrl || undefined,
      content
    };
  });

  posts.sort((a, b) => b.date.getTime() - a.date.getTime());
  return posts;
}

export function getNewsBySlug(slug: string): NewsData {
  const fullPath = path.join(newsDirectory, `${slug}.mdx`);
  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { data, content } = matter(fileContents);

  return {
    slug,
    title: data.title,
    date: parseContentDate(data.date),
    author: data.author,
    memberIds: Array.isArray(data.memberIds)
      ? data.memberIds.filter(
          (memberId: unknown): memberId is string =>
            typeof memberId === 'string'
        )
      : [],
    description: data.description,
    thumbnail: parseMediaPath(data.thumbnail),
    video: parseMediaPath(data.video),
    videoDescription: parseMediaPath(data.videoDescription),
    sourceUrl: data.sourceUrl || undefined,
    content
  };
}

export function getRecentNewsWindow(
  months = 12,
  referenceDate = new Date()
): RecentNewsWindow {
  const windowEnd = new Date(referenceDate);
  const windowStart = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  windowStart.setMonth(windowStart.getMonth() - months);

  const posts = getAllNews().filter((post) => {
    const publishedAt = parseContentDate(post.date);
    return (
      publishedAt.getTime() >= windowStart.getTime() &&
      publishedAt.getTime() <= windowEnd.getTime()
    );
  });

  return {
    months,
    windowStart,
    windowEnd,
    posts
  };
}
