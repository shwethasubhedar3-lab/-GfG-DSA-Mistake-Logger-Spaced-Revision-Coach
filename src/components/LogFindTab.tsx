import React, { useEffect, useState } from 'react';
import { Calendar, ExternalLink, Link2, Loader2, Sparkles } from 'lucide-react';
import { QUICK_PRESETS } from '../lib/demoData';
import { detectPlatformFromUrl } from '../lib/platformSync';
import { formatFriendlyDate } from '../lib/revision';
import {
  LANGUAGES,
  OUTCOMES,
  PLATFORMS,
  TOPICS,
  type CodeJudgeReport,
  type CodeLanguage,
  type MistakeFind,
  type MistakeFindInput,
  type Outcome,
  type Platform,
  type Topic,
} from '../types';
import { OutcomeBadge, PlatformBadge, SourceBadge } from './Badges';
import { BugsyMascot } from './BugsyMascot';
import { HintCoachPanel } from './HintCoachPanel';

interface LogFindTabProps {
  useAI: boolean;
  onLogFind: (input: MistakeFindInput) => Promise<MistakeFind>;
  latestFind: MistakeFind | null;
  prefillDraft?: Partial<MistakeFindInput> | null;
  onClearPrefill?: () => void;
  onOpenPlatforms: () => void;
  onRevealNextHint: (findId: string) => void;
  onRevealFix: (findId: string) => Promise<{ offlineLocked: boolean; offlineMessage?: string }>;
  onReportWrongSolution: (findId: string) => void;
  onSaveJudgeReport: (findId: string, report: CodeJudgeReport) => void;
}

export function LogFindTab({
  useAI,
  onLogFind,
  latestFind,
  prefillDraft,
  onClearPrefill,
  onOpenPlatforms,
  onRevealNextHint,
  onRevealFix,
  onReportWrongSolution,
  onSaveJudgeReport,
}: LogFindTabProps) {
  const [selectedPreset, setSelectedPreset] = useState('');
  const [platform, setPlatform] = useState<Platform>('GfG');
  const [problemName, setProblemName] = useState('');
  const [link, setLink] = useState('');
  const [topic, setTopic] = useState<Topic>('Arrays');
  const [outcome, setOutcome] = useState<Outcome>('Wrong Answer');
  const [language, setLanguage] = useState<CodeLanguage>('Python');
  const [problemStatement, setProblemStatement] = useState('');
  const [code, setCode] = useState('');
  const [externalId, setExternalId] = useState<string | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState('');
  const [isDiagnosing, setIsDiagnosing] = useState(false);

  useEffect(() => {
    if (!prefillDraft) return;
    if (prefillDraft.platform) setPlatform(prefillDraft.platform);
    if (prefillDraft.problemName) setProblemName(prefillDraft.problemName);
    if (prefillDraft.link !== undefined) setLink(prefillDraft.link);
    if (prefillDraft.topic) setTopic(prefillDraft.topic);
    if (prefillDraft.outcome) setOutcome(prefillDraft.outcome);
    if (prefillDraft.language) setLanguage(prefillDraft.language);
    if (prefillDraft.problemStatement !== undefined) {
      setProblemStatement(prefillDraft.problemStatement);
    }
    if (prefillDraft.code !== undefined) setCode(prefillDraft.code);
    setExternalId(prefillDraft.externalId);
    setErrorMsg('');
    onClearPrefill?.();
  }, [prefillDraft, onClearPrefill]);

  const handlePresetChange = (presetId: string) => {
    setSelectedPreset(presetId);
    const preset = QUICK_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setPlatform(preset.data.platform);
    setProblemName(preset.data.problemName);
    setLink(preset.data.link ?? '');
    setTopic(preset.data.topic);
    setOutcome(preset.data.outcome);
    setLanguage(preset.data.language);
    setProblemStatement(preset.data.problemStatement ?? '');
    setCode(preset.data.code);
    setExternalId(undefined);
    setErrorMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!problemName.trim()) {
      setErrorMsg('Drop in the problem name so Bugsy knows what you hunted!');
      return;
    }

    setErrorMsg('');
    setIsDiagnosing(true);
    try {
      await onLogFind({
        platform,
        problemName: problemName.trim(),
        link: link.trim() || undefined,
        topic,
        outcome,
        language,
        problemStatement: problemStatement.trim() || undefined,
        code: code.trim(),
        externalId,
      });
    } finally {
      setIsDiagnosing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* Left: Mistake Find Form */}
      <section className="mq-card lg:col-span-7 p-5 sm:p-6">
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b pb-4"
          style={{ borderColor: 'var(--mq-border)' }}
        >
          <div>
            <h1 className="text-lg font-extrabold" style={{ color: 'var(--mq-text)' }}>
              Log a Mistake Find (+20 XP)
            </h1>
            <p className="mt-0.5 text-sm mq-muted">
              Get instant compliments, AI judge review, progressive hints, and verified fixes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenPlatforms}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--mq-accent-soft)',
                color: 'var(--mq-text)',
                border: '1px solid var(--mq-border)',
              }}
            >
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sync from platform</span>
            </button>

            <select
              aria-label="Quick preset"
              value={selectedPreset}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="mq-input w-full sm:w-52 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <option value="">Quick preset (4 demos)...</option>
              {QUICK_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <label
                htmlFor="mq-platform"
                className="block text-sm font-semibold"
                style={{ color: 'var(--mq-text)' }}
              >
                Platform
              </label>
              <select
                id="mq-platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as Platform)}
                className="mq-input mt-1.5 w-full px-3 py-2 text-sm cursor-pointer"
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="mq-problem"
                className="block text-sm font-semibold"
                style={{ color: 'var(--mq-text)' }}
              >
                Problem Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="mq-problem"
                type="text"
                value={problemName}
                onChange={(e) => {
                  setProblemName(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="e.g., Maximum Subarray"
                className="mq-input mt-1.5 w-full px-3 py-2 text-sm placeholder:opacity-60"
              />
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="mq-link"
                className="block text-sm font-semibold"
                style={{ color: 'var(--mq-text)' }}
              >
                Link <span className="text-xs font-normal mq-muted">(optional)</span>
              </label>
              <input
                id="mq-link"
                type="url"
                value={link}
                onChange={(e) => {
                  const nextUrl = e.target.value;
                  setLink(nextUrl);
                  const detected = detectPlatformFromUrl(nextUrl);
                  if (detected.platform) setPlatform(detected.platform);
                  if (detected.problemName && !problemName.trim()) {
                    setProblemName(detected.problemName);
                  }
                }}
                placeholder="Paste URL to auto-fill platform & title..."
                className="mq-input mt-1.5 w-full px-3 py-2 text-sm placeholder:opacity-60"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <label
                htmlFor="mq-topic"
                className="block text-sm font-semibold"
                style={{ color: 'var(--mq-text)' }}
              >
                Topic
              </label>
              <select
                id="mq-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value as Topic)}
                className="mq-input mt-1.5 w-full px-3 py-2 text-sm cursor-pointer"
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="mq-language"
                className="block text-sm font-semibold"
                style={{ color: 'var(--mq-text)' }}
              >
                Language
              </label>
              <select
                id="mq-language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as CodeLanguage)}
                className="mq-input mt-1.5 w-full px-3 py-2 text-sm cursor-pointer"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-5">
              <span className="block text-sm font-semibold" style={{ color: 'var(--mq-text)' }}>
                Outcome
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {OUTCOMES.map((item) => {
                  const selected = outcome === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setOutcome(item)}
                      className="rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap truncate cursor-pointer"
                      style={
                        selected
                          ? {
                              backgroundColor: 'var(--mq-accent)',
                              color: 'var(--mq-accent-text)',
                              border: 'var(--mq-border-width) solid var(--mq-border)',
                            }
                          : {
                              backgroundColor: 'var(--mq-surface-soft)',
                              color: 'var(--mq-text)',
                              border: '1px solid var(--mq-border)',
                            }
                      }
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="mq-statement"
              className="block text-sm font-semibold"
              style={{ color: 'var(--mq-text)' }}
            >
              Problem Statement{' '}
              <span className="text-xs font-normal mq-muted">(optional paste)</span>
            </label>
            <textarea
              id="mq-statement"
              rows={2}
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              placeholder="Paste the prompt or constraints (e.g., N <= 10^5, numbers may be negative)..."
              className="mq-input mt-1.5 w-full px-3 py-2 text-sm placeholder:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="mq-code"
              className="block text-sm font-semibold"
              style={{ color: 'var(--mq-text)' }}
            >
              Your Code / Approach
            </label>
            <textarea
              id="mq-code"
              rows={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste your code or write out the approach you tried..."
              className="mq-input mt-1.5 w-full px-3 py-2 font-mono text-xs sm:text-sm leading-relaxed placeholder:font-sans placeholder:opacity-60"
            />
          </div>

          {errorMsg && (
            <p role="alert" className="text-sm font-semibold text-amber-600 dark:text-amber-400">
              {errorMsg}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs mq-muted">
              Next revision scheduled in{' '}
              <strong className="font-bold" style={{ color: 'var(--mq-text)' }}>
                {outcome === 'TLE' ? '2 days' : '1 day'}
              </strong>
              .
            </span>

            <button
              type="submit"
              disabled={isDiagnosing}
              className="mq-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold disabled:opacity-70 whitespace-nowrap cursor-pointer"
            >
              {isDiagnosing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Bugsy is inspecting...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Log Mistake Find (+20 XP)</span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Right: Diagnosis Card */}
      <section className="mq-card lg:col-span-5 p-5 sm:p-6">
        {latestFind ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs mq-muted">
                  <span>{latestFind.topic}</span>
                  <span aria-hidden="true">·</span>
                  <span>{latestFind.language}</span>
                  <span aria-hidden="true">·</span>
                  <span>Logged {formatFriendlyDate(latestFind.createdAt)}</span>
                </div>
                <h2 className="mt-1 text-base font-extrabold" style={{ color: 'var(--mq-text)' }}>
                  {latestFind.problemName}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <PlatformBadge platform={latestFind.platform} />
                <SourceBadge source={latestFind.source} />
                <OutcomeBadge outcome={latestFind.outcome} />
              </div>
            </div>

            {latestFind.link && (
              <a
                href={latestFind.link}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                style={{ color: 'var(--mq-accent)' }}
              >
                <span>Open on {latestFind.platform}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}

            <div
              className="mq-card-soft p-4"
              style={{ backgroundColor: 'var(--mq-accent-soft)' }}
            >
              <div className="text-xs font-bold" style={{ color: 'var(--mq-text)' }}>
                🪲 Bug hunted! Pattern: {latestFind.mistakeType}
              </div>
              <div className="mt-1 text-base font-extrabold" style={{ color: 'var(--mq-text)' }}>
                {latestFind.label}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed mq-muted">{latestFind.explanation}</p>
            </div>

            <div className="mq-card-soft flex items-center justify-between px-3.5 py-2.5 text-sm">
              <span className="inline-flex items-center gap-2 mq-muted">
                <Calendar className="h-4 w-4" style={{ color: 'var(--mq-accent)' }} aria-hidden="true" />
                <span>Next Revision</span>
              </span>
              <span
                className="font-mono text-xs font-bold tabular-nums"
                style={{ color: 'var(--mq-text)' }}
              >
                {latestFind.nextReview} ({formatFriendlyDate(latestFind.nextReview)})
              </span>
            </div>

            <HintCoachPanel
              find={latestFind}
              useAI={useAI}
              onRevealNextHint={onRevealNextHint}
              onRevealFix={onRevealFix}
              onReportWrongSolution={onReportWrongSolution}
              onSaveJudgeReport={onSaveJudgeReport}
            />
          </div>
        ) : (
          <div className="flex flex-col items-start justify-center py-8 space-y-3">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: 'var(--mq-accent-soft)',
                border: '1px solid var(--mq-border)',
              }}
            >
              <BugsyMascot size="md" />
            </div>
            <h2 className="text-base font-extrabold" style={{ color: 'var(--mq-text)' }}>
              Bugsy&apos;s Pattern Inspector
            </h2>
            <p className="text-sm leading-relaxed mq-muted">
              Log a Mistake Find on the left (or pick one of the 4 quick presets) to earn +20 XP,
              unlock 3 progressive hints, and verify a side-by-side fix!
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
