import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { rolldown } from 'rolldown';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
const apiDir = path.join(publicDir, 'api');
const wellKnownDir = path.join(publicDir, '.well-known');

fs.mkdirSync(apiDir, { recursive: true });
fs.mkdirSync(wellKnownDir, { recursive: true });

async function loadTsModule(entryRelPath) {
  const bundle = await rolldown({
    input: path.join(root, entryRelPath),
    platform: 'node',
  });
  try {
    const { output } = await bundle.generate({ format: 'esm' });
    const code = output[0].code;
    const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf-8').toString('base64')}`;
    return import(dataUrl);
  } finally {
    await bundle.close();
  }
}

const catalogMod = await loadTsModule('src/data/catalog.ts');
const papersMod = await loadTsModule('src/data/researchPapers.ts');
const blogMod = await loadTsModule('src/data/blog/index.ts');
const liveGithub = JSON.parse(fs.readFileSync(path.join(root, 'src/data/live-github.json'), 'utf-8'));
const liveIndex21 = JSON.parse(fs.readFileSync(path.join(root, 'src/data/live-index-21.json'), 'utf-8'));

const generatedAt = new Date().toISOString();
const todayUtc = blogMod.getTodayUtcIso();
const publishedBlogPosts = blogMod.getPublishedBlogPosts(todayUtc);
const blogSchedule = blogMod.getUpcomingScheduleMeta(todayUtc);

// 1. /api/catalog.json
const catalogPayload = {
  schemaVersion: '2.1.0',
  generatedAt,
  syncedAt: liveGithub.syncedAt,
  organization: catalogMod.ORG_META,
  pillars: catalogMod.KRONVEX_PILLARS,
  apps: catalogMod.KRONVEX_APPS,
  projects: catalogMod.KRONVEX_GITHUB_PROJECTS,
  models: catalogMod.KRONVEX_MODELS,
  skillsBundle: {
    ...catalogMod.KRONVEX_SKILLS_BUNDLE,
    downloadUrl: `https://kronvex.org${catalogMod.KRONVEX_SKILLS_BUNDLE.downloadUrl}`,
  },
  skills: catalogMod.KRONVEX_SKILLS.map((s) => ({
    id: s.id,
    slug: s.slug,
    name: s.name,
    category: s.category,
    version: s.version,
    summary: s.tagline || s.description,
    description: s.description,
    compatibleAgents: s.compatibleAgents,
    tags: s.tags,
    repoUrl: s.repoUrl || null,
    downloadUrl: s.downloadUrl ? `https://kronvex.org${s.downloadUrl}` : null,
    packageSize: s.packageSize || null,
    fileCount: s.fileCount || null,
    sha256: s.sha256 || null,
    zeroDeps: Boolean(s.zeroDeps),
    contentPreview: typeof s.skillMarkdown === 'string' ? s.skillMarkdown.slice(0, 600) : '',
  })),
  services: [
    {
      id: 'product-strategy-turnkey',
      name: 'Product Strategy & Full End-to-End Turnkey Project Delivery',
      url: 'https://kronvex.org/services',
      stack: ['System Architecture', 'MVP to Scale', 'Full Lifecycle Ownership'],
    },
    {
      id: 'ux-ui-design-systems',
      name: 'UX & UI Design Systems, Design Tokens & WCAG AA Accessibility',
      url: 'https://kronvex.org/services',
      stack: ['Design Tokens', 'Zero-GPU Optical UI', 'WCAG AA', 'RTL/LTR'],
    },
    {
      id: 'custom-cross-platform',
      name: 'Custom Cross-Platform Apps (Web, Windows, macOS, Linux, Android & iOS)',
      url: 'https://kronvex.org/services',
      stack: ['React 19', 'TypeScript', 'Rust', 'Flutter', 'Windows/macOS/Linux'],
    },
    {
      id: 'private-ai-rag',
      name: 'Private AI, Local WebGPU/Ollama & Autonomous Agent Systems',
      url: 'https://kronvex.org/services',
      stack: ['WebGPU', 'ONNX', 'Ollama', 'RAG', 'SKILL.md'],
    },
    {
      id: 'apis-mcp-cli',
      name: 'High-Throughput REST APIs, Code-Mode MCP Servers & Custom CLIs',
      url: 'https://kronvex.org/services',
      stack: ['OpenAPI 3.1', 'Postman v2.1', 'MCP', 'Zero-Dep CLI'],
    },
    {
      id: 'cloud-edge-devops',
      name: 'Cloud, Edge & DevOps Automation (Google Cloud, AWS, Firebase & Cloudflare)',
      url: 'https://kronvex.org/services',
      stack: ['Google Cloud (GCP)', 'AWS', 'Firebase', 'Cloudflare Workers', 'CI/CD'],
    },
    {
      id: 'market-intelligence',
      name: 'Quantitative Market Intelligence & Real-Time Data Pipelines',
      url: 'https://kronvex.org/services',
      stack: ['Python', 'FastAPI', 'PostgreSQL', 'Live Telemetry'],
    },
    {
      id: 'due-diligence-security',
      name: 'Technical Due Diligence, Code Audits & Security Vulnerability Remediation',
      url: 'https://kronvex.org/services',
      stack: ['Vulnerability Patching', 'OWASP', 'Secret Scanning', 'CSP/HSTS'],
    },
    {
      id: 'performance-seo-geo',
      name: 'Performance (Lighthouse 100), Technical SEO & GEO/AEO Optimization',
      url: 'https://kronvex.org/services',
      stack: ['Lighthouse 100', 'JSON-LD', 'llms.txt', 'GEO/AEO'],
    },
  ],
  caseStudies: [
    {
      id: 'kronvex-platform',
      title: 'KRONVEX Global Edge Platform (kronvex.org)',
      category: 'Systems',
      metrics: { lighthouse: '100/100', rankPulseSeo: '100/100', rankPulseGeo: '97/100', seomator: '98/100', aeolint: '98/100', serverCost: '$0/mo' },
      url: 'https://kronvex.org/work',
    },
    {
      id: 'local-webgpu-studio',
      title: 'In-Browser Local WebGPU & WASM AI Chat Studio',
      category: 'AI Core',
      metrics: { dataSentExternally: '0 Bytes', trackedModels: catalogMod.KRONVEX_MODELS.length, execution: '100% Local' },
      url: 'https://kronvex.org/models?tab=chat',
    },
    {
      id: 'top21-research-radar',
      title: 'Automated Top 21 Global Research & Open-Source Radar',
      category: 'Market Intel',
      metrics: { frontierPapers: papersMod.LANDMARK_RESEARCH_PAPERS.length, refreshCadence: 'Every 6h', databaseInfra: 'Zero' },
      url: 'https://kronvex.org/research',
    },
    {
      id: 'agent-skills-bundler',
      title: 'Modular AI Agent Skills Marketplace & .ZIP Composer',
      category: 'AI Core',
      metrics: { curatedSkills: catalogMod.KRONVEX_SKILLS.length, initialBundleImpact: '0 KB (Lazy)', compatibleRuntimes: '4+' },
      url: 'https://kronvex.org/skills',
    },
    {
      id: 'kronvex-mcp-gateway',
      title: 'Official KRONVEX Code-Mode MCP Gateway (mcp.kronvex.org)',
      category: 'AI Core',
      metrics: { tokenReduction: '98.4% (~650 tokens)', securityAudit: '100/100', transports: 'Streamable HTTP + stdio', serverCost: '$0/mo' },
      url: 'https://kronvex.org/mcp',
    },
    {
      id: 'kronvex-markets-terminal',
      title: 'KRONVEX Markets — Zero-Tracking Global Financial Terminal (kronvex.org/markets)',
      category: 'Market Intel',
      metrics: { assets: 82, charts: 'Pure-SVG 60fps + RSI/MACD/BB', cryptoStream: 'Live Binance WS', fxCurrencies: 17, serverCost: '$0/mo' },
      url: 'https://kronvex.org/markets',
    },
    {
      id: 'kronvex-official-cli',
      title: 'KRONVEX Official Terminal CLI (kronvex / kvx v2.2.0)',
      category: 'Systems',
      metrics: { capabilities: 36, dependencies: '0 Deps (Node >=18)', protocols: 'REPL + --json + stream-json', mcpClient: 'Live mcp.kronvex.org/mcp' },
      url: 'https://kronvex.org/cli',
    },
    {
      id: 'kronvex-public-rest-api',
      title: 'KRONVEX Unified REST API v1 & OpenAPI 3.1 (api.kronvex.org)',
      category: 'Systems',
      metrics: { surfaces: 'REST /v1 + OpenAPI 3.1 + MCP', envelope: 'api-anything Tier-1 JSON', batchLimit: '10 ops / call', serverCost: '$0/mo' },
      url: 'https://kronvex.org/api-docs',
    },
  ],
  githubStats: liveGithub.stats,
  repositories: liveGithub.repos,
  blog: publishedBlogPosts.map((p) => ({
    slug: p.slug,
    issueNumber: p.issueNumber,
    title: p.title,
    subtitle: p.subtitle,
    excerpt: p.excerpt,
    category: p.category,
    categoryLabel: p.categoryLabel,
    publishDate: p.publishDate,
    readingMinutes: p.readingMinutes,
    author: p.author,
    tags: p.tags,
    url: `https://kronvex.org/blog/${p.slug}`,
  })),
};

fs.writeFileSync(path.join(apiDir, 'catalog.json'), JSON.stringify(catalogPayload, null, 2), 'utf-8');

// 1b. /api/blog.json (published dispatches only — future scheduled posts stay hidden until publishDate)
const blogPayload = {
  schemaVersion: '2.1.0',
  generatedAt,
  asOfDate: todayUtc,
  count: publishedBlogPosts.length,
  schedule: blogSchedule,
  rssUrl: 'https://kronvex.org/rss.xml',
  posts: publishedBlogPosts.map((p) => ({
    ...p,
    url: `https://kronvex.org/blog/${p.slug}`,
  })),
};
fs.writeFileSync(path.join(apiDir, 'blog.json'), JSON.stringify(blogPayload, null, 2), 'utf-8');

// 1b-ii. Lightweight build-time blog preview for HomePage & CommandTerminal (keeps main JS chunk lean!)
fs.writeFileSync(
  path.join(root, 'src/data/blog-preview.json'),
  JSON.stringify(
    {
      asOfDate: todayUtc,
      schedule: blogSchedule,
      posts: publishedBlogPosts.map((p) => ({
        slug: p.slug,
        issueNumber: p.issueNumber,
        title: p.title,
        excerpt: p.excerpt,
        category: p.category,
        categoryLabel: p.categoryLabel,
        publishDate: p.publishDate,
        readingMinutes: p.readingMinutes,
        diagramType: p.diagramType,
        coverAlt: p.coverAlt,
      })),
    },
    null,
    2
  ),
  'utf-8'
);

// 1c. /rss.xml (RSS 2.0 + Atom self-link — published dispatches only)
const escapeXml = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const rssItems = publishedBlogPosts
  .map((p) => {
    const pubRfc = new Date(`${p.publishDate}T10:00:00Z`).toUTCString();
    const link = `https://kronvex.org/blog/${p.slug}/`;
    return [
      '    <item>',
      `      <title>${escapeXml(p.title)}</title>`,
      `      <link>${link}</link>`,
      `      <guid isPermaLink="true">${link}</guid>`,
      `      <pubDate>${pubRfc}</pubDate>`,
      `      <category>${escapeXml(p.categoryLabel)}</category>`,
      `      <description>${escapeXml(p.excerpt)}</description>`,
      '    </item>',
    ].join('\n');
  })
  .join('\n');

const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>KRONVEX Blog</title>
    <link>https://kronvex.org/blog/</link>
    <description>Parent-company engineering dispatches from KRONVEX covering open-source systems, programming languages, local-first AI, cybersecurity, and compute science.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="https://kronvex.org/rss.xml" rel="self" type="application/rss+xml" />
${rssItems}
  </channel>
</rss>
`;
fs.writeFileSync(path.join(publicDir, 'rss.xml'), rssXml, 'utf-8');

// 1d. /sitemap.xml (regenerated dynamically with GitHub Pages trailing slashes to eliminate 301 canonical hops)
const STATIC_SITEMAP_URLS = [
  { loc: 'https://kronvex.org/', lastmod: todayUtc, changefreq: 'daily', priority: '1.0' },
  { loc: 'https://kronvex.org/markets/', lastmod: todayUtc, changefreq: 'hourly', priority: '0.95' },
  { loc: 'https://kronvex.org/blog/', lastmod: todayUtc, changefreq: 'daily', priority: '0.95' },
  { loc: 'https://kronvex.org/services/', lastmod: '2026-11-26', changefreq: 'weekly', priority: '0.95' },
  { loc: 'https://kronvex.org/mcp/', lastmod: todayUtc, changefreq: 'weekly', priority: '0.95' },
  { loc: 'https://kronvex.org/cli/', lastmod: todayUtc, changefreq: 'weekly', priority: '0.95' },
  { loc: 'https://kronvex.org/api-docs/', lastmod: todayUtc, changefreq: 'weekly', priority: '0.95' },
  { loc: 'https://kronvex.org/apps/', lastmod: todayUtc, changefreq: 'weekly', priority: '0.9' },
  { loc: 'https://kronvex.org/models/', lastmod: '2026-11-21', changefreq: 'weekly', priority: '0.9' },
  { loc: 'https://kronvex.org/skills/', lastmod: todayUtc, changefreq: 'weekly', priority: '0.9' },
  { loc: 'https://kronvex.org/work/', lastmod: '2026-11-26', changefreq: 'weekly', priority: '0.9' },
  { loc: 'https://kronvex.org/enterprise/', lastmod: '2026-11-24', changefreq: 'monthly', priority: '0.9' },
  { loc: 'https://kronvex.org/playbook/', lastmod: '2026-11-26', changefreq: 'weekly', priority: '0.85' },
  { loc: 'https://kronvex.org/top-21/', lastmod: todayUtc, changefreq: 'daily', priority: '0.8' },
  { loc: 'https://kronvex.org/research/', lastmod: todayUtc, changefreq: 'daily', priority: '0.8' },
  { loc: 'https://kronvex.org/arcade/', lastmod: '2026-11-20', changefreq: 'monthly', priority: '0.8' },
  { loc: 'https://kronvex.org/constellation/', lastmod: '2026-11-20', changefreq: 'monthly', priority: '0.7' },
  { loc: 'https://kronvex.org/vision/', lastmod: '2026-11-22', changefreq: 'monthly', priority: '0.7' },
  { loc: 'https://kronvex.org/contact/', lastmod: '2026-11-22', changefreq: 'monthly', priority: '0.6' },
];
const blogSitemapUrls = publishedBlogPosts.map((p) => ({
  loc: `https://kronvex.org/blog/${p.slug}/`,
  lastmod: p.publishDate,
  changefreq: 'monthly',
  priority: '0.85',
}));
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...STATIC_SITEMAP_URLS, ...blogSitemapUrls]
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf-8');

// 2. /api/research.json
const researchPayload = {
  schemaVersion: '1.0.0',
  generatedAt,
  count: papersMod.LANDMARK_RESEARCH_PAPERS.length,
  papers: papersMod.LANDMARK_RESEARCH_PAPERS,
};
fs.writeFileSync(path.join(apiDir, 'research.json'), JSON.stringify(researchPayload, null, 2), 'utf-8');

// 3. /api/top21.json
const top21Payload = {
  schemaVersion: '1.0.0',
  generatedAt,
  syncedAt: liveIndex21.syncedAt ?? liveGithub.syncedAt,
  ...liveIndex21,
};
fs.writeFileSync(path.join(apiDir, 'top21.json'), JSON.stringify(top21Payload, null, 2), 'utf-8');

// 4. Compute SHA-256 of public/mcp/kronvex-mcp.mjs and public/cli/kronvex.mjs
const stdioServerPath = path.join(publicDir, 'mcp', 'kronvex-mcp.mjs');
let stdioSha256 = null;
let stdioBytes = 0;
if (fs.existsSync(stdioServerPath)) {
  const buf = fs.readFileSync(stdioServerPath);
  stdioSha256 = crypto.createHash('sha256').update(buf).digest('hex');
  stdioBytes = buf.length;
}

const cliPath = path.join(publicDir, 'cli', 'kronvex.mjs');
let cliSha256 = null;
let cliBytes = 0;
if (fs.existsSync(cliPath)) {
  const buf = fs.readFileSync(cliPath);
  cliSha256 = crypto.createHash('sha256').update(buf).digest('hex');
  cliBytes = buf.length;
}

// 5. /.well-known/mcp.json
const mcpManifest = {
  schemaVersion: '2026-07-28',
  name: 'kronvex-mcp',
  displayName: 'KRONVEX Official MCP Server',
  version: '2.2.0',
  architecture: 'NexusMCP Code Mode (2-tool ~650-token surface + Classic escape hatch)',
  description:
    'Official read-only Model Context Protocol server for KRONVEX (kronvex.org) — query cross-platform apps, 11 open-source GitHub projects & Golden Templates, local WebGPU AI models, 12 published SKILL.md .zip packages, KRONVEX Blog dispatches, 82 live Markets assets (equities, indices, crypto, FX/MAD, commodities & financial wire), Top 21 GitHub/Hugging Face/arXiv research radar, engineering services, and case studies.',
  provider: {
    organization: 'KRONVEX',
    url: 'https://kronvex.org',
    documentationUrl: 'https://kronvex.org/mcp',
    skillUrl: 'https://kronvex.org/mcp/SKILL.md',
    contact: 'research@kronvex.org',
  },
  transports: {
    streamableHttp: {
      url: 'https://mcp.kronvex.org/mcp',
      protocolVersions: ['2026-07-28', '2025-03-26'],
      stateless: true,
      authentication: 'none (public read-only)',
    },
    stdio: {
      downloadUrl: 'https://kronvex.org/mcp/kronvex-mcp.mjs',
      runtime: 'node >= 18 (0 dependencies)',
      sha256: stdioSha256,
      bytes: stdioBytes,
      command: 'node',
      args: ['kronvex-mcp.mjs'],
      classicArgs: ['kronvex-mcp.mjs', '--mode', 'classic'],
    },
  },
  tools: {
    codeMode: ['kronvex_search', 'kronvex_execute'],
    classicMode: [
      'kronvex_list_apps',
      'kronvex_list_projects',
      'kronvex_list_models',
      'kronvex_list_skills',
      'kronvex_list_blog',
      'kronvex_get_markets',
      'kronvex_search_research',
      'kronvex_get_top21',
      'kronvex_get_services',
    ],
  },
  resources: [
    'kronvex://catalog',
    'kronvex://blog',
    'kronvex://markets',
    'kronvex://research',
    'kronvex://top21',
  ],
  prompts: [
    'kronvex_architecture_brief',
    'recommend_local_ai',
    'cite_research_paper',
    'market_brief',
  ],
  security: {
    readOnlyByDefault: true,
    sandbox: 'isolated node:vm (no process/require/env/fetch)',
    untrustedDataBoundaries: 'per-call random UUID instruction sandwich',
    stdoutFraming: 'FilteredStdio (zero console.log corruption)',
    ssrfPolicy: 'strictly restricted to https://kronvex.org/api/*',
  },
  staticEndpoints: {
    catalog: 'https://kronvex.org/api/catalog.json',
    blog: 'https://kronvex.org/api/blog.json',
    markets: 'https://kronvex.org/api/markets.json',
    rss: 'https://kronvex.org/rss.xml',
    research: 'https://kronvex.org/api/research.json',
    top21: 'https://kronvex.org/api/top21.json',
    openapi: 'https://kronvex.org/openapi.json',
    restApi: 'https://api.kronvex.org/v1/health',
  },
};
fs.writeFileSync(path.join(wellKnownDir, 'mcp.json'), JSON.stringify(mcpManifest, null, 2), 'utf-8');

// 6. /openapi.json — Formal OpenAPI 3.1.0 Contract for KRONVEX Public REST API v1
const envelopeRef = { $ref: '#/components/schemas/ApiEnvelope' };
const errRef = { $ref: '#/components/schemas/ApiError' };

const openapiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'KRONVEX Official Public REST API',
    version: '2.2.0',
    summary: 'Zero-auth, Tier-1 read-only REST API, OpenAPI 3.1 contract & Streamable HTTP MCP gateway for kronvex.org.',
    description:
      'Unified edge API inspired by api-anything and NexusMCP. Serves deterministic JSON envelopes ({ ok, class, tier: 1, version, ms, data }) with field projection, batch execution, local AI hardware-fit recommendations, and BibTeX exports at $0 recurring server cost.',
    contact: { name: 'KRONVEX Organization', url: 'https://kronvex.org/api-docs', email: 'research@kronvex.org' },
    license: { name: 'Apache-2.0', url: 'https://www.apache.org/licenses/LICENSE-2.0.html' },
  },
  servers: [
    { url: 'https://api.kronvex.org', description: 'KRONVEX Production Edge REST API (Cloudflare Workers)' },
    { url: 'https://mcp.kronvex.org', description: 'KRONVEX Unified MCP + REST Edge Endpoint' },
  ],
  tags: [
    { name: 'System', description: 'Health, discovery & batch operations' },
    { name: 'Catalog', description: 'Apps, local AI models, SKILL.md library, services & verified work' },
    { name: 'Markets', description: 'Global equities, indices, 11 sectors, crypto, FX/MAD converter & ad-free financial wire' },
    { name: 'Intelligence', description: 'Top 21 frontier research papers, BibTeX & GitHub/HF radar' },
    { name: 'Knowledge', description: 'Engineering playbook laws & AI/SEO technical glossary' },
  ],
  paths: {
    '/v1/health': {
      get: {
        tags: ['System'],
        operationId: 'getHealth',
        summary: 'API health, version & endpoint directory',
        responses: { 200: { description: 'Operational status', content: { 'application/json': { schema: envelopeRef } } } },
      },
    },
    '/v1/search': {
      get: {
        tags: ['System'],
        operationId: 'searchKronvex',
        summary: 'Unified fuzzy search across KRONVEX datasets with optional field projection',
        parameters: [
          { name: 'q', in: 'query', required: true, schema: { type: 'string' }, description: 'Search query (e.g. webgpu, deepmind, mcp, template)' },
          { name: 'category', in: 'query', schema: { type: 'string', enum: ['all', 'apps', 'projects', 'models', 'skills', 'blog', 'markets', 'research', 'services', 'work'], default: 'all' } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 25, default: 10 } },
          { name: 'fields', in: 'query', schema: { type: 'string' }, description: 'Comma-separated field projection list (e.g. id,title,url)' },
        ],
        responses: {
          200: { description: 'Ranked search matches', content: { 'application/json': { schema: envelopeRef } } },
          400: { description: 'Missing query parameter', content: { 'application/json': { schema: errRef } } },
        },
      },
    },
    '/v1/apps': {
      get: {
        tags: ['Catalog'],
        operationId: 'listApps',
        summary: 'List signed cross-platform Windows & Android apps',
        parameters: [{ name: 'fields', in: 'query', schema: { type: 'string' } }],
        responses: { 200: { description: 'Apps catalog', content: { 'application/json': { schema: envelopeRef } } } },
      },
    },
    '/v1/blog': {
      get: {
        tags: ['Knowledge'],
        operationId: 'listBlogPosts',
        summary: 'List published KRONVEX Blog engineering & science dispatches',
        parameters: [
          { name: 'category', in: 'query', schema: { type: 'string', enum: ['company', 'projects', 'languages', 'technology', 'science'] } },
          { name: 'fields', in: 'query', schema: { type: 'string' } },
        ],
        responses: { 200: { description: 'Published blog posts', content: { 'application/json': { schema: envelopeRef } } } },
      },
    },
    '/v1/blog/{slug}': {
      get: {
        tags: ['Knowledge'],
        operationId: 'getBlogPost',
        summary: 'Fetch full structured JSON for a published KRONVEX Blog post',
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Blog post detail', content: { 'application/json': { schema: envelopeRef } } },
          404: { description: 'Post not found', content: { 'application/json': { schema: errRef } } },
        },
      },
    },
    '/v1/markets': {
      get: {
        tags: ['Markets'],
        operationId: 'listMarkets',
        summary: 'List 82 global market assets (US/EU/Asia indices, AI & mega-cap equities, 11 sectors, crypto, FX, commodities) + Fear & Greed',
        parameters: [
          { name: 'group', in: 'query', schema: { type: 'string', enum: ['us', 'europe', 'asia', 'commodities', 'ai', 'stocks', 'sectors', 'crypto', 'fx'] } },
          { name: 'class', in: 'query', schema: { type: 'string', enum: ['index', 'stock', 'etf', 'crypto', 'fx', 'commodity'] } },
          { name: 'q', in: 'query', schema: { type: 'string' } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 82 } },
          { name: 'fields', in: 'query', schema: { type: 'string' } },
        ],
        responses: { 200: { description: 'Global market assets snapshot', content: { 'application/json': { schema: envelopeRef } } } },
      },
    },
    '/v1/markets/{symbol}': {
      get: {
        tags: ['Markets'],
        operationId: 'getMarketAsset',
        summary: 'Get real quote & daily OHLCV history for any symbol or ticker (e.g. NVDA, BTC, ^GSPC, USD/MAD)',
        parameters: [
          { name: 'symbol', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'bars', in: 'query', schema: { type: 'integer', minimum: 5, maximum: 365, default: 60 } },
        ],
        responses: {
          200: { description: 'Market asset quote & OHLCV bars', content: { 'application/json': { schema: envelopeRef } } },
          404: { description: 'Symbol not found', content: { 'application/json': { schema: errRef } } },
        },
      },
    },
    '/v1/markets/fx': {
      get: {
        tags: ['Markets'],
        operationId: 'convertFx',
        summary: 'Live 17-currency FX rates (incl. MAD, EUR, USD, GBP, JPY, AED, SAR) with instant currency conversion',
        parameters: [
          { name: 'amount', in: 'query', schema: { type: 'number', default: 1 } },
          { name: 'from', in: 'query', schema: { type: 'string', default: 'USD' } },
          { name: 'to', in: 'query', schema: { type: 'string', default: 'MAD' } },
        ],
        responses: { 200: { description: 'FX rates & conversion result', content: { 'application/json': { schema: envelopeRef } } } },
      },
    },
    '/v1/markets/news': {
      get: {
        tags: ['Markets'],
        operationId: 'listMarketNews',
        summary: 'Ad-free financial news wire (MarketWatch, BBC Business, CNBC, Cointelegraph) with verified photos & ticker tags',
        parameters: [
          { name: 'ticker', in: 'query', schema: { type: 'string' } },
          { name: 'q', in: 'query', schema: { type: 'string' } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 20, default: 20 } },
        ],
        responses: { 200: { description: 'Financial wire stories', content: { 'application/json': { schema: envelopeRef } } } },
      },
    },
    '/v1/apps/{id}': {
      get: {
        tags: ['Catalog'],
        operationId: 'getAppById',
        summary: 'Get a single KRONVEX application with artifacts & requirements',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Application record', content: { 'application/json': { schema: envelopeRef } } },
          404: { description: 'App not found', content: { 'application/json': { schema: errRef } } },
        },
      },
    },
    '/v1/projects': {
      get: {
        tags: ['Catalog'],
        operationId: 'listProjects',
        summary: 'List all 11 open-source KRONVEX GitHub projects, AI Academy & Golden Templates with direct .ZIP downloads',
        parameters: [
          { name: 'category', in: 'query', schema: { type: 'string', enum: ['AI Academy', 'Golden Template', 'Core Tool'] } },
          { name: 'fields', in: 'query', schema: { type: 'string' } },
        ],
        responses: { 200: { description: 'Open-source projects catalog', content: { 'application/json': { schema: envelopeRef } } } },
      },
    },
    '/v1/projects/{id}': {
      get: {
        tags: ['Catalog'],
        operationId: 'getProjectById',
        summary: 'Get a single KRONVEX GitHub project by ID or repository slug',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Project record', content: { 'application/json': { schema: envelopeRef } } },
          404: { description: 'Project not found', content: { 'application/json': { schema: errRef } } },
        },
      },
    },
    '/v1/models': {
      get: {
        tags: ['Catalog'],
        operationId: 'listModels',
        summary: 'List verified local-first WebGPU/ONNX & GGUF AI models',
        parameters: [{ name: 'fields', in: 'query', schema: { type: 'string' } }],
        responses: { 200: { description: 'Models catalog', content: { 'application/json': { schema: envelopeRef } } } },
      },
    },
    '/v1/models/recommend': {
      get: {
        tags: ['Catalog'],
        operationId: 'recommendModels',
        summary: 'Recommend local AI models that fit a given host RAM budget (GB)',
        parameters: [{ name: 'ramGb', in: 'query', schema: { type: 'number', minimum: 2, maximum: 512, default: 16 } }],
        responses: { 200: { description: 'Hardware-fitted model recommendations', content: { 'application/json': { schema: envelopeRef } } } },
      },
    },
    '/v1/models/{id}': {
      get: {
        tags: ['Catalog'],
        operationId: 'getModelById',
        summary: 'Get a single AI model specification by ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Model record', content: { 'application/json': { schema: envelopeRef } } },
          404: { description: 'Model not found', content: { 'application/json': { schema: errRef } } },
        },
      },
    },
    '/v1/skills': {
      get: {
        tags: ['Catalog'],
        operationId: 'listSkills',
        summary: 'List curated SKILL.md workflows for AI coding agents',
        parameters: [{ name: 'fields', in: 'query', schema: { type: 'string' } }],
        responses: { 200: { description: 'Skills catalog', content: { 'application/json': { schema: envelopeRef } } } },
      },
    },
    '/v1/skills/{id}': {
      get: {
        tags: ['Catalog'],
        operationId: 'getSkillById',
        summary: 'Get a single SKILL.md entry by ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Skill record', content: { 'application/json': { schema: envelopeRef } } },
          404: { description: 'Skill not found', content: { 'application/json': { schema: errRef } } },
        },
      },
    },
    '/v1/research': {
      get: {
        tags: ['Intelligence'],
        operationId: 'listResearch',
        summary: 'List or filter the Top 21 frontier AI & computing arXiv papers',
        parameters: [
          { name: 'q', in: 'query', schema: { type: 'string' }, description: 'Optional keyword/lab filter' },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 21, default: 21 } },
          { name: 'fields', in: 'query', schema: { type: 'string' } },
        ],
        responses: { 200: { description: 'Research papers list', content: { 'application/json': { schema: envelopeRef } } } },
      },
    },
    '/v1/research/{id}': {
      get: {
        tags: ['Intelligence'],
        operationId: 'getResearchPaper',
        summary: 'Get a frontier paper by rank (1-21) or arXiv ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Paper details', content: { 'application/json': { schema: envelopeRef } } },
          404: { description: 'Paper not found', content: { 'application/json': { schema: errRef } } },
        },
      },
    },
    '/v1/research/{id}/bibtex': {
      get: {
        tags: ['Intelligence'],
        operationId: 'getPaperBibtex',
        summary: 'Export verified BibTeX citation for a paper by rank or arXiv ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'BibTeX payload', content: { 'application/json': { schema: envelopeRef } } },
          404: { description: 'Paper not found', content: { 'application/json': { schema: errRef } } },
        },
      },
    },
    '/v1/top21': {
      get: {
        tags: ['Intelligence'],
        operationId: 'getTop21',
        summary: 'Get live 6-hour synced Top 21 GitHub & Hugging Face leaderboards',
        parameters: [
          { name: 'board', in: 'query', schema: { type: 'string', enum: ['github', 'hf', 'weekly', 'all'], default: 'github' } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 21, default: 10 } },
        ],
        responses: { 200: { description: 'Leaderboard snapshot', content: { 'application/json': { schema: envelopeRef } } } },
      },
    },
    '/v1/services': {
      get: {
        tags: ['Catalog'],
        operationId: 'listServices',
        summary: 'List KRONVEX custom software & AI-native engineering services',
        responses: { 200: { description: 'Services catalog', content: { 'application/json': { schema: envelopeRef } } } },
      },
    },
    '/v1/work': {
      get: {
        tags: ['Catalog'],
        operationId: 'listCaseStudies',
        summary: 'List verified production engineering case studies with live telemetry',
        responses: { 200: { description: 'Case studies list', content: { 'application/json': { schema: envelopeRef } } } },
      },
    },
    '/v1/playbook': {
      get: {
        tags: ['Knowledge'],
        operationId: 'getPlaybook',
        summary: 'Query KRONVEX 6 engineering laws & 16-term AI/MCP/GEO technical glossary',
        parameters: [{ name: 'q', in: 'query', schema: { type: 'string' } }],
        responses: { 200: { description: 'Playbook & glossary', content: { 'application/json': { schema: envelopeRef } } } },
      },
    },
    '/v1/batch': {
      post: {
        tags: ['System'],
        operationId: 'executeBatch',
        summary: 'Execute up to 10 read-only REST operations in 1 HTTP round-trip (api-anything pattern)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['calls'],
                properties: {
                  calls: {
                    type: 'array',
                    minItems: 1,
                    maxItems: 10,
                    items: {
                      type: 'object',
                      required: ['path'],
                      properties: {
                        id: { type: 'string' },
                        path: { type: 'string', example: '/v1/search?q=webgpu&limit=3' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Batch execution results', content: { 'application/json': { schema: envelopeRef } } },
          400: { description: 'Invalid batch request', content: { 'application/json': { schema: errRef } } },
        },
      },
    },
  },
  components: {
    schemas: {
      ApiEnvelope: {
        type: 'object',
        required: ['ok', 'class', 'tier', 'version', 'ms', 'data'],
        properties: {
          ok: { type: 'boolean', example: true },
          class: { type: 'string', enum: ['ok', 'input', 'not_found', 'method', 'rate', 'error'] },
          tier: { type: 'integer', example: 1 },
          version: { type: 'string', example: '1.0.0' },
          ms: { type: 'integer', example: 14 },
          data: {},
          nextRequest: {
            type: 'object',
            properties: {
              method: { type: 'string' },
              path: { type: 'string' },
            },
          },
        },
      },
      ApiError: {
        type: 'object',
        required: ['ok', 'class', 'reason'],
        properties: {
          ok: { type: 'boolean', example: false },
          class: { type: 'string', example: 'input' },
          reason: { type: 'string' },
          next: { type: 'string' },
        },
      },
    },
  },
};

fs.writeFileSync(path.join(publicDir, 'openapi.json'), JSON.stringify(openapiSpec, null, 2), 'utf-8');

// 7. /api/kronvex.postman_collection.json — Ready-to-Import Postman Collection v2.1
const mkPostmanReq = (name, method, relPath, body = null) => ({
  name,
  event: [
    {
      listen: 'test',
      script: {
        type: 'text/javascript',
        exec: [
          'pm.test("HTTP 200 OK", () => pm.response.to.have.status(200));',
          'pm.test("Envelope ok=true & tier=1", () => { const j = pm.response.json(); pm.expect(j.ok).to.eql(true); pm.expect(j.tier).to.eql(1); });',
        ],
      },
    },
  ],
  request: {
    method,
    header: body ? [{ key: 'Content-Type', value: 'application/json' }] : [{ key: 'Accept', value: 'application/json' }],
    url: `{{baseUrl}}${relPath}`,
    ...(body ? { body: { mode: 'raw', raw: JSON.stringify(body, null, 2) } } : {}),
  },
});

const postmanCollection = {
  info: {
    name: 'KRONVEX Official Public REST API v1',
    description: 'Zero-auth Tier-1 REST API for kronvex.org (Apps, Local WebGPU AI Models, SKILL.md Workflows, Top 21 Research + BibTeX, Playbook & Batch Runner).',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  },
  variable: [{ key: 'baseUrl', value: 'https://api.kronvex.org', type: 'string' }],
  item: [
    mkPostmanReq('GET Health', 'GET', '/v1/health'),
    mkPostmanReq('GET Unified Search (webgpu)', 'GET', '/v1/search?q=webgpu&limit=5&fields=type,id,title,url'),
    mkPostmanReq('GET Apps Catalog', 'GET', '/v1/apps'),
    mkPostmanReq('GET Open-Source GitHub Projects (11)', 'GET', '/v1/projects'),
    mkPostmanReq('GET Published KRONVEX Blog Dispatches', 'GET', '/v1/blog'),
    mkPostmanReq('GET Global Markets Snapshot (82 Assets)', 'GET', '/v1/markets?group=ai'),
    mkPostmanReq('GET Market Quote (NVDA)', 'GET', '/v1/markets/NVDA?bars=30'),
    mkPostmanReq('GET FX Converter (100 USD -> MAD)', 'GET', '/v1/markets/fx?amount=100&from=USD&to=MAD'),
    mkPostmanReq('GET Ad-Free Financial News Wire', 'GET', '/v1/markets/news?limit=5'),
    mkPostmanReq('GET Local AI Models', 'GET', '/v1/models'),
    mkPostmanReq('GET Model Hardware Fit (16GB RAM)', 'GET', '/v1/models/recommend?ramGb=16'),
    mkPostmanReq('GET Official AI Agent Skills (12)', 'GET', '/v1/skills'),
    mkPostmanReq('GET Top 21 Research Papers', 'GET', '/v1/research?limit=5'),
    mkPostmanReq('GET Paper #1 BibTeX', 'GET', '/v1/research/1/bibtex'),
    mkPostmanReq('GET Top 21 GitHub Radar', 'GET', '/v1/top21?board=github&limit=5'),
    mkPostmanReq('GET Services', 'GET', '/v1/services'),
    mkPostmanReq('GET Verified Case Studies', 'GET', '/v1/work'),
    mkPostmanReq('GET Playbook & Glossary', 'GET', '/v1/playbook?q=mcp'),
    mkPostmanReq('POST Batch Multi-Call', 'POST', '/v1/batch', {
      calls: [
        { id: 'models', path: '/v1/models/recommend?ramGb=16' },
        { id: 'paper1', path: '/v1/research/1/bibtex' },
      ],
    }),
  ],
};
fs.writeFileSync(path.join(apiDir, 'kronvex.postman_collection.json'), JSON.stringify(postmanCollection, null, 2), 'utf-8');

// 8. /api/kronvex.api-anything.json — Authentic api-anything Tier-1 Site Spec
const apiAnythingSpec = {
  name: 'kronvex',
  displayName: 'KRONVEX Platform',
  baseUrl: 'https://api.kronvex.org',
  openapiUrl: 'https://kronvex.org/openapi.json',
  mcpUrl: 'https://mcp.kronvex.org/mcp',
  description: 'Official KRONVEX Tier-1 plain-HTTP read operations for cross-platform apps, local WebGPU AI models, SKILL.md workflows, Top 21 research papers + BibTeX, and engineering case studies.',
  operations: [
    {
      name: 'search',
      description: 'Search across KRONVEX apps, models, skills, papers, services & work.',
      request: { method: 'GET', url: 'https://api.kronvex.org/v1/search?q={q}&category={category}&limit={limit}' },
      params: [
        { name: 'q', type: 'string', required: true, example: 'webgpu' },
        { name: 'category', type: 'string', required: false, example: 'all' },
        { name: 'limit', type: 'number', required: false, example: 5 },
      ],
      readOnly: true,
      minTier: 1,
    },
    {
      name: 'recommendModels',
      description: 'Recommend local WebGPU/GGUF AI models fitting a host RAM size in GB.',
      request: { method: 'GET', url: 'https://api.kronvex.org/v1/models/recommend?ramGb={ramGb}' },
      params: [{ name: 'ramGb', type: 'number', required: false, example: 16 }],
      readOnly: true,
      minTier: 1,
    },
    {
      name: 'getPaperBibtex',
      description: 'Fetch verified BibTeX citation for a Top 21 frontier AI research paper.',
      request: { method: 'GET', url: 'https://api.kronvex.org/v1/research/{id}/bibtex' },
      params: [{ name: 'id', type: 'string', required: true, example: '1' }],
      readOnly: true,
      minTier: 1,
    },
    {
      name: 'listProjects',
      description: 'List all 11 open-source KRONVEX GitHub projects, AI Academy & Golden Templates with direct .ZIP URLs.',
      request: { method: 'GET', url: 'https://api.kronvex.org/v1/projects?category={category}' },
      params: [{ name: 'category', type: 'string', required: false, example: 'Golden Template' }],
      readOnly: true,
      minTier: 1,
    },
    {
      name: 'listBlog',
      description: 'List published KRONVEX Blog dispatches with daily schedule metadata and RSS link.',
      request: { method: 'GET', url: 'https://api.kronvex.org/v1/blog?category={category}' },
      params: [{ name: 'category', type: 'string', required: false, example: 'languages' }],
      readOnly: true,
      minTier: 1,
    },
    {
      name: 'getMarkets',
      description: 'Fetch 82 global market assets (equities, indices, sectors, crypto, FX, commodities) + Fear & Greed sentiment.',
      request: { method: 'GET', url: 'https://api.kronvex.org/v1/markets?group={group}&limit={limit}' },
      params: [
        { name: 'group', type: 'string', required: false, example: 'ai' },
        { name: 'limit', type: 'number', required: false, example: 10 },
      ],
      readOnly: true,
      minTier: 1,
    },
    {
      name: 'convertFx',
      description: 'Convert between 17 live global currencies including USD, EUR, MAD, GBP, JPY, AED, and SAR.',
      request: { method: 'GET', url: 'https://api.kronvex.org/v1/markets/fx?amount={amount}&from={from}&to={to}' },
      params: [
        { name: 'amount', type: 'number', required: false, example: 100 },
        { name: 'from', type: 'string', required: false, example: 'USD' },
        { name: 'to', type: 'string', required: false, example: 'MAD' },
      ],
      readOnly: true,
      minTier: 1,
    },
    {
      name: 'getTop21',
      description: 'Fetch live 6-hour synced GitHub or Hugging Face Top 21 leaderboards.',
      request: { method: 'GET', url: 'https://api.kronvex.org/v1/top21?board={board}&limit={limit}' },
      params: [
        { name: 'board', type: 'string', required: false, example: 'github' },
        { name: 'limit', type: 'number', required: false, example: 10 },
      ],
      readOnly: true,
      minTier: 1,
    },
  ],
};
fs.writeFileSync(path.join(apiDir, 'kronvex.api-anything.json'), JSON.stringify(apiAnythingSpec, null, 2), 'utf-8');

// 9. Build-time metadata for McpPage.tsx, CliPage.tsx, ApiDocsPage.tsx
let marketsCount = 82;
const marketsJsonPath = path.join(apiDir, 'markets.json');
if (fs.existsSync(marketsJsonPath)) {
  try {
    marketsCount = JSON.parse(fs.readFileSync(marketsJsonPath, 'utf-8')).count || 82;
  } catch {
    marketsCount = 82;
  }
}

fs.writeFileSync(
  path.join(root, 'src/data/mcp-meta.json'),
  JSON.stringify(
    {
      version: mcpManifest.version,
      cliVersion: '2.2.0',
      cliCapabilities: 36,
      generatedAt,
      stdioSha256,
      stdioBytes,
      cliSha256,
      cliBytes,
      apiEndpointsCount: Object.keys(openapiSpec.paths).length,
      counts: {
        apps: catalogPayload.apps.length,
        projects: catalogPayload.projects.length,
        models: catalogPayload.models.length,
        skills: catalogPayload.skills.length,
        blog: blogPayload.count,
        markets: marketsCount,
        papers: researchPayload.count,
        services: catalogPayload.services.length,
        caseStudies: catalogPayload.caseStudies.length,
      },
    },
    null,
    2
  ),
  'utf-8'
);

console.log(
  `[MCP-API] Generated /api/*.json, /openapi.json (${Object.keys(openapiSpec.paths).length} REST paths), Postman collection, api-anything spec & /.well-known/mcp.json.`
);
