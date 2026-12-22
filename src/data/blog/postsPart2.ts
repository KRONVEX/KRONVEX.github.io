import type { BlogPost } from '../../types/blog';

export const BLOG_POSTS_PART_2: BlogPost[] = [
  {
    slug: 'mathematics-of-quantization-4bit-llms',
    issueNumber: 7,
    title: 'The Math of Quantization: How 4-Bit Numbers Shrink LLMs',
    subtitle: 'Inside affine scaling, block-wise group quantization, and why compressing 32-bit neural weights to 4 bits preserves reasoning quality.',
    excerpt: 'Learn the exact linear algebra behind INT8 and INT4 model quantization: scale factors, zero-points, outlier channels, and RAM savings on consumer laptops.',
    category: 'science',
    categoryLabel: 'Science & Math',
    publishDate: '2026-12-26',
    readingMinutes: 7,
    author: {
      name: 'KRONVEX Systems Research',
      role: 'Applied Mathematics & ML',
      url: 'https://kronvex.org/blog',
    },
    coverImage: '/kronvex-og.png',
    coverAlt: 'Three-dimensional geometric lattice sphere and luminous harmonic wave interference on deep midnight obsidian',
    diagramType: 'quantization-bits',
    diagramCaption: 'Block-wise INT4 quantization reduces a 7B model from ~28 GB (FP32) to ~4.1 GB with minimal accuracy loss.',
    tags: ['Quantization', 'Mathematics', 'GGUF', 'ONNX', 'Science'],
    tldr: [
      'Neural network weights follow concentrated bell-shaped distributions, meaning full 32-bit floating-point precision wastes most of its dynamic range.',
      'Block-wise affine quantization groups 32 to 128 weights under a shared high-precision scale factor, preventing single outlier weights from distorting the whole layer.',
      'Going from FP16 to Q4_K_M shrinks RAM usage by roughly 3.5x–4x while retaining over 98% of benchmark capability.',
    ],
    metrics: [
      { label: 'FP32 (7B Model)', value: '~28.0 GB' },
      { label: 'FP16 (7B Model)', value: '~14.0 GB' },
      { label: 'INT4 Q4_K_M', value: '~4.1 GB' },
      { label: 'Typical Block Size', value: '32–128 Weights' },
    ],
    sections: [
      {
        id: 'affine-quantization-formula',
        heading: 'Mapping Real Numbers Onto 16 Discrete Levels',
        paragraphs: [
          'A 4-bit signed integer can represent only 16 distinct values (-8 through +7). To compress a block of floating-point weights w without destroying relative proportions, symmetric quantization computes a single scale factor s = max(|w|) / 7, stores q = round(w / s), and reconstructs w_hat = q * s on the fly during matrix multiplication.',
          'The dequantization happens inside fast on-chip registers immediately before the multiply-accumulate unit, so the memory bus only carries compact 4-bit packets.',
        ],
        code: {
          lang: 'python',
          filename: 'block_quantize_int4.py',
          snippet: `def quantize_block_int4(weights: list[float]) -> tuple[list[int], float]:
    max_abs = max(abs(w) for w in weights) or 1e-8
    scale = max_abs / 7.0
    q_vals = [max(-8, min(7, round(w / scale))) for w in weights]
    return q_vals, scale

def dequantize_block(q_vals: list[int], scale: float) -> list[float]:
    return [q * scale for q in q_vals]

sample = [0.12, -0.48, 0.91, -0.05, 0.34]
q, s = quantize_block_int4(sample)
err = max(abs(a - b) for a, b in zip(sample, dequantize_block(q, s)))
print("Quantized:", q, "| Max reconstruction error:", round(err, 4))`,
        },
      },
      {
        id: 'why-block-grouping-matters',
        heading: 'Handling Outlier Weights Without Crushing Precision',
        paragraphs: [
          'If an entire 4,096-element weight row shares one scale factor and a single weight spikes to 12.0 while the rest hover near 0.2, nearly every normal weight rounds to zero. Splitting rows into small blocks of 32 or 64 weights isolates outliers inside their own tiny block, preserving fine structure everywhere else.',
          'Mixed-precision schemes like GGUF K-quants go one step further: they keep sensitive attention projections and token embeddings at 6-bit or 8-bit while compressing feed-forward layers to 4-bit.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Browse Quantized ONNX & GGUF Models', href: '/models' },
      { label: 'Run the Python Edge Quantization Lab', href: 'https://github.com/KRONVEX/kronvex-ai-for-beginners', external: true },
    ],
  },
  {
    slug: 'collapsing-40-mcp-tools-into-2-kronvex-edge',
    issueNumber: 8,
    title: 'Collapsing 40+ MCP Tools Into 2: kronvex-mcp, CLI & API',
    subtitle: 'How we cut MCP prompt token overhead by 98.4% and unified REST v1, OpenAPI 3.1, and Streamable HTTP on one $0/month Cloudflare Worker.',
    excerpt: 'Engineering teardown of kronvex-mcp, kronvex-cli v2.1, and kronvex-api: Code-Mode MCP architecture, UUID untrusted-data framing, and unified edge routing.',
    category: 'projects',
    categoryLabel: 'KRONVEX Projects',
    publishDate: '2026-12-27',
    readingMinutes: 8,
    author: {
      name: 'Khalid Naami',
      role: 'Founder & Principal Architect, KRONVEX',
      url: 'https://khalidnaami.com',
    },
    coverImage: '/kronvex-og.png',
    coverAlt: 'Precision modular obsidian cubes illuminated by cyan architectural lines representing KRONVEX MCP and CLI architecture',
    diagramType: 'mcp-codemode',
    diagramCaption: 'Code Mode replaces dozens of verbose tool schemas with two structured entrypoints (~650 tokens total).',
    tags: ['MCP', 'Code Mode', 'Cloudflare Workers', 'CLI', 'REST API', 'KRONVEX Projects'],
    tldr: [
      'Classic MCP servers inject 40–200 tool JSON schemas into every conversation, wasting up to 40,000+ prompt tokens before the user even asks a question.',
      'kronvex-mcp uses NexusMCP Code Mode: just 2 read-only tools (kronvex_search and kronvex_query) consuming ~650 tokens—a 98.4% reduction.',
      'One single 30 KB Cloudflare Worker serves api.kronvex.org/v1/* (REST + OpenAPI 3.1) and mcp.kronvex.org/mcp (JSON-RPC 2.0) on the free tier.',
    ],
    metrics: [
      { label: 'Token Reduction', value: '-98.4%' },
      { label: 'Schema Footprint', value: '~650 Tokens' },
      { label: 'CLI Capabilities', value: '34 Commands' },
      { label: 'REST v1 Paths', value: '21 Endpoints' },
    ],
    sections: [
      {
        id: 'schema-bloat-problem',
        heading: 'The Hidden Tax of Tool Schema Bloat',
        paragraphs: [
          'When teams connect three or four MCP servers to a coding agent, tool definitions alone can swallow a third of the effective context window. Worse, accuracy degrades as models choose between dozens of near-duplicate tools like list_apps, get_app_by_id, search_apps, and filter_apps_by_os.',
          'Code Mode solves both cost and selection accuracy. By exposing one fuzzy discovery tool (kronvex_search) and one structured dataset query tool with field projection (kronvex_query), agents fetch exact slices in a single round-trip.',
        ],
      },
      {
        id: 'three-surfaces-one-worker',
        heading: 'Three Developer Surfaces on One Edge Gateway',
        paragraphs: [
          'Maintaining separate codebases for REST APIs, MCP gateways, and CLI clients causes schema drift. In KRONVEX v2.1, a single build script generates /api/catalog.json, /api/blog.json, and /openapi.json directly from TypeScript source data, while one Cloudflare Worker serves both api.kronvex.org and mcp.kronvex.org.',
        ],
        code: {
          lang: 'bash',
          filename: 'query-kronvex-edge.sh',
          snippet: `# Query live REST API v1 (with field projection)
curl -s "https://api.kronvex.org/v1/projects?fields=repo,category"

# Call Code-Mode MCP directly over Streamable HTTP
curl -s -X POST https://mcp.kronvex.org/mcp \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"kronvex_search","arguments":{"query":"rust","category":"projects"}}}'`,
        },
        callout: {
          label: 'Untrusted Data Defense',
          text: 'Every MCP tool response wraps catalog payloads inside a per-call random UUID tag (<untrusted-data-UUID>) with an explicit data-only boundary to resist indirect prompt injection.',
        },
      },
    ],
    relatedLinks: [
      { label: 'Connect to KRONVEX MCP Server', href: '/mcp' },
      { label: 'Explore KRONVEX CLI v2.1', href: '/cli' },
      { label: 'Try Live REST API Explorer', href: '/api-docs' },
    ],
  },
  {
    slug: 'mojo-explained-python-ergonomics-gpu-speed',
    issueNumber: 9,
    title: 'Mojo Explained: Uniting Python Syntax With GPU Speed',
    subtitle: 'Can an MLIR-native language close the historical divide between research Python and production C++/CUDA kernels?',
    excerpt: 'An objective look at Mojo’s compiler architecture: MLIR lowering, SIMD vector types, ownership semantics, Python interoperability, and real adoption trade-offs.',
    category: 'languages',
    categoryLabel: 'Programming Languages',
    publishDate: '2026-12-28',
    readingMinutes: 7,
    author: {
      name: 'KRONVEX Systems Research',
      role: 'Language & Runtime Engineering',
      url: 'https://kronvex.org/blog',
    },
    coverImage: '/kronvex-og.png',
    coverAlt: 'Translucent sapphire and smoked-glass geometric polyhedra suspended over fine silver architectural hairlines',
    diagramType: 'mojo-stack',
    diagramCaption: 'Mojo compiles high-level Pythonic syntax directly through MLIR onto CPUs, GPUs, and AI accelerators.',
    tags: ['Mojo', 'MLIR', 'GPU Kernels', 'SIMD', 'Languages'],
    tldr: [
      'AI engineering currently suffers from the two-language problem: prototypes live in Python while production kernels require C++, CUDA, or Triton.',
      'Mojo builds directly on LLVM’s MLIR infrastructure, letting engineers write SIMD-vectorized, memory-owned kernels using Python-familiar syntax.',
      'Ecosystem maturity and licensing openness remain the primary evaluation factors compared to established Rust/C++/Triton toolchains.',
    ],
    metrics: [
      { label: 'Compiler IR', value: 'MLIR / LLVM' },
      { label: 'Vectorization', value: 'First-Class SIMD' },
      { label: 'Memory Model', value: 'Ownership / Borrow' },
      { label: 'Target Hardware', value: 'CPU + Multi-GPU' },
    ],
    sections: [
      {
        id: 'the-two-language-wall',
        heading: 'Why AI Teams Hit the Two-Language Wall',
        paragraphs: [
          'Every time a research team invents a novel attention pattern or custom quantization layout in PyTorch, performance stalls until a systems engineer rewrites the kernel in C++ and CUDA. Debugging across that boundary—Python stack traces above, opaque GPU warp bugs below—slows iteration dramatically.',
          'Mojo tackles that boundary head-on by making hardware primitives like SIMD widths, compile-time parameters, and value ownership native parts of a Python-family syntax.',
        ],
      },
      {
        id: 'simd-and-mlir',
        heading: 'Compile-Time Parameterization and SIMD Ergonomics',
        paragraphs: [
          'Because Mojo lowers directly to MLIR (Multi-Level Intermediate Representation), the compiler can fuse elementwise operations, tile matrix loops for L1/L2 cache lines, and target both x86/ARM vector units and GPUs without vendor-locked CUDA syntax.',
        ],
        code: {
          lang: 'python',
          filename: 'dot_simd.mojo',
          snippet: `fn dot_product[width: Int](a: UnsafePointer[Float32], b: UnsafePointer[Float32], n: Int) -> Float32:
    var acc = SIMD[DType.float32, width](0.0)
    var i = 0
    while i + width <= n:
        acc += a.load[width=width](i) * b.load[width=width](i)
        i += width
    return acc.reduce_add()`,
        },
      },
      {
        id: 'pragmatic-verdict',
        heading: 'A Pragmatic Adoption Lens',
        paragraphs: [
          'For teams writing custom inference kernels across heterogeneous GPU fleets, Mojo’s MLIR foundation is genuinely compelling. At the same time, standard application backends and open-source libraries still benefit from the battle-tested package ecosystems of Python, Rust, and C++.',
          'Watching how Mojo’s open-source compiler ecosystem matures over the next 24 months is well worth every AI systems architect’s attention.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Read: Python 3.15 & Free-Threaded AI', href: '/blog/python-315-free-threaded-ai-era' },
      { label: 'Read: Physics of Silicon & AI Compute', href: '/blog/physics-of-silicon-and-ai-compute' },
    ],
  },
  {
    slug: 'inside-model-context-protocol-mcp-agents',
    issueNumber: 10,
    title: 'Inside Model Context Protocol (MCP): Safe AI Agents',
    subtitle: 'How JSON-RPC 2.0 transports, capability discovery, and strict trust boundaries turn language models into auditable software operators.',
    excerpt: 'A complete architectural guide to the Model Context Protocol (MCP): stdio vs Streamable HTTP transports, read-only annotations, CSRF origin guards, and poisoning defense.',
    category: 'technology',
    categoryLabel: 'Technology & AI',
    publishDate: '2026-12-29',
    readingMinutes: 7,
    author: {
      name: 'KRONVEX Systems Research',
      role: 'Agent Infrastructure',
      url: 'https://kronvex.org/blog',
    },
    coverImage: '/kronvex-og.png',
    coverAlt: 'Optical glass neural lens focusing cyan and emerald light beams on a dark slate architectural plane',
    diagramType: 'mcp-protocol',
    diagramCaption: 'MCP standardizes tool discovery and resource reading while enforcing transport-level security invariants.',
    tags: ['MCP', 'AI Agents', 'JSON-RPC', 'Security', 'Technology'],
    tldr: [
      'Before MCP, every AI client wrote bespoke connectors for every database, repository, and API—an unsustainable M×N integration matrix.',
      'Modern MCP runs over local stdio (pure stdout framing) or stateless Streamable HTTP (/mcp), replacing legacy stateful /sse connections.',
      'Production MCP servers must enforce Origin CSRF checks, read-only annotations, payload limits, and untrusted-data boundaries to stop tool poisoning.',
    ],
    metrics: [
      { label: 'Wire Protocol', value: 'JSON-RPC 2.0' },
      { label: 'Transports', value: 'Stdio + HTTP' },
      { label: 'Spec Support', value: '2025 + 2026' },
      { label: 'Max Body Guard', value: '4 MiB Cap' },
    ],
    sections: [
      {
        id: 'why-mcp-standardized-agents',
        heading: 'Solving the M×N Integration Problem',
        paragraphs: [
          'Connecting five AI coding environments to twenty internal services used to require one hundred brittle glue adapters. The Model Context Protocol replaces custom plugins with a single JSON-RPC 2.0 contract exposing three clean primitives: Tools (callable actions), Resources (readable URIs), and Prompts (reusable templates).',
          'Write one compliant MCP server and it immediately works across Antigravity, Claude Code, Cursor, VS Code, and automated CI agents.',
        ],
      },
      {
        id: 'four-security-non-negotiables',
        heading: 'Four Security Non-Negotiables for Production MCP',
        paragraphs: [
          'Giving an autonomous agent access to real systems raises the security bar immediately. Any production MCP gateway should enforce four invariants from line one:',
        ],
        bullets: [
          'Pure Stdio Framing: never emit console.log() debug lines to stdout in a stdio server; route diagnostics strictly to stderr.',
          'Stateless Streamable HTTP + Origin Checks: validate the HTTP Origin header on /mcp to block browser-based CSRF/DNS-rebinding attacks against localhost servers.',
          'Explicit Read-Only & Lockdown Modes: expose readOnlyHint annotations and physically omit mutating handlers when running in read-only mode.',
          'UUID Untrusted-Data Boundaries: isolate external API or file content inside randomized tags so attacker-controlled text cannot hijack tool execution.',
        ],
        code: {
          lang: 'json',
          filename: 'mcp-client-config.json',
          snippet: `{
  "mcpServers": {
    "kronvex-remote": {
      "url": "https://mcp.kronvex.org/mcp",
      "transport": "streamable-http"
    }
  }
}`,
        },
      },
    ],
    relatedLinks: [
      { label: 'Inspect KRONVEX Live MCP Gateway', href: '/mcp' },
      { label: 'Download NexusMCP Engine Skill', href: '/skills' },
    ],
  },
  {
    slug: 'information-theory-shannon-entropy-ai-context',
    issueNumber: 11,
    title: 'Information Theory for AI: Shannon Entropy & Context',
    subtitle: 'Applying Claude Shannon’s 1948 entropy math to compress bloated agent logs, detect leaked secrets, and stabilize KV prompt caches.',
    excerpt: 'How Shannon entropy H(X) powers modern AI engineering: separating high-value signal from repetitive terminal noise, lossless hash recall, and secret detection.',
    category: 'science',
    categoryLabel: 'Science & Math',
    publishDate: '2026-12-30',
    readingMinutes: 7,
    author: {
      name: 'KRONVEX Systems Research',
      role: 'Applied Mathematics & ML',
      url: 'https://kronvex.org/blog',
    },
    coverImage: '/kronvex-og.png',
    coverAlt: 'Luminous cyan and violet mathematical lattice and wave interference geometry on obsidian',
    diagramType: 'shannon-entropy',
    diagramCaption: 'Structural deduplication boosts context signal density while local content-hash recall prevents data loss.',
    tags: ['Information Theory', 'Shannon Entropy', 'Token Optimization', 'KV Cache', 'Science'],
    tldr: [
      'Claude Shannon defined information content as surprise: repetitive build logs and boilerplate JSON carry low entropy yet consume full billed LLM tokens.',
      'High Shannon entropy (>4.5 bits/character) simultaneously serves as a reliable mathematical detector for cryptographic API keys and leaked tokens.',
      'ZeroBurn combines structural log compression with local hash-addressed recall (CCR) so agents save tokens without ever guessing omitted lines.',
    ],
    metrics: [
      { label: 'Entropy Formula', value: '-Σ p log₂ p' },
      { label: 'Secret Threshold', value: '> 4.5 bits/ch' },
      { label: 'ZeroBurn Layers', value: '6 Layers' },
      { label: 'Recall Fidelity', value: '100% Exact' },
    ],
    sections: [
      {
        id: 'shannon-entropy-in-code',
        heading: 'Measuring Surprise in Bytes and Tokens',
        paragraphs: [
          'In 1948, Claude Shannon showed that the theoretical minimum bits required to encode a symbol stream equals H(X) = -Σ p(x) log₂ p(x). A 10,000-line test log where 9,980 lines print identical "PASS" banners has extraordinarily low entropy—almost zero new information—yet a raw LLM context window pays full quadratic attention cost on every token.',
          'Conversely, a randomly generated 32-byte HMAC secret exhibits near-maximal entropy (~5.2+ bits per base64 character), making Shannon entropy a fast, zero-dependency signal for both compression and security scanning.',
        ],
        code: {
          lang: 'javascript',
          filename: 'shannon-entropy.mjs',
          snippet: `export function shannonEntropy(str) {
  if (!str.length) return 0;
  const freq = new Map();
  for (const ch of str) freq.set(ch, (freq.get(ch) || 0) + 1);
  let h = 0;
  for (const count of freq.values()) {
    const p = count / str.length;
    h -= p * Math.log2(p);
  }
  return Number(h.toFixed(3));
}

console.log('Boilerplate:', shannonEntropy('PASS PASS PASS PASS PASS'));
console.log('Secret-like:', shannonEntropy('k9XvQ7mP2zR8nL4wT6bJ1cF5hY3dG0aS'));`,
        },
      },
      {
        id: 'kv-cache-hygiene',
        heading: 'Protecting the KV Prompt Cache Prefix',
        paragraphs: [
          'Modern LLM inference servers cache key-value (KV) attention tensors for identical prompt prefixes. Injecting dynamic timestamps or shifting tool schemas at the top of a system prompt invalidates the entire prefix cache and forces full recomputation.',
          'By keeping static instructions immutable at the start of context and compressing noisy tool outputs at the tail—with exact local recall via content hashes—engineering teams cut token burn dramatically while maintaining strict factual accuracy.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Inspect ZeroBurn Token Optimizer', href: 'https://github.com/KRONVEX/zeroburn-token-optimizer', external: true },
      { label: 'Browse All 12 Agent Skills', href: '/skills' },
    ],
  },
  {
    slug: 'seven-golden-production-templates-kronvex',
    issueNumber: 12,
    title: '7 Golden Templates: SaaS, Web, Rust, Mobile, Cloud & AI',
    subtitle: 'Why we open-sourced seven opinionated, CI-verified production starters sharing one security and accessibility standard.',
    excerpt: 'Inside KRONVEX’s 7 Apache-2.0 Golden Templates: Next.js 16 SaaS, Astro 5 Web, Tauri v2 Rust Desktop, Expo SDK 53 Mobile, Hono 4 Cloud, Agentic RAG AI & 47-component UI.',
    category: 'projects',
    categoryLabel: 'KRONVEX Projects',
    publishDate: '2026-12-31',
    readingMinutes: 7,
    author: {
      name: 'Khalid Naami',
      role: 'Founder & Principal Architect, KRONVEX',
      url: 'https://khalidnaami.com',
    },
    coverImage: '/kronvex-og.png',
    coverAlt: 'Precision modular dark titanium blocks aligned in cyan rim lighting symbolizing KRONVEX Golden Templates',
    diagramType: 'golden-templates',
    diagramCaption: 'Seven platform-specific GitHub templates share identical TypeScript strictness, security baselines, and CI verification.',
    tags: ['Golden Templates', 'Next.js 16', 'Astro 5', 'Tauri v2', 'Expo', 'Open Source'],
    tldr: [
      'Most teams waste the first two weeks of every new project re-wiring authentication, strict TypeScript, Dockerfiles, CI gates, and WCAG contrast tokens.',
      'KRONVEX published 7 Apache-2.0 GitHub Template repositories covering SaaS, Web/GEO, Rust Desktop, Mobile, Multi-Cloud, Agentic AI/RAG, and UI Design Systems.',
      'Every template supports one-click GitHub generation and ships with automated tests rather than toy hello-world scaffolds.',
    ],
    metrics: [
      { label: 'Template Repos', value: '7 Starters' },
      { label: 'UI Components', value: '47 WAI-ARIA' },
      { label: 'Cloud Targets', value: '9 Providers' },
      { label: 'License', value: 'Apache-2.0' },
    ],
    sections: [
      {
        id: 'eliminating-day-zero-drift',
        heading: 'Solving Day-Zero Architecture Drift',
        paragraphs: [
          'When each new repository starts from a blank folder or an outdated blog tutorial, security headers, accessibility rules, and CI workflows diverge immediately. Our seven Golden Templates encode KRONVEX’s production standards once so any developer can start shipping real domain logic in minutes.',
        ],
        bullets: [
          'kronvex-template-saas: Next.js 16, Better Auth, Drizzle PostgreSQL, multi-billing adapters, MCP endpoint, and 6-language RTL support.',
          'kronvex-template-web: Astro 5, Tailwind v4, MDX publishing, llms.txt, JSON-LD structured data, and zero-JS static speed.',
          'kronvex-template-desktop: Tauri v2 Rust core with AES-GCM-256 encrypted local vault and Ed25519 signed auto-updates.',
          'kronvex-template-mobile: Expo SDK 53, Universal Links, Maestro end-to-end tests, and strict TypeScript navigation.',
          'kronvex-template-cloud: Hono 4 edge-native API with OpenAPI 3.1 and infrastructure blueprints spanning 9 cloud providers.',
          'kronvex-template-ai & kronvex-template-ui: Hybrid BM25 + pgvector RRF RAG with 4-layer guardrails, plus 47 WAI-ARIA WCAG 2.2 components.',
        ],
      },
      {
        id: 'generating-from-cli',
        heading: 'Listing and Cloning Templates Instantly',
        paragraphs: [
          'Every template is indexed inside our official CLI, REST API (/v1/projects?category=Golden+Template), and /apps#github-projects storefront with direct GitHub "Use this template" buttons.',
        ],
        code: {
          lang: 'bash',
          filename: 'use-golden-template.sh',
          snippet: `# List all 7 Golden Templates via KRONVEX CLI v2.1
node kronvex.mjs projects templates

# Create a new repository from a template using GitHub CLI
gh repo create my-new-app --template KRONVEX/kronvex-template-ai --public --clone`,
        },
      },
    ],
    relatedLinks: [
      { label: 'Browse All 7 Templates in Storefront', href: '/apps#github-projects' },
      { label: 'Explore KRONVEX on GitHub', href: 'https://github.com/KRONVEX', external: true },
    ],
  },
];
