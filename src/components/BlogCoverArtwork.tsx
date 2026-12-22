import { useId } from 'react';
import type { BlogCategory, BlogDiagramType } from '../types/blog';

interface CoverPalette {
  primary: string;
  secondary: string;
  tertiary: string;
  label: string;
  motif:
    | 'crest'
    | 'threads'
    | 'wafer'
    | 'cubes'
    | 'polyhedron'
    | 'lens'
    | 'lattice'
    | 'shield'
    | 'spring'
    | 'wave';
}

const ARTWORK_MAP: Record<BlogDiagramType, CoverPalette> = {
  ecosystem: { primary: '#38bdf8', secondary: '#10b981', tertiary: '#2563eb', label: 'PARENT ARCHITECTURE', motif: 'crest' },
  'open-canvas': { primary: '#38bdf8', secondary: '#06b6d4', tertiary: '#10b981', label: 'OPEN-CANVAS EDGE', motif: 'crest' },
  'python-gil': { primary: '#10b981', secondary: '#38bdf8', tertiary: '#34d399', label: 'FREE-THREADED CORE', motif: 'threads' },
  'go-concurrency': { primary: '#06b6d4', secondary: '#38bdf8', tertiary: '#10b981', label: 'M:N GOROUTINES', motif: 'threads' },
  'silicon-bandwidth': { primary: '#f59e0b', secondary: '#38bdf8', tertiary: '#fb923c', label: 'MEMORY ROOFLINE', motif: 'wafer' },
  'mojo-stack': { primary: '#f97316', secondary: '#38bdf8', tertiary: '#fbbf24', label: 'MLIR KERNEL GRAPH', motif: 'wafer' },
  'skills-suite': { primary: '#2563eb', secondary: '#38bdf8', tertiary: '#10b981', label: '12 AGENT ENGINES', motif: 'cubes' },
  'golden-templates': { primary: '#38bdf8', secondary: '#2563eb', tertiary: '#10b981', label: '7 GOLDEN BLUEPRINTS', motif: 'cubes' },
  'ai-academy': { primary: '#10b981', secondary: '#38bdf8', tertiary: '#0284c7', label: '24 OPEN MODULES', motif: 'cubes' },
  'rust-memory': { primary: '#fb923c', secondary: '#38bdf8', tertiary: '#f59e0b', label: 'OWNERSHIP PROOF', motif: 'polyhedron' },
  'zig-cpp': { primary: '#f59e0b', secondary: '#94a3b8', tertiary: '#38bdf8', label: 'COMPTIME ARENAS', motif: 'polyhedron' },
  'ts-edge': { primary: '#38bdf8', secondary: '#60a5fa', tertiary: '#10b981', label: 'V8 EDGE ISOLATES', motif: 'polyhedron' },
  'wasm-sandbox': { primary: '#0284c7', secondary: '#38bdf8', tertiary: '#10b981', label: 'LINEAR SANDBOX', motif: 'polyhedron' },
  'mcp-codemode': { primary: '#38bdf8', secondary: '#10b981', tertiary: '#0284c7', label: 'CODE MODE -98.4%', motif: 'lens' },
  'mcp-protocol': { primary: '#38bdf8', secondary: '#06b6d4', tertiary: '#2563eb', label: 'JSON-RPC 2.0 MCP', motif: 'lens' },
  'local-ai': { primary: '#10b981', secondary: '#38bdf8', tertiary: '#06b6d4', label: 'WEBGPU LOCAL AI', motif: 'lens' },
  'hybrid-rag': { primary: '#0284c7', secondary: '#10b981', tertiary: '#38bdf8', label: 'HYBRID RRF + FTS5', motif: 'lens' },
  'quantization-bits': { primary: '#0ea5e9', secondary: '#10b981', tertiary: '#f59e0b', label: 'INT4 QUANTIZATION', motif: 'lattice' },
  'pqc-lattice': { primary: '#2563eb', secondary: '#38bdf8', tertiary: '#10b981', label: 'MODULE-LWE PQC', motif: 'lattice' },
  'shannon-entropy': { primary: '#10b981', secondary: '#38bdf8', tertiary: '#f59e0b', label: 'SHANNON ENTROPY', motif: 'wave' },
  'signal-noise': { primary: '#10b981', secondary: '#38bdf8', tertiary: '#0284c7', label: 'SIGNAL EXTRACTION', motif: 'wave' },
  'security-layers': { primary: '#f43f5e', secondary: '#38bdf8', tertiary: '#10b981', label: 'ZERO-TRUST CI', motif: 'shield' },
  'ironwall-deca': { primary: '#f43f5e', secondary: '#10b981', tertiary: '#38bdf8', label: 'DECA-ENGINE v4.5', motif: 'shield' },
  'zero-gpu-ui': { primary: '#38bdf8', secondary: '#10b981', tertiary: '#f59e0b', label: 'CSS LINEAR() 60FPS', motif: 'spring' },
};

/** 2:1 dimetric isometric cube polygon points centered at (cx, cy) with half-width w and height h */
function isoCube(cx: number, cy: number, w: number, h: number) {
  const top = `${cx},${cy - h} ${cx + w},${cy - h / 2} ${cx},${cy} ${cx - w},${cy - h / 2}`;
  const left = `${cx - w},${cy - h / 2} ${cx},${cy} ${cx},${cy + h} ${cx - w},${cy + h / 2}`;
  const right = `${cx + w},${cy - h / 2} ${cx},${cy} ${cx},${cy + h} ${cx + w},${cy + h / 2}`;
  return { top, left, right };
}

/** Generate a 20-lobe scalloped KRONVEX crest ring matching the Living Emblem */
function scallopedCrest(cx: number, cy: number, rIn: number, rOut: number, lobes = 20): string {
  const pts: string[] = [];
  for (let i = 0; i < lobes; i++) {
    const a0 = (i / lobes) * Math.PI * 2 - Math.PI / 2;
    const am = ((i + 0.5) / lobes) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / lobes) * Math.PI * 2 - Math.PI / 2;
    const x0 = cx + Math.cos(a0) * rIn;
    const y0 = cy + Math.sin(a0) * rIn;
    const xm = cx + Math.cos(am) * rOut;
    const ym = cy + Math.sin(am) * rOut;
    const x1 = cx + Math.cos(a1) * rIn;
    const y1 = cy + Math.sin(a1) * rIn;
    if (i === 0) pts.push(`M ${x0.toFixed(1)} ${y0.toFixed(1)}`);
    pts.push(`Q ${xm.toFixed(1)} ${ym.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`);
  }
  pts.push('Z');
  return pts.join(' ');
}

interface BlogCoverArtworkProps {
  type: BlogDiagramType;
  category: BlogCategory;
  issueNumber: number;
  alt: string;
  compact?: boolean;
  className?: string;
}

export function BlogCoverArtwork({
  type,
  category,
  issueNumber,
  alt,
  compact = false,
  className = '',
}: BlogCoverArtworkProps) {
  const uid = useId().replace(/:/g, '');
  const p = ARTWORK_MAP[type] ?? ARTWORK_MAP.ecosystem;
  const issueTag = `ISSUE ${String(issueNumber).padStart(2, '0')}`;

  return (
    <div
      className={`relative overflow-hidden border border-slate-300/80 dark:border-slate-700/80 bg-slate-950/[0.03] dark:bg-white/[0.015] ${className}`}
    >
      <svg
        viewBox="0 0 800 420"
        role="img"
        aria-label={alt}
        className="w-full h-full block text-slate-900 dark:text-slate-100 select-none"
      >
        <title>{alt}</title>
        <defs>
          <radialGradient id={`glow-${uid}`} cx="50%" cy="48%" r="52%">
            <stop offset="0%" stopColor={p.primary} stopOpacity="0.24" />
            <stop offset="55%" stopColor={p.secondary} stopOpacity="0.07" />
            <stop offset="100%" stopColor={p.primary} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={p.primary} stopOpacity="0.95" />
            <stop offset="50%" stopColor={p.secondary} stopOpacity="0.65" />
            <stop offset="100%" stopColor={p.tertiary} stopOpacity="0.9" />
          </linearGradient>
          <pattern id={`grid-${uid}`} width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" />
          </pattern>
        </defs>

        {/* Precision Architectural Background Grid + Soft Optical Glow */}
        <rect width="800" height="420" fill={`url(#grid-${uid})`} />
        <rect width="800" height="420" fill={`url(#glow-${uid})`} />

        {/* Subtle 2:1 Dimetric Horizon Hairlines */}
        <line x1="40" y1="362" x2="760" y2="362" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" />
        <line x1="40" y1="54" x2="760" y2="54" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" />

        {/* Top Optical Metadata Strip */}
        {!compact && (
          <g fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="11" fontWeight="700">
            <text x="44" y="38" fill={p.primary} letterSpacing="2">
              KRONVEX // {p.label}
            </text>
            <text x="756" y="38" textAnchor="end" fill="currentColor" fillOpacity="0.62" letterSpacing="1.6">
              {issueTag} · {category.toUpperCase()}
            </text>
          </g>
        )}

        {/* Motif 1: KRONVEX Scalloped Architectural Crest + 2:1 Dimetric Planes */}
        {p.motif === 'crest' && (
          <g>
            <polygon points="400,265 620,320 400,375 180,320" fill={p.primary} fillOpacity="0.06" stroke={p.primary} strokeOpacity="0.4" strokeWidth="1" />
            <polygon points="400,235 580,280 400,325 220,280" fill={p.secondary} fillOpacity="0.06" stroke={p.secondary} strokeOpacity="0.45" strokeWidth="1" />
            <path d={scallopedCrest(400, 198, 76, 92, 20)} fill={p.primary} fillOpacity="0.08" stroke={`url(#rim-${uid})`} strokeWidth="1.8" />
            <circle cx="400" cy="198" r="56" fill="none" stroke={p.primary} strokeOpacity="0.5" strokeDasharray="5 4" strokeWidth="1.2" />
            <polygon points="400,152 444,198 400,244 356,198" fill={p.primary} fillOpacity="0.18" stroke={p.primary} strokeWidth="1.8" />
            <circle cx="400" cy="198" r="10" fill={p.secondary} />
            {[160, 260, 540, 640].map((x, idx) => (
              <g key={x}>
                <line x1={x} y1={198} x2={400 + (idx < 2 ? -96 : 96)} y2={198} stroke={p.primary} strokeOpacity="0.35" strokeDasharray="3 4" />
                <circle cx={x} cy={198} r="4.5" fill={idx % 2 === 0 ? p.primary : p.secondary} />
              </g>
            ))}
          </g>
        )}

        {/* Motif 2: Parallel Free-Threaded Optical Strands (Python 3.15 / Go) */}
        {p.motif === 'threads' && (
          <g>
            {[-72, -36, 0, 36, 72].map((dy, i) => (
              <g key={dy}>
                <path
                  d={`M 90 ${208 + dy} C 240 ${208 + dy}, 290 ${208 - dy * 0.45}, 400 ${208 + dy * 0.5} C 510 ${208 + dy * 1.15}, 560 ${208 + dy}, 710 ${208 + dy}`}
                  fill="none"
                  stroke={i % 2 === 0 ? p.primary : p.secondary}
                  strokeWidth={i === 2 ? '3' : '1.9'}
                  strokeOpacity={i === 2 ? '0.95' : '0.68'}
                />
                <circle cx={220 + i * 78} cy={208 + dy * 0.55} r="5" fill={i % 2 === 0 ? p.primary : p.secondary} />
              </g>
            ))}
            <ellipse cx="400" cy="208" rx="92" ry="118" fill="none" stroke={`url(#rim-${uid})`} strokeWidth="1.8" strokeDasharray="7 5" />
            <ellipse cx="400" cy="208" rx="46" ry="118" fill={p.primary} fillOpacity="0.06" stroke={p.primary} strokeOpacity="0.45" strokeWidth="1.2" />
          </g>
        )}

        {/* Motif 3: 2:1 Dimetric Silicon Wafer Die & Optical Memory Traces */}
        {p.motif === 'wafer' && (
          <g>
            <polygon points="400,96 610,201 400,306 190,201" fill={p.primary} fillOpacity="0.08" stroke={`url(#rim-${uid})`} strokeWidth="1.8" />
            <polygon points="400,122 558,201 400,280 242,201" fill="none" stroke={p.secondary} strokeOpacity="0.5" strokeWidth="1.2" />
            {/* HBM Memory Stacks in 2:1 Dimetric */}
            {[
              [400, 174, 48, 28],
              [312, 206, 30, 22],
              [488, 206, 30, 22],
              [400, 240, 34, 20],
            ].map(([cx, cy, w, h], idx) => {
              const c = isoCube(cx, cy, w, h);
              return (
                <g key={idx}>
                  <polygon points={c.left} fill={p.primary} fillOpacity="0.16" stroke={p.primary} strokeOpacity="0.8" strokeWidth="1.2" />
                  <polygon points={c.right} fill={p.secondary} fillOpacity="0.14" stroke={p.secondary} strokeOpacity="0.8" strokeWidth="1.2" />
                  <polygon points={c.top} fill={p.primary} fillOpacity="0.28" stroke={`url(#rim-${uid})`} strokeWidth="1.4" />
                </g>
              );
            })}
            {/* Optical Trace Lines */}
            <path d="M 110 201 L 190 201 M 610 201 L 690 201 M 140 165 L 240 165 M 560 237 L 660 237" stroke={p.primary} strokeWidth="1.5" strokeOpacity="0.6" />
          </g>
        )}

        {/* Motif 4: Floating 2:1 Dimetric Modular Cubes (12 Skills / 7 Templates / Academy) */}
        {p.motif === 'cubes' && (
          <g>
            {[
              [275, 222, 46, 32],
              [525, 222, 46, 32],
              [400, 266, 52, 34],
              [335, 162, 42, 30],
              [465, 162, 42, 30],
              [400, 196, 58, 38],
            ].map(([cx, cy, w, h], idx) => {
              const c = isoCube(cx, cy, w, h);
              const highlight = idx === 5;
              return (
                <g key={idx}>
                  <polygon points={c.left} fill={p.primary} fillOpacity={highlight ? '0.26' : '0.12'} stroke={p.primary} strokeOpacity={highlight ? '0.95' : '0.55'} strokeWidth={highlight ? '1.6' : '1.1'} />
                  <polygon points={c.right} fill={p.secondary} fillOpacity={highlight ? '0.22' : '0.1'} stroke={p.secondary} strokeOpacity={highlight ? '0.95' : '0.55'} strokeWidth={highlight ? '1.6' : '1.1'} />
                  <polygon points={c.top} fill={highlight ? p.primary : p.tertiary} fillOpacity={highlight ? '0.38' : '0.18'} stroke={`url(#rim-${uid})`} strokeWidth={highlight ? '1.8' : '1.2'} />
                </g>
              );
            })}
          </g>
        )}

        {/* Motif 5: Sculptural Glass Polyhedron & Concentric Rings (Rust / Zig / TS / WASM) */}
        {p.motif === 'polyhedron' && (
          <g>
            <circle cx="400" cy="208" r="126" fill="none" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
            <circle cx="400" cy="208" r="92" fill="none" stroke={p.primary} strokeOpacity="0.45" strokeDasharray="6 4" strokeWidth="1.3" />
            <polygon points="400,92 504,150 504,266 400,324 296,266 296,150" fill={p.primary} fillOpacity="0.08" stroke={`url(#rim-${uid})`} strokeWidth="2" />
            <polygon points="400,92 504,150 400,208 296,150" fill={p.primary} fillOpacity="0.22" stroke={p.primary} strokeOpacity="0.85" strokeWidth="1.2" />
            <polygon points="296,150 400,208 400,324 296,266" fill={p.secondary} fillOpacity="0.14" stroke={p.secondary} strokeOpacity="0.7" strokeWidth="1.2" />
            <polygon points="504,150 400,208 400,324 504,266" fill={p.tertiary} fillOpacity="0.12" stroke={p.tertiary} strokeOpacity="0.7" strokeWidth="1.2" />
            <line x1="160" y1="208" x2="296" y2="208" stroke={p.primary} strokeOpacity="0.5" strokeWidth="1.4" />
            <line x1="504" y1="208" x2="640" y2="208" stroke={p.secondary} strokeOpacity="0.5" strokeWidth="1.4" />
          </g>
        )}

        {/* Motif 6: Optical Refraction Lens (Code-Mode MCP / Local AI / Hybrid RAG) */}
        {p.motif === 'lens' && (
          <g>
            {/* Many scattered input beams collapsing into 2 clean laser outputs */}
            {[-95, -68, -42, -16, 16, 42, 68, 95].map((dy, i) => (
              <line
                key={dy}
                x1="104"
                y1={208 + dy}
                x2="372"
                y2={208 + dy * 0.25}
                stroke={i % 2 === 0 ? p.primary : p.tertiary}
                strokeOpacity="0.45"
                strokeWidth="1.4"
              />
            ))}
            <path d="M 380 98 Q 436 208 380 318 Q 340 208 380 98 Z" fill={p.primary} fillOpacity="0.16" stroke={`url(#rim-${uid})`} strokeWidth="2" />
            <line x1="406" y1="186" x2="700" y2="162" stroke={p.primary} strokeWidth="3" />
            <line x1="406" y1="230" x2="700" y2="254" stroke={p.secondary} strokeWidth="3" />
            <circle cx="700" cy="162" r="7" fill={p.primary} />
            <circle cx="700" cy="254" r="7" fill={p.secondary} />
          </g>
        )}

        {/* Motif 7: 3D Mathematical Lattice & Quantization Matrix */}
        {p.motif === 'lattice' && (
          <g>
            {[0, 1, 2, 3, 4].map((row) =>
              [0, 1, 2, 3, 4, 5].map((col) => {
                const x = 190 + col * 72 + row * 18;
                const y = 112 + row * 46 - col * 5;
                const active = (row + col) % 3 === 0;
                return (
                  <g key={`${row}-${col}`}>
                    {col < 5 && (
                      <line x1={x} y1={y} x2={x + 72} y2={y - 5} stroke={p.primary} strokeOpacity="0.25" strokeWidth="1" />
                    )}
                    {row < 4 && (
                      <line x1={x} y1={y} x2={x + 18} y2={y + 46} stroke={p.secondary} strokeOpacity="0.25" strokeWidth="1" />
                    )}
                    <circle
                      cx={x}
                      cy={y}
                      r={active ? 5.5 : 3}
                      fill={active ? p.primary : p.secondary}
                      fillOpacity={active ? '0.95' : '0.45'}
                    />
                  </g>
                );
              })
            )}
            <path d="M 262 248 L 352 153 L 496 194 L 586 107" fill="none" stroke={p.primary} strokeWidth="2.4" />
          </g>
        )}

        {/* Motif 8: Crystalline Fresnel Shield (IronWall / Supply-Chain Security) */}
        {p.motif === 'shield' && (
          <g>
            <path
              d="M 400 84 L 520 132 L 502 252 Q 486 308 400 338 Q 314 308 298 252 L 280 132 Z"
              fill={p.primary}
              fillOpacity="0.1"
              stroke={`url(#rim-${uid})`}
              strokeWidth="2.2"
            />
            <path
              d="M 400 112 L 492 148 L 478 242 Q 465 286 400 310 Q 335 286 322 242 L 308 148 Z"
              fill="none"
              stroke={p.secondary}
              strokeOpacity="0.55"
              strokeWidth="1.2"
            />
            <line x1="150" y1="208" x2="650" y2="208" stroke={p.secondary} strokeOpacity="0.7" strokeDasharray="6 4" strokeWidth="1.5" />
            <polygon points="400,152 444,208 400,264 356,208" fill={p.secondary} fillOpacity="0.16" stroke={p.secondary} strokeWidth="1.6" />
            <circle cx="400" cy="208" r="8" fill={p.primary} />
          </g>
        )}

        {/* Motif 9: Harmonic Damped Spring Curve (OptixZero 60fps UI) */}
        {p.motif === 'spring' && (
          <g>
            <line x1="100" y1="208" x2="700" y2="208" stroke="currentColor" strokeOpacity="0.22" strokeDasharray="4 4" />
            <path
              d="M 100 310 C 165 310, 200 105, 275 112 C 335 118, 365 268, 425 256 C 478 245, 505 178, 560 186 C 608 193, 640 212, 700 208"
              fill="none"
              stroke={`url(#rim-${uid})`}
              strokeWidth="3"
            />
            {[
              [275, 112],
              [425, 256],
              [560, 186],
              [700, 208],
            ].map(([cx, cy], idx) => (
              <g key={idx}>
                <circle cx={cx} cy={cy} r="14" fill={p.primary} fillOpacity="0.12" stroke={p.primary} strokeOpacity="0.55" />
                <circle cx={cx} cy={cy} r="4.5" fill={idx % 2 === 0 ? p.primary : p.secondary} />
              </g>
            ))}
          </g>
        )}

        {/* Motif 10: Signal Extraction Wave Harmonics (Shannon Entropy / Signal vs Noise) */}
        {p.motif === 'wave' && (
          <g>
            <path
              d="M 90 210 L 125 162 L 155 258 L 190 140 L 225 270 L 265 168 L 300 248 L 340 150 L 380 264 L 420 170 L 460 245 L 500 144 L 540 262 L 580 172 L 620 246 L 660 164 L 710 210"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.2"
              strokeWidth="1.4"
            />
            <path
              d="M 90 210 Q 195 110 300 210 T 510 210 T 710 210"
              fill="none"
              stroke={`url(#rim-${uid})`}
              strokeWidth="3.2"
            />
            <path
              d="M 90 210 Q 195 160 300 210 T 510 210 T 710 210"
              fill="none"
              stroke={p.secondary}
              strokeOpacity="0.55"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
          </g>
        )}

        {/* Bottom Architectural Footer Tag */}
        {!compact && (
          <g fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="10.5" fill="currentColor" fillOpacity="0.55">
            <text x="44" y="392">OPTIXZERO VECTOR · 0% GPU · 4K SHARP</text>
            <text x="756" y="392" textAnchor="end">kronvex.org/blog</text>
          </g>
        )}
      </svg>
    </div>
  );
}
