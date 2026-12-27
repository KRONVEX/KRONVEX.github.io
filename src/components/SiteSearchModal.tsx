import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Cpu,
  FileText,
  FolderGit2,
  Layers,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  KRONVEX_APPS,
  KRONVEX_GITHUB_PROJECTS,
  KRONVEX_MODELS,
  KRONVEX_SKILLS,
} from '../data/catalog';
import { getPublishedBlogPosts } from '../data/blog';
import { LANDMARK_RESEARCH_PAPERS } from '../data/researchPapers';

type SearchCategory = 'all' | 'blog' | 'skills' | 'apps' | 'models' | 'research' | 'pages';

interface SearchEntry {
  id: string;
  category: Exclude<SearchCategory, 'all'>;
  badge: string;
  title: string;
  subtitle: string;
  to: string;
  keywords: string;
}

interface SiteSearchModalProps {
  open: boolean;
  onClose: () => void;
}

const CORE_PAGES: SearchEntry[] = [
  {
    id: 'page-markets',
    category: 'pages',
    badge: 'Page',
    title: 'KRONVEX Markets — Live Finance Terminal',
    subtitle: 'Stocks, global indices, AI chips, WebSocket crypto, FX/MAD converter, screener & portfolio',
    to: '/markets',
    keywords: 'markets finance stocks crypto bitcoin btc eth nvda s&p 500 cac 40 gold fx mad converter screener portfolio watchlist charts rsi macd',
  },
  {
    id: 'page-blog',
    category: 'pages',
    badge: 'Page',
    title: 'KRONVEX Blog',
    subtitle: 'Engineering dispatches on Python 3.15, Rust, Mojo, Go, AI & open systems',
    to: '/blog',
    keywords: 'blog articles essays news rss dispatches programming languages science',
  },
  {
    id: 'page-skills',
    category: 'pages',
    badge: 'Page',
    title: 'AI Agent Skills (12 Zero-Dep Engines)',
    subtitle: 'Browse and download SHA-256 verified SKILL.md .ZIP packages',
    to: '/skills',
    keywords: 'skills skill.md agent ironwall optixzero zeroburn synapse forgecore zip',
  },
  {
    id: 'page-apps',
    category: 'pages',
    badge: 'Page',
    title: 'Apps & Open-Source GitHub Projects',
    subtitle: 'Signed Windows/Android apps, 7 Golden Templates & KRONVEX AI Academy',
    to: '/apps',
    keywords: 'apps windows android apk exe github templates open source downloads',
  },
  {
    id: 'page-models',
    category: 'pages',
    badge: 'Page',
    title: 'Local WebGPU & GGUF AI Models Studio',
    subtitle: 'Run quantized ONNX AI models locally in your browser with zero tracking',
    to: '/models',
    keywords: 'models webgpu onnx gguf ollama local ai chat studio wasm',
  },
  {
    id: 'page-mcp',
    category: 'pages',
    badge: 'Page',
    title: 'KRONVEX Official MCP Server (Code Mode)',
    subtitle: 'Connect Antigravity, Claude, Cursor & VS Code via Streamable HTTP & stdio',
    to: '/mcp',
    keywords: 'mcp model context protocol nexusmcp code mode lobehub claude cursor vscode',
  },
  {
    id: 'page-cli',
    category: 'pages',
    badge: 'Page',
    title: 'KRONVEX Official Terminal CLI (v2.1.0)',
    subtitle: 'Zero-dependency terminal CLI with --json, stream-json, MCP & SKILL.md installer',
    to: '/cli',
    keywords: 'cli terminal kvx kronvex command line install powershell bash',
  },
  {
    id: 'page-api',
    category: 'pages',
    badge: 'Page',
    title: 'Public REST API v1 & OpenAPI 3.1',
    subtitle: 'Interactive REST API docs, OpenAPI spec, Postman collection & batch endpoint',
    to: '/api-docs',
    keywords: 'api rest openapi postman developers endpoints json swagger',
  },
  {
    id: 'page-services',
    category: 'pages',
    badge: 'Page',
    title: 'Custom Software & AI Services',
    subtitle: 'Architecture Sprints, full cross-platform builds & private RAG/AI systems',
    to: '/services',
    keywords: 'services hire custom software development rag ai enterprise consulting',
  },
  {
    id: 'page-work',
    category: 'pages',
    badge: 'Page',
    title: 'Case Studies & Verified Work',
    subtitle: 'Live architecture proof, Lighthouse 100 engineering & shipped systems',
    to: '/work',
    keywords: 'work case studies portfolio proof builds architecture',
  },
  {
    id: 'page-playbook',
    category: 'pages',
    badge: 'Page',
    title: 'Engineering Playbook & Glossary',
    subtitle: 'Searchable technical laws and glossary for AI-native systems, RAG, MCP & GEO',
    to: '/playbook',
    keywords: 'playbook glossary docs standards engineering laws aeo geo',
  },
  {
    id: 'page-top21',
    category: 'pages',
    badge: 'Page',
    title: 'Top 21 Global Tech & AI Radar',
    subtitle: 'Live 6-hour synced GitHub breakouts, Hugging Face models & landmark papers',
    to: '/top-21',
    keywords: 'top 21 radar github trending hugging face leaderboard',
  },
  {
    id: 'page-research',
    category: 'pages',
    badge: 'Page',
    title: 'Top 21 AI & Tech Research Papers',
    subtitle: 'Landmark arXiv papers with verified BibTeX citations from DeepMind, OpenAI & MIT',
    to: '/research',
    keywords: 'research papers arxiv bibtex deepmind openai anthropic nvidia mit',
  },
  {
    id: 'page-arcade',
    category: 'pages',
    badge: 'Page',
    title: 'KRONVEX Arcade',
    subtitle: 'Trilingual Tech & AI Quiz Arena, Neural Chess & 60fps Orbital Defender',
    to: '/arcade',
    keywords: 'arcade games quiz chess orbital defender interactive',
  },
  {
    id: 'page-constellation',
    category: 'pages',
    badge: 'Page',
    title: 'Ecosystem Constellation',
    subtitle: 'Interactive orbital topology mapping all KRONVEX pillars, tools & models',
    to: '/constellation',
    keywords: 'constellation map topology graph ecosystem',
  },
  {
    id: 'page-enterprise',
    category: 'pages',
    badge: 'Page',
    title: 'Enterprise & Project Scope Builder',
    subtitle: 'Private AI systems, custom cross-platform engineering & interactive scope builder',
    to: '/enterprise',
    keywords: 'enterprise solutions b2b scope builder private ai security',
  },
  {
    id: 'page-vision',
    category: 'pages',
    badge: 'Page',
    title: 'Vision, Privacy & Roadmap',
    subtitle: 'Zero-tracking privacy guarantees, open-source governance & leadership',
    to: '/vision',
    keywords: 'vision about manifesto privacy zero tracking roadmap khalid naami',
  },
  {
    id: 'page-contact',
    category: 'pages',
    badge: 'Page',
    title: 'Contact & Partnerships',
    subtitle: 'Connect with KRONVEX engineering leadership and security disclosures',
    to: '/contact',
    keywords: 'contact email partnerships security disclosure inquiry',
  },
];

const CATEGORY_TABS: { id: SearchCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'blog', label: 'Blog' },
  { id: 'skills', label: 'Skills' },
  { id: 'apps', label: 'Apps & Repos' },
  { id: 'models', label: 'Models' },
  { id: 'research', label: 'Papers' },
  { id: 'pages', label: 'Pages' },
];

function CategoryIcon({ category }: { category: SearchEntry['category'] }) {
  switch (category) {
    case 'blog':
      return <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />;
    case 'skills':
      return <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />;
    case 'apps':
      return <FolderGit2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />;
    case 'models':
      return <Cpu className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />;
    case 'research':
      return <FileText className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />;
    default:
      return <Compass className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />;
  }
}

export function SiteSearchModal({ open, onClose }: SiteSearchModalProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SearchCategory>('all');
  const [activeIdx, setActiveIdx] = useState(0);

  const index = useMemo<SearchEntry[]>(() => {
    const blogEntries: SearchEntry[] = getPublishedBlogPosts().map((p) => ({
      id: `blog-${p.slug}`,
      category: 'blog',
      badge: p.categoryLabel,
      title: p.title,
      subtitle: p.excerpt,
      to: `/blog/${p.slug}`,
      keywords: [p.title, p.subtitle, p.excerpt, p.categoryLabel, ...p.tags].join(' ').toLowerCase(),
    }));

    const skillEntries: SearchEntry[] = KRONVEX_SKILLS.map((s) => ({
      id: `skill-${s.slug}`,
      category: 'skills',
      badge: `Skill · ${s.category}`,
      title: s.name,
      subtitle: s.tagline || s.description,
      to: '/skills',
      keywords: [s.name, s.slug, s.category, s.tagline, s.description, ...(s.tags || [])].join(' ').toLowerCase(),
    }));

    const appEntries: SearchEntry[] = KRONVEX_APPS.map((a) => ({
      id: `app-${a.id}`,
      category: 'apps',
      badge: `App · v${a.version}`,
      title: a.name,
      subtitle: a.tagline,
      to: '/apps',
      keywords: [a.name, a.tagline, a.description, a.pillar, ...a.platforms, ...a.features].join(' ').toLowerCase(),
    }));

    const repoEntries: SearchEntry[] = KRONVEX_GITHUB_PROJECTS.map((g) => ({
      id: `gh-${g.id}`,
      category: 'apps',
      badge: `GitHub · ${g.category}`,
      title: g.name,
      subtitle: g.description,
      to: '/apps?filter=github',
      keywords: [g.name, g.repo, g.category, g.description, ...g.stack].join(' ').toLowerCase(),
    }));

    const modelEntries: SearchEntry[] = KRONVEX_MODELS.map((m) => ({
      id: `model-${m.id}`,
      category: 'models',
      badge: `Model · ${m.parameters}`,
      title: m.name,
      subtitle: m.tagline,
      to: '/models',
      keywords: [m.name, m.family, m.parameters, m.task, m.tagline, m.description].join(' ').toLowerCase(),
    }));

    const paperEntries: SearchEntry[] = LANDMARK_RESEARCH_PAPERS.map((r) => ({
      id: `paper-${r.rank}`,
      category: 'research',
      badge: `Paper #${r.rank} · ${r.lab}`,
      title: r.title,
      subtitle: r.breakthrough,
      to: '/research',
      keywords: [r.title, r.lab, r.labGroup, r.domain, r.breakthrough, r.arxivId, r.authors, r.summary]
        .join(' ')
        .toLowerCase(),
    }));

    return [
      ...blogEntries,
      ...skillEntries,
      ...appEntries,
      ...repoEntries,
      ...modelEntries,
      ...paperEntries,
      ...CORE_PAGES,
    ];
  }, []);

  const results = useMemo(() => {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const pool = category === 'all' ? index : index.filter((item) => item.category === category);

    if (tokens.length === 0) {
      if (category !== 'all') return pool.slice(0, 12);
      // Curated instant quick-picks when query is empty
      const picks: SearchEntry[] = [
        ...index.filter((i) => i.category === 'blog').slice(0, 3),
        ...index.filter((i) => i.category === 'skills').slice(0, 3),
        ...CORE_PAGES.filter((p) => ['page-mcp', 'page-cli', 'page-api', 'page-apps'].includes(p.id)),
      ];
      return picks;
    }

    const scored = pool
      .map((item) => {
        const titleLower = item.title.toLowerCase();
        const hay = `${titleLower} ${item.keywords}`;
        let score = 0;
        for (const tok of tokens) {
          if (!hay.includes(tok)) return null;
          if (titleLower.startsWith(tok)) score += 12;
          else if (titleLower.includes(tok)) score += 7;
          else score += 2;
        }
        return { item, score };
      })
      .filter((x): x is { item: SearchEntry; score: number } => x !== null)
      .sort((a, b) => b.score - a.score);

    return scored.slice(0, 18).map((x) => x.item);
  }, [query, category, index]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, category, open]);

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [open]);

  if (!open) return null;

  const goToResult = (entry: SearchEntry) => {
    onClose();
    setQuery('');
    navigate(entry.to);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[activeIdx]) {
      e.preventDefault();
      goToResult(results[activeIdx]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-950/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Search KRONVEX"
      onClick={onClose}
      onKeyDown={handleKeyDown}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-slate-300/90 dark:border-slate-700/80 bg-white dark:bg-[#0B1120] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search KRONVEX — blog, skills, apps, models, papers, docs..."
            aria-label="Search KRONVEX"
            className="w-full bg-transparent text-sm sm:text-base text-black dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs font-mono px-2 py-1 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Filter Strip */}
        <div className="flex items-center gap-1.5 px-4 py-2.5 overflow-x-auto border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/80 dark:bg-[#070B14]/80">
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold whitespace-nowrap transition ${
                  active
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Results List */}
        <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-800/70">
          {results.length === 0 ? (
            <div className="px-6 py-12 text-center space-y-2">
              <Layers className="w-6 h-6 mx-auto text-slate-400" />
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                No matches for &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Try keywords like <span className="font-mono">Rust</span>, <span className="font-mono">IronWall</span>,{' '}
                <span className="font-mono">WebGPU</span>, <span className="font-mono">MCP</span>, or{' '}
                <span className="font-mono">Python</span>.
              </p>
            </div>
          ) : (
            results.map((entry, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => goToResult(entry)}
                  className={`w-full text-start px-4 py-3 flex items-start justify-between gap-3 transition ${
                    isSelected
                      ? 'bg-sky-500/10 dark:bg-sky-500/15'
                      : 'hover:bg-slate-100/70 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="mt-0.5">
                      <CategoryIcon category={entry.category} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-black dark:text-white truncate">
                          {entry.title}
                        </span>
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {entry.badge}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-1 mt-0.5">
                        {entry.subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 mt-1 transition ${
                      isSelected ? 'text-sky-600 dark:text-sky-400 translate-x-0.5' : 'text-slate-400 opacity-50'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hint */}
        <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#070B14]/80 flex items-center justify-between text-[11px] font-mono text-slate-600 dark:text-slate-400">
          <span>
            {query.trim() ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Quick Picks · Instant Local Search'}
          </span>
          <span className="hidden sm:inline">Ctrl+K / · ↑↓ navigate · Enter open · Esc close</span>
        </div>
      </div>
    </div>
  );
}
