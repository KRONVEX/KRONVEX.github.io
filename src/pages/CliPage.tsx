import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  Layers,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import { ScrollReveal, ScrollScrubText } from '../components/KineticScrollText';
import mcpMeta from '../data/mcp-meta.json';

type InstallTab = 'windows' | 'unix' | 'direct' | 'agent';
type DemoTab = 'repl' | 'blog' | 'projects' | 'skills' | 'audit' | 'scan' | 'chess' | 'bench' | 'search' | 'mcp';

const INSTALL_SNIPPETS: Record<InstallTab, { label: string; shell: string; cmd: string; note: string }> = {
  windows: {
    label: 'Windows (PowerShell)',
    shell: 'PowerShell',
    cmd: 'irm https://kronvex.org/cli/install.ps1 | iex',
    note: 'Installs `kronvex` and `kvx` into %USERPROFILE%\\.kronvex\\bin, updates User PATH, and prints SHA-256.',
  },
  unix: {
    label: 'macOS / Linux',
    shell: 'Bash / Zsh',
    cmd: 'curl -fsSL https://kronvex.org/cli/install.sh | sh',
    note: 'Installs executable `kronvex` and `kvx` symlinks into ~/.kronvex/bin. Requires Node.js >= 18.',
  },
  direct: {
    label: 'Zero-Install (Node)',
    shell: 'Any OS',
    cmd: 'curl -fsSLO https://kronvex.org/cli/kronvex.mjs && node kronvex.mjs doctor',
    note: 'Single zero-dependency ES module. Runs offline from ~/.kronvex/cache after first sync.',
  },
  agent: {
    label: 'AI Agent Skill',
    shell: 'SKILL.md',
    cmd: 'curl -fsSLO https://kronvex.org/cli/SKILL.md',
    note: 'Drop into .gemini/skills/, .claude/skills/, or .cursor/rules/ so agents operate kronvex with --json.',
  },
};

const TERMINAL_DEMOS: Record<DemoTab, { label: string; command: string; output: string }> = {
  repl: {
    label: 'Interactive REPL',
    command: 'kronvex',
    output: ` ◥◣◢████████◣◢◤    ██░░░██░ ██████░  ░█████░  ██░░░░██░ ██░░░░██░ ███████░ ██░░░██░
 ██▀        ▀██    ██░░██░░ ██░░░██░ ██░░░██░ ███░░░██░ ██░░░░██░ ██░░░░░░ ░██░██░░
██  ◈█    █◈  ██   █████░░░ ██████░░ ██░░░██░ ████░░██░ ██░░░░██░ █████░░░ ░░███░░░
██     ▼▼     ██   ██░░██░░ ██░░██░░ ██░░░██░ ██░██░██░ ░██░░██░░ ██░░░░░░ ░░███░░░
██    ◢◆◆◣    ██   ██░░░██░ ██░░░██░ ██░░░██░ ██░░████░ ░░████░░░ ██░░░░░░ ░██░██░░
 ◥██▄      ▄██◤    ██░░░██░ ██░░░██░ ░█████░░ ██░░░███░ ░░░██░░░░ ███████░ ██░░░██░
   ◥████████◤      ░░░░░░░░ ░░░░░░░░  ░░░░░░  ░░░░░░░░░ ░░░░░░░░░ ░░░░░░░░ ░░░░░░░░

  ◈ KRONVEX · Cross-Platform Apps · Market Intelligence · Mission-Critical AI

  Tips for getting started:
  1. Run markets, blog, projects, skills, doctor, or search "webgpu" to inspect KRONVEX live.
  2. Pass --json or toggle /json for deterministic AI-agent output.
  3. Type /help for all 36 tools · /crest for Cyber-Owl Hex emblem · /theme for palettes.

  ╭──────────────────────────────────────────────────────────────────────────╮
  │ ● 36 Capabilities · Markets · Blog · 12 Skills · 11 Projects · 0 Deps    │
  ╰──────────────────────────────────────────────────────────────────────────╯
  ~/projects (kronvex v2.2.0)  ·  mcp.kronvex.org/mcp (read-only)  ·  theme:kronvex
  ❯ `,
  },
  blog: {
    label: 'blog (daily)',
    command: 'kronvex blog',
    output: `  ╭──────────────────────────────────────────────────────────────────────────╮
  │ ◈ KRONVEX Blog  Parent-Company Dispatches (published / 24 scheduled)    │
  ╰──────────────────────────────────────────────────────────────────────────╯

  #   DATE        CATEGORY               TITLE
  1   2026-12-22  KRONVEX & Ecosystem    Welcome to KRONVEX: Building an Open...
  2   2026-12-22  Programming Languages  Python 3.15 & Free-Threaded Execution...
  3   2026-12-22  Science & Math         The Physics of Silicon: Transistors...

  ◈ Read any issue: kronvex blog read 1  ·  RSS: https://kronvex.org/rss.xml`,
  },
  projects: {
    label: 'projects (11)',
    command: 'kronvex projects',
    output: `  ╭──────────────────────────────────────────────────────────────────────────╮
  │ ◈ Open-Source Projects  github.com/KRONVEX · 11 repos                   │
  ╰──────────────────────────────────────────────────────────────────────────╯

  REPO                       CATEGORY         LICENSE     STACK
  kronvex-ai-for-beginners   AI Academy       Apache-2.0  React 19, TypeScript, Python 3.15
  kronvex-template-ai        Golden Template  MIT         TypeScript, MCP, AI Eval Harness
  kronvex-template-saas      Golden Template  MIT         TypeScript, SaaS Core, PostgreSQL
  kronvex-template-web       Golden Template  MIT         React, Vite, TypeScript
  kronvex-template-desktop   Golden Template  MIT         Rust, Tauri, TypeScript
  kronvex-template-mobile    Golden Template  MIT         Expo, React Native, TypeScript
  kronvex-template-cloud     Golden Template  MIT         Docker, Kubernetes, Terraform
  kronvex-template-ui        Golden Template  MIT         Design Tokens, WCAG 2.2, CSS
  kronvex-mcp / cli / api    Core Tool        MIT         MCP, Node.js 0-Deps, OpenAPI 3.1`,
  },
  skills: {
    label: 'skills (12)',
    command: 'kronvex skills',
    output: `  ╭──────────────────────────────────────────────────────────────────────────╮
  │ ◈ Official Agent Skills  12 Published KRONVEX SKILL.md .ZIP Packages    │
  ╰──────────────────────────────────────────────────────────────────────────╯

  SLUG                          CATEGORY             PACKAGE
  nexus-mcp-engine              Mission-Critical AI  34.2 KB (full .zip)
  zeroburn-token-optimizer      Mission-Critical AI  47.8 KB (full .zip)
  ironwall-advanced-security    Security & DevOps    230.4 KB (full .zip)
  optixzero-design-engine       Cross-Platform       56.9 KB (full .zip)
  forgecore-engineering-engine  Engineering          88.5 KB (full .zip)
  + 7 more skills (infrapulse, rankpulse, truevoice, synapse, docforge, cleancraft, careerpilot)`,
  },
  audit: {
    label: 'audit <url>',
    command: 'kronvex audit https://kronvex.org',
    output: `  ╭──────────────────────────────────────────────────────────────────────────╮
  │ ◈ Live Security & SEO/GEO Audit  https://kronvex.org (Grade A+ · 100/100)│
  ╰──────────────────────────────────────────────────────────────────────────╯

    Security Headers Score   100 / 100  (HSTS, CSP, X-Frame, Referrer, Permissions)
    SEO & GEO/AI Score       100 / 100  (Title, Canonical, JSON-LD, robots.txt, llms.txt)`,
  },
  scan: {
    label: 'scan (secrets)',
    command: 'kronvex scan .',
    output: `  ╭──────────────────────────────────────────────────────────────────────────╮
  │ ◈ Secret Leak Scanner  Scanned 64 files in project (CLEAN · 0 LEAKS)     │
  ╰──────────────────────────────────────────────────────────────────────────╯

  ✓ Zero leaked API keys, tokens, or private keys detected.`,
  },
  chess: {
    label: 'chess (AI)',
    command: 'kronvex chess --move e2e4',
    output: `  ╭──────────────────────────────────────────────────────────────────────────╮
  │ ◈ Neural Chess  You: e2e4 · AI: d7d5 (depth 2)                           │
  ╰──────────────────────────────────────────────────────────────────────────╯

     a  b  c  d  e  f  g  h
  8  ♜  ♞  ♝  ♛  ♚  ♝  ♞  ♜  8
  7  ♟  ♟  ♟     ♟  ♟  ♟  ♟  7
  5           ♟              5
  4              ♙           4
  2  ♙  ♙  ♙  ♙     ♙  ♙  ♙  2
  1  ♖  ♘  ♗  ♕  ♔  ♗  ♘  ♖  1`,
  },
  bench: {
    label: 'bench (AI Tier)',
    command: 'kronvex bench',
    output: `  ╭──────────────────────────────────────────────────────────────────────────╮
  │ ◈ Local Compute Benchmark  Readiness Tier: S (Workstation AI)            │
  ╰──────────────────────────────────────────────────────────────────────────╯

    SHA-256 Throughput       1,240 MB/s
    CPU Sieve (250k)         4.2 ms (22,044 primes)
    Recommended Local LLM    14B - 32B Q4_K_M`,
  },
  search: {
    label: 'search --json',
    command: 'kronvex search "webgpu" --json',
    output: `{
  "query": "webgpu",
  "category": "all",
  "totalMatches": 3,
  "latencyMs": 42,
  "source": "remote-mcp",
  "results": [
    {
      "type": "model",
      "id": "kronvex-nano-135m",
      "title": "Kronvex Nano-135M (Browser Ready)",
      "url": "https://kronvex.org/models"
    }
  ]
}`,
  },
  mcp: {
    label: 'mcp config',
    command: 'kronvex mcp config antigravity',
    output: `◈ MCP Config  Generated HTTP setup for antigravity (https://mcp.kronvex.org/mcp)

{
  "mcpServers": {
    "kronvex": {
      "type": "http",
      "url": "https://mcp.kronvex.org/mcp"
    }
  }
}`,
  },
};

const COMMAND_GROUPS = [
  { cmd: 'kronvex', mode: 'REPL', desc: 'Launch Cyber-Owl Hex-Core interactive REPL with persistent history, Tab autocomplete & /json toggle' },
  { cmd: 'kronvex doctor', mode: 'Platform', desc: 'Probe live latency of kronvex.org & mcp.kronvex.org/mcp + host CPU/RAM diagnostics' },
  { cmd: 'kronvex search "<q>"', mode: 'MCP', desc: 'Live fuzzy search via Remote Code-Mode MCP across apps, projects, blog, models, skills & papers' },
  { cmd: 'kronvex blog [list|read <slug|#>]', mode: 'Blog', desc: 'Read published KRONVEX Blog dispatches (AI, Languages, Science & Projects) with --json support' },
  { cmd: 'kronvex projects [list|templates|info]', mode: 'GitHub', desc: 'Inspect all 11 open-source KRONVEX GitHub repos, AI Academy & 7 Golden Templates with .ZIP links' },
  { cmd: 'kronvex apps / models / skills', mode: 'Catalog', desc: 'Inspect signed apps, match local AI models to host RAM (`models recommend`), and install all 12 official `SKILL.md` packs' },
  { cmd: 'kronvex research / top21', mode: 'Intel', desc: 'Query Top 21 frontier arXiv papers (+ BibTeX export) and live 6h GitHub & Hugging Face radar' },
  { cmd: 'kronvex mcp [discover|tools|call|config]', mode: 'MCP', desc: 'Inspect mcp.kronvex.org/mcp, invoke Code-Mode tools, and generate configs for 8 coding agents' },
  { cmd: 'kronvex chat [prompt]', mode: 'Local AI', desc: 'Stream private local AI chat via Ollama (127.0.0.1:11434) with automatic model detection' },
  { cmd: 'kronvex playbook [term]', mode: 'Knowledge', desc: 'Read KRONVEX 6 engineering laws & search the 16-term AI/MCP/WebGPU/GEO glossary' },
  { cmd: 'kronvex bench', mode: 'Local AI', desc: 'Benchmark host SHA-256 MB/s, CPU prime sieve & JSON speed to compute Local-AI Readiness Tier (S/A/B/C)' },
  { cmd: 'kronvex scan [dir]', mode: 'Security', desc: 'Recursive zero-dep repository secret & API-key leak scanner (CI/pre-push gate with redacted matches)' },
  { cmd: 'kronvex audit <url>', mode: 'Sec + SEO', desc: 'Live Security Headers (HSTS/CSP/XFO) + SEO/GEO/AEO (JSON-LD, robots.txt, llms.txt) score out of 100' },
  { cmd: 'kronvex hash <file> --verify <hex>', mode: 'Security', desc: 'Streaming SHA-256 / SHA-512 cryptographic integrity verification for binaries & releases' },
  { cmd: 'kronvex tree [dir]', mode: 'Codebase', desc: 'Color-coded project topology tree with automatic language breakdown and Lines-of-Code counter' },
  { cmd: 'kronvex chess [--move e2e4]', mode: 'Arcade', desc: 'Play Alpha-Beta Neural Chess on a TrueColor Unicode board (interactive TTY or `--json` agent mode)' },
  { cmd: 'kronvex quiz [--lang en|fr|ar]', mode: 'Arcade', desc: 'Trilingual Python, JS/TS, LLM, MCP & Security quiz arena right in your terminal' },
  { cmd: 'kronvex defender', mode: 'Arcade', desc: 'Real-time ANSI Orbital Defender arcade game with wave progression & saved local high scores' },
  { cmd: 'kronvex open [page]', mode: 'System', desc: 'Launch any KRONVEX platform page (`mcp`, `work`, `research`, `github`, etc.) in your browser' },
  { cmd: 'kronvex completion [pwsh|bash|zsh]', mode: 'System', desc: 'Generate native OS shell Tab-completion script covering all commands' },
  { cmd: 'kronvex crest / theme [name]', mode: 'Brand', desc: 'Render the Cyber-Owl Hex-Core emblem or switch 4 Owl brand themes (kronvex, medallion, ruby, sentinel)' },
  { cmd: 'kronvex skill-md / cache / update', mode: 'Agent', desc: 'Export agent SKILL.md, manage local ~/.kronvex/cache, or self-update with SHA-256 verification' },
];

export function CliPage() {
  const [installTab, setInstallTab] = useState<InstallTab>('windows');
  const [demoTab, setDemoTab] = useState<DemoTab>('repl');
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [copiedSha, setCopiedSha] = useState(false);

  const activeInstall = INSTALL_SNIPPETS[installTab];
  const activeDemo = TERMINAL_DEMOS[demoTab];

  const copyText = (text: string, which: 'cmd' | 'sha') => {
    navigator.clipboard?.writeText(text).catch(() => {});
    if (which === 'cmd') {
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 1800);
    } else {
      setCopiedSha(true);
      window.setTimeout(() => setCopiedSha(false), 1800);
    }
  };

  return (
    <div className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-14 space-y-20">
      {/* Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
        <div className="lg:col-span-8 space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold tracking-wider text-emerald-700 dark:text-emerald-300 uppercase">
            <Terminal className="w-4 h-4" /> KRONVEX OFFICIAL TERMINAL CLI · KRONVEX / KVX v{mcpMeta.cliVersion ?? mcpMeta.version}
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-5xl text-black dark:text-white leading-[1.08] tracking-tight">
            One Terminal Interface for{' '}
            <span className="font-editorial italic font-normal text-sky-700 dark:text-emerald-300">
              Humans &amp; AI Agents.
            </span>
          </h1>
          <p className="text-base sm:text-lg text-slate-900 dark:text-slate-100 leading-relaxed max-w-3xl">
            Operate the entire KRONVEX platform straight from your shell: branded stateful REPL with tab completion,
            deterministic <code>--json</code> and <code>--output-format stream-json</code> agent protocols, live{' '}
            <strong>mcp.kronvex.org/mcp</strong> client, local RAM-aware AI model recommender, 1-command{' '}
            <code>SKILL.md</code> installer, and BibTeX exporter—all in <strong>0 dependencies</strong>.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="/cli/kronvex.mjs"
              download="kronvex.mjs"
              className="px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition"
            >
              <Download className="w-4 h-4" /> Download kronvex.mjs (0 deps)
            </a>
            <a
              href="/cli/SKILL.md"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-full border border-slate-300 dark:border-white/20 hover:border-sky-500 dark:hover:border-emerald-400 text-sm font-bold text-black dark:text-white inline-flex items-center gap-2 transition"
            >
              <BookOpen className="w-4 h-4" /> Agent SKILL.md <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Metrics Strip */}
        <div className="lg:col-span-4 grid grid-cols-2 gap-4 border-t lg:border-t-0 lg:border-s border-slate-300/70 dark:border-white/15 pt-6 lg:pt-0 lg:ps-8">
          <div>
            <div className="font-brand text-2xl sm:text-3xl font-bold text-emerald-700 dark:text-emerald-300">0 Deps</div>
            <div className="font-mono text-[11px] text-slate-700 dark:text-slate-300 mt-1">
              Pure Node.js &gt;=18 · ~55ms Boot
            </div>
          </div>
          <div>
            <div className="font-brand text-2xl sm:text-3xl font-bold text-black dark:text-white">3 Modes</div>
            <div className="font-mono text-[11px] text-slate-700 dark:text-slate-300 mt-1">
              REPL · --json · stream-json
            </div>
          </div>
          <div>
            <div className="font-brand text-2xl sm:text-3xl font-bold text-black dark:text-white">Live MCP</div>
            <div className="font-mono text-[11px] text-slate-700 dark:text-slate-300 mt-1">
              Native mcp.kronvex.org Client
            </div>
          </div>
          <div>
            <div className="font-brand text-2xl sm:text-3xl font-bold text-black dark:text-white">
              {mcpMeta.cliCapabilities ?? 35} Tools
            </div>
            <div className="font-mono text-[11px] text-slate-700 dark:text-slate-300 mt-1">
              Blog · 12 Skills · 11 Repos · MCP
            </div>
          </div>
        </div>
      </section>

      {/* 1-Line Installers — Open Editorial */}
      <ScrollReveal>
        <section className="border-t border-slate-300/70 dark:border-white/15 pt-14 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-white/10 pb-5">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" /> 1-Command Installation
              </div>
              <h2 className="font-display font-bold text-2xl text-black dark:text-white mt-1">
                Install `kronvex` &amp; `kvx` Globally
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(Object.keys(INSTALL_SNIPPETS) as InstallTab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setInstallTab(tab)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-bold border transition ${
                    installTab === tab
                      ? 'bg-emerald-500 text-slate-950 border-emerald-500'
                      : 'border-slate-300 dark:border-white/20 text-slate-800 dark:text-slate-200 hover:border-emerald-500'
                  }`}
                >
                  {INSTALL_SNIPPETS[tab].label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-y border-slate-300/70 dark:border-white/15 py-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-slate-700 dark:text-slate-300">
              <span className="font-bold">{activeInstall.shell}</span>
              <button
                type="button"
                onClick={() => copyText(activeInstall.cmd, 'cmd')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-slate-300 dark:border-white/20 hover:border-emerald-500 text-black dark:text-white transition"
              >
                {copiedCmd ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedCmd ? 'Copied' : 'Copy Command'}
              </button>
            </div>
            <pre dir="ltr" className="text-xs sm:text-sm font-mono overflow-x-auto text-emerald-700 dark:text-emerald-300 font-semibold">
              <code>$ {activeInstall.cmd}</code>
            </pre>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">{activeInstall.note}</p>

          {mcpMeta.cliSha256 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-300/60 dark:border-white/10 text-xs font-mono">
              <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 overflow-x-auto">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="font-bold">kronvex.mjs SHA-256:</span>
                <span className="text-slate-600 dark:text-slate-400">{mcpMeta.cliSha256}</span>
              </div>
              <button
                type="button"
                onClick={() => copyText(mcpMeta.cliSha256 ?? '', 'sha')}
                className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-300 hover:underline shrink-0"
              >
                {copiedSha ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedSha ? 'Copied' : 'Copy SHA-256'}
              </button>
            </div>
          )}
        </section>
      </ScrollReveal>

      {/* Interactive Terminal Preview — Open Editorial */}
      <ScrollReveal>
        <section className="border-t border-slate-300/70 dark:border-white/15 pt-14 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Live Output Preview
              </div>
              <h2 className="font-display font-bold text-2xl text-black dark:text-white mt-1">
                ReplSkin UI &amp; Agent JSON Protocols
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(Object.keys(TERMINAL_DEMOS) as DemoTab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setDemoTab(tab)}
                  className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold border transition ${
                    demoTab === tab
                      ? 'bg-slate-950 dark:bg-white text-white dark:text-slate-950 border-slate-950 dark:border-white'
                      : 'border-slate-300 dark:border-white/20 text-slate-800 dark:text-slate-200 hover:border-sky-500'
                  }`}
                >
                  {TERMINAL_DEMOS[tab].label}
                </button>
              ))}
            </div>
          </div>

          <div dir="ltr" className="border-y border-slate-300/70 dark:border-white/15 py-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-300/60 dark:border-white/10 font-mono text-xs">
              <div className="inline-flex items-center gap-2 text-slate-800 dark:text-slate-200 font-semibold">
                <Terminal className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>kronvex — {activeDemo.command}</span>
              </div>
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                UTF-8 · ANSI · Zero Deps
              </span>
            </div>
            <div className="overflow-x-auto">
              <pre className="text-xs sm:text-[13px] font-mono leading-relaxed text-slate-950 dark:bg-gradient-to-r dark:from-[#00D4FF] dark:via-[#22E53A] dark:to-[#FF2E4C] dark:bg-clip-text dark:text-transparent">
                <code>{`$ ${activeDemo.command}\n\n${activeDemo.output}`}</code>
              </pre>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Command Reference — Open Hairline Grid */}
      <ScrollReveal>
        <section className="border-t border-slate-300/70 dark:border-white/15 pt-14 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" /> Complete Command Surface
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-black dark:text-white mt-1">
                {mcpMeta.cliCapabilities ?? 35} Self-Describing Terminal Capabilities
              </h2>
            </div>
            <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
              Global flags: <code>--json</code> · <code>--output-format stream-json</code> · <code>--no-cache</code>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-7">
            {COMMAND_GROUPS.map((item) => (
              <div
                key={item.cmd}
                className="pt-5 border-t border-slate-300/80 dark:border-white/15 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-3">
                  <code className="font-mono text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-300">
                    {item.cmd}
                  </code>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300 shrink-0">
                    {item.mode}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* Bottom CTA */}
      <section className="border-t border-slate-300/70 dark:border-white/15 pt-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <ScrollScrubText
            as="h2"
            text="Pair the KRONVEX CLI with our live Code-Mode MCP Gateway."
            className="font-display font-bold text-2xl sm:text-3xl text-black dark:text-white"
          />
          <p className="text-sm text-slate-800 dark:text-slate-200">
            Run <code>kronvex mcp config antigravity</code> to wire <code>https://mcp.kronvex.org/mcp</code> in 1
            second.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/mcp"
            className="px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2 transition"
          >
            Open MCP Hub <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </Link>
          <Link
            to="/work"
            className="px-5 py-3 rounded-full border border-slate-300 dark:border-white/20 text-black dark:text-white font-bold text-sm inline-flex items-center gap-2 hover:border-sky-500 transition"
          >
            <Layers className="w-4 h-4" /> View Case Studies
          </Link>
        </div>
      </section>
    </div>
  );
}
