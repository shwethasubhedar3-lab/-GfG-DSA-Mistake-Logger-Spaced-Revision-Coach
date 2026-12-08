import React from 'react';
import {
  CalendarRange,
  Compass,
  Printer,
  Sparkles,
  Target,
} from 'lucide-react';
import type { WeeklyReportData } from '../types';
import { OutcomeBadge, PlatformBadge, StatusBadge } from './Badges';
import { BugsyMascot } from './BugsyMascot';
import { CodeDiffViewer } from './CodeDiffViewer';

interface WeeklyReviewTabProps {
  report: WeeklyReportData | null;
  intervalDays: number;
  weeklyDue: boolean;
  hasFinds: boolean;
  onChangeInterval: (days: number) => void;
  onGenerateReport: () => void;
  onGoToLog: () => void;
}

/**
 * Weekly Review Tab (every N days, default 7):
 * - Configurable interval setting
 * - Cheerful summary, top 3 recurring patterns, top 2-3 Power-up areas with Guidance Plans
 * - Per-find breakdown with highlighted buggy lines + side-by-side corrected diff code
 * - Print-friendly "Export report" button
 */
export function WeeklyReviewTab({
  report,
  intervalDays,
  weeklyDue,
  hasFinds,
  onChangeInterval,
  onGenerateReport,
  onGoToLog,
}: WeeklyReviewTabProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Controls & Interval Setting (hidden when printing) */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-lg font-extrabold" style={{ color: 'var(--mq-text)' }}>
            Weekly Review &amp; Power-Up Plan
          </h1>
          <p className="text-sm mq-muted">
            Generated every {intervalDays} days—celebrate your catches and train top Power-up
            areas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label
            className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--mq-surface)',
              border: '1px solid var(--mq-border)',
              color: 'var(--mq-text)',
            }}
          >
            <span>Review every</span>
            <select
              aria-label="Weekly review interval in days"
              value={intervalDays}
              onChange={(e) => onChangeInterval(Number(e.target.value))}
              className="mq-input px-1.5 py-0.5 text-xs font-bold cursor-pointer"
            >
              <option value={3}>3 days</option>
              <option value={7}>7 days</option>
              <option value={14}>14 days</option>
            </select>
          </label>

          <button
            type="button"
            disabled={!hasFinds}
            onClick={onGenerateReport}
            className="mq-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold disabled:opacity-45 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{weeklyDue ? 'Generate Weekly Review (Ready!)' : 'Refresh Weekly Review'}</span>
          </button>

          {report && (
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--mq-surface)',
                border: '1px solid var(--mq-border)',
                color: 'var(--mq-text)',
              }}
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export report</span>
            </button>
          )}
        </div>
      </div>

      {!hasFinds ? (
        <section className="mq-card px-6 py-14 text-center">
          <div
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: 'var(--mq-accent-soft)',
              border: '1px solid var(--mq-border)',
            }}
          >
            <BugsyMascot size="md" />
          </div>
          <h2 className="mt-4 text-lg font-extrabold" style={{ color: 'var(--mq-text)' }}>
            No Mistake Finds yet, ready for your first adventure?
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm mq-muted">
            Log a few Mistake Finds (or load demo data) to unlock your Weekly Review and Power-up
            Guidance Plan.
          </p>
          <button
            type="button"
            onClick={onGoToLog}
            className="mq-btn-primary mt-5 px-4 py-2 text-sm font-bold cursor-pointer"
          >
            Log Mistake Find (+20 XP)
          </button>
        </section>
      ) : !report ? (
        <section className="mq-hero p-6 text-center">
          <CalendarRange className="mx-auto h-8 w-8 opacity-90" />
          <h2 className="mt-3 text-base font-extrabold">
            Your Weekly Review is ready to build!
          </h2>
          <p className="mt-1 text-sm opacity-90">
            Click &ldquo;Generate Weekly Review&rdquo; above (or &ldquo;Fast forward 7 days&rdquo;
            in the header) to see your highlighted Mistake Finds, patterns, and Power-up guidance.
          </p>
          <button
            type="button"
            onClick={onGenerateReport}
            className="mt-4 rounded-xl px-4 py-2 text-xs font-bold shadow-sm cursor-pointer"
            style={{
              backgroundColor: 'var(--mq-surface)',
              color: 'var(--mq-text)',
              border: 'var(--mq-border-width) solid var(--mq-border)',
            }}
          >
            Generate Weekly Review
          </button>
        </section>
      ) : (
        <div className="space-y-6">
          {/* Cheerful Summary Banner */}
          <section className="mq-hero p-5 sm:p-6 print-break-inside-avoid">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.24)',
                    border: '1.5px solid rgba(255, 255, 255, 0.35)',
                  }}
                >
                  <BugsyMascot size="md" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider opacity-85">
                    Weekly Review · {report.windowStart} to {report.windowEnd}
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold">{report.summaryMessage}</h2>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-xs font-bold tabular-nums">
                <span
                  className="rounded-xl px-3 py-1.5"
                  style={{
                    backgroundColor: 'var(--mq-surface)',
                    color: 'var(--mq-text)',
                    border: '1px solid var(--mq-border)',
                  }}
                >
                  {report.totalFound} Found
                </span>
                <span
                  className="rounded-xl px-3 py-1.5"
                  style={{
                    backgroundColor: 'var(--mq-surface)',
                    color: 'var(--mq-text)',
                    border: '1px solid var(--mq-border)',
                  }}
                >
                  {report.totalFixed} Fixed
                </span>
              </div>
            </div>
          </section>

          {/* Top 3 Recurring Patterns + Top 2-3 Power-up Areas */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 print-break-inside-avoid">
            <section className="mq-card lg:col-span-4 p-5">
              <h3 className="text-base font-extrabold" style={{ color: 'var(--mq-text)' }}>
                Top 3 Recurring Patterns
              </h3>
              <p className="mt-0.5 text-xs mq-muted">
                Patterns you spotted most often this cycle
              </p>

              <ul className="mt-4 space-y-2.5">
                {report.topPatterns.map((p, idx) => (
                  <li
                    key={p.pattern}
                    className="mq-card-soft flex items-center justify-between px-3.5 py-2.5 text-sm"
                  >
                    <span className="font-semibold" style={{ color: 'var(--mq-text)' }}>
                      {idx + 1}. {p.pattern}
                    </span>
                    <span
                      className="font-mono text-xs font-bold tabular-nums"
                      style={{ color: 'var(--mq-accent)' }}
                    >
                      {p.count}x
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Power-up Areas & Guidance Plan */}
            <section className="mq-card lg:col-span-8 p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Compass className="h-5 w-5" style={{ color: 'var(--mq-accent)' }} aria-hidden="true" />
                <div>
                  <h3 className="text-base font-extrabold" style={{ color: 'var(--mq-text)' }}>
                    Power-Up Areas &amp; Guidance Plans
                  </h3>
                  <p className="text-xs mq-muted">
                    Your top training zones with core ideas, practice types, and mini quests
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {report.powerUpAreas.map((area) => (
                  <div key={area.topic} className="mq-card-soft p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold" style={{ color: 'var(--mq-text)' }}>
                        {area.topic}
                      </span>
                      <span
                        className="font-mono text-xs font-bold tabular-nums"
                        style={{ color: 'var(--mq-accent)' }}
                      >
                        {area.mistakeCount} finds
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed mq-muted">
                      <strong className="font-bold" style={{ color: 'var(--mq-text)' }}>
                        Core idea:
                      </strong>{' '}
                      {area.coreIdea}
                    </p>

                    <div>
                      <div className="text-[11px] font-bold mq-muted">
                        3 practice problem types:
                      </div>
                      <ul className="mt-1 space-y-1 text-xs mq-muted">
                        {area.practiceTypes.map((pt, i) => (
                          <li key={i}>• {pt}</li>
                        ))}
                      </ul>
                    </div>

                    <div
                      className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                      style={{
                        backgroundColor: 'var(--mq-accent-soft)',
                        border: '1px solid var(--mq-border)',
                        color: 'var(--mq-text)',
                      }}
                    >
                      <Target className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Mini quest: {area.miniQuest}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Detailed Weekly Mistake Finds with Highlighted Buggy Code + Diff Corrected Code */}
          <section className="space-y-4">
            <h3 className="text-base font-extrabold" style={{ color: 'var(--mq-text)' }}>
              This Week&apos;s Mistake Finds &amp; Corrected Code ({report.finds.length})
            </h3>

            {report.finds.map((find) => (
              <article key={find.id} className="mq-card p-5 space-y-4 print-break-inside-avoid">
                <div
                  className="flex flex-wrap items-start justify-between gap-2 border-b pb-3"
                  style={{ borderColor: 'var(--mq-border)' }}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs mq-muted">
                      <span>{find.topic}</span>
                      <span aria-hidden="true">·</span>
                      <span>{find.mistakeType}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{find.createdAt}</span>
                    </div>
                    <h4 className="mt-1 text-base font-extrabold" style={{ color: 'var(--mq-text)' }}>
                      {find.problemName}
                    </h4>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <PlatformBadge platform={find.platform} />
                    <OutcomeBadge outcome={find.outcome} />
                    <StatusBadge status={find.status} />
                  </div>
                </div>

                {/* Highlighted Exact What Went Wrong */}
                <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-800/80 dark:bg-amber-950/40 dark:text-amber-100">
                  <strong className="font-semibold">What went wrong:</strong> {find.whatWentWrong}
                </div>

                {/* Highlighted User Code + Side-by-Side Corrected Diff Code */}
                <CodeDiffViewer
                  userCode={find.code}
                  correctedCode={find.verifiedFix?.correctedCode}
                  buggyLines={find.buggyLines}
                  lineTooltips={find.lineTooltips}
                  language={find.language}
                />
              </article>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}
