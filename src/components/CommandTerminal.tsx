import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Terminal, X } from 'lucide-react';
import { KRONVEX_APPS, KRONVEX_MODELS, KRONVEX_SKILLS, ORG_META } from '../data/catalog';
import {
  TOTAL_VAULT_TRIALS,
  VAULT_EPIGRAPH,
  getVaultProgress,
  isRitualArmed,
  reopenUnlockedVault,
  resetVaultProgress,
  submitVaultTrial,
  unlockVaultWithChain,
  type DecryptedArchitectVault,
  type VaultTrialSpec,
} from '../utils/architectVaultCrypto';
import type { DetectedHardware } from '../types/kronvex';

interface CommandTerminalProps {
  open: boolean;
  onClose: () => void;
  hardware: DetectedHardware;
}

interface TermLine {
  type: 'input' | 'output' | 'accent';
  text: string;
}

export function CommandTerminal({ open, onClose, hardware }: CommandTerminalProps) {
  const navigate = useNavigate();
  const [cmdInput, setCmdInput] = useState('');
  const [history, setHistory] = useState<TermLine[]>([
    { type: 'accent', text: 'KRONVEX OS // MISSION CONTROL CLI v1.0.0' },
    { type: 'output', text: 'Type "help" to list available commands.' },
  ]);
  const inputRef = useRef<HTMLInputElement>(null);
  const termEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    termEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const runCommand = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const parts = cmd.split(/\s+/);
    const head = parts[0].toLowerCase();
    const arg = parts[1]?.toLowerCase() || '';

    const next: TermLine[] = [{ type: 'input', text: `kronvex> ${cmd}` }];

    if (head === 'help') {
      next.push(
        { type: 'accent', text: 'Available Commands:' },
        { type: 'output', text: '  status          — Organization telemetry & local client status' },
        { type: 'output', text: '  hardware        — Inspect your PC CPU, RAM & WebGPU readiness' },
        { type: 'output', text: '  apps            — List Windows & Android apps' },
        { type: 'output', text: '  models          — List downloadable & browser-runnable AI models' },
        { type: 'output', text: '  skills          — List KRONVEX AI agent skills' },
        { type: 'output', text: '  open <page>     — Navigate (home|apps|models|skills|top-21|papers|arcade|enterprise|constellation|vision|contact)' },
        { type: 'output', text: '  whoami          — Organization founder & mission brief' },
        { type: 'output', text: '  clear           — Clear terminal screen' }
      );
    } else if (head === 'clear') {
      setHistory([{ type: 'accent', text: 'Terminal cleared. Type "help" for commands.' }]);
      setCmdInput('');
      return;
    } else if (head === 'status') {
      next.push(
        { type: 'accent', text: `ORG: ${ORG_META.name} (${ORG_META.githubUrl})` },
        { type: 'output', text: `APPS: ${KRONVEX_APPS.length} tracked | MODELS: ${KRONVEX_MODELS.length} | SKILLS: ${KRONVEX_SKILLS.length}` },
        { type: 'output', text: 'HOSTING: GitHub Pages (100% Static · $0 Server Cost · Local-First AI)' }
      );
    } else if (head === 'hardware') {
      next.push(
        { type: 'accent', text: 'LOCAL CLIENT HARDWARE PROFILE:' },
        { type: 'output', text: `  OS:       ${hardware.os}` },
        { type: 'output', text: `  CPU:      ${hardware.cpuCores} logical threads` },
        { type: 'output', text: `  RAM Est:  ${hardware.ramGb ? `${hardware.ramGb} GB` : 'Browser-masked (4–8+ GB)'}` },
        { type: 'output', text: `  WebGPU:   ${hardware.webgpuSupported ? `ENABLED (${hardware.webgpuAdapter})` : 'Unavailable (WASM CPU fallback active)'}` }
      );
    } else if (head === 'apps') {
      KRONVEX_APPS.forEach((a) =>
        next.push({ type: 'output', text: `  • ${a.name} (${a.version}) [${a.platforms.join('/')}] — ${a.status.toUpperCase()}` })
      );
    } else if (head === 'models') {
      KRONVEX_MODELS.forEach((m) =>
        next.push({
          type: 'output',
          text: `  • ${m.name} [${m.parameters}] — ${m.browserRunnable ? 'BROWSER CHAT READY' : 'LOCAL GGUF/HF'}`,
        })
      );
    } else if (head === 'skills') {
      KRONVEX_SKILLS.forEach((s) =>
        next.push({ type: 'output', text: `  • ${s.slug} (${s.category}) — ${s.tagline}` })
      );
    } else if (head === 'whoami') {
      next.push(
        { type: 'accent', text: `${ORG_META.name} — Founded by ${ORG_META.founderName} (@khalid-naami)` },
        { type: 'output', text: ORG_META.tagline }
      );
    } else if (head === 'open' || head === 'cd' || head === 'goto') {
      const map: Record<string, string> = {
        home: '/',
        apps: '/apps',
        models: '/models',
        chat: '/models',
        skills: '/skills',
        top21: '/top-21',
        'top-21': '/top-21',
        radar: '/top-21',
        papers: '/research',
        research: '/research',
        arxiv: '/research',
        arcade: '/arcade',
        games: '/arcade',
        quiz: '/arcade',
        arena: '/arcade',
        chess: '/arcade?game=chess',
        orbital: '/arcade?game=orbital',
        constellation: '/constellation',
        enterprise: '/enterprise',
        solutions: '/enterprise',
        services: '/services',
        work: '/work',
        'case-studies': '/work',
        playbook: '/playbook',
        glossary: '/playbook',
        vision: '/vision',
        roadmap: '/vision',
        contact: '/contact',
      };
      if (map[arg]) {
        navigate(map[arg]);
        onClose();
        setCmdInput('');
        return;
      }
      next.push({ type: 'output', text: `Unknown target "${arg}". Try: open apps | models | skills | top-21 | arcade | chess | quiz | constellation | vision | contact` });
    } else if (head === 'vault') {
      const rest = parts.slice(1).join(' ').trim();
      const sub = parts[1]?.toLowerCase() || '';

      const formatTrialLines = (trial: VaultTrialSpec, cleared: number): TermLine[] => {
        const bar = '#'.repeat(cleared) + '-'.repeat(TOTAL_VAULT_TRIALS - cleared);
        const num = String(trial.id).padStart(2, '0');
        return [
          { type: 'accent', text: `[MATRIX ${bar}] ${String(cleared).padStart(2, '0')}/${TOTAL_VAULT_TRIALS} · ${trial.pillar}` },
          { type: 'output', text: `TRIAL ${num}/${TOTAL_VAULT_TRIALS} — ${trial.title}` },
          { type: 'output', text: `> ${trial.prompt}` },
          { type: 'output', text: 'Submit: vault <answer>   |   Commands: vault status · vault reset' },
        ];
      };

      const triggerVaultOpen = (payload: DecryptedArchitectVault, proofCode: string) => {
        setHistory((prev) => [
          ...prev,
          { type: 'accent', text: `[21/21 MATRIX BREACHED] All trials verified · Proof ${proofCode}` },
        ]);
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        window.dispatchEvent(new CustomEvent('kronvex-core-pulse', { detail: { x: cx, y: cy, pillar: 1 } }));
        window.setTimeout(() => {
          window.dispatchEvent(new CustomEvent('kronvex-core-pulse', { detail: { x: cx, y: cy, pillar: 2 } }));
        }, 160);
        window.dispatchEvent(
          new CustomEvent('kronvex-architect-vault', {
            detail: { payload, proofCode },
          })
        );
        onClose();
      };

      if (!isRitualArmed()) {
        next.push({
          type: 'output',
          text: '[VAULT LOCKED] 7-Node harmonic resonance inactive. Complete the Owl Crest pillar ritual first.',
        });
      } else if (!rest || sub === 'start' || sub === 'status') {
        const { cleared, currentTrial } = getVaultProgress();
        if (!currentTrial) {
          setHistory((prev) => [...prev, ...next]);
          setCmdInput('');
          void reopenUnlockedVault().then((res) => {
            if (res) {
              triggerVaultOpen(res.payload, res.proofCode);
            } else {
              resetVaultProgress();
              const fresh = getVaultProgress();
              if (fresh.currentTrial) {
                setHistory((prev) => [...prev, ...formatTrialLines(fresh.currentTrial!, 0)]);
              }
            }
          });
          return;
        }
        next.push(
          { type: 'accent', text: `// ${VAULT_EPIGRAPH}` },
          ...formatTrialLines(currentTrial, cleared)
        );
      } else if (sub === 'chamber' || sub === 'ui' || sub === 'gui' || sub === 'choose') {
        window.dispatchEvent(
          new CustomEvent('kronvex-matrix-gateway', {
            detail: { view: sub === 'choose' ? 'choose' : 'chamber' },
          })
        );
        onClose();
        setCmdInput('');
        return;
      } else if (sub === 'download' || sub === 'cli') {
        window.dispatchEvent(new CustomEvent('kronvex-matrix-gateway', { detail: { view: 'cli' } }));
        onClose();
        setCmdInput('');
        return;
      } else if (sub === 'reset') {
        resetVaultProgress();
        const fresh = getVaultProgress();
        next.push(
          { type: 'accent', text: '[MATRIX RESET] Trial progress cleared to 00/21.' },
          ...(fresh.currentTrial ? formatTrialLines(fresh.currentTrial, 0) : [])
        );
      } else if (sub === 'chain') {
        const chainArg = parts.slice(2).join(' ').trim();
        setHistory((prev) => [...prev, ...next]);
        setCmdInput('');
        void unlockVaultWithChain(chainArg).then((res) => {
          if (res.status === 'unlocked' && res.payload && res.proofCode) {
            triggerVaultOpen(res.payload, res.proofCode);
          } else {
            const failTrial = res.nextTrial ? ` (mismatch at Trial ${String(res.nextTrial.id).padStart(2, '0')}/21)` : '';
            setHistory((prev) => [
              ...prev,
              { type: 'output', text: `[ACCESS DENIED] 21-Trial chain verification failed${failTrial}.` },
            ]);
          }
        });
        return;
      } else {
        setHistory((prev) => [...prev, ...next]);
        setCmdInput('');
        void submitVaultTrial(rest).then((res) => {
          if (res.status === 'ritual_required') {
            setHistory((prev) => [
              ...prev,
              {
                type: 'output',
                text: '[VAULT LOCKED] 7-Node harmonic resonance inactive. Complete the Owl Crest pillar ritual first.',
              },
            ]);
          } else if (res.status === 'unsupported') {
            setHistory((prev) => [
              ...prev,
              { type: 'output', text: '[VAULT ERROR] Web Crypto API unavailable in this browser context.' },
            ]);
          } else if (res.status === 'wrong_answer') {
            const n = String((res.clearedCount ?? 0) + 1).padStart(2, '0');
            setHistory((prev) => [
              ...prev,
              { type: 'output', text: `[TRIAL ${n}/${TOTAL_VAULT_TRIALS} REJECTED] Signal mismatch. Re-evaluate and try again.` },
            ]);
          } else if (res.status === 'advanced' && res.nextTrial) {
            const passed = res.clearedCount ?? 0;
            setHistory((prev) => [
              ...prev,
              { type: 'accent', text: `[TRIAL ${String(passed).padStart(2, '0')}/${TOTAL_VAULT_TRIALS} CLEARED]` },
              ...formatTrialLines(res.nextTrial!, passed),
            ]);
          } else if (res.status === 'unlocked' && res.payload && res.proofCode) {
            triggerVaultOpen(res.payload, res.proofCode);
          }
        });
        return;
      }
    } else {
      next.push({ type: 'output', text: `Command not found: "${head}". Type "help" to see available commands.` });
    }

    setHistory((prev) => [...prev, ...next]);
    setCmdInput('');
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-950/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-700/80 bg-white dark:bg-[#080E1C] text-slate-900 dark:text-slate-100 shadow-2xl shadow-slate-950/30 dark:shadow-sky-950/50"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#050914]">
          <div
            dir="ltr"
            className="px-3 py-1 rounded-md text-xs font-mono flex items-center gap-1.5 whitespace-nowrap bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/40 font-semibold"
          >
            <Terminal className="w-3.5 h-3.5" /> kronvex&gt; CLI
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-slate-900 dark:text-white hover:text-black dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div dir="ltr" className="p-4 font-mono text-xs bg-[#080E1C] text-slate-100 text-left">
            <div className="h-64 overflow-y-auto space-y-1.5 pr-1 mb-3">
              {history.map((line, i) => (
                <div
                  key={i}
                  className={
                    line.type === 'input'
                      ? 'text-sky-400 font-semibold'
                      : line.type === 'accent'
                      ? 'text-emerald-400 font-semibold'
                      : 'text-slate-100 whitespace-pre-wrap'
                  }
                >
                  {line.text}
                </div>
              ))}
              <div ref={termEndRef} />
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCommand(cmdInput);
              }}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#050914] border border-slate-700/80"
            >
              <span className="text-emerald-400 font-bold select-none">kronvex&gt;</span>
              <input
                ref={inputRef}
                value={cmdInput}
                onChange={(e) => setCmdInput(e.target.value)}
                placeholder="help | hardware | models | apps | skills | open models"
                className="w-full bg-transparent text-slate-100 placeholder-slate-400 focus:outline-none"
              />
            </form>
        </div>
      </div>
    </div>
  );
}
