import React, { useState } from 'react';
import {
  CheckCircle2,
  FlaskConical,
  HeartHandshake,
  Loader2,
  Scale,
  Sparkles,
} from 'lucide-react';
import { judgeStudentCode } from '../lib/codeJudge';
import type { CodeJudgeReport, MistakeFind } from '../types';
import { SourceBadge } from './Badges';

interface JudgeReviewCardProps {
  find: MistakeFind;
  useAI: boolean;
  onSaveJudgeReport: (findId: string, report: CodeJudgeReport) => void;
}

/**
 * Displays Bugsy's warm Compliments, constructive Judge Review & Score,
 * and a Live Test Runner that executes 5 test cases against the student's code
 * via Gemini's codeExecution sandbox without giving away the fix code.
 */
export function JudgeReviewCard({
  find,
  useAI,
  onSaveJudgeReport,
}: JudgeReviewCardProps) {
  const [isJudging, setIsJudging] = useState(false);

  const review = find.judgeReview;
  const liveReport = find.latestJudgeReport;

  const handleRunLiveJudge = async () => {
    setIsJudging(true);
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
          code: find.code,
        },
        { useAI }
      );
      onSaveJudgeReport(find.id, report);
    } finally {
      setIsJudging(false);
    }
  };

  if (!review && !find.code.trim()) {
    return null;
  }

  return (
    <div
      className="mq-card-soft p-4 space-y-3"
      style={{ borderColor: 'var(--mq-border)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-extrabold" style={{ color: 'var(--mq-text)' }}>
          <Scale className="h-4 w-4" style={{ color: 'var(--mq-accent)' }} aria-hidden="true" />
          <span>Bugsy&apos;s Compliments &amp; Judge Review</span>
        </div>

        {review && (
          <span
            className="rounded-lg px-2 py-0.5 font-mono text-xs font-bold tabular-nums"
            style={{
              backgroundColor: 'var(--mq-accent-soft)',
              color: 'var(--mq-text)',
              border: '1px solid var(--mq-border)',
            }}
          >
            Judge Score: {liveReport ? liveReport.judgeScore : review.judgeScore}/100
          </span>
        )}
      </div>

      {/* Compliments First! */}
      {review && review.compliments.length > 0 && (
        <div
          className="rounded-xl p-3 space-y-1.5"
          style={{
            backgroundColor: 'var(--mq-surface)',
            border: '1px solid var(--mq-border)',
          }}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
            <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
            <span>What you did great</span>
          </div>
          <ul className="space-y-1 text-xs leading-relaxed" style={{ color: 'var(--mq-text)' }}>
            {review.compliments.map((c, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-amber-500" aria-hidden="true" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Verdict & Mentor Review */}
      {review && (
        <div className="space-y-1.5 text-xs leading-relaxed">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold" style={{ color: 'var(--mq-text)' }}>
              {review.verdictLabel}
            </span>
            <span className="font-mono text-[11px] mq-muted">{review.complexityReadout}</span>
          </div>
          <p className="mq-muted">{review.reviewSummary}</p>
        </div>
      )}

      {/* Live Judge Test Runner */}
      {find.code.trim().length > 0 && (
        <div className="pt-1 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              disabled={isJudging}
              onClick={handleRunLiveJudge}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
              style={{
                backgroundColor: 'var(--mq-surface)',
                border: '1px solid var(--mq-border)',
                color: 'var(--mq-text)',
              }}
            >
              {isJudging ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Judge running 5 test cases...</span>
                </>
              ) : (
                <>
                  <FlaskConical className="h-3.5 w-3.5" style={{ color: 'var(--mq-accent)' }} aria-hidden="true" />
                  <span>{liveReport ? 'Re-run Judge Tests' : 'Run Live Judge Tests'}</span>
                </>
              )}
            </button>

            {liveReport && <SourceBadge source={liveReport.source} />}
          </div>

          {liveReport && (
            <div
              className="rounded-xl p-3 space-y-2.5"
              style={{
                backgroundColor: 'var(--mq-surface)',
                border: '1px solid var(--mq-border)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold" style={{ color: 'var(--mq-text)' }}>
                  {liveReport.allPassed
                    ? `All ${liveReport.totalCount} Judge Tests Passed!`
                    : `${liveReport.passedCount}/${liveReport.totalCount} Judge Tests Passed`}
                </span>
                <span className="text-[11px] mq-muted">{liveReport.review}</span>
              </div>

              <div className="space-y-1.5">
                {liveReport.testCases.map((tc, i) => (
                  <div
                    key={i}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[11px]"
                    style={{
                      backgroundColor: 'var(--mq-surface-soft)',
                      border: '1px solid var(--mq-border)',
                    }}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-bold" style={{ color: 'var(--mq-text)' }}>
                        {tc.name}
                      </span>
                      <span className="ml-1.5 mq-muted">({tc.inputSummary})</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono shrink-0">
                      <span className="mq-muted">
                        Got: {tc.actual} · Exp: {tc.expected}
                      </span>
                      {tc.passed ? (
                        <span className="inline-flex items-center gap-0.5 font-bold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          <span>Pass</span>
                        </span>
                      ) : (
                        <span className="font-bold text-amber-600 dark:text-amber-400">
                          Needs tweak
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
