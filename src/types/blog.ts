export type BlogCategory = 'company' | 'projects' | 'languages' | 'technology' | 'science';

export type BlogDiagramType =
  | 'ecosystem'
  | 'python-gil'
  | 'silicon-bandwidth'
  | 'skills-suite'
  | 'rust-memory'
  | 'local-ai'
  | 'quantization-bits'
  | 'mcp-codemode'
  | 'mojo-stack'
  | 'mcp-protocol'
  | 'shannon-entropy'
  | 'golden-templates'
  | 'go-concurrency'
  | 'hybrid-rag'
  | 'pqc-lattice'
  | 'ai-academy'
  | 'ts-edge'
  | 'security-layers'
  | 'signal-noise'
  | 'ironwall-deca'
  | 'zig-cpp'
  | 'zero-gpu-ui'
  | 'open-canvas'
  | 'wasm-sandbox';

export interface BlogCodeBlock {
  lang: string;
  filename?: string;
  snippet: string;
}

export interface BlogSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  code?: BlogCodeBlock;
  callout?: {
    label: string;
    text: string;
  };
}

export interface BlogMetric {
  label: string;
  value: string;
}

export interface BlogRelatedLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface BlogPost {
  slug: string;
  issueNumber: number;
  title: string;
  subtitle: string;
  excerpt: string;
  category: BlogCategory;
  categoryLabel: string;
  publishDate: string; // YYYY-MM-DD (UTC)
  readingMinutes: number;
  author: {
    name: string;
    role: string;
    url: string;
  };
  coverImage: string;
  coverAlt: string;
  diagramType: BlogDiagramType;
  diagramCaption: string;
  tags: string[];
  featured?: boolean;
  tldr: string[];
  metrics: BlogMetric[];
  sections: BlogSection[];
  relatedLinks: BlogRelatedLink[];
}
