import type { BlogDiagramType } from '../types/blog';

interface DiagramSpec {
  eyebrow: string;
  title: string;
  leftTitle: string;
  leftItems: string[];
  centerTitle: string;
  centerBadge: string;
  centerSub: string;
  rightTitle: string;
  rightItems: string[];
  footerNote: string;
  accent: string;
}

const SPECS: Record<BlogDiagramType, DiagramSpec> = {
  ecosystem: {
    eyebrow: 'SYSTEM TOPOLOGY · KRONVEX PARENT ARCHITECTURE',
    title: 'Three Core Pillars Unified Over One Open Stack',
    leftTitle: 'CLIENT & EDGE',
    leftItems: ['Cross-Platform Apps', 'WebGPU / ONNX Studio', 'kronvex.org (Open Canvas)'],
    centerTitle: 'KRONVEX CORE',
    centerBadge: '25 PUBLIC REPOS',
    centerSub: 'Local-First · Zero Tracking · SHA-256',
    rightTitle: 'AGENT & DATA LAYER',
    rightItems: ['12 Agent Skills (.zip)', 'Code-Mode MCP (-98.4%)', 'REST v1 + CLI v2.1'],
    footerNote: 'Apache-2.0 / MIT · $0 Edge Hosting · Deterministic Contracts',
    accent: '#38bdf8',
  },
  'python-gil': {
    eyebrow: 'RUNTIME EXECUTION · PYTHON 3.15 FREE-THREADED',
    title: 'Legacy Global Interpreter Lock vs. Free-Threaded Parallelism',
    leftTitle: 'LEGACY GIL (3.11)',
    leftItems: ['1 Active Python Thread', 'Lock Contention on CPU', 'Multiprocessing IPC Cost'],
    centerTitle: 'PYTHON 3.15',
    centerBadge: 'PEP 703 / 779',
    centerSub: 'Biased Refcounting + Mimalloc Heaps',
    rightTitle: 'PARALLEL AI WORKLOADS',
    rightItems: ['True Multi-Core Threads', 'Shared Memory Tensors', 'Lower Agent Latency'],
    footerNote: 'Zero-Copy Shared State · Native C/Rust Extension Interop',
    accent: '#10b981',
  },
  'silicon-bandwidth': {
    eyebrow: 'HARDWARE PHYSICS · MEMORY WALL ROOF-LINE',
    title: 'Why HBM Bandwidth Dominates Autoregressive LLM Decoding',
    leftTitle: 'COMPUTE (FLOPS)',
    leftItems: ['Tensor Cores Idle ~85%', 'FP16/FP8 Matrix Units', 'Batch=1 Decode Bound'],
    centerTitle: 'MEMORY BUS',
    centerBadge: 'THE BOTTLENECK',
    centerSub: 'Bytes/Token ≈ Model Size in RAM',
    rightTitle: 'PRACTICAL GAINS',
    rightItems: ['INT4 Quantization (4x)', 'KV-Cache Compression', 'Speculative Decoding'],
    footerNote: 'Tokens/sec ≈ Memory Bandwidth (GB/s) ÷ Active Weights (GB)',
    accent: '#f59e0b',
  },
  'skills-suite': {
    eyebrow: 'AGENT CAPABILITIES · 12 ZERO-DEPENDENCY ENGINES',
    title: 'Progressive Disclosure Architecture Across 12 SKILL.md Bundles',
    leftTitle: 'SECURITY & INFRA',
    leftItems: ['IronWall v4.5 (10 Engines)', 'InfraPulse (SQL/K8s/CI)', 'ForgeCore (TDD Gates)'],
    centerTitle: 'SKILL.MD CORE',
    centerBadge: '0 DEPS · $0 LLM',
    centerSub: 'Deterministic Local CLIs + References',
    rightTitle: 'MEMORY, UX & GEO',
    rightItems: ['SynapseGraph (SQLite)', 'OptixZero + CleanCraft', 'RankPulse + TrueVoice'],
    footerNote: 'Antigravity · Claude Code · Cursor · Gemini CLI · SHA-256 Verified',
    accent: '#818cf8',
  },
  'rust-memory': {
    eyebrow: 'COMPILER GUARANTEES · OWNERSHIP & BORROW CHECKER',
    title: 'Compile-Time Memory Safety Without Garbage Collection Pauses',
    leftTitle: 'SOURCE RULES',
    leftItems: ['Single Owner per Value', '1 Mutable OR N Immutable', 'Explicit Lifetimes'],
    centerTitle: 'BORROW CHECKER',
    centerBadge: 'ZERO RUNTIME COST',
    centerSub: 'Drops Freed Deterministically at Scope Exit',
    rightTitle: 'PRODUCTION OUTCOMES',
    rightItems: ['No Use-After-Free', 'No Data Races', 'Predictable p99 Latency'],
    footerNote: 'Powers Tauri v2 Desktop · Edge Runtimes · High-Speed Parsers',
    accent: '#fb923c',
  },
  'local-ai': {
    eyebrow: 'COMPUTE ECONOMICS · CLOUD API VS. LOCAL WEBGPU',
    title: 'Shifting Inference From Metered Servers to Visitor Hardware',
    leftTitle: 'CLOUD API MODEL',
    leftItems: ['Per-Token Billing', 'Data Leaves Device', 'Network RTT + Quotas'],
    centerTitle: 'WEBGPU / ONNX',
    centerBadge: '0 BYTES SENT',
    centerSub: 'Browser Cache + Quantized Local Weights',
    rightTitle: 'LOCAL-FIRST OUTCOME',
    rightItems: ['$0 Marginal Compute', 'Offline-Capable AI', 'Full User Sovereignty'],
    footerNote: 'SmolLM2 · Qwen2.5 · GGUF / ONNX · Hardware-Adaptive Selection',
    accent: '#10b981',
  },
  'quantization-bits': {
    eyebrow: 'NUMERICAL REPRESENTATION · WEIGHT COMPRESSION',
    title: 'Precision Footprint per 7-Billion Parameter Language Model',
    leftTitle: 'FULL / HALF PRECISION',
    leftItems: ['FP32: ~28.0 GB VRAM', 'FP16 / BF16: ~14.0 GB', 'High Memory Pressure'],
    centerTitle: 'AFFINE QUANTIZE',
    centerBadge: 'Q4_K_M · 4x SMALLER',
    centerSub: 'Block-Wise Scale + Zero-Point Mapping',
    rightTitle: 'EDGE DEPLOYMENT',
    rightItems: ['INT8: ~7.2 GB RAM', 'INT4: ~4.1 GB RAM', 'Runs on Consumer Laptops'],
    footerNote: 'Per-Group Scaling Preserves >98% Downstream Reasoning Accuracy',
    accent: '#a78bfa',
  },
  'mcp-codemode': {
    eyebrow: 'PROTOCOL EFFICIENCY · CLASSIC VS. CODE-MODE MCP',
    title: 'Collapsing 40+ Redundant Tool Schemas Into 2 Focused Entrypoints',
    leftTitle: 'CLASSIC MCP',
    leftItems: ['40–200 Tool Schemas', '~42,000 Prompt Tokens', 'Multi-Turn Round Trips'],
    centerTitle: 'CODE MODE',
    centerBadge: '-98.4% TOKENS',
    centerSub: 'kronvex_search + kronvex_query (~650 tok)',
    rightTitle: 'UNIFIED EDGE WORKER',
    rightItems: ['REST v1 + OpenAPI 3.1', 'Streamable HTTP /mcp', 'UUID Untrusted Sandbox'],
    footerNote: 'Live on mcp.kronvex.org & api.kronvex.org ($0/mo Free Tier)',
    accent: '#38bdf8',
  },
  'mojo-stack': {
    eyebrow: 'HETEROGENEOUS COMPILERS · MLIR & KERNEL FUSION',
    title: 'Bridging High-Level Python Ergonomics and Bare-Metal Hardware',
    leftTitle: 'TWO-WORLD PROBLEM',
    leftItems: ['Python Glue Layer', 'Separate C++ / CUDA', 'Painful Debugging Seam'],
    centerTitle: 'MOJO + MLIR',
    centerBadge: 'SINGLE GRAPH',
    centerSub: 'SIMD Vectorization + Ownership + Zero-Cost',
    rightTitle: 'TARGET SILICON',
    rightItems: ['x86 / ARM AVX/NEON', 'NVIDIA / AMD GPUs', 'Custom AI Accelerators'],
    footerNote: 'Compile-Time Autotuning Eliminates Hand-Rolled CUDA Boilerplate',
    accent: '#f97316',
  },
  'mcp-protocol': {
    eyebrow: 'AGENT INTEROPERABILITY · MODEL CONTEXT PROTOCOL',
    title: 'Standardized JSON-RPC 2.0 Transport With 4-Layer Security',
    leftTitle: 'AI CLIENTS',
    leftItems: ['Antigravity & Claude', 'Cursor & VS Code', 'Custom CLI Agents'],
    centerTitle: 'MCP BOUNDARY',
    centerBadge: 'JSON-RPC 2.0',
    centerSub: 'Origin CSRF + Read-Only + UUID Framing',
    rightTitle: 'VERIFIED CAPABILITIES',
    rightItems: ['Typed Tools & Schemas', 'Structured Resources', 'Auditable Execution'],
    footerNote: 'Dual-Era Spec Support: 2025-03-26 + 2026-07-28 server/discover',
    accent: '#38bdf8',
  },
  'shannon-entropy': {
    eyebrow: 'INFORMATION THEORY · CONTEXT SIGNAL DENSITY',
    title: 'Separating High-Entropy Signal From Structural Boilerplate',
    leftTitle: 'RAW TERMINAL / LOGS',
    leftItems: ['Repeated Stack Frames', 'ANSI Noise & Banners', 'Duplicate JSON Keys'],
    centerTitle: 'SMARTCRUSHER',
    centerBadge: 'H(X) = -Σ p log₂ p',
    centerSub: 'Lossless Structural Dedup + Local CCR Recall',
    rightTitle: 'AGENT CONTEXT WINDOW',
    rightItems: ['Higher Signal Density', 'Stable KV Prompt Cache', 'Lower Billed Output'],
    footerNote: 'Exact Recall via Content Hash Prevents Hallucination or Data Loss',
    accent: '#10b981',
  },
  'golden-templates': {
    eyebrow: 'STANDARDIZED ENGINEERING · 7 GOLDEN BLUEPRINTS',
    title: 'Shared Quality Gates Across Every Target Platform',
    leftTitle: 'APPLICATION CORES',
    leftItems: ['SaaS (Next.js 16)', 'Web (Astro 5 + GEO)', 'Desktop (Tauri v2 Rust)'],
    centerTitle: 'KRONVEX CORE',
    centerBadge: '7 TEMPLATES',
    centerSub: 'Strict TS · CI Gates · WCAG 2.2 · Security',
    rightTitle: 'MOBILE, CLOUD & AI',
    rightItems: ['Mobile (Expo SDK 53)', 'Cloud (Hono 4 · 9-Cloud)', 'AI RAG + 47 UI Parts'],
    footerNote: 'One-Click GitHub Template Generation · Apache-2.0 Licensed',
    accent: '#38bdf8',
  },
  'go-concurrency': {
    eyebrow: 'CONCURRENCY MODEL · GO M:N SCHEDULER',
    title: 'Lightweight Goroutines Multiplexed Over OS Threads',
    leftTitle: 'INCOMING TRAFFIC',
    leftItems: ['100,000+ Open Sockets', '2 KB Initial Stack', 'Fast Context Switching'],
    centerTitle: 'GMP SCHEDULER',
    centerBadge: 'CSP CHANNELS',
    centerSub: 'Work-Stealing Run Queues + Non-Blocking Netpoll',
    rightTitle: 'CLOUD INFRASTRUCTURE',
    rightItems: ['Single Static Binary', 'Sub-ms GC Pauses', 'Docker / K8s Native'],
    footerNote: 'Do Not Communicate by Sharing Memory; Share Memory by Communicating',
    accent: '#06b6d4',
  },
  'hybrid-rag': {
    eyebrow: 'RETRIEVAL ARCHITECTURE · LEXICAL + SEMANTIC + GRAPH',
    title: 'Reciprocal Rank Fusion (RRF) Over BM25, Vectors & SQLite Graph',
    leftTitle: 'PARALLEL RETRIEVERS',
    leftItems: ['FTS5 / BM25 Exact Terms', 'Dense Vector Similarity', 'PageRank Symbol Graph'],
    centerTitle: 'RRF FUSION',
    centerBadge: '1 / (k + rank)',
    centerSub: 'Deterministic Reranking · k = 60 Constant',
    rightTitle: 'GROUNDED CONTEXT',
    rightItems: ['Exact Symbol Citations', 'Zero Hallucinated APIs', 'Sub-10ms Local Query'],
    footerNote: 'Single SQLite WAL File Replaces Fragile Multi-Service Vector Clusters',
    accent: '#818cf8',
  },
  'pqc-lattice': {
    eyebrow: 'POST-QUANTUM CRYPTOGRAPHY · NIST FIPS 203 / 204',
    title: 'Migrating From Factoring & Discrete Logs to Module Lattices',
    leftTitle: 'QUANTUM-VULNERABLE',
    leftItems: ['RSA-2048 (Shor’s Algo)', 'ECDSA / ECDH Curves', 'Harvest-Now-Decrypt-Later'],
    centerTitle: 'HYBRID KEM',
    centerBadge: 'X25519 + ML-KEM',
    centerSub: 'Module-LWE Hard Lattice Problem + ML-DSA',
    rightTitle: 'FUTURE-PROOF TLS',
    rightItems: ['Forward Secrecy Today', 'Quantum-Safe Handshake', 'FIPS 203/204/205 Ready'],
    footerNote: 'Hybrid Key Exchange Guarantees Security If Either Primitive Holds',
    accent: '#a78bfa',
  },
  'ai-academy': {
    eyebrow: 'OPEN CURRICULUM · KRONVEX AI FOR BEGINNERS',
    title: 'Six Engineering Tracks With Zero-Cost Interactive Browser Labs',
    leftTitle: 'FOUNDATIONS & LABS',
    leftItems: ['6 Live Browser Labs', 'Tokenizer & Perceptron', 'Hybrid RAG & VRAM Calc'],
    centerTitle: '24 MODULES',
    centerBadge: 'EN / AR + 6 LANGS',
    centerSub: 'Standalone Python 3.15 + TS + C# + Java',
    rightTitle: 'PRODUCTION SKILLS',
    rightItems: ['Code-Mode MCP Lab', 'Red-Team Firewall Lab', '100% Apache-2.0 Free'],
    footerNote: 'No API Keys Required · Zero Paywalls · Reproducible CI-Tested Labs',
    accent: '#10b981',
  },
  'ts-edge': {
    eyebrow: 'UNIFIED RUNTIME · TYPESCRIPT ACROSS EVERY TIER',
    title: 'One Type Contract From Browser DOM to Cloudflare Edge & CLI',
    leftTitle: 'STATIC CONTRACTS',
    leftItems: ['Shared Domain Types', 'OpenAPI 3.1 Generation', 'Zero-Dep ESM Modules'],
    centerTitle: 'V8 / EDGE ISOLATES',
    centerBadge: '0ms COLD START',
    centerSub: 'React 19 + Node 24 + Cloudflare Workers',
    rightTitle: 'DEPLOYED SURFACES',
    rightItems: ['kronvex.org SPA/SSG', 'api.kronvex.org Edge', 'kronvex.mjs CLI'],
    footerNote: 'Compile-Time Schema Safety Eliminates Frontend/Backend Drift',
    accent: '#38bdf8',
  },
  'security-layers': {
    eyebrow: 'THREAT MODEL 2026 · SUPPLY-CHAIN & AGENT DEFENSE',
    title: 'Blocking Package Hallucinations, Trojan Source & Tool Poisoning',
    leftTitle: 'ATTACK VECTORS',
    leftItems: ['Slopsquatting 404 Pkgs', 'BiDi Trojan Unicode', 'Poisoned MCP Schemas'],
    centerTitle: '4-GATE DEFENSE',
    centerBadge: 'ZERO-TRUST CI',
    centerSub: 'Registry Check + Entropy + Taint + Counterevidence',
    rightTitle: 'VERIFIED ARTIFACTS',
    rightItems: ['Pinned Lockfiles', 'SARIF 2.1 CI Gates', 'Scoped Read-Only MCP'],
    footerNote: 'OWASP Top 10:2025 · LLM/Agentic 2026 · CISA KEV + EPSS Scoring',
    accent: '#f43f5e',
  },
  'signal-noise': {
    eyebrow: 'QUANTITATIVE SYSTEMS · TELEMETRY & NOISE FILTRATION',
    title: 'Distilling Multi-Source Market & Engineering Feeds Into Actionable Signal',
    leftTitle: 'RAW EVENT STREAMS',
    leftItems: ['High-Frequency Ticks', 'Macro & Regime Shifts', 'Outlier Spikes & Drift'],
    centerTitle: 'SIGNAL PIPELINE',
    centerBadge: 'LOW-LATENCY FILTER',
    centerSub: 'Deduplication + Regime Normalization + Bounds',
    rightTitle: 'DECISION OUTPUT',
    rightItems: ['Calibrated Risk Alerts', 'Reproducible Backtests', 'Auditable Audit Trail'],
    footerNote: 'Measure Variance First — Never Trade or Alert on Unfiltered Noise',
    accent: '#10b981',
  },
  'ironwall-deca': {
    eyebrow: 'APPSEC ENGINE · IRONWALL v4.5 DECA-ENGINE',
    title: 'Ten Parallel Zero-Dependency Security Engines With Counterevidence',
    leftTitle: 'LIVE INTEL FEEDS',
    leftItems: ['OSV.dev (270k+ CVEs)', 'CISA KEV + FIRST EPSS', 'OpenSSF Scorecard'],
    centerTitle: 'DECA-ENGINE',
    centerBadge: '10 ENGINES · 0 DEPS',
    centerSub: 'Multi-Line Taint + SkillSpector + Entropy',
    rightTitle: 'DETERMINISTIC OUTPUT',
    rightItems: ['Confirmed vs Ruled-Out', 'Zero False-Positive Fluff', 'Native SARIF 2.1.0'],
    footerNote: 'Pairs With InfraPulse SQL/Docker/K8s Production Readiness Gates',
    accent: '#f43f5e',
  },
  'zig-cpp': {
    eyebrow: 'LOW-LEVEL SYSTEMS · EXPLICIT ALLOCATORS & COMPTIME',
    title: 'Deterministic Memory Layout Without Hidden Control Flow',
    leftTitle: 'HIDDEN OVERHEAD',
    leftItems: ['Implicit Heap Allocs', 'Preprocessor Macros', 'Complex CMake Toolchains'],
    centerTitle: 'ZIG / MODERN C++',
    centerBadge: 'COMPTIME + ARENAS',
    centerSub: 'Explicit Allocator Passing + Zero-Cost Generics',
    rightTitle: 'SYSTEMS SPEED',
    rightItems: ['Cache-Line Friendly', 'Seamless C ABI Interop', 'Tiny Cross-Compiled Bins'],
    footerNote: 'Full Visibility Into Every Allocation and Every Syscall',
    accent: '#f59e0b',
  },
  'zero-gpu-ui': {
    eyebrow: 'OPTICAL ENGINEERING · ZERO-GPU 60FPS INTERFACES',
    title: 'Photorealistic Depth & Spring Physics Without WebGL Bloat',
    leftTitle: 'HEAVY JS STACKS',
    leftItems: ['Three.js / WebGL Shaders', 'Heavy Blur Repaints', '500 KB+ Animation Libs'],
    centerTitle: 'OPTIXZERO',
    centerBadge: '60FPS ANY CPU',
    centerSub: 'Compiled CSS linear() Springs + Fresnel Hairlines',
    rightTitle: 'CLEAN WEB RESULT',
    rightItems: ['0 KB Motion Runtime', '2:1 Dimetric Vector SVG', 'WCAG 2.2 AA/AAA Contrast'],
    footerNote: 'Compositor-Only transform/opacity · Honors prefers-reduced-motion',
    accent: '#38bdf8',
  },
  'open-canvas': {
    eyebrow: 'WEB ARCHITECTURE · KRONVEX.ORG ZERO-SERVER DESIGN',
    title: 'Eliminating Boxed Bloat, Hydration Flashes & Server Costs',
    leftTitle: 'BUILD PIPELINE',
    leftItems: ['Vite + React 19 Split', 'Static HTTP-200 Routes', 'Auto RSS + Sitemap + API'],
    centerTitle: 'OPEN CANVAS',
    centerBadge: '$0/MO · 100/100',
    centerSub: 'Transparent Hairlines + <noscript> Clean SEO',
    rightTitle: 'GLOBAL DELIVERY',
    rightItems: ['GitHub Pages + CF Edge', '0.000 Layout Shift', 'Zero Flash on Refresh'],
    footerNote: 'Paired With .github 6-Hour Automated SVG Telemetry Control Plane',
    accent: '#38bdf8',
  },
  'wasm-sandbox': {
    eyebrow: 'PORTABLE EXECUTION · WEBASSEMBLY & COMPONENT MODEL',
    title: 'Near-Native Polyglot Execution Inside a Linear-Memory Sandbox',
    leftTitle: 'SOURCE LANGUAGES',
    leftItems: ['Rust · C / C++ · Zig', 'Go · Python · AssemblyScript', 'Shared WIT Interfaces'],
    centerTitle: 'WASM SANDBOX',
    centerBadge: 'LINEAR MEMORY',
    centerSub: 'Capability-Based Isolation + Fast AOT/JIT',
    rightTitle: 'UNIVERSAL TARGETS',
    rightItems: ['Any Modern Browser', 'Edge Workers & Plugins', 'Zero-Install Local Tools'],
    footerNote: 'Safe Sandboxed Compute Without Native Binary Platform Lock-In',
    accent: '#818cf8',
  },
};

interface BlogDiagramProps {
  type: BlogDiagramType;
  caption: string;
}

export function BlogDiagram({ type, caption }: BlogDiagramProps) {
  const s = SPECS[type] ?? SPECS.ecosystem;

  return (
    <figure className="my-10 py-6 border-y border-slate-300/80 dark:border-slate-700/80 bg-transparent">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-sky-700 dark:text-sky-400">
          {s.eyebrow}
        </span>
        <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300">
          INLINE VECTOR DIAGRAM · SVG
        </span>
      </div>

      <svg
        viewBox="0 0 960 310"
        role="img"
        aria-label={`${s.title} — ${caption}`}
        className="w-full h-auto text-slate-900 dark:text-slate-100 select-none"
      >
        <title>{s.title}</title>
        <defs>
          <marker
            id={`arrow-${type}`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill={s.accent} />
          </marker>
        </defs>

        {/* Subtle Architectural Grid Lines */}
        <line x1="0" y1="36" x2="960" y2="36" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
        <line x1="0" y1="274" x2="960" y2="274" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />

        {/* Title */}
        <text
          x="0"
          y="22"
          fill="currentColor"
          fontSize="15"
          fontWeight="700"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          {s.title}
        </text>

        {/* Left Column */}
        <rect
          x="4"
          y="64"
          width="268"
          height="184"
          rx="10"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.28"
          strokeWidth="1.25"
        />
        <line x1="4" y1="100" x2="272" y2="100" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
        <text
          x="22"
          y="87"
          fill={s.accent}
          fontSize="11"
          fontWeight="700"
          letterSpacing="1.6"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {s.leftTitle}
        </text>
        {s.leftItems.map((item, idx) => (
          <g key={item} transform={`translate(22, ${128 + idx * 40})`}>
            <circle cx="4" cy="-4" r="3" fill={s.accent} fillOpacity="0.85" />
            <text
              x="16"
              y="0"
              fill="currentColor"
              fontSize="13"
              fontWeight="500"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
            >
              {item}
            </text>
          </g>
        ))}

        {/* Arrow Left -> Center */}
        <line
          x1="276"
          y1="156"
          x2="332"
          y2="156"
          stroke={s.accent}
          strokeWidth="1.8"
          strokeDasharray="4 3"
          markerEnd={`url(#arrow-${type})`}
        />

        {/* Center Core Node */}
        <rect
          x="342"
          y="56"
          width="276"
          height="200"
          rx="12"
          fill={s.accent}
          fillOpacity="0.08"
          stroke={s.accent}
          strokeWidth="1.75"
        />
        <rect
          x="384"
          y="76"
          width="192"
          height="26"
          rx="13"
          fill={s.accent}
          fillOpacity="0.18"
          stroke={s.accent}
          strokeOpacity="0.55"
          strokeWidth="1"
        />
        <text
          x="480"
          y="93"
          textAnchor="middle"
          fill={s.accent}
          fontSize="11"
          fontWeight="700"
          letterSpacing="1.2"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {s.centerBadge}
        </text>
        <text
          x="480"
          y="148"
          textAnchor="middle"
          fill="currentColor"
          fontSize="21"
          fontWeight="800"
          letterSpacing="0.8"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          {s.centerTitle}
        </text>
        <line x1="378" y1="168" x2="582" y2="168" stroke={s.accent} strokeOpacity="0.35" strokeWidth="1" />
        <text
          x="480"
          y="198"
          textAnchor="middle"
          fill="currentColor"
          fillOpacity="0.88"
          fontSize="12.5"
          fontWeight="500"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {s.centerSub}
        </text>

        {/* Arrow Center -> Right */}
        <line
          x1="622"
          y1="156"
          x2="678"
          y2="156"
          stroke={s.accent}
          strokeWidth="1.8"
          strokeDasharray="4 3"
          markerEnd={`url(#arrow-${type})`}
        />

        {/* Right Column */}
        <rect
          x="688"
          y="64"
          width="268"
          height="184"
          rx="10"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.28"
          strokeWidth="1.25"
        />
        <line x1="688" y1="100" x2="956" y2="100" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
        <text
          x="706"
          y="87"
          fill={s.accent}
          fontSize="11"
          fontWeight="700"
          letterSpacing="1.6"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {s.rightTitle}
        </text>
        {s.rightItems.map((item, idx) => (
          <g key={item} transform={`translate(706, ${128 + idx * 40})`}>
            <circle cx="4" cy="-4" r="3" fill={s.accent} fillOpacity="0.85" />
            <text
              x="16"
              y="0"
              fill="currentColor"
              fontSize="13"
              fontWeight="500"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
            >
              {item}
            </text>
          </g>
        ))}

        {/* Footer Note */}
        <text
          x="0"
          y="298"
          fill="currentColor"
          fillOpacity="0.72"
          fontSize="11.5"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {s.footerNote}
        </text>
      </svg>

      <figcaption className="mt-3 text-xs font-mono text-slate-700 dark:text-slate-300">
        {caption}
      </figcaption>
    </figure>
  );
}
