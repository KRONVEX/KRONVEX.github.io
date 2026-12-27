import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf-8');
console.log('[POSTBUILD] Created dist/.nojekyll for GitHub Pages.');

const indexPath = path.join(distDir, 'index.html');
const baseHtml = fs.readFileSync(indexPath, 'utf-8');

const ROUTES = [
  {
    slug: 'markets',
    title: 'KRONVEX Markets — Live Stocks, Crypto, FX & AI Terminal',
    description: 'Zero-tracking global finance terminal: stocks, indices, AI chips, live crypto WebSockets, FX/MAD converter, screener & local portfolio.',
    h1: 'KRONVEX Markets — Global Finance & Market Intelligence Terminal',
  },
  {
    slug: 'finance',
    title: 'KRONVEX Markets — Live Stocks, Crypto, FX & AI Terminal',
    description: 'Zero-tracking global finance terminal: stocks, indices, AI chips, live crypto WebSockets, FX/MAD converter, screener & local portfolio.',
    h1: 'KRONVEX Markets — Global Finance & Market Intelligence Terminal',
    canonicalSlug: 'markets',
  },
  {
    slug: 'apps',
    title: 'KRONVEX Apps — Signed Windows & Android Releases',
    description: 'Download signed Windows (.EXE/.MSI) and Android (.APK) apps from KRONVEX with SHA-256 verification and zero tracking.',
    h1: 'Signed Windows & Android Cross-Platform Applications',
  },
  {
    slug: 'models',
    title: 'KRONVEX AI Models — Local WebGPU & GGUF Studio',
    description: 'Run quantized ONNX AI models locally in your browser via WebGPU/WASM or download GGUF weights with hardware detection.',
    h1: 'Local-First AI Models & In-Browser WebGPU Chat Studio',
  },
  {
    slug: 'skills',
    title: 'KRONVEX AI Skills — Modular SKILL.md Marketplace',
    description: 'Browse, preview, and bundle production-ready SKILL.md modules as .ZIP packages for Antigravity, Claude Code, Cursor & Gemini CLI.',
    h1: 'AI Agent Skills Marketplace & Modular .ZIP Bundler',
  },
  {
    slug: 'top-21',
    title: 'Top 21 Radar — GitHub, Hugging Face & Research',
    description: 'Live Top 21 weekly GitHub breakouts, All-Time legends, Hugging Face AI models, and landmark AI research papers.',
    h1: 'Top 21 Global Tech, Open-Source & AI Research Radar',
  },
  {
    slug: 'research',
    title: 'Top 21 AI & Tech Research Papers | KRONVEX',
    description: 'Verified landmark arXiv papers from DeepMind, OpenAI, Anthropic, NVIDIA, DeepSeek, Microsoft & MIT with BibTeX.',
    h1: 'Top 21 AI, Computing & Frontier Research Papers',
  },
  {
    slug: 'papers',
    title: 'Top 21 AI & Tech Research Papers | KRONVEX',
    description: 'Verified landmark arXiv papers from DeepMind, OpenAI, Anthropic, NVIDIA, DeepSeek, Microsoft & MIT with BibTeX.',
    h1: 'Top 21 AI, Computing & Frontier Research Papers',
    canonicalSlug: 'research',
  },
  {
    slug: 'arcade',
    title: 'KRONVEX Arcade — Tech Quiz, AI Chess & Orbital',
    description: 'Play the trilingual (EN/FR/AR) Tech & AI Quiz Arena, local Alpha-Beta Neural Chess, and 60fps Orbital Defender.',
    h1: 'KRONVEX Arcade — Tech Quiz, Neural Chess & Orbital Defender',
  },
  {
    slug: 'games',
    title: 'KRONVEX Arcade — Tech Quiz, AI Chess & Orbital',
    description: 'Play the trilingual (EN/FR/AR) Tech & AI Quiz Arena, local Alpha-Beta Neural Chess, and 60fps Orbital Defender.',
    h1: 'KRONVEX Arcade — Tech Quiz, Neural Chess & Orbital Defender',
    canonicalSlug: 'arcade',
  },
  {
    slug: 'constellation',
    title: 'Ecosystem Constellation — Interactive Map | KRONVEX',
    description: 'Explore the interactive orbital topology connecting KRONVEX pillars, apps, local AI models, and agent skills.',
    h1: 'KRONVEX Ecosystem Constellation & Orbital Map',
  },
  {
    slug: 'enterprise',
    title: 'KRONVEX Enterprise — Custom Apps & Private AI',
    description: 'Custom cross-platform Windows, Android & web engineering, private LLM/RAG systems, market data pipelines, and scope builder.',
    h1: 'Enterprise Software Engineering & Private AI Systems',
  },
  {
    slug: 'solutions',
    title: 'KRONVEX Enterprise — Custom Apps & Private AI',
    description: 'Custom cross-platform Windows, Android & web engineering, private LLM/RAG systems, market data pipelines, and scope builder.',
    h1: 'Enterprise Software Engineering & Private AI Systems',
    canonicalSlug: 'enterprise',
  },
  {
    slug: 'services',
    title: 'Custom Software Development & AI Services | KRONVEX',
    description: 'Custom web, Windows & Android software development, private AI & RAG systems, AI agent workflows, and real-time data pipelines.',
    h1: 'Custom Software Development & AI-Native Engineering Services',
  },
  {
    slug: 'work',
    title: 'Engineering Case Studies & Verified Work | KRONVEX',
    description: 'Inspect live KRONVEX software and AI case studies: zero-server 100/100 web architecture, WebGPU AI studio, and Top 21 radar.',
    h1: 'Engineering Case Studies & Verified Proof of Work',
  },
  {
    slug: 'case-studies',
    title: 'Engineering Case Studies & Verified Work | KRONVEX',
    description: 'Inspect live KRONVEX software and AI case studies: zero-server 100/100 web architecture, WebGPU AI studio, and Top 21 radar.',
    h1: 'Engineering Case Studies & Verified Proof of Work',
    canonicalSlug: 'work',
  },
  {
    slug: 'playbook',
    title: 'Engineering Playbook & AI Systems Glossary | KRONVEX',
    description: 'Open KRONVEX engineering playbook and searchable technical glossary covering AI-native dev, RAG, MCP, WebGPU, AEO & GEO.',
    h1: 'KRONVEX Engineering Playbook & Technical Glossary',
  },
  {
    slug: 'glossary',
    title: 'Engineering Playbook & AI Systems Glossary | KRONVEX',
    description: 'Open KRONVEX engineering playbook and searchable technical glossary covering AI-native dev, RAG, MCP, WebGPU, AEO & GEO.',
    h1: 'KRONVEX Engineering Playbook & Technical Glossary',
    canonicalSlug: 'playbook',
  },
  {
    slug: 'mcp',
    title: 'KRONVEX MCP Server — Code-Mode AI Agent Gateway',
    description: 'Connect Antigravity, Claude, Cursor & VS Code to kronvex.org via NexusMCP Code Mode (~650 tokens, 98.4% token reduction, Remote HTTP & local stdio).',
    h1: 'KRONVEX Official MCP Server — NexusMCP Code Mode',
  },
  {
    slug: 'mcp-server',
    title: 'KRONVEX MCP Server — Code-Mode AI Agent Gateway',
    description: 'Connect Antigravity, Claude, Cursor & VS Code to kronvex.org via NexusMCP Code Mode (~650 tokens, 98.4% token reduction, Remote HTTP & local stdio).',
    h1: 'KRONVEX Official MCP Server — NexusMCP Code Mode',
    canonicalSlug: 'mcp',
  },
  {
    slug: 'cli',
    title: 'KRONVEX Official CLI (kronvex / kvx) — Agent-Native Terminal',
    description: 'Install the zero-dependency KRONVEX CLI with ReplSkin UI, --json & stream-json output, live MCP client, BibTeX export & SKILL.md installer.',
    h1: 'KRONVEX Official Terminal CLI (kronvex / kvx)',
  },
  {
    slug: 'terminal',
    title: 'KRONVEX Official CLI (kronvex / kvx) — Agent-Native Terminal',
    description: 'Install the zero-dependency KRONVEX CLI with ReplSkin UI, --json & stream-json output, live MCP client, BibTeX export & SKILL.md installer.',
    h1: 'KRONVEX Official Terminal CLI (kronvex / kvx)',
    canonicalSlug: 'cli',
  },
  {
    slug: 'api-docs',
    title: 'KRONVEX Public REST API v1 & OpenAPI 3.1 | Developers',
    description: 'Interactive KRONVEX REST API v1 documentation & live explorer (https://api.kronvex.org/v1/*), OpenAPI 3.1.0 contract, Postman collection & api-anything spec.',
    h1: 'KRONVEX Official Public REST API v1 & OpenAPI 3.1',
  },
  {
    slug: 'developers',
    title: 'KRONVEX Public REST API v1 & OpenAPI 3.1 | Developers',
    description: 'Interactive KRONVEX REST API v1 documentation & live explorer (https://api.kronvex.org/v1/*), OpenAPI 3.1.0 contract, Postman collection & api-anything spec.',
    h1: 'KRONVEX Official Public REST API v1 & OpenAPI 3.1',
    canonicalSlug: 'api-docs',
  },
  {
    slug: 'blog',
    title: 'KRONVEX Blog — Engineering, AI, Languages & Science',
    description: 'Official KRONVEX blog covering 25 open-source GitHub repos, Python 3.15, Rust, Mojo, Go, local WebGPU AI, security & science.',
    h1: 'KRONVEX Blog — Engineering Dispatches, Languages, AI & Systems Science',
  },
  {
    slug: 'vision',
    title: 'Vision, Privacy & Strategic Roadmap | KRONVEX',
    description: 'Read the KRONVEX engineering manifesto, zero-tracking privacy guarantees, open-source governance, and multi-phase roadmap.',
    h1: 'KRONVEX Vision, Zero-Tracking Privacy & Roadmap',
  },
  {
    slug: 'contact',
    title: 'Contact & Partnerships | KRONVEX Organization',
    description: 'Connect with KRONVEX leadership, research inquiries, enterprise partnerships, and responsible security disclosures.',
    h1: 'Contact KRONVEX Engineering & Research Leadership',
  },
];

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

for (const r of ROUTES) {
  const canonicalUrl = `https://kronvex.org/${r.canonicalSlug ?? r.slug}/`;
  const safeTitle = escapeHtml(r.title);
  const safeDesc = escapeHtml(r.description);
  const safeH1 = escapeHtml(r.h1);

  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${canonicalUrl}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${canonicalUrl}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${safeDesc}" />`
    )
    .replace(/<h1>[\s\S]*?<\/h1>/, `<h1>${safeH1}</h1>`);

  const targetDir = path.join(distDir, r.slug);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf-8');
}

console.log(`[POSTBUILD] Generated ${ROUTES.length} static HTTP-200 route entrypoints for GitHub Pages.`);

// Dynamically generate static HTTP-200 HTML routes + BlogPosting JSON-LD for /blog and every published dispatch
const blogApiPath = path.resolve(process.cwd(), 'public', 'api', 'blog.json');
if (fs.existsSync(blogApiPath)) {
  const blogData = JSON.parse(fs.readFileSync(blogApiPath, 'utf-8'));
  const posts = Array.isArray(blogData.posts) ? blogData.posts : [];

  const clampMeta = (str, maxLen) => {
    const clean = String(str || '').replace(/\s+/g, ' ').trim();
    if (clean.length <= maxLen) return clean;
    const cut = clean.slice(0, maxLen - 1);
    const lastSpace = cut.lastIndexOf(' ');
    return (lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:\-–—\s]+$/, '') + '…';
  };

  // Enrich /blog/index.html with real published index content for crawlers & answer engines
  const blogIndexPath = path.join(distDir, 'blog', 'index.html');
  if (fs.existsSync(blogIndexPath)) {
    const blogIndexMain = `<main id="main-content">
          <article>
            <h1>KRONVEX Blog — Engineering Dispatches, Languages, AI &amp; Systems Science</h1>
            <p>Official parent-company publication from KRONVEX pairing architectural teardowns of our 25 open-source GitHub repositories with deep engineering essays on Python 3.15, Rust, Mojo, Go, TypeScript, Zig, WebAssembly, local-first WebGPU AI, cybersecurity, and compute physics.</p>
            <section aria-label="TL;DR Summary">
              <h2>Key Takeaways (TL;DR)</h2>
              <ul>
                <li><strong>Daily Automated Publishing:</strong> One new technical dispatch releases automatically every day at 10:00 UTC and syndicates to RSS 2.0, Sitemap, REST API v1, and Code-Mode MCP.</li>
                <li><strong>Balanced Technical Coverage:</strong> Covers KRONVEX open-source projects alongside foundational programming languages, AI infrastructure, and hardware mathematics.</li>
                <li><strong>Zero-GPU Vector Visuals:</strong> Every article pairs crisp OptixZero 2:1 dimetric SVG artwork with inline technical architecture diagrams and verified code examples.</li>
              </ul>
            </section>
            <h2>What are the latest published KRONVEX Blog dispatches?</h2>
            <ul>
              ${posts
                .map(
                  (p) =>
                    `<li><strong><a href="/blog/${escapeHtml(p.slug)}/">${escapeHtml(p.title)}</a></strong> (${escapeHtml(p.publishDate)} · ${escapeHtml(p.categoryLabel)}) — ${escapeHtml(p.excerpt)}</li>`
                )
                .join('\n              ')}
            </ul>
            <h2>How can developers and AI agents subscribe to KRONVEX Blog?</h2>
            <p>Human readers can follow new issues via standard RSS 2.0 at <a href="/rss.xml">https://kronvex.org/rss.xml</a>. Software pipelines and AI coding agents can query published articles programmatically via <code>GET https://api.kronvex.org/v1/blog</code>, <code>https://kronvex.org/api/blog.json</code>, or our Code-Mode MCP gateway at <code>https://mcp.kronvex.org/mcp</code>.</p>
          </article>
        </main>`;
    const existingBlogIndex = fs.readFileSync(blogIndexPath, 'utf-8');
    fs.writeFileSync(
      blogIndexPath,
      existingBlogIndex.replace(/<main id="main-content">[\s\S]*?<\/main>/, blogIndexMain),
      'utf-8'
    );
  }

  const normalizeInternalHref = (href) => {
    if (!href || !href.startsWith('/') || href === '/' || href.includes('#') || href.includes('?') || /\.[a-z0-9]+$/i.test(href)) {
      return href;
    }
    return href.endsWith('/') ? href : `${href}/`;
  };

  for (const post of posts) {
    const canonicalUrl = `https://kronvex.org/blog/${post.slug}/`;
    const rawSeoTitle =
      post.title.length <= 58
        ? `${post.title} | KRONVEX`
        : `${clampMeta(post.title, 58)} | KRONVEX`;
    const safeTitle = escapeHtml(rawSeoTitle);
    const clampedDesc = clampMeta(post.excerpt, 134);
    const safeDesc = escapeHtml(clampedDesc);
    const safeH1 = escapeHtml(post.title);
    const siblingPosts = posts.filter((other) => other.slug !== post.slug).slice(0, 4);

    const blogPostingLd = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      '@id': `${canonicalUrl}#article`,
      headline: post.title,
      alternativeHeadline: post.subtitle,
      description: clampedDesc,
      image: `https://kronvex.org${post.coverImage || '/kronvex-og.png'}`,
      datePublished: `${post.publishDate}T10:00:00Z`,
      dateModified: `${post.publishDate}T10:00:00Z`,
      inLanguage: 'en',
      articleSection: post.categoryLabel,
      keywords: (post.tags || []).join(', '),
      author: {
        '@type': 'Person',
        '@id': 'https://kronvex.org/#founder',
        name: post.author?.name || 'Khalid Naami',
        url: post.author?.url || 'https://github.com/khalid-naami',
      },
      publisher: {
        '@type': 'Organization',
        '@id': 'https://kronvex.org/#organization',
        name: 'KRONVEX',
        url: 'https://kronvex.org/',
        logo: {
          '@type': 'ImageObject',
          url: 'https://kronvex.org/kronvex-logo.png',
          width: 512,
          height: 512,
        },
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
    };

    const ssrArticleMain = `<main id="main-content">
          <article>
            <h1>${safeH1}</h1>
            <p>${escapeHtml(post.subtitle)}</p>
            <p>By <a href="${escapeHtml(post.author?.url || 'https://github.com/khalid-naami')}" rel="author">${escapeHtml(post.author?.name || 'Khalid Naami')}</a> · <time datetime="${escapeHtml(post.publishDate)}">${escapeHtml(post.publishDate)}</time> · ${escapeHtml(post.categoryLabel)} · ${post.readingMinutes} min read</p>
            <section aria-label="TL;DR Summary">
              <h2>Key Takeaways (TL;DR)</h2>
              <ul>${(post.tldr || []).map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
            </section>
            ${(post.sections || [])
              .map(
                (s) => `<section>
              <h2>${escapeHtml(s.heading)}</h2>
              ${(s.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('\n              ')}
              ${s.bullets && s.bullets.length ? `<ul>${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
            </section>`
              )
              .join('\n            ')}
            <section>
              <h2>More KRONVEX Engineering Dispatches</h2>
              <ul>
                ${siblingPosts
                  .map((s) => `<li><a href="/blog/${escapeHtml(s.slug)}/">${escapeHtml(s.title)}</a></li>`)
                  .join('\n                ')}
              </ul>
            </section>
            <section>
              <h2>Where can I explore related KRONVEX resources?</h2>
              <ul>
                ${(post.relatedLinks || [])
                  .map((l) => `<li><a href="${escapeHtml(normalizeInternalHref(l.href))}">${escapeHtml(l.label)}</a></li>`)
                  .join('\n                ')}
                <li><a href="/blog/">Return to KRONVEX Blog</a></li>
              </ul>
            </section>
          </article>
        </main>`;

    let postHtml = baseHtml
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
      .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/>/, `<meta name="description" content="${safeDesc}" />`)
      .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/, `<link rel="canonical" href="${canonicalUrl}" />`)
      .replace(/<meta\s+property="og:type"\s+content="[^"]*"\s*\/>/, `<meta property="og:type" content="article" />`)
      .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/, `<meta property="og:url" content="${canonicalUrl}" />`)
      .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/, `<meta property="og:title" content="${safeTitle}" />`)
      .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/, `<meta property="og:description" content="${safeDesc}" />`)
      .replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${safeTitle}" />`)
      .replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${safeDesc}" />`)
      .replace(
        /<\/head>/,
        `    <script type="application/ld+json">${JSON.stringify(blogPostingLd)}</script>\n  </head>`
      )
      .replace(/<main id="main-content">[\s\S]*?<\/main>/, ssrArticleMain);

    const postDir = path.join(distDir, 'blog', post.slug);
    fs.mkdirSync(postDir, { recursive: true });
    fs.writeFileSync(path.join(postDir, 'index.html'), postHtml, 'utf-8');
  }

  console.log(`[POSTBUILD] Generated ${posts.length} static HTTP-200 blog post routes with BlogPosting JSON-LD.`);
}

// SEO Gate: verify EVERY generated HTML entrypoint has <title> < 70 chars and <meta description> in [25, 160]
const decodeHtml = (s) =>
  s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

function collectHtmlFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectHtmlFiles(full, out);
    else if (
      entry.isFile() &&
      entry.name.endsWith('.html') &&
      entry.name !== '404.html' &&
      !entry.name.startsWith('google')
    ) {
      out.push(full);
    }
  }
  return out;
}

const seoFailures = [];
const allHtmlFiles = collectHtmlFiles(distDir);
for (const file of allHtmlFiles) {
  const html = fs.readFileSync(file, 'utf-8');
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"\s*\/>/);
  const title = decodeHtml((titleMatch?.[1] || '').replace(/\s+/g, ' ').trim());
  const desc = decodeHtml((descMatch?.[1] || '').replace(/\s+/g, ' ').trim());
  const rel = path.relative(distDir, file);
  if (title.length === 0 || title.length >= 70) {
    seoFailures.push(`${rel}: title length ${title.length} (must be 1-69) -> "${title}"`);
  }
  if (desc.length < 25 || desc.length > 160) {
    seoFailures.push(`${rel}: meta description length ${desc.length} (must be 25-160) -> "${desc}"`);
  }
}

if (seoFailures.length > 0) {
  console.error('[POSTBUILD] SEO length check failed:\n - ' + seoFailures.join('\n - '));
  process.exit(1);
}
console.log(`[POSTBUILD] SEO Gate passed: ${allHtmlFiles.length} HTML files verified (title < 70, description 25-160).`);
