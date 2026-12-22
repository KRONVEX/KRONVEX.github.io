import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, Clock, Rss, Search, Terminal } from 'lucide-react';
import { BLOG_CATEGORIES, getPublishedBlogPosts, getUpcomingScheduleMeta } from '../data/blog';
import type { BlogCategory } from '../types/blog';
import { BlogCoverArtwork } from '../components/BlogCoverArtwork';
import { ScrollReveal } from '../components/KineticScrollText';

function formatReadableDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

export function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState<'all' | BlogCategory>('all');
  const [query, setQuery] = useState('');

  const publishedPosts = useMemo(() => getPublishedBlogPosts(), []);
  const scheduleMeta = useMemo(() => getUpcomingScheduleMeta(), []);

  useEffect(() => {
    document.title = 'KRONVEX Blog — Engineering, AI, Languages & Science';
  }, []);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedPosts.filter((post) => {
      if (selectedCategory !== 'all' && post.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.subtitle.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [publishedPosts, selectedCategory, query]);

  const leadPost = selectedCategory === 'all' && !query.trim() ? filteredPosts[0] : null;
  const listPosts = leadPost ? filteredPosts.slice(1) : filteredPosts;

  return (
    <div className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-12 sm:py-16 space-y-14">
      {/* Masthead Header — Open Canvas Hairline Editorial Style */}
      <header className="space-y-6 pb-10 border-b border-slate-300/80 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2.5 text-xs font-mono font-bold uppercase tracking-[0.2em] text-sky-700 dark:text-sky-400">
            <BookOpen className="w-4 h-4" />
            <span>KRONVEX BLOG · PARENT PUBLICATION</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-600/30 dark:border-emerald-400/30 text-emerald-800 dark:text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {scheduleMeta.publishedCount} Published
              {scheduleMeta.nextPublishDate ? ` · Next Dispatch ${scheduleMeta.nextPublishDate}` : ''}
            </span>
            <a
              href="/rss.xml"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-orange-500 hover:text-orange-600 dark:hover:text-orange-400 transition"
            >
              <Rss className="w-3.5 h-3.5 text-[#F97316]" />
              RSS Feed
            </a>
            <Link
              to="/api-docs"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-400 transition"
            >
              <Terminal className="w-3.5 h-3.5" />
              /v1/blog API
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-3">
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-black dark:text-white leading-[1.06]">
              Engineering Dispatches, Languages, AI &amp; Systems Science
            </h1>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base sm:text-lg text-slate-800 dark:text-slate-200 leading-relaxed">
              Official parent-company publication from KRONVEX—pairing architectural teardowns of our 25 open-source
              repositories with deep studies in programming languages, compute physics, cryptography, and local-first AI.
            </p>
          </div>
        </div>
      </header>

      {/* Editorial Desk Filters + Local Index Search */}
      <section aria-label="Filter dispatches" className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {BLOG_CATEGORIES.map((cat) => {
            const count =
              cat.id === 'all'
                ? publishedPosts.length
                : publishedPosts.filter((p) => p.category === cat.id).length;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 text-xs font-mono font-semibold border transition cursor-pointer ${
                  active
                    ? 'border-sky-500 bg-sky-500/15 text-sky-900 dark:text-sky-200'
                    : 'border-slate-300/80 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 hover:border-sky-500/60'
                }`}
              >
                {cat.label} <span className="opacity-65">({count})</span>
              </button>
            );
          })}
        </div>

        <label className="relative w-full lg:w-72">
          <span className="sr-only">Filter blog articles</span>
          <Search className="w-4 h-4 text-slate-600 dark:text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter topics, Rust, Python, MCP..."
            className="w-full ps-9 pe-3 py-1.5 text-sm bg-transparent border border-slate-300 dark:border-slate-700 text-black dark:text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500 transition"
          />
        </label>
      </section>

      {/* Lead Dispatch — Google/Meta Flagship Split Over Transparent Canvas */}
      {leadPost && (
        <ScrollReveal>
          <article className="py-10 border-y border-slate-300/80 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <Link to={`/blog/${leadPost.slug}`} className="lg:col-span-6 block group">
              <BlogCoverArtwork
                type={leadPost.diagramType}
                category={leadPost.category}
                issueNumber={leadPost.issueNumber}
                alt={leadPost.coverAlt}
                className="aspect-[16/9] group-hover:border-sky-500 transition-colors"
              />
            </Link>

            <div className="lg:col-span-6 space-y-5">
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono font-semibold text-sky-700 dark:text-sky-400">
                <span>LEAD DISPATCH · #{String(leadPost.issueNumber).padStart(2, '0')}</span>
                <span className="opacity-40">/</span>
                <span>{leadPost.categoryLabel.toUpperCase()}</span>
                <span className="opacity-40">/</span>
                <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300">
                  <Calendar className="w-3.5 h-3.5" />
                  <time dateTime={leadPost.publishDate}>{formatReadableDate(leadPost.publishDate)}</time>
                </span>
                <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300">
                  <Clock className="w-3.5 h-3.5" />
                  {leadPost.readingMinutes} min read
                </span>
              </div>

              <h2 className="font-display font-bold text-3xl sm:text-4xl text-black dark:text-white tracking-tight leading-tight">
                <Link to={`/blog/${leadPost.slug}`} className="hover:text-sky-600 dark:hover:text-sky-400 transition">
                  {leadPost.title}
                </Link>
              </h2>

              <p className="text-base text-slate-800 dark:text-slate-200 leading-relaxed">{leadPost.subtitle}</p>

              <ul className="space-y-2 pt-2 border-t border-slate-300/70 dark:border-slate-800/80 text-sm text-slate-800 dark:text-slate-200">
                {leadPost.tldr.slice(0, 2).map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-500 mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs font-mono text-slate-700 dark:text-slate-300">
                  By <strong className="text-black dark:text-white">{leadPost.author.name}</strong> ·{' '}
                  {leadPost.author.role}
                </div>
                <Link
                  to={`/blog/${leadPost.slug}`}
                  className="group inline-flex items-center gap-2 text-sm font-mono font-bold text-sky-700 dark:text-sky-400 hover:text-sky-500 transition"
                >
                  Read Full Dispatch
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </article>
        </ScrollReveal>
      )}

      {/* Chronological Hairline Index */}
      <section aria-label="Published dispatches" className="space-y-4">
        <div className="flex items-center justify-between text-xs font-mono uppercase tracking-[0.18em] text-slate-700 dark:text-slate-300">
          <span>{selectedCategory === 'all' ? 'LATEST DISPATCHES' : `${selectedCategory.toUpperCase()} DESK`}</span>
          <span>{filteredPosts.length} MATCHING</span>
        </div>

        {listPosts.length === 0 && !leadPost ? (
          <div className="py-16 border-y border-slate-300/80 dark:border-slate-800 text-center space-y-3">
            <p className="text-base font-medium text-slate-800 dark:text-slate-200">
              No published dispatches match that filter yet.
            </p>
            <p className="text-xs font-mono text-slate-600 dark:text-slate-400">
              New issues publish automatically every day at 10:00 UTC across all 5 editorial desks.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setQuery('');
              }}
              className="px-4 py-1.5 text-xs font-mono font-bold border border-sky-500 text-sky-700 dark:text-sky-300 hover:bg-sky-500/10 transition cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-300/80 dark:divide-slate-800 border-y border-slate-300/80 dark:border-slate-800">
            {listPosts.map((post) => (
              <article
                key={post.slug}
                className="py-8 grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-center group"
              >
                <Link to={`/blog/${post.slug}`} className="md:col-span-4 lg:col-span-3 block">
                  <BlogCoverArtwork
                    type={post.diagramType}
                    category={post.category}
                    issueNumber={post.issueNumber}
                    alt={post.coverAlt}
                    compact
                    className="aspect-[16/9] group-hover:border-sky-500 transition-colors"
                  />
                </Link>

                <div className="md:col-span-8 lg:col-span-9 space-y-3">
                  <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
                    <span className="font-bold text-sky-700 dark:text-sky-400">
                      #{String(post.issueNumber).padStart(2, '0')} · {post.categoryLabel}
                    </span>
                    <span className="opacity-35">/</span>
                    <time dateTime={post.publishDate} className="text-slate-700 dark:text-slate-300">
                      {formatReadableDate(post.publishDate)}
                    </time>
                    <span className="opacity-35">/</span>
                    <span className="text-slate-700 dark:text-slate-300">{post.readingMinutes} min read</span>
                  </div>

                  <h2 className="font-display font-bold text-2xl sm:text-3xl text-black dark:text-white tracking-tight">
                    <Link to={`/blog/${post.slug}`} className="hover:text-sky-600 dark:hover:text-sky-400 transition">
                      {post.title}
                    </Link>
                  </h2>

                  <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed max-w-3xl">
                    {post.excerpt}
                  </p>

                  <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-700 dark:text-slate-300">
                      {post.tags.slice(0, 4).map((tag) => (
                        <span key={tag} className="px-2 py-0.5 border border-slate-300/80 dark:border-slate-700/80">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <Link
                      to={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-sky-700 dark:text-sky-400 hover:text-sky-500 transition"
                    >
                      Read Article
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Automated Daily Publishing Cadence Footer Strip */}
      <section className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-slate-300/80 dark:border-slate-800 text-sm">
        <div className="space-y-1.5">
          <div className="font-mono text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
            DAILY AUTOMATED DISPATCH
          </div>
          <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
            Season 1 spans {scheduleMeta.totalPlanned} technical articles across KRONVEX repositories, programming
            languages, AI systems, and computing science—releasing one new dispatch daily at 10:00 UTC.
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            ZERO-GPU OPTIXZERO VISUALS
          </div>
          <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
            Every cover artwork and technical diagram renders natively in 2:1 dimetric vector SVG—sharp at 4K, adaptive
            to Light &amp; Dark themes, with zero heavy image bloat.
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="font-mono text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
            AGENT-NATIVE SYNDICATION
          </div>
          <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
            Subscribe via{' '}
            <a href="/rss.xml" className="underline hover:text-sky-500">
              RSS 2.0
            </a>{' '}
            or query published dispatches programmatically over{' '}
            <Link to="/api-docs" className="underline hover:text-sky-500">
              REST API v1
            </Link>{' '}
            and{' '}
            <Link to="/mcp" className="underline hover:text-sky-500">
              Code-Mode MCP
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
