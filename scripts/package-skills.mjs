import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const websiteRoot = path.resolve(__dirname, '..');
const queuePath = path.resolve(websiteRoot, '..', 'scripts', 'skill-publisher', 'publish-queue.json');
const outDownloadsDir = path.join(websiteRoot, 'public', 'downloads', 'skills');
const outDataJson = path.join(websiteRoot, 'src', 'data', 'published-skills.json');

const EXCLUDED_DIRS = new Set([
  '.git',
  '.synapse',
  'node_modules',
  '__pycache__',
  '.venv',
  'venv',
  '.pytest_cache',
  '.mypy_cache',
  'dist',
]);

const EXCLUDED_FILES = new Set(['.DS_Store', 'Thumbs.db']);

/** Curated display metadata for each of the 12 published KRONVEX skills */
const SKILL_META = {
  'nexus-mcp-engine': {
    id: 'skill-nexus-mcp-engine',
    displayName: 'NexusMCP Engine',
    category: 'Mission-Critical AI',
    version: '1.0.0',
    tagline: 'Code-Mode Universal MCP Super-Gateway (-98% tokens), Upstream Multiplexer & 4-Layer Security.',
    pipeline: ['Discover Upstream', 'Collapse Schemas (-98%)', 'Code-Mode Execute', '4-Layer Audit'],
  },
  'zeroburn-token-optimizer': {
    id: 'skill-zeroburn-token-optimizer',
    displayName: 'ZeroBurn Token Optimizer',
    category: 'Mission-Critical AI',
    version: '1.0.0',
    tagline: '6-Layer Full-Stack AI Token Optimizer ($0 LLM, 0 deps) with SmartCrusher, CCR Recall & KV Guard.',
    pipeline: ['SmartCrusher Filter', 'Local CCR Recall', 'KV Cache Guard', '3-Band Routing'],
  },
  'ironwall-advanced-security': {
    id: 'skill-ironwall-advanced-security',
    displayName: 'IronWall Advanced Security',
    category: 'Security & DevOps',
    version: '4.5.0',
    tagline: '10-Engine Zero-Dependency Security Scanner (OSV.dev, CISA KEV, EPSS, SAST/Taint & AI/MCP Shield).',
    pipeline: ['SAST & Taint Flow', 'Entropy & Trojan Check', 'OSV / KEV / EPSS', 'SARIF 2.1 Report'],
  },
  'optixzero-design-engine': {
    id: 'skill-optixzero-design-engine',
    displayName: 'OptixZero Design Engine',
    category: 'Cross-Platform',
    version: '1.0.0',
    tagline: 'Zero-GPU Photorealistic UI, Optical Materials, Compiled CSS linear() Springs & 2:1 Dimetric SVG.',
    pipeline: ['Optical Tokens', 'CSS linear() Springs', '2:1 Dimetric SVG', '60fps Anti-Slop Gate'],
  },
  'forgecore-engineering-engine': {
    id: 'skill-forgecore-engineering-engine',
    displayName: 'ForgeCore Engineering Engine',
    category: 'Engineering',
    version: '1.0.0',
    tagline: 'Principal Software Engineering & Agent Harness: Risk-Tier Triage, TDD Gates & Contract Diff.',
    pipeline: ['Risk-Tier Triage', 'Spec & TDD Gate', 'Breaking-Contract Diff', 'Production Verify'],
  },
  'infrapulse-engine': {
    id: 'skill-infrapulse-engine',
    displayName: 'InfraPulse DevOps Engine',
    category: 'Security & DevOps',
    version: '1.0.0',
    tagline: 'Zero-Downtime SQL/Postgres Migration Guard, Dockerfile, Kubernetes, Terraform & CI Auditor.',
    pipeline: ['SQL Lock Guard', 'Docker/K8s Audit', 'Terraform Policy', 'CI & Changelog Gate'],
  },
  'rankpulse-seo-geo-engine': {
    id: 'skill-rankpulse-seo-geo-engine',
    displayName: 'RankPulse SEO & GEO Engine',
    category: 'Market Intelligence',
    version: '1.0.0',
    tagline: 'Unified Technical SEO + Generative Engine Optimization (GEO), AI-Crawler Matrix & llms.txt.',
    pipeline: ['Crawl & Index Audit', 'AI-Crawler Matrix', 'llms.txt & JSON-LD', 'GEO Score Gate'],
  },
  'truevoice-writing-engine': {
    id: 'skill-truevoice-writing-engine',
    displayName: 'TrueVoice Writing Engine',
    category: 'Engineering',
    version: '1.0.0',
    tagline: 'Authentic Human Writing, Multilingual Anti-Slop (EN + AR), Stylometry & Watermark Sanitizer.',
    pipeline: ['Slop Pattern Scan', 'Stylometry (MTLD)', 'Fact-Lock Diff', 'Watermark Strip'],
  },
  'synapse-graph': {
    id: 'skill-synapse-graph',
    displayName: 'SynapseGraph Memory Engine',
    category: 'Mission-Critical AI',
    version: '1.0.0',
    tagline: 'Unified Codebase, Knowledge & Episodic Memory Graph (SQLite WAL + FTS5, PageRank & Blast-Radius).',
    pipeline: ['Index Code & ADRs', 'SQLite WAL + FTS5', 'Blast-Radius Graph', 'Obsidian & MCP Export'],
  },
  'docforge-engine': {
    id: 'skill-docforge-engine',
    displayName: 'DocForge Office & PDF Engine',
    category: 'Cross-Platform',
    version: '1.0.0',
    tagline: 'Zero-Dependency Local .docx, .xlsx, .pptx & PDF 1.4 Creation, Formula Audit & Slide-Density CLI.',
    pipeline: ['Parse / Generate', 'Formula Error Audit', 'Placeholder Lint', 'Export Office / PDF'],
  },
  'cleancraft-engine': {
    id: 'skill-cleancraft-engine',
    displayName: 'CleanCraft UI & Parity Engine',
    category: 'Cross-Platform',
    version: '1.0.0',
    tagline: 'Clean-Room Feature Adaptation, WCAG 2.2 Contrast Gate, Edge-Map Layout Diff & Parity Scorer.',
    pipeline: ['Design-Token Audit', 'WCAG 2.2 Contrast', 'Edge-Map Diff', 'Originality Sweep'],
  },
  'careerpilot-engine': {
    id: 'skill-careerpilot-engine',
    displayName: 'CareerPilot AI Pipeline OS',
    category: 'Market Intelligence',
    version: '1.0.0',
    tagline: 'Local-First Job-Search OS, Prompt-Injection Firewall, Weighted Fit Evaluator & Zero-Fabrication ATS.',
    pipeline: ['Posting-Guard FW', 'A-H Fit Scoring', 'Zero-Fabrication ATS', 'STAR+R Interview Prep'],
  },
};

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function collectFiles(dir, baseDir = dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(entry.name)) continue;
      results.push(...collectFiles(path.join(dir, entry.name), baseDir));
    } else if (entry.isFile()) {
      if (EXCLUDED_FILES.has(entry.name)) continue;
      const fullPath = path.join(dir, entry.name);
      const relPath = path.relative(baseDir, fullPath).replace(/\\/g, '/');
      results.push({ fullPath, relPath });
    }
  }
  return results;
}

async function main() {
  const queue = JSON.parse(fs.readFileSync(queuePath, 'utf-8'));
  const sourceRoot = queue.sourceRoot;

  if (!fs.existsSync(sourceRoot)) {
    throw new Error(`Source root not found: ${sourceRoot}`);
  }

  fs.mkdirSync(outDownloadsDir, { recursive: true });

  const masterZip = new JSZip();
  const masterRoot = masterZip.folder('kronvex-all-12-skills');
  const publishedSkills = [];

  for (const item of queue.items) {
    const slug = item.name;
    const skillDir = path.join(sourceRoot, slug);
    if (!fs.existsSync(skillDir)) {
      throw new Error(`Skill directory missing: ${skillDir}`);
    }

    const meta = SKILL_META[slug];
    if (!meta) {
      throw new Error(`Missing SKILL_META entry for: ${slug}`);
    }

    const files = collectFiles(skillDir);
    const skillZip = new JSZip();
    const skillFolder = skillZip.folder(slug);
    const masterSkillFolder = masterRoot.folder(slug);

    for (const file of files) {
      const content = fs.readFileSync(file.fullPath);
      skillFolder.file(file.relPath, content);
      masterSkillFolder.file(file.relPath, content);
    }

    const zipBuffer = await skillZip.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
      compressionOptions: { level: 9 },
    });

    const zipFilename = `${slug}.zip`;
    const zipOutPath = path.join(outDownloadsDir, zipFilename);
    fs.writeFileSync(zipOutPath, zipBuffer);

    const sha256 = crypto.createHash('sha256').update(zipBuffer).digest('hex');

    const skillMdPath = path.join(skillDir, 'SKILL.md');
    const skillMarkdown = fs.existsSync(skillMdPath)
      ? fs.readFileSync(skillMdPath, 'utf-8').replace(/\r\n/g, '\n').trim()
      : `# ${meta.displayName}\n\n${item.description}`;

    publishedSkills.push({
      id: meta.id,
      slug,
      name: meta.displayName,
      category: meta.category,
      version: meta.version,
      tagline: meta.tagline,
      description: item.description,
      compatibleAgents: ['Antigravity', 'Claude Code', 'Cursor', 'Gemini CLI'],
      pipeline: meta.pipeline,
      tags: item.topics,
      repoUrl: item.url,
      downloadUrl: `/downloads/skills/${zipFilename}`,
      packageSize: formatBytes(zipBuffer.length),
      packageBytes: zipBuffer.length,
      fileCount: files.length,
      sha256,
      publishedAt: item.publishedAt,
      zeroDeps: true,
      featured: true,
      skillMarkdown,
    });

    console.log(
      `[OK] ${slug.padEnd(30)} | ${String(files.length).padStart(3)} files | ${formatBytes(zipBuffer.length).padStart(9)} | sha256:${sha256.slice(0, 12)}`
    );
  }

  // Add top-level README to master bundle
  const masterReadme = [
    '# KRONVEX — Complete 12 AI Agent Skills Suite ($0 LLM · Zero Dependencies)',
    '',
    'Official open-source Agent Skills engineered by **KRONVEX** (`https://kronvex.org`).',
    '',
    '## Included Skills (12)',
    ...publishedSkills.map(
      (s, i) => `${i + 1}. **${s.name}** (\`${s.slug}\` v${s.version}) — ${s.tagline}\n   GitHub: ${s.repoUrl}`
    ),
    '',
    '## Quick Install',
    'Copy any skill folder (or all 12 folders) into your agent skills directory:',
    '- **Antigravity / Gemini CLI:** `~/.agents/skills/` or `~/.gemini/config/skills/`',
    '- **Claude Code:** `~/.claude/skills/`',
    '- **Cursor:** `.cursor/skills/`',
    '',
    'Contact: research@kronvex.org | https://github.com/KRONVEX',
    '',
  ].join('\n');

  masterRoot.file('README.md', masterReadme);

  const masterBuffer = await masterZip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });
  const masterZipPath = path.join(outDownloadsDir, 'kronvex-all-12-skills.zip');
  fs.writeFileSync(masterZipPath, masterBuffer);

  const masterSha256 = crypto.createHash('sha256').update(masterBuffer).digest('hex');

  const payload = {
    generatedAt: new Date().toISOString(),
    count: publishedSkills.length,
    allBundle: {
      downloadUrl: '/downloads/skills/kronvex-all-12-skills.zip',
      packageSize: formatBytes(masterBuffer.length),
      packageBytes: masterBuffer.length,
      sha256: masterSha256,
    },
    skills: publishedSkills,
  };

  fs.writeFileSync(outDataJson, JSON.stringify(payload, null, 2) + '\n', 'utf-8');
  console.log(`\n[BUNDLE] kronvex-all-12-skills.zip | ${formatBytes(masterBuffer.length)} | sha256:${masterSha256.slice(0, 12)}`);
  console.log(`[DATA]   Wrote ${outDataJson}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
