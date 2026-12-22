import type { BlogPost } from '../../types/blog';

export const BLOG_POSTS_PART_3: BlogPost[] = [
  {
    slug: 'go-golang-at-cloud-scale-goroutines',
    issueNumber: 13,
    title: 'Go (Golang) at Cloud Scale: Goroutines & Backends',
    subtitle: 'Why radical language simplicity, M:N goroutine scheduling, and static single binaries made Go the backbone of cloud infrastructure.',
    excerpt: 'Examine Go’s GMP scheduler, CSP channels, sub-millisecond garbage collection, and why Kubernetes, Docker, and cloud gateways rely on Go for predictable throughput.',
    category: 'languages',
    categoryLabel: 'Programming Languages',
    publishDate: '2027-01-01',
    readingMinutes: 7,
    author: {
      name: 'KRONVEX Systems Research',
      role: 'Language & Runtime Engineering',
      url: 'https://kronvex.org/blog',
    },
    coverImage: '/kronvex-og.png',
    coverAlt: 'Sculptural translucent sapphire and smoked-glass geometric polyhedra representing Go cloud concurrency',
    diagramType: 'go-concurrency',
    diagramCaption: 'Go’s work-stealing GMP scheduler multiplexes hundreds of thousands of 2 KB goroutines onto OS threads.',
    tags: ['Go', 'Golang', 'Concurrency', 'Cloud Native', 'Languages'],
    tldr: [
      'Go intentionally omits complex inheritance hierarchies and macros so any engineer can read a production service written five years ago in minutes.',
      'Goroutines start with ~2 KB stacks and multiplex over OS threads via a work-stealing scheduler with an integrated non-blocking network poller.',
      'Compiling directly into a single static binary makes Go ideal for minimal distroless Docker images and Kubernetes controllers.',
    ],
    metrics: [
      { label: 'Initial Goroutine Stack', value: '~2 KB' },
      { label: 'Typical GC Pause', value: '< 1 ms' },
      { label: 'Deployment Artifact', value: '1 Static Binary' },
      { label: 'Core Ecosystem', value: 'Docker / K8s' },
    ],
    sections: [
      {
        id: 'gmp-scheduler-architecture',
        heading: 'How Go Handles 100,000 Concurrent Connections Cleanly',
        paragraphs: [
          'Traditional OS threads reserve megabytes of stack memory and require expensive kernel traps on every context switch. Go’s runtime implements an M:N scheduler (G = goroutines, M = OS threads, P = logical processors) that parks goroutines in user space whenever they block on network I/O.',
          'When a socket becomes readable via epoll, kqueue, or IOCP, the runtime wakes only the waiting goroutine without burning CPU cycles on polling loops.',
        ],
        code: {
          lang: 'go',
          filename: 'bounded_worker_pool.go',
          snippet: `package main

import (
    "context"
    "fmt"
    "sync"
)

func fanOut(ctx context.Context, jobs []string, workers int) {
    ch := make(chan string)
    var wg sync.WaitGroup
    for i := 0; i < workers; i++ {
        wg.Add(1)
        go func(id int) {
            defer wg.Done()
            for job := range ch {
                select {
                case <-ctx.Done():
                    return
                default:
                    fmt.Printf("worker=%d processed=%s\\n", id, job)
                }
            }
        }(i)
    }
    for _, j := range jobs {
        ch <- j
    }
    close(ch)
    wg.Wait()
}`,
        },
      },
      {
        id: 'go-vs-rust-tradeoff',
        heading: 'Choosing Between Go and Rust in Practice',
        paragraphs: [
          'Go trades absolute zero-overhead control for fast compilation, ergonomic concurrency, and low cognitive load across large backend teams. When building control planes, API gateways, CLI infrastructure tools, and microservices, Go ships quickly and operates predictably under heavy load.',
          'When microsecond tail latency, zero GC overhead, or embedding inside browsers via WebAssembly is required, Rust remains the sharper instrument.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Inspect kronvex-template-cloud', href: 'https://github.com/KRONVEX/kronvex-template-cloud', external: true },
      { label: 'Read: Rust Beyond the Hype', href: '/blog/rust-beyond-hype-memory-safety-systems' },
    ],
  },
  {
    slug: 'hybrid-rag-knowledge-graphs-sqlite-fts5',
    issueNumber: 14,
    title: 'Hybrid RAG & Knowledge Graphs: BM25, Vectors & SQLite',
    subtitle: 'Why combining lexical FTS5 search, semantic vectors, and graph PageRank inside a single SQLite WAL file beats naive embeddings.',
    excerpt: 'Deep dive into Reciprocal Rank Fusion (RRF), SQLite WAL + FTS5, PageRank symbol graphs, and why naive vector-only RAG misses exact code identifiers.',
    category: 'technology',
    categoryLabel: 'Technology & AI',
    publishDate: '2027-01-02',
    readingMinutes: 8,
    author: {
      name: 'Khalid Naami',
      role: 'Founder & Principal Architect, KRONVEX',
      url: 'https://khalidnaami.com',
    },
    coverImage: '/kronvex-og.png',
    coverAlt: 'Optical glass neural lens refracting luminous cyan beams over dark carbon symbolizing hybrid retrieval',
    diagramType: 'hybrid-rag',
    diagramCaption: 'Reciprocal Rank Fusion merges exact BM25 matches, vector similarity, and graph centrality without tuning brittle weights.',
    tags: ['RAG', 'SQLite', 'FTS5', 'Knowledge Graph', 'PageRank', 'Technology'],
    tldr: [
      'Pure vector embeddings routinely fail on exact error codes, CVE numbers, function names, and domain acronyms.',
      'Combining BM25 lexical search (SQLite FTS5) with semantic retrieval and code-graph PageRank via Reciprocal Rank Fusion fixes both recall and precision.',
      'SynapseGraph runs the entire codebase, architecture, and episodic memory graph out of one portable SQLite WAL database with zero external servers.',
    ],
    metrics: [
      { label: 'Fusion Formula', value: '1 / (60 + rank)' },
      { label: 'Storage Engine', value: 'SQLite WAL + FTS5' },
      { label: 'External Vector DB', value: 'None Needed' },
      { label: 'Query Latency', value: '< 10 ms Local' },
    ],
    sections: [
      {
        id: 'where-naive-vectors-fail',
        heading: 'Why Naive Vector Search Fails Technical Queries',
        paragraphs: [
          'Ask a vector-only RAG pipeline for "CVE-2026-111497" or "routeRestGet" and cosine similarity frequently returns vaguely related security prose while missing the exact line where that symbol is defined. Dense embeddings compress meaning into smooth geometry, smoothing away exact identifiers in the process.',
          'Meanwhile, classic BM25 lexical search nails exact strings but struggles when a user asks conceptually about "preventing cross-site framing" while the document says "Origin CSRF validation."',
        ],
      },
      {
        id: 'reciprocal-rank-fusion-math',
        heading: 'Reciprocal Rank Fusion (RRF) + Graph Blast Radius',
        paragraphs: [
          'Reciprocal Rank Fusion blends multiple ranked lists cleanly without normalizing incompatible score scales: each document receives Σ 1 / (k + rank_i) with k = 60. Documents corroborated by both lexical and semantic retrievers rise decisively to rank 1.',
          'Adding a lightweight dependency graph in SQLite lets an AI agent trace callers, blast radius, and prior architectural decisions in milliseconds.',
        ],
        code: {
          lang: 'python',
          filename: 'rrf_fusion.py',
          snippet: `def reciprocal_rank_fusion(rankings: list[list[str]], k: int = 60) -> list[tuple[str, float]]:
    scores: dict[str, float] = {}
    for ranked_list in rankings:
        for rank, doc_id in enumerate(ranked_list, start=1):
            scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank)
    return sorted(scores.items(), key=lambda x: x[1], reverse=True)

bm25_hits = ["mcp_doc", "cli_doc", "api_doc"]
vector_hits = ["rag_doc", "mcp_doc", "webgpu_doc"]
print(reciprocal_rank_fusion([bm25_hits, vector_hits]))`,
        },
      },
    ],
    relatedLinks: [
      { label: 'Inspect SynapseGraph Engine on GitHub', href: 'https://github.com/KRONVEX/synapse-graph', external: true },
      { label: 'Inspect kronvex-template-ai (Hybrid RAG)', href: 'https://github.com/KRONVEX/kronvex-template-ai', external: true },
    ],
  },
  {
    slug: 'post-quantum-cryptography-lattice-math-fips',
    issueNumber: 15,
    title: 'Post-Quantum Cryptography: Lattice Math & FIPS 203/204',
    subtitle: 'How Module-LWE lattices and hybrid X25519 + ML-KEM handshakes defend internet traffic against harvest-now, decrypt-later threats.',
    excerpt: 'An accessible engineering guide to post-quantum cryptography: why Shor’s algorithm breaks RSA/ECC, how NIST FIPS 203 (ML-KEM) and 204 (ML-DSA) work, and hybrid TLS rollout.',
    category: 'science',
    categoryLabel: 'Science & Math',
    publishDate: '2027-01-03',
    readingMinutes: 8,
    author: {
      name: 'KRONVEX Systems Research',
      role: 'Applied Cryptography & Security',
      url: 'https://kronvex.org/blog',
    },
    coverImage: '/kronvex-og.png',
    coverAlt: 'Geometric 3D mathematical lattice and glowing harmonic curves on obsidian representing post-quantum cryptography',
    diagramType: 'pqc-lattice',
    diagramCaption: 'Hybrid X25519 + ML-KEM key exchange pairs proven elliptic curves with quantum-resistant lattice hardness.',
    tags: ['Post-Quantum', 'Cryptography', 'ML-KEM', 'NIST FIPS 203', 'Science'],
    tldr: [
      'RSA and elliptic-curve cryptography rely on integer factoring and discrete logarithms—both solvable in polynomial time by a large fault-tolerant quantum computer running Shor’s algorithm.',
      'Even before large quantum machines exist, encrypted traffic recorded today ("harvest now, decrypt later") is vulnerable unless protected by post-quantum key exchange.',
      'NIST standardized ML-KEM (FIPS 203) and ML-DSA (FIPS 204) based on Module Learning With Errors (LWE) lattices; deploying hybrid X25519+ML-KEM protects traffic immediately.',
    ],
    metrics: [
      { label: 'KEM Standard', value: 'FIPS 203 (ML-KEM)' },
      { label: 'Signature Standard', value: 'FIPS 204 (ML-DSA)' },
      { label: 'Hash Signatures', value: 'FIPS 205 (SLH-DSA)' },
      { label: 'Symmetric Status', value: 'AES-256 Safe' },
    ],
    sections: [
      {
        id: 'harvest-now-decrypt-later',
        heading: 'Why Post-Quantum Migration Starts Today',
        paragraphs: [
          'Symmetric primitives like AES-256-GCM and SHA-256 already retain strong security against Grover’s quadratic quantum speedup. The immediate weakness sits in public-key handshakes (RSA, ECDH) used to negotiate session keys across TLS.',
          'Adversaries recording long-lived sensitive communications today can store ciphertexts and decrypt them years later once quantum hardware scales—unless key agreement upgrades to post-quantum primitives now.',
        ],
      },
      {
        id: 'learning-with-errors-intuition',
        heading: 'Intuition Behind Module-LWE Lattices',
        paragraphs: [
          'Imagine solving a large system of linear equations over modular arithmetic: A · s = b (mod q). With Gaussian elimination, any student can recover the secret vector s effortlessly. Now add a tiny random noise vector e to every equation: b = A · s + e (mod q).',
          'That tiny noise destroys Gaussian elimination and turns recovering s into finding the closest vector inside a high-dimensional geometric lattice—a problem with no known efficient classical or quantum algorithm.',
        ],
        callout: {
          label: 'Defense-in-Depth Hybrid Rule',
          text: 'Never replace battle-tested classical curves overnight with a standalone new primitive. Combine X25519 + ML-KEM-768 so the handshake stays secure as long as either classical elliptic curves or lattice hardness remains unbroken.',
        },
      },
    ],
    relatedLinks: [
      { label: 'Read IronWall Security PQC Reference', href: 'https://github.com/KRONVEX/ironwall-advanced-security', external: true },
      { label: 'Explore KRONVEX Security Playbook', href: '/playbook' },
    ],
  },
  {
    slug: 'open-ai-education-kronvex-ai-for-beginners',
    issueNumber: 16,
    title: 'Open AI Education: Inside kronvex-ai-for-beginners',
    subtitle: 'How we designed a 6-track, 24-module bilingual AI engineering curriculum with 6 zero-cost browser labs and Python 3.15 code.',
    excerpt: 'Explore kronvex-ai-for-beginners: 24 open-source modules in English, Arabic RTL & 4 more languages, 6 interactive $0 browser labs, and polyglot Python/TS/C#/Java code.',
    category: 'projects',
    categoryLabel: 'KRONVEX Projects',
    publishDate: '2027-01-04',
    readingMinutes: 7,
    author: {
      name: 'Khalid Naami',
      role: 'Founder & Principal Architect, KRONVEX',
      url: 'https://khalidnaami.com',
    },
    coverImage: '/kronvex-og.png',
    coverAlt: 'Interlocking obsidian architectural modules glowing in cyan symbolizing the KRONVEX AI Academy curriculum',
    diagramType: 'ai-academy',
    diagramCaption: 'Six structured tracks take learners from raw perceptrons and tokenizers to Hybrid RAG, MCP, and edge quantization.',
    tags: ['AI Education', 'Open Source', 'Python 3.15', 'Arabic RTL', 'KRONVEX Projects'],
    tldr: [
      'Most AI courses lock practical exercises behind paid API keys or outdated toy notebooks that skip security guardrails, RAG evaluation, and local quantization.',
      'kronvex-ai-for-beginners ships 6 tracks, 24 modules, and 6 live browser labs (Tokenizer, Perceptron, Hybrid RRF RAG, Code-Mode MCP, Red-Team Firewall, Edge VRAM) at $0 cost.',
      'All Python labs run with zero third-party dependencies on Python 3.15 and pass automated CI verification alongside TypeScript, C#, and Java tracks.',
    ],
    metrics: [
      { label: 'Curriculum Tracks', value: '6 Tracks / 24 Mods' },
      { label: 'Browser Labs', value: '6 Interactive ($0)' },
      { label: 'Languages', value: 'EN / AR + 4 More' },
      { label: 'License', value: 'Apache-2.0' },
    ],
    sections: [
      {
        id: 'learning-by-building-zero-deps',
        heading: 'Why Zero-Dependency Labs Teach Better Than Wrappers',
        paragraphs: [
          'Calling a black-box SDK teaches you which function name to import, not how neural networks or retrieval engines actually work. By implementing a perceptron, Reciprocal Rank Fusion search, prompt-injection guardrails, and INT4 VRAM calculators in clean, readable standard-library Python, learners see every line of math and control flow.',
          'Because none of the labs require paid cloud credentials, students anywhere in the world—including Arabic-speaking engineers using our native RTL interface—can run every experiment offline.',
        ],
        code: {
          lang: 'bash',
          filename: 'run-academy-labs.sh',
          snippet: `# Clone and run all zero-dependency Python 3.15 labs & unit tests
git clone https://github.com/KRONVEX/kronvex-ai-for-beginners.git
cd kronvex-ai-for-beginners
python -m unittest discover -s labs/python/tests -v`,
        },
      },
      {
        id: 'modern-2026-syllabus',
        heading: 'Covering What Engineers Actually Ship Today',
        paragraphs: [
          'Instead of stopping at 2018 classifiers, the curriculum progresses straight through tokenization, transformer attention, Hybrid BM25 + Vector RAG, Code-Mode MCP tool servers, red-team prompt-injection defense, and 4-bit edge deployment.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Open kronvex-ai-for-beginners on GitHub', href: 'https://github.com/KRONVEX/kronvex-ai-for-beginners', external: true },
      { label: 'Browse Top 21 Research Papers', href: '/research' },
    ],
  },
  {
    slug: 'javascript-typescript-2026-edge-workers-clis',
    issueNumber: 17,
    title: 'JavaScript & TypeScript in 2026: Browsers to Edge CLIs',
    subtitle: 'How strict TypeScript, native Node.js ESM APIs, and V8 edge isolates turned one language into a zero-dependency full-stack platform.',
    excerpt: 'Why modern TypeScript + native Node.js 22/24 eliminates heavyweight npm bloat across React 19 UIs, Cloudflare Edge Workers, and zero-dependency terminal CLIs.',
    category: 'languages',
    categoryLabel: 'Programming Languages',
    publishDate: '2027-01-05',
    readingMinutes: 7,
    author: {
      name: 'KRONVEX Systems Research',
      role: 'Language & Runtime Engineering',
      url: 'https://kronvex.org/blog',
    },
    coverImage: '/kronvex-og.png',
    coverAlt: 'Sculptural translucent sapphire glass polyhedra with precision hairlines representing TypeScript edge engineering',
    diagramType: 'ts-edge',
    diagramCaption: 'One TypeScript domain contract powers kronvex.org, the Cloudflare Edge Worker, and our 0-dependency CLI.',
    tags: ['TypeScript', 'JavaScript', 'Node.js', 'Cloudflare Workers', 'Languages'],
    tldr: [
      'Modern Node.js natively includes fetch(), Web Crypto, node:test, node:sqlite, and ESM—removing dozens of legacy npm dependencies.',
      'Cloudflare Workers execute standard Fetch API JavaScript inside V8 isolates with near-zero cold starts across 300+ global edge locations.',
      'Sharing strict TypeScript data schemas across frontend, OpenAPI 3.1 generation, and edge handlers stops API contract drift before deployment.',
    ],
    metrics: [
      { label: 'Edge Cold Start', value: '~0 ms Isolates' },
      { label: 'CLI Dependencies', value: '0 npm Packages' },
      { label: 'Native Test Runner', value: 'node --test' },
      { label: 'Web Standards', value: 'Fetch / Crypto' },
    ],
    sections: [
      {
        id: 'zero-dependency-node-renaissance',
        heading: 'The Zero-Dependency Node.js Renaissance',
        paragraphs: [
          'For years, JavaScript earned a reputation for massive node_modules trees where installing one tiny CLI pulled 400 transitive packages—and a huge supply-chain attack surface along with them.',
          'Modern Node.js has quietly reversed that trade-off. Built-in fetch, crypto.subtle, node:test, util.parseArgs, and standard ES modules let us ship our entire 34-capability KRONVEX CLI (kronvex.mjs) and all 12 Agent Skill engines with zero external dependencies.',
        ],
        code: {
          lang: 'javascript',
          filename: 'zero-dep-verify.mjs',
          snippet: `import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

export async function sha256File(filePath) {
  const bytes = await readFile(filePath);
  return createHash('sha256').update(bytes).digest('hex');
}`,
        },
      },
      {
        id: 'v8-isolates-vs-containers',
        heading: 'V8 Isolates at the Edge',
        paragraphs: [
          'By coding strictly to standard Request, Response, URL, and crypto.randomUUID() APIs, the exact same JavaScript module runs unmodified inside local Node.js unit tests and globally on Cloudflare Workers at api.kronvex.org and mcp.kronvex.org.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Inspect KRONVEX CLI v2.1 (0 Deps)', href: '/cli' },
      { label: 'Explore Live OpenAPI 3.1 Docs', href: '/api-docs' },
    ],
  },
  {
    slug: 'supply-chain-security-2026-slopsquatting-mcp',
    issueNumber: 18,
    title: 'Supply-Chain Security in 2026: Slopsquatting & MCP',
    subtitle: 'Defending modern repositories against AI-hallucinated packages, invisible Unicode Trojan Source, and poisoned agent tool definitions.',
    excerpt: 'Analyze 2026’s top software supply-chain threats—slopsquatting, BiDi Trojan Source, preinstall hooks, and MCP tool poisoning—plus automated zero-dependency CI defenses.',
    category: 'technology',
    categoryLabel: 'Technology & AI',
    publishDate: '2027-01-06',
    readingMinutes: 8,
    author: {
      name: 'KRONVEX Security Research',
      role: 'AppSec & AI Guardrails',
      url: 'https://kronvex.org/blog',
    },
    coverImage: '/kronvex-og.png',
    coverAlt: 'Faceted obsidian crystalline shield plate with crisp emerald and cyan laser scan grid lines',
    diagramType: 'security-layers',
    diagramCaption: 'Defense-in-depth checks package registries, Unicode byte streams, taint paths, and MCP schemas before merge.',
    tags: ['Cybersecurity', 'Supply Chain', 'Slopsquatting', 'Trojan Source', 'MCP Security'],
    tldr: [
      'Slopsquatting exploits repeatable package names hallucinated by coding LLMs—attackers register those 404 names on npm/PyPI with malicious postinstall scripts.',
      'Invisible Unicode tags (U+E0000–U+E007F) and BiDi overrides (CVE-2021-42574) hide prompt-injection payloads or reversed logic inside seemingly clean code and SKILL.md files.',
      'Automated registry verification, --ignore-scripts hygiene, and static MCP schema auditing block these vectors before code ever executes.',
    ],
    metrics: [
      { label: 'CVE Coverage', value: '270k+ (OSV.dev)' },
      { label: 'Active Threat Feed', value: 'CISA KEV + EPSS' },
      { label: 'Unicode Guard', value: 'BiDi + Tag Block' },
      { label: 'Report Standard', value: 'SARIF 2.1.0' },
    ],
    sections: [
      {
        id: 'slopsquatting-mechanics',
        heading: 'How Slopsquatting Works—and How to Stop It',
        paragraphs: [
          'When an AI coding assistant suggests installing a plausible-sounding package that does not exist, attackers monitor common hallucinations and publish trojanized packages under those exact names. One careless `npm install` or `pip install` runs arbitrary attacker code inside a developer workstation.',
          'Always verify package age, maintainer OpenSSF Scorecard, and lifecycle install hooks before adding any dependency—or better yet, question whether a 15-line stdlib helper removes the dependency altogether.',
        ],
      },
      {
        id: 'invisible-unicode-and-mcp-poisoning',
        heading: 'Invisible Unicode Smuggling & MCP Tool Poisoning',
        paragraphs: [
          'Human code review cannot spot zero-width Unicode Tag characters embedded inside Markdown files or MCP tool descriptions. Those invisible bytes pass straight into an LLM prompt while looking completely blank in a browser diff.',
          'Scanning raw UTF-8 code points for bidirectional overrides and U+E0000 tag ranges takes milliseconds and stops covert prompt smuggling cold.',
        ],
        code: {
          lang: 'javascript',
          filename: 'check-hidden-unicode.mjs',
          snippet: `const DANGEROUS_RE = /[\\u202A-\\u202E\\u2066-\\u2069\\u200B-\\u200D\\uFEFF]|\\uDB40[\\uDC00-\\uDC7F]/g;

export function findCovertUnicode(sourceText) {
  const hits = [];
  for (const m of sourceText.matchAll(DANGEROUS_RE)) {
    hits.push({ index: m.index, codePoint: 'U+' + m[0].codePointAt(0).toString(16).toUpperCase() });
  }
  return hits;
}`,
        },
      },
    ],
    relatedLinks: [
      { label: 'Inspect IronWall v4.5 Deca-Engine', href: 'https://github.com/KRONVEX/ironwall-advanced-security', external: true },
      { label: 'Download IronWall Agent Skill (.ZIP)', href: '/skills' },
    ],
  },
];
