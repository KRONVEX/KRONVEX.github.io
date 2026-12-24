import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Rss,
  Share2,
} from 'lucide-react';
import { getPublishedBlogPostBySlug, getPublishedBlogPosts } from '../data/blog';
import { BlogCoverArtwork } from '../components/BlogCoverArtwork';
import { BlogDiagram } from '../components/BlogDiagram';

function formatReadableDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return dt.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

function clampSeoText(str: string, maxLen: number): string {
  const clean = String(str || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:\-–—\s]+$/, '') + '…';
}

export function BlogPostPage() {
  const { slug = '' } = useParams();
  const [progress, setProgress] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sharedLink, setSharedLink] = useState(false);

  const publishedPosts = useMemo(() => getPublishedBlogPosts(), []);
  const post = useMemo(() => getPublishedBlogPostBySlug(slug), [slug]);

  useEffect(() => {
    if (!post) {
      document.title = 'Dispatch Not Found | KRONVEX Blog';
      return;
    }
    const seoTitle =
      post.title.length <= 58
        ? `${post.title} | KRONVEX`
        : `${clampSeoText(post.title, 58)} | KRONVEX`;
    const seoDesc = clampSeoText(post.excerpt, 134);
    document.title = seoTitle;
    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };
    setMeta('meta[name="description"]', seoDesc);
    setMeta('meta[property="og:title"]', seoTitle);
    setMeta('meta[property="og:description"]', seoDesc);
    setMeta('meta[name="twitter:title"]', seoTitle);
    setMeta('meta[name="twitter:description"]', seoDesc);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', `https://kronvex.org/blog/${post.slug}/`);
  }, [post]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug]);

  const handleCopyCode = (id: string, snippet: string) => {
    navigator.clipboard?.writeText(snippet).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const handleShare = () => {
    const url = typeof window !== 'undefined' ? window.location.href : `https://kronvex.org/blog/${slug}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setSharedLink(true);
    window.setTimeout(() => setSharedLink(false), 1800);
  };

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center space-y-6">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-sky-700 dark:text-sky-400 font-bold">
          KRONVEX BLOG · DISPATCH UNAVAILABLE
        </span>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-black dark:text-white">
          This dispatch is either scheduled for an upcoming day or does not exist.
        </h1>
        <p className="text-slate-800 dark:text-slate-200">
          KRONVEX publishes one new engineering dispatch daily at 10:00 UTC. Browse all currently published articles
          below.
        </p>
        <div className="pt-2">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-mono font-bold border border-sky-500 text-sky-700 dark:text-sky-300 hover:bg-sky-500/10 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to KRONVEX Blog
          </Link>
        </div>
      </div>
    );
  }

  const currentIdx = publishedPosts.findIndex((p) => p.slug === post.slug);
  const newerPost = currentIdx > 0 ? publishedPosts[currentIdx - 1] : null;
  const olderPost = currentIdx >= 0 && currentIdx < publishedPosts.length - 1 ? publishedPosts[currentIdx + 1] : null;
  const relatedPosts = publishedPosts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <>
      {/* Fixed 2px Compositor-Only Reading Progress Hairline */}
      <div
        aria-hidden="true"
        className="fixed top-16 inset-x-0 h-[2px] z-30 bg-slate-300/30 dark:bg-slate-800/50 pointer-events-none"
      >
        <div
          className="h-full bg-gradient-to-r from-sky-500 via-emerald-400 to-indigo-500 origin-left transition-transform duration-75"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      <article className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-14 space-y-12">
        {/* Top Navigation Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <Link to="/" className="hover:text-sky-500 transition">
              Home
            </Link>
            <span className="opacity-40">/</span>
            <Link to="/blog" className="hover:text-sky-500 transition">
              Blog
            </Link>
            <span className="opacity-40">/</span>
            <span className="text-sky-700 dark:text-sky-400 font-bold">{post.categoryLabel}</span>
          </div>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-sky-500 transition cursor-pointer"
          >
            {sharedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
            {sharedLink ? 'Link Copied' : 'Share Link'}
          </button>
        </nav>

        {/* Article Title & Metadata Masthead */}
        <header className="max-w-4xl space-y-5">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono font-bold text-sky-700 dark:text-sky-400">
            <span>ISSUE #{String(post.issueNumber).padStart(2, '0')}</span>
            <span className="opacity-40">/</span>
            <span>{post.categoryLabel.toUpperCase()}</span>
            <span className="opacity-40">/</span>
            <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 font-medium">
              <Calendar className="w-3.5 h-3.5" />
              <time dateTime={post.publishDate}>{formatReadableDate(post.publishDate)}</time>
            </span>
            <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 font-medium">
              <Clock className="w-3.5 h-3.5" />
              {post.readingMinutes} min read
            </span>
          </div>

          <h1 className="font-display font-bold text-3xl sm:text-5xl text-black dark:text-white tracking-tight leading-[1.08]">
            {post.title}
          </h1>

          <p className="text-lg sm:text-xl text-slate-800 dark:text-slate-200 leading-relaxed">{post.subtitle}</p>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-mono text-slate-700 dark:text-slate-300">
            <span>
              Author:{' '}
              <a
                href={post.author.url}
                target={post.author.url.startsWith('http') ? '_blank' : undefined}
                rel={post.author.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="font-bold text-black dark:text-white hover:text-sky-500 transition"
              >
                {post.author.name}
              </a>{' '}
              — {post.author.role}
            </span>
          </div>
        </header>

        {/* Hero OptixZero 2:1 Dimetric SVG Artwork */}
        <div className="max-w-5xl">
          <BlogCoverArtwork
            type={post.diagramType}
            category={post.category}
            issueNumber={post.issueNumber}
            alt={post.coverAlt}
            className="aspect-[16/9]"
          />
        </div>

        {/* Verified Metrics Strip + Executive TL;DR (Hairline Open-Canvas) */}
        <section className="py-8 border-y border-slate-300/80 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-sky-700 dark:text-sky-400">
              EXECUTIVE SUMMARY · TL;DR
            </h2>
            <ul className="space-y-2.5 text-sm sm:text-base text-slate-900 dark:text-slate-100 leading-relaxed">
              {post.tldr.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500 mt-2.5 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-6 lg:border-s lg:border-slate-300/80 dark:lg:border-slate-800 lg:ps-8 content-center">
            {post.metrics.map((m) => (
              <div key={m.label} className="space-y-1">
                <div className="font-mono text-[11px] uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  {m.label}
                </div>
                <div className="font-display font-bold text-lg sm:text-xl text-black dark:text-white">{m.value}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 12-Column Reading Grid: Main Essay + Sticky TOC Rail */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Main Essay Body */}
          <div className="lg:col-span-8 space-y-12">
            {post.sections.map((sec, idx) => (
              <section key={sec.id} id={sec.id} className="scroll-mt-24 space-y-5">
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-black dark:text-white tracking-tight">
                  {sec.heading}
                </h2>

                {sec.paragraphs.map((para, pIdx) => (
                  <p key={pIdx} className="text-base sm:text-[17px] text-slate-900 dark:text-slate-100 leading-[1.8]">
                    {para}
                  </p>
                ))}

                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="space-y-3 ps-1 pt-1 text-base text-slate-900 dark:text-slate-100 leading-relaxed">
                    {sec.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-3">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2.5 shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {sec.code && (
                  <div className="my-6 border-y border-slate-300/90 dark:border-slate-700/90 py-4 bg-transparent">
                    <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-slate-300/60 dark:border-slate-800 text-xs font-mono">
                      <span className="text-sky-700 dark:text-sky-400 font-bold">
                        {sec.code.filename || sec.code.lang}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(sec.id, sec.code!.snippet)}
                        className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:text-sky-500 transition cursor-pointer"
                      >
                        {copiedId === sec.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="overflow-x-auto text-xs sm:text-[13px] font-mono leading-relaxed text-slate-950 dark:text-slate-100">
                      <code>{sec.code.snippet}</code>
                    </pre>
                  </div>
                )}

                {sec.callout && (
                  <aside className="my-6 ps-5 border-s-2 border-sky-500 space-y-1.5">
                    <div className="font-mono text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                      {sec.callout.label}
                    </div>
                    <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed">
                      {sec.callout.text}
                    </p>
                  </aside>
                )}

                {/* Place the article's inline Technical Architecture SVG right after Section 1 */}
                {idx === 0 && <BlogDiagram type={post.diagramType} caption={post.diagramCaption} />}
              </section>
            ))}
          </div>

          {/* Sticky Editorial Sidebar (Transparent Hairline Sections) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-8 lg:border-s lg:border-slate-300/80 dark:lg:border-slate-800 lg:ps-8">
            <div className="space-y-3">
              <div className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-slate-700 dark:text-slate-300">
                ON THIS PAGE
              </div>
              <ul className="space-y-2 text-sm">
                {post.sections.map((sec, i) => (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className="text-slate-800 dark:text-slate-200 hover:text-sky-600 dark:hover:text-sky-400 transition inline-flex items-baseline gap-2"
                    >
                      <span className="font-mono text-[11px] opacity-60">0{i + 1}</span>
                      <span>{sec.heading}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6 border-t border-slate-300/80 dark:border-slate-800 space-y-3">
              <div className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-slate-700 dark:text-slate-300">
                TRY &amp; VERIFY
              </div>
              <ul className="space-y-2.5 text-sm">
                {post.relatedLinks.map((link) => (
                  <li key={link.label}>
                    {link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-400 hover:underline font-medium"
                      >
                        <span>{link.label}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    ) : (
                      <Link
                        to={link.href}
                        className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-400 hover:underline font-medium"
                      >
                        <span>{link.label}</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6 border-t border-slate-300/80 dark:border-slate-800 space-y-3">
              <div className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-slate-700 dark:text-slate-300">
                TOPICS
              </div>
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 text-xs font-mono border border-slate-300/80 dark:border-slate-700/80 text-slate-800 dark:text-slate-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-slate-300/80 dark:border-slate-800 space-y-2 text-xs font-mono">
              <a
                href="/rss.xml"
                className="inline-flex items-center gap-2 text-slate-800 dark:text-slate-200 hover:text-sky-500 transition"
              >
                <Rss className="w-3.5 h-3.5 text-sky-500" />
                Subscribe via RSS 2.0 (/rss.xml)
              </a>
            </div>
          </aside>
        </div>

        {/* Previous / Next Published Navigation */}
        <nav
          aria-label="Article pagination"
          className="pt-10 border-t border-slate-300/80 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-6"
        >
          <div>
            {olderPost && (
              <Link to={`/blog/${olderPost.slug}`} className="group block space-y-1">
                <span className="font-mono text-xs text-slate-600 dark:text-slate-400 inline-flex items-center gap-1.5">
                  <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
                  PREVIOUS DISPATCH
                </span>
                <div className="font-display font-bold text-lg text-black dark:text-white group-hover:text-sky-500 transition">
                  {olderPost.title}
                </div>
              </Link>
            )}
          </div>

          <div className="sm:text-end">
            {newerPost && (
              <Link to={`/blog/${newerPost.slug}`} className="group block space-y-1">
                <span className="font-mono text-xs text-slate-600 dark:text-slate-400 inline-flex items-center gap-1.5">
                  NEXT DISPATCH
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="font-display font-bold text-lg text-black dark:text-white group-hover:text-sky-500 transition">
                  {newerPost.title}
                </div>
              </Link>
            )}
          </div>
        </nav>

        {/* More Published Dispatches */}
        {relatedPosts.length > 0 && (
          <section className="pt-10 border-t border-slate-300/80 dark:border-slate-800 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-sky-700 dark:text-sky-400">
                MORE FROM KRONVEX BLOG
              </h2>
              <Link to="/blog" className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200 hover:text-sky-500">
                View All Dispatches →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {relatedPosts.map((rp) => (
                <Link
                  key={rp.slug}
                  to={`/blog/${rp.slug}`}
                  className="group pt-4 border-t border-slate-300/80 dark:border-slate-700/80 hover:border-sky-500 transition-colors space-y-2.5"
                >
                  <div className="font-mono text-[11px] font-bold text-sky-700 dark:text-sky-400">
                    #{String(rp.issueNumber).padStart(2, '0')} · {rp.categoryLabel}
                  </div>
                  <div className="font-display font-bold text-lg text-black dark:text-white group-hover:text-sky-500 transition">
                    {rp.title}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 line-clamp-2">{rp.excerpt}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
