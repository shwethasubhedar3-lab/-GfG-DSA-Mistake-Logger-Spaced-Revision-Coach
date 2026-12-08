import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, Search, Table2 } from 'lucide-react';
import { formatFriendlyDate } from '../lib/revision';
import { PLATFORMS, type CodeJudgeReport, type MistakeFind, type MistakeStatus, type Platform } from '../types';
import { OutcomeBadge, PlatformBadge, SourceBadge, StatusBadge } from './Badges';
import { HintCoachPanel } from './HintCoachPanel';

interface AllFindsTabProps {
  finds: MistakeFind[];
  useAI: boolean;
  onRevealNextHint: (findId: string) => void;
  onRevealFix: (findId: string) => Promise<{ offlineLocked: boolean; offlineMessage?: string }>;
  onReportWrongSolution: (findId: string) => void;
  onSaveJudgeReport: (findId: string, report: CodeJudgeReport) => void;
  onGoToLog: () => void;
}

export function AllFindsTab({
  finds,
  useAI,
  onRevealNextHint,
  onRevealFix,
  onReportWrongSolution,
  onSaveJudgeReport,
  onGoToLog,
}: AllFindsTabProps) {
  const [query, setQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState<'all' | Platform>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | MistakeStatus>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return finds.filter((item) => {
      if (platformFilter !== 'all' && item.platform !== platformFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.problemName.toLowerCase().includes(q) ||
        item.platform.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        item.label.toLowerCase().includes(q) ||
        item.mistakeType.toLowerCase().includes(q)
      );
    });
  }, [finds, query, platformFilter, statusFilter]);

  if (finds.length === 0) {
    return (
      <section className="mq-card px-6 py-14 text-center">
        <div
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl"
          style={{
            backgroundColor: 'var(--mq-surface-soft)',
            color: 'var(--mq-text)',
            border: '1px solid var(--mq-border)',
          }}
        >
          <Table2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-lg font-extrabold" style={{ color: 'var(--mq-text)' }}>
          No Mistake Finds yet, ready for your first adventure?
        </h1>
        <p className="mx-auto mt-1.5 max-w-md text-sm mq-muted">
          Every bug you log across any coding platform shows up in your quest journal here.
        </p>
        <button
          type="button"
          onClick={onGoToLog}
          className="mq-btn-primary mt-5 px-4 py-2 text-sm font-bold cursor-pointer"
        >
          Log first Mistake Find (+20 XP)
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold" style={{ color: 'var(--mq-text)' }}>
            All Mistake Finds ({filtered.length})
          </h1>
          <p className="text-sm mq-muted">
            Click any row to inspect hints, highlighted lines, and verified fixes.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-56">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 mq-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search problem, topic, pattern..."
              aria-label="Search Mistake Finds"
              className="mq-input w-full py-1.5 pl-9 pr-3 text-sm placeholder:opacity-60"
            />
          </div>

          <select
            aria-label="Filter by platform"
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value as 'all' | Platform)}
            className="mq-input px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <option value="all">All Platforms</option>
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <div
            className="inline-flex items-center rounded-xl p-0.5"
            style={{
              backgroundColor: 'var(--mq-surface-soft)',
              border: '1px solid var(--mq-border)',
            }}
          >
            {(['all', 'active', 'mastered'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className="rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition-all cursor-pointer"
                style={
                  statusFilter === st
                    ? {
                        backgroundColor: 'var(--mq-accent)',
                        color: 'var(--mq-accent-text)',
                      }
                    : {
                        color: 'var(--mq-muted)',
                      }
                }
              >
                {st === 'active' ? 'Training' : st}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mq-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr
                className="border-b text-xs font-bold"
                style={{
                  borderColor: 'var(--mq-border)',
                  backgroundColor: 'var(--mq-surface-soft)',
                  color: 'var(--mq-muted)',
                }}
              >
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Platform</th>
                <th className="px-4 py-3">Problem</th>
                <th className="px-4 py-3">Topic</th>
                <th className="px-4 py-3">Outcome</th>
                <th className="px-4 py-3">Pattern</th>
                <th className="px-4 py-3">Next Revision</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--mq-border)' }}>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-sm mq-muted">
                    No Mistake Finds match your current filter.
                  </td>
                </tr>
              ) : (
                filtered.map((find) => {
                  const isExpanded = expandedId === find.id;
                  return (
                    <React.Fragment key={find.id}>
                      <tr
                        onClick={() => setExpandedId(isExpanded ? null : find.id)}
                        className="cursor-pointer transition-colors hover:opacity-90"
                        style={{ borderColor: 'var(--mq-border)' }}
                      >
                        <td className="px-4 py-3 font-mono text-xs mq-muted whitespace-nowrap tabular-nums">
                          {find.createdAt}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <PlatformBadge platform={find.platform} />
                        </td>
                        <td
                          className="px-4 py-3 font-semibold"
                          style={{ color: 'var(--mq-text)' }}
                        >
                          <div className="flex items-center gap-2">
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4 shrink-0 mq-muted" />
                            ) : (
                              <ChevronRight className="h-4 w-4 shrink-0 mq-muted" />
                            )}
                            <span className="truncate max-w-[200px]">{find.problemName}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 mq-muted whitespace-nowrap">{find.topic}</td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <OutcomeBadge outcome={find.outcome} />
                        </td>
                        <td className="px-4 py-3 mq-muted max-w-[210px] truncate">
                          {find.label}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs mq-muted whitespace-nowrap tabular-nums">
                          {find.status === 'mastered'
                            ? 'Mastered'
                            : `${find.nextReview} (${formatFriendlyDate(find.nextReview)})`}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <StatusBadge status={find.status} />
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr style={{ backgroundColor: 'var(--mq-surface-soft)' }}>
                          <td colSpan={8} className="px-4 py-4 sm:px-6">
                            <div className="space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <SourceBadge source={find.source} />
                                  <span className="text-xs mq-muted tabular-nums">
                                    Language: {find.language} · Reviews: {find.reviewsDone}
                                  </span>
                                </div>
                                {find.link && (
                                  <a
                                    href={find.link}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                                    style={{ color: 'var(--mq-accent)' }}
                                  >
                                    <span>Open on {find.platform}</span>
                                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                  </a>
                                )}
                              </div>

                              <p className="text-sm mq-muted">
                                <strong className="font-bold" style={{ color: 'var(--mq-text)' }}>
                                  What went wrong:
                                </strong>{' '}
                                {find.whatWentWrong}
                              </p>

                              <HintCoachPanel
                                find={find}
                                useAI={useAI}
                                onRevealNextHint={onRevealNextHint}
                                onRevealFix={onRevealFix}
                                onReportWrongSolution={onReportWrongSolution}
                                onSaveJudgeReport={onSaveJudgeReport}
                              />
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
