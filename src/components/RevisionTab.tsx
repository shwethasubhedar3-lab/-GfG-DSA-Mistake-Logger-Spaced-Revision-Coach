import React, { useState } from 'react';
import { CalendarCheck2, Check, ExternalLink, FlaskConical, Loader2, RotateCcw } from 'lucide-react';
import { judgeStudentCode } from '../lib/codeJudge';
import { formatFriendlyDate, getNextLadderLabel, getTodayDateStr } from '../lib/revision';
import type { CodeJudgeReport, MistakeFind } from '../types';
import { OutcomeBadge, PlatformBadge, SourceBadge } from './Badges';
import { HintCoachPanel } from './HintCoachPanel';

interface RevisionTabProps {
  dueFinds: MistakeFind[];
  useAI: boolean;
  onRevisionDecision: (findId: string, outcome: 'solved' | 'retry') => void;
  onRevealNextHint: (findId: string) => void;
  onRevealFix: (findId: string) => Promise<{ offlineLocked: boolean; offlineMessage?: string }>;
  onReportWrongSolution: (findId: string) => void;
  onSaveJudgeReport: (findId: string, report: CodeJudgeReport) => void;
  onGoToLog: () => void;
}

/**
 * Revision Time Tab:
 * Lists Mistake Finds due today (nextReview <= today) with progressive hints,
 * Fix Reveal after 3 hints, and spaced-ladder buttons ("Got it, re-solved!" / "Need another try").
 */
export function RevisionTab({
  dueFinds,
  useAI,
  onRevisionDecision,
  onRevealNextHint,
  onRevealFix,
  onReportWrongSolution,
  onSaveJudgeReport,
  onGoToLog,
}: RevisionTabProps) {
  const today = getTodayDateStr();
  const [openRetryId, setOpenRetryId] = useState<string | null>(null);
  const [retryCodes, setRetryCodes] = useState<Record<string, string>>({});
  const [judgingId, setJudgingId] = useState<string | null>(null);
  const [retryReports, setRetryReports] = useState<Record<string, CodeJudgeReport>>({});

  const handleJudgeRetry = async (find: MistakeFind) => {
    const attemptCode = (retryCodes[find.id] ?? find.code).trim();
    if (!attemptCode) return;
    setJudgingId(find.id);
    try {
      const report = await judgeStudentCode(
        {
          platform: find.platform,
          problemName: find.problemName,
          link: find.link,
          topic: find.topic,
          outcome: find.outcome,
          language: find.language,
          problemStatement: find.problemStatement,
          code: attemptCode,
        },
        { useAI }
      );
      setRetryReports((prev) => ({ ...prev, [find.id]: report }));
    } finally {
      setJudgingId(null);
    }
  };

  if (dueFinds.length === 0) {
    return (
      <section className="mq-card px-6 py-14 text-center">
        <div
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl"
          style={{
            backgroundColor: 'var(--mq-accent-soft)',
            color: 'var(--mq-accent)',
            border: '1px solid var(--mq-border)',
          }}
        >
          <CalendarCheck2 className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-lg font-extrabold" style={{ color: 'var(--mq-text)' }}>
          All caught up for today! Bugsy is cheering you on!
        </h1>
        <p className="mx-auto mt-1.5 max-w-md text-sm mq-muted">
          Every due Mistake Find has been reviewed. Log a new find or load demo data from the
          header to practice more.
        </p>
        <button
          type="button"
          onClick={onGoToLog}
          className="mq-btn-primary mt-5 px-4 py-2 text-sm font-bold cursor-pointer"
        >
          Log a Mistake Find (+20 XP)
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-extrabold" style={{ color: 'var(--mq-text)' }}>
          Revision Time ({dueFinds.length} ready)
        </h1>
        <p className="text-sm mq-muted">
          Spaced ladder: 1 → 3 → 7 days → Mastered (+30 XP per review, +50 XP for Mastered!).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {dueFinds.map((find) => (
          <article key={find.id} className="mq-card flex flex-col justify-between p-5">
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs mq-muted">
                    <span>{find.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold" style={{ color: 'var(--mq-accent)' }}>
                      Ready {formatFriendlyDate(find.nextReview, today)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Reviews: {find.reviewsDone}</span>
                  </div>

                  <h2 className="mt-1 text-base font-extrabold" style={{ color: 'var(--mq-text)' }}>
                    {find.link ? (
                      <a
                        href={find.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 hover:underline"
                      >
                        <span>{find.problemName}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      find.problemName
                    )}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <PlatformBadge platform={find.platform} />
                  <SourceBadge source={find.source} />
                  <OutcomeBadge outcome={find.outcome} />
                </div>
              </div>

              <div className="mq-card-soft p-3.5">
                <div className="text-xs font-bold" style={{ color: 'var(--mq-accent)' }}>
                  Pattern: {find.mistakeType}
                </div>
                <div className="mt-0.5 text-sm font-bold" style={{ color: 'var(--mq-text)' }}>
                  {find.label}
                </div>
                <p className="mt-1 text-xs leading-relaxed mq-muted">{find.explanation}</p>
              </div>

              <HintCoachPanel
                find={find}
                useAI={useAI}
                onRevealNextHint={onRevealNextHint}
                onRevealFix={onRevealFix}
                onReportWrongSolution={onReportWrongSolution}
                onSaveJudgeReport={onSaveJudgeReport}
              />

              {/* Re-solve Retry Judge Tester */}
              <div className="mq-card-soft p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold" style={{ color: 'var(--mq-text)' }}>
                    Ready to re-solve? Test your new code with Bugsy&apos;s Judge
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpenRetryId(openRetryId === find.id ? null : find.id)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--mq-surface)',
                      border: '1px solid var(--mq-border)',
                      color: 'var(--mq-text)',
                    }}
                  >
                    <FlaskConical className="h-3.5 w-3.5" style={{ color: 'var(--mq-accent)' }} aria-hidden="true" />
                    <span>{openRetryId === find.id ? 'Hide retry box' : 'Test my retry'}</span>
                  </button>
                </div>

                {openRetryId === find.id && (
                  <div className="space-y-2.5">
                    <textarea
                      rows={4}
                      value={retryCodes[find.id] ?? find.code}
                      onChange={(e) =>
                        setRetryCodes((prev) => ({ ...prev, [find.id]: e.target.value }))
                      }
                      placeholder="Paste your updated solution here to judge it..."
                      className="mq-input w-full px-3 py-2 font-mono text-xs"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={judgingId === find.id}
                        onClick={() => handleJudgeRetry(find)}
                        className="mq-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold disabled:opacity-60 cursor-pointer"
                      >
                        {judgingId === find.id ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            <span>Judging retry...</span>
                          </>
                        ) : (
                          <>
                            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Judge my retry</span>
                          </>
                        )}
                      </button>

                      {retryReports[find.id] && (
                        <span
                          className={`text-xs font-bold ${
                            retryReports[find.id].allPassed
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {retryReports[find.id].passedCount}/{retryReports[find.id].totalCount}{' '}
                          tests passed · Score {retryReports[find.id].judgeScore}/100
                        </span>
                      )}
                    </div>

                    {retryReports[find.id] && (
                      <div
                        className="rounded-xl p-2.5 text-xs space-y-1"
                        style={{
                          backgroundColor: 'var(--mq-surface)',
                          border: '1px solid var(--mq-border)',
                        }}
                      >
                        <p className="font-semibold" style={{ color: 'var(--mq-text)' }}>
                          {retryReports[find.id].compliments[0]}
                        </p>
                        <p className="mq-muted">{retryReports[find.id].review}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div
              className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4"
              style={{ borderColor: 'var(--mq-border)' }}
            >
              <span className="text-xs font-semibold mq-muted">{getNextLadderLabel(find)}</span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onRevisionDecision(find.id, 'retry')}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer"
                  style={{
                    backgroundColor: 'var(--mq-surface-soft)',
                    border: '1px solid var(--mq-border)',
                    color: 'var(--mq-text)',
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Need another try</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRevisionDecision(find.id, 'solved')}
                  className="mq-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Got it, re-solved!</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
