import React, { useState } from 'react';
import { Check, Copy, Info } from 'lucide-react';
import type { CodeLanguage } from '../types';

interface CodeDiffViewerProps {
  userCode: string;
  correctedCode?: string;
  buggyLines: number[];
  lineTooltips: Record<number, string>;
  language: CodeLanguage;
}

/**
 * Side-by-side diff-style viewer:
 * - Left: user's code with buggyLines highlighted yellow + friendly tooltip per line
 * - Right: corrected runnable code with changed/added lines highlighted green
 */
export function CodeDiffViewer({
  userCode,
  correctedCode,
  buggyLines,
  lineTooltips,
  language,
}: CodeDiffViewerProps) {
  const [copied, setCopied] = useState(false);

  const userLines = (userCode || '// No code entered').split('\n');
  const buggySet = new Set(buggyLines);

  const correctedLines = correctedCode ? correctedCode.split('\n') : [];
  const originalTrimmedSet = new Set(userLines.map((l) => l.trim()).filter(Boolean));

  const handleCopy = async () => {
    if (!correctedCode) return;
    try {
      await navigator.clipboard.writeText(correctedCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      {/* Left: User's Code with Buggy Lines Highlighted Yellow */}
      <div className="overflow-hidden rounded-xl border border-amber-300 bg-white dark:border-amber-800/70 dark:bg-slate-950">
        <div className="flex items-center justify-between border-b border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200">
          <span>Your Attempt ({language}) · Highlighted spots</span>
          <span className="font-mono text-[11px] tabular-nums">
            {buggyLines.length} spot{buggyLines.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="max-h-80 overflow-auto font-mono text-xs leading-relaxed">
          {userLines.map((lineText, idx) => {
            const lineNum = idx + 1;
            const isBuggy = buggySet.has(lineNum);
            const tooltip = lineTooltips[lineNum];

            return (
              <div
                key={lineNum}
                title={tooltip || (isBuggy ? 'Bugsy spotted a clue on this line!' : undefined)}
                className={`group flex items-start gap-2.5 px-3 py-0.5 ${
                  isBuggy
                    ? 'bg-amber-200/75 text-slate-950 dark:bg-amber-500/25 dark:text-amber-100'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                <span className="w-6 shrink-0 select-none text-right text-[11px] text-slate-400 tabular-nums">
                  {lineNum}
                </span>
                <div className="min-w-0 flex-1">
                  <pre className="whitespace-pre-wrap break-all">{lineText || ' '}</pre>
                  {isBuggy && tooltip && (
                    <div className="mt-0.5 mb-1 inline-flex items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 font-sans text-[11px] font-medium text-amber-950 dark:bg-amber-900/70 dark:text-amber-100">
                      <Info className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{tooltip}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Corrected Code with Changed Lines Highlighted Green */}
      {correctedCode ? (
        <div className="overflow-hidden rounded-xl border border-emerald-300 bg-white dark:border-emerald-800/70 dark:bg-slate-950">
          <div className="flex items-center justify-between border-b border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200">
            <span>Corrected Code ({language}) · Diff view</span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded border border-emerald-300 bg-white px-2 py-0.5 text-[11px] font-medium text-emerald-800 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-slate-900 dark:text-emerald-200 dark:hover:bg-slate-800 cursor-pointer print:hidden"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <div className="max-h-80 overflow-auto font-mono text-xs leading-relaxed">
            {correctedLines.map((lineText, idx) => {
              const lineNum = idx + 1;
              const trimmed = lineText.trim();
              const isChangedOrAdded = trimmed.length > 0 && !originalTrimmedSet.has(trimmed);

              return (
                <div
                  key={lineNum}
                  className={`flex items-start gap-2.5 px-3 py-0.5 ${
                    isChangedOrAdded
                      ? 'bg-emerald-100/90 text-emerald-950 dark:bg-emerald-500/20 dark:text-emerald-100'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="w-6 shrink-0 select-none text-right text-[11px] text-slate-400 tabular-nums">
                    {isChangedOrAdded ? '+' : lineNum}
                  </span>
                  <pre className="min-w-0 flex-1 whitespace-pre-wrap break-all">
                    {lineText || ' '}
                  </pre>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
          Reveal all 3 hints and click &ldquo;Still curious? Reveal the fix&rdquo; to generate the
          verified side-by-side fix.
        </div>
      )}
    </div>
  );
}
