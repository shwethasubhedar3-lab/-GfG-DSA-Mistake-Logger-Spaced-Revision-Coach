import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Flag,
  Lightbulb,
  Loader2,
  Lock,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import type { CodeJudgeReport, MistakeFind } from '../types';
import { CodeDiffViewer } from './CodeDiffViewer';
import { JudgeReviewCard } from './JudgeReviewCard';

interface HintCoachPanelProps {
  find: MistakeFind;
  useAI: boolean;
  onRevealNextHint: (findId: string) => void;
  onRevealFix: (findId: string) => Promise<{ offlineLocked: boolean; offlineMessage?: string }>;
  onReportWrongSolution: (findId: string) => void;
  onSaveJudgeReport: (findId: string, report: CodeJudgeReport) => void;
}

const HINT_STAGE_LABELS = [
  'Hint 1 · Conceptual nudge',
  'Hint 2 · Structural direction',
  'Hint 3 · Edge cases to test',
] as const;

const NEXT_HINT_LABELS = [
  'Reveal Hint 1 (+5 XP)',
  'Reveal Hint 2 (+5 XP)',
  'Reveal Hint 3 (+5 XP)',
] as const;

/**
 * Progressive anti-spoiler hints + post-3-hints Fix Reveal with code-execution verification.
 * Never exposes the fix before all 3 hints are revealed.
 */
export function HintCoachPanel({
  find,
  useAI,
  onRevealNextHint,
  onRevealFix,
  onReportWrongSolution,
  onSaveJudgeReport,
}: HintCoachPanelProps) {
  const [isLoadingFix, setIsLoadingFix] = useState(false);
  const [offlineMsg, setOfflineMsg] = useState('');

  const revealedCount = Math.min(Math.max(find.hintsRevealed || 0, 0), 3);
  const hasMoreHints = revealedCount < 3;
  const crossedAllHints = revealedCount >= 3;

  const handleRevealFixClick = async () => {
    setOfflineMsg('');
    setIsLoadingFix(true);
    try {
      const outcome = await onRevealFix(find.id);
      if (outcome.offlineLocked) {
        setOfflineMsg(outcome.offlineMessage || 'Connect to AI to unlock the verified fix');
      }
    } finally {
      setIsLoadingFix(false);
    }
  };

  return (
    <div className="space-y-3 border-t pt-3" style={{ borderColor: 'var(--mq-border)' }}>
      <JudgeReviewCard
        find={find}
        useAI={useAI}
        onSaveJudgeReport={onSaveJudgeReport}
      />

      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--mq-text)' }}>
          <Lightbulb className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
          <span>Progressive Hints (Zero Spoilers)</span>
        </div>
        <span className="text-xs mq-muted tabular-nums">{revealedCount}/3 revealed</span>
      </div>

      {revealedCount > 0 ? (
        <ol className="space-y-2">
          {find.hints.slice(0, revealedCount).map((hint, idx) => (
            <li key={idx} className="mq-card-soft px-3.5 py-2.5 text-sm leading-relaxed">
              <div className="mb-0.5 text-xs font-bold" style={{ color: 'var(--mq-accent)' }}>
                {HINT_STAGE_LABELS[idx]}
              </div>
              <p style={{ color: 'var(--mq-text)' }}>{hint}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-xs mq-muted">
          Give it one more look first—or grab Hint 1 for a friendly nudge and +5 XP!
        </p>
      )}

      {/* Hint Reveal Button */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {hasMoreHints ? (
          <button
            type="button"
            onClick={() => onRevealNextHint(find.id)}
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: 'var(--mq-accent-soft)',
              color: 'var(--mq-text)',
              border: '1px solid var(--mq-border)',
            }}
          >
            <span>{NEXT_HINT_LABELS[revealedCount]}</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          <span
            className="inline-flex items-center gap-1.5 text-xs font-bold"
            style={{ color: 'var(--mq-accent)' }}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All 3 hints unlocked!</span>
          </span>
        )}
      </div>

      {/* Fix Reveal Gate (strictly locked until all 3 hints are revealed) */}
      {!crossedAllHints ? (
        <div
          className="flex items-center gap-2 rounded-xl border border-dashed px-3 py-2 text-xs mq-muted"
          style={{
            borderColor: 'var(--mq-border)',
            backgroundColor: 'var(--mq-surface-soft)',
          }}
        >
          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Reveal all 3 hints first to unlock the Fix Reveal!</span>
        </div>
      ) : (
        <div className="mq-card-soft space-y-3 p-4">
          {!find.fixRevealed || !find.verifiedFix ? (
            <div className="space-y-2.5">
              {!useAI ? (
                <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                  <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Connect to AI to unlock the verified fix</span>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={isLoadingFix}
                    onClick={handleRevealFixClick}
                    className="mq-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-bold disabled:opacity-60 cursor-pointer"
                  >
                    {isLoadingFix ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        <span>Running 5+ test cases &amp; verifying fix...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Still curious? Reveal the fix</span>
                      </>
                    )}
                  </button>
                  {offlineMsg && (
                    <p className="text-xs font-semibold text-amber-600 dark:text-amber-300">
                      {offlineMsg}
                    </p>
                  )}
                </>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Verification Badge + Complexity */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                {find.verifiedFix.verified ? (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{find.verifiedFix.verificationNote}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{find.verifiedFix.verificationNote}</span>
                  </span>
                )}

                <span className="font-mono text-xs font-semibold mq-muted tabular-nums">
                  Time: {find.verifiedFix.timeComplexity}
                </span>
              </div>

              {/* Side-by-side Code Diff Viewer */}
              <CodeDiffViewer
                userCode={find.code}
                correctedCode={find.verifiedFix.correctedCode}
                buggyLines={find.buggyLines}
                lineTooltips={find.lineTooltips}
                language={find.language}
              />

              {/* Plain-English Breakdown */}
              <div
                className="space-y-1.5 rounded-xl p-3.5 text-xs leading-relaxed"
                style={{
                  backgroundColor: 'var(--mq-surface)',
                  border: '1px solid var(--mq-border)',
                  color: 'var(--mq-muted)',
                }}
              >
                <p>
                  <strong className="font-bold" style={{ color: 'var(--mq-text)' }}>
                    What the mistake was:
                  </strong>{' '}
                  {find.verifiedFix.mistakeSummary}
                </p>
                <p>
                  <strong className="font-bold" style={{ color: 'var(--mq-text)' }}>
                    Why it happened:
                  </strong>{' '}
                  {find.verifiedFix.whyItHappened}
                </p>
                <p>
                  <strong className="font-bold" style={{ color: 'var(--mq-text)' }}>
                    How the fix solves it:
                  </strong>{' '}
                  {find.verifiedFix.howFixSolves}
                </p>
              </div>

              {/* Report Wrong Solution Button */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                {find.reportedWrongSolution ? (
                  <span
                    className="inline-flex items-center gap-1.5 text-xs font-bold"
                    style={{ color: 'var(--mq-accent)' }}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Thanks, you made the coach smarter! +10 XP</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onReportWrongSolution(find.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold mq-muted cursor-pointer"
                    style={{
                      backgroundColor: 'var(--mq-surface)',
                      border: '1px solid var(--mq-border)',
                    }}
                  >
                    <Flag className="h-3 w-3" aria-hidden="true" />
                    <span>Report wrong solution</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
