import type { BlogCategory, BlogPost } from '../../types/blog';
import { BLOG_POSTS_PART_1 } from './postsPart1';
import { BLOG_POSTS_PART_2 } from './postsPart2';
import { BLOG_POSTS_PART_3 } from './postsPart3';
import { BLOG_POSTS_PART_4 } from './postsPart4';

export const ALL_BLOG_POSTS: BlogPost[] = [
  ...BLOG_POSTS_PART_1,
  ...BLOG_POSTS_PART_2,
  ...BLOG_POSTS_PART_3,
  ...BLOG_POSTS_PART_4,
];

export const BLOG_CATEGORIES: Array<{
  id: 'all' | BlogCategory;
  label: string;
  description: string;
}> = [
  { id: 'all', label: 'All Dispatches', description: 'Every published KRONVEX engineering, language, and science article.' },
  { id: 'company', label: 'Company', description: 'Parent-company announcements, vision, and ecosystem milestones.' },
  { id: 'projects', label: 'KRONVEX Projects', description: 'Architectural teardowns across our 25 open-source GitHub repositories.' },
  { id: 'languages', label: 'Programming Languages', description: 'Deep dives into Python 3.15, Rust, Mojo, Go, TypeScript, Zig & WASM.' },
  { id: 'technology', label: 'Technology & AI', description: 'Local-first AI, MCP protocols, Hybrid RAG, AppSec & zero-GPU UI.' },
  { id: 'science', label: 'Science & Math', description: 'Silicon physics, quantization algebra, information theory & post-quantum math.' },
];

export function getTodayUtcIso(): string {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  const override = proc?.env?.KRONVEX_BLOG_DATE ? proc.env.KRONVEX_BLOG_DATE.trim() : '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(override)) return override;
  return new Date().toISOString().slice(0, 10);
}

export function isPostPublished(post: BlogPost, asOfDate: string = getTodayUtcIso()): boolean {
  return post.publishDate <= asOfDate;
}

export function getPublishedBlogPosts(asOfDate: string = getTodayUtcIso()): BlogPost[] {
  return ALL_BLOG_POSTS.filter((p) => isPostPublished(p, asOfDate)).sort((a, b) => {
    if (a.publishDate !== b.publishDate) return b.publishDate.localeCompare(a.publishDate);
    return a.issueNumber - b.issueNumber;
  });
}

export function getPublishedBlogPostBySlug(slug: string, asOfDate: string = getTodayUtcIso()): BlogPost | undefined {
  return getPublishedBlogPosts(asOfDate).find((p) => p.slug === slug);
}

export function getUpcomingScheduleMeta(asOfDate: string = getTodayUtcIso()): {
  totalPlanned: number;
  publishedCount: number;
  upcomingCount: number;
  nextPublishDate: string | null;
} {
  const published = ALL_BLOG_POSTS.filter((p) => isPostPublished(p, asOfDate));
  const upcoming = ALL_BLOG_POSTS.filter((p) => !isPostPublished(p, asOfDate)).sort((a, b) =>
    a.publishDate.localeCompare(b.publishDate)
  );
  return {
    totalPlanned: ALL_BLOG_POSTS.length,
    publishedCount: published.length,
    upcomingCount: upcoming.length,
    nextPublishDate: upcoming[0]?.publishDate ?? null,
  };
}
