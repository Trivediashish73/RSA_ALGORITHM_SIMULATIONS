import { useEffect, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import type { RsaBlockStep } from '../rsa/types';
import { MathFormula } from './MathFormula';

interface BlockTraceListProps {
  mode: 'encrypt' | 'decrypt';
  steps: RsaBlockStep[];
}

function formatChar(ch: string | null): string {
  if (ch === null) return '';
  if (ch === ' ') return '␣';
  if (ch === '\n') return '↵';
  return ch;
}

export function BlockTraceList({ mode, steps }: BlockTraceListProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Reset selection when new steps arrive
  useEffect(() => {
    setSelectedIdx(0);
    setIsPlaying(false);
  }, [steps]);

  // Step-through animation player
  useEffect(() => {
    if (!isPlaying || steps.length <= 1) return;
    const timer = window.setInterval(() => {
      setSelectedIdx((prev) => {
        if (prev + 1 >= steps.length) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [isPlaying, steps.length]);

  if (!steps.length) return null;

  const safeIdx = selectedIdx < steps.length ? selectedIdx : 0;
  const active = steps[safeIdx];
  const isEncrypt = mode === 'encrypt';

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (safeIdx >= steps.length - 1) {
      setSelectedIdx(0);
    }
    setIsPlaying(true);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {isEncrypt ? 'Plain → Cipher Blocks' : 'Cipher → Plain Blocks'} ({steps.length})
        </span>

        {steps.length > 1 && (
          <button
            type="button"
            onClick={handleTogglePlay}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition hover:-translate-y-0.5 active:scale-95 ${
              isEncrypt
                ? 'border-fuchsia-500/40 bg-fuchsia-500/15 text-fuchsia-200 hover:bg-fuchsia-500/25'
                : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="h-3 w-3" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-3 w-3" />
                Animate Steps
              </>
            )}
          </button>
        )}
      </div>

      {/* Block chips */}
      <div className="custom-scrollbar flex gap-2.5 overflow-x-auto pb-2 pt-1">
        {steps.map((step, idx) => {
          const isSelected = idx === safeIdx;
          return (
            <button
              key={`${step.index}-${step.inputValue}-${idx}`}
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setSelectedIdx(idx);
              }}
              style={{ animationDelay: `${Math.min(idx * 45, 450)}ms` }}
              className={`animate-pop-in flex shrink-0 flex-col items-center rounded-2xl border px-3 py-2.5 text-xs transition duration-200 hover:-translate-y-1 active:scale-95 ${
                isSelected
                  ? isEncrypt
                    ? 'border-fuchsia-400 bg-slate-900 shadow-[0_0_20px_-4px_rgba(217,70,239,0.55)] ring-2 ring-fuchsia-400/30'
                    : 'border-emerald-400 bg-slate-900 shadow-[0_0_20px_-4px_rgba(52,211,153,0.55)] ring-2 ring-emerald-400/30'
                  : 'border-slate-700/80 bg-slate-900/60 hover:border-slate-500 hover:bg-slate-800/80'
              }`}
            >
              {step.charLabel !== null && isEncrypt && (
                <span className="mb-1.5 rounded-md bg-sky-500/20 px-2 py-0.5 font-mono text-[11px] font-bold text-sky-300 ring-1 ring-sky-400/30">
                  &apos;{formatChar(step.charLabel)}&apos;
                </span>
              )}
              <span
                className={`rounded-lg border px-2 py-0.5 font-mono font-bold ${
                  isEncrypt
                    ? 'border-sky-500/40 bg-sky-500/15 text-sky-200'
                    : 'border-fuchsia-500/40 bg-fuchsia-500/15 text-fuchsia-200'
                }`}
              >
                {isEncrypt ? `M=${step.inputValue}` : `C=${step.inputValue}`}
              </span>
              <ArrowRight
                className={`my-1.5 h-3.5 w-3.5 rotate-90 transition ${
                  isSelected ? 'text-white scale-110' : 'text-slate-500'
                }`}
              />
              <span
                className={`rounded-lg border px-2 py-0.5 font-mono font-bold ${
                  isEncrypt
                    ? 'border-fuchsia-500/40 bg-fuchsia-500/15 text-fuchsia-200'
                    : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                }`}
              >
                {isEncrypt ? `C=${step.outputValue}` : `M=${step.outputValue}`}
              </span>
              {step.charLabel !== null && !isEncrypt && (
                <span className="mt-1.5 rounded-md bg-emerald-500/20 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                  &apos;{formatChar(step.charLabel)}&apos;
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Block Detail + Square & Multiply Steps */}
      {active && (
        <div
          key={`detail-${safeIdx}-${active.inputValue}`}
          className="animate-slide-up space-y-2.5 rounded-2xl border border-slate-700/80 bg-slate-950/70 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold text-slate-300">
              Block #{safeIdx + 1}
              {active.charLabel !== null && (
                <span className="ml-2 rounded-md bg-slate-800 px-2 py-0.5 font-mono text-cyan-300">
                  &apos;{formatChar(active.charLabel)}&apos; ↔ ASCII{' '}
                  {isEncrypt ? active.inputValue : active.outputValue}
                </span>
              )}
            </div>
            <div
              className={`rounded-xl border px-3 py-1.5 text-sm font-semibold ${
                isEncrypt
                  ? 'border-fuchsia-500/40 bg-fuchsia-500/10 text-fuchsia-200'
                  : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
              }`}
            >
              <MathFormula tex={active.formulaTex} />
            </div>
          </div>

          {active.modPowSteps.length > 0 && (
            <details className="group">
              <summary className="cursor-pointer text-xs font-bold text-cyan-300 transition hover:text-cyan-200">
                Inspect Binary Exponentiation (Square &amp; Multiply)
              </summary>
              <div className="custom-scrollbar mt-2.5 max-h-48 overflow-auto rounded-xl border border-slate-800 bg-slate-900/90">
                <table className="w-full border-collapse text-left font-mono text-[11px]">
                  <thead className="border-b border-slate-800 bg-slate-950/80 font-sans text-slate-400">
                    <tr>
                      <th className="px-3 py-2">Bit</th>
                      <th className="px-3 py-2">Square Step</th>
                      <th className="px-3 py-2">Multiply Step (if bit = 1)</th>
                      <th className="px-3 py-2">Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {active.modPowSteps.map((mp) => (
                      <tr
                        key={mp.bitIndex}
                        className="border-b border-slate-800/60 last:border-b-0 hover:bg-slate-800/40"
                      >
                        <td className="px-3 py-1.5 font-bold text-amber-300">{mp.bit}</td>
                        <td className="px-3 py-1.5 text-slate-300">{mp.squareFormula}</td>
                        <td className="px-3 py-1.5 text-slate-300">
                          {mp.multiplyFormula ?? '—'}
                        </td>
                        <td className="px-3 py-1.5 font-bold text-cyan-300">{mp.runningResult}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
