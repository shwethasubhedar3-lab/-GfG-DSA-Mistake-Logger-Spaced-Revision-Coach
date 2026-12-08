import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Link2,
  Loader2,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  PLATFORM_DIRECTORY,
  buildBookmarkletCode,
  syncPlatformSubmissions,
} from '../lib/platformSync';
import type {
  ConnectedPlatformProfile,
  MistakeFind,
  MistakeFindInput,
  Platform,
  SyncedSubmission,
} from '../types';
import { OutcomeBadge, PlatformBadge } from './Badges';

interface PlatformConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  profiles: Partial<Record<Platform, ConnectedPlatformProfile>>;
  onSaveProfile: (platform: Platform, handle: string) => void;
  existingFinds: MistakeFind[];
  onQuickSaveSubmission: (input: MistakeFindInput) => Promise<void>;
  onPrefillFromSubmission: (sub: SyncedSubmission) => void;
}

/**
 * Modal hub for connecting all main coding platforms:
 * - Saves profile handles for Codeforces, LeetCode, GfG, HackerRank, CodeChef, CodeStudio
 * - Live-syncs recent non-AC attempts directly from Codeforces & LeetCode APIs
 * - Lets students save synced mistakes straight to MistakeQuest (+20 XP) or open in Log Find
 * - Includes a 1-Click Bookmarklet copy tool for any platform page
 */
export function PlatformConnectModal({
  isOpen,
  onClose,
  profiles,
  onSaveProfile,
  existingFinds,
  onQuickSaveSubmission,
  onPrefillFromSubmission,
}: PlatformConnectModalProps) {
  const [draftHandles, setDraftHandles] = useState<Partial<Record<Platform, string>>>({});
  const [syncingPlatform, setSyncingPlatform] = useState<'Codeforces' | 'LeetCode' | null>(null);
  const [syncResults, setSyncResults] = useState<SyncedSubmission[]>([]);
  const [syncNote, setSyncNote] = useState('');
  const [syncError, setSyncError] = useState('');
  const [savingExternalId, setSavingExternalId] = useState<string | null>(null);
  const [copiedBookmarklet, setCopiedBookmarklet] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const nextDrafts: Partial<Record<Platform, string>> = {};
    for (const entry of PLATFORM_DIRECTORY) {
      nextDrafts[entry.platform] = profiles[entry.platform]?.handle || '';
    }
    setDraftHandles(nextDrafts);
  }, [isOpen, profiles]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isAlreadySaved = (externalId: string, link: string) =>
    existingFinds.some((f) => f.externalId === externalId || (link && f.link === link));

  const handleSync = async (platform: 'Codeforces' | 'LeetCode') => {
    const handle = (draftHandles[platform] ?? profiles[platform]?.handle ?? '').trim();
    if (!handle) {
      setSyncError(`Enter your ${platform} username first so Bugsy knows where to look!`);
      return;
    }

    onSaveProfile(platform, handle);
    setSyncError('');
    setSyncNote('');
    setSyncingPlatform(platform);

    try {
      const res = await syncPlatformSubmissions(platform, handle);
      if (!res.ok) {
        setSyncError(res.error || `Could not sync ${platform} right now.`);
        setSyncResults([]);
      } else {
        setSyncResults(res.submissions);
        setSyncNote(
          res.submissions.length > 0
            ? res.note || `Found ${res.submissions.length} recent practice catches!`
            : `No recent non-AC attempts found for "${handle}"—you are crushing it!`
        );
      }
    } finally {
      setSyncingPlatform(null);
    }
  };

  const handleQuickSave = async (sub: SyncedSubmission) => {
    setSavingExternalId(sub.externalId);
    try {
      await onQuickSaveSubmission({
        platform: sub.platform,
        problemName: sub.problemName,
        link: sub.link,
        topic: sub.topic,
        outcome: sub.outcome,
        language: sub.language,
        problemStatement: `Synced directly from ${sub.platform} (${sub.rawVerdict} on ${sub.submittedAt}).`,
        code: '',
        externalId: sub.externalId,
      });
    } finally {
      setSavingExternalId(null);
    }
  };

  const handleCopyBookmarklet = async () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const snippet = buildBookmarkletCode(origin);
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedBookmarklet(true);
      window.setTimeout(() => setCopiedBookmarklet(false), 2600);
    } catch {
      setCopiedBookmarklet(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="platform-connect-title"
    >
      <div className="mq-card flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden">
        {/* Header */}
        <div
          className="flex items-center justify-between gap-3 border-b px-5 py-4"
          style={{ borderColor: 'var(--mq-border)' }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'var(--mq-accent-soft)',
                color: 'var(--mq-accent)',
                border: '1px solid var(--mq-border)',
              }}
            >
              <Link2 className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="platform-connect-title"
                className="text-base font-extrabold"
                style={{ color: 'var(--mq-text)' }}
              >
                Connect Your Coding Platforms
              </h2>
              <p className="text-xs mq-muted">
                Sync mistakes directly from Codeforces &amp; LeetCode, or capture any problem in 1
                click.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close platform connections"
            className="rounded-xl p-1.5 mq-muted hover:opacity-80 cursor-pointer"
            style={{
              backgroundColor: 'var(--mq-surface-soft)',
              border: '1px solid var(--mq-border)',
            }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-5 space-y-5">
          {/* 6 Platform Cards */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {PLATFORM_DIRECTORY.map((item) => {
              const value = draftHandles[item.platform] ?? '';
              const savedHandle = profiles[item.platform]?.handle;
              const isSyncingThis = syncingPlatform === item.platform;

              return (
                <div key={item.platform} className="mq-card-soft p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <PlatformBadge platform={item.platform} />
                      {savedHandle && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          <span>Connected</span>
                        </span>
                      )}
                    </div>

                    {savedHandle && (
                      <a
                        href={item.profileUrlTemplate(savedHandle)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold hover:underline"
                        style={{ color: 'var(--mq-accent)' }}
                      >
                        <span>Profile</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={value}
                      onChange={(e) =>
                        setDraftHandles((prev) => ({ ...prev, [item.platform]: e.target.value }))
                      }
                      placeholder={item.handlePlaceholder}
                      aria-label={`${item.platform} username`}
                      className="mq-input flex-1 px-2.5 py-1.5 text-xs placeholder:opacity-60"
                    />

                    <button
                      type="button"
                      onClick={() => onSaveProfile(item.platform, value)}
                      className="rounded-xl px-2.5 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap"
                      style={{
                        backgroundColor: 'var(--mq-surface)',
                        border: '1px solid var(--mq-border)',
                        color: 'var(--mq-text)',
                      }}
                    >
                      Save
                    </button>

                    {item.supportsDirectApiSync && (
                      <button
                        type="button"
                        disabled={Boolean(syncingPlatform)}
                        onClick={() =>
                          handleSync(item.platform as 'Codeforces' | 'LeetCode')
                        }
                        className="mq-btn-primary inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold disabled:opacity-55 whitespace-nowrap cursor-pointer"
                      >
                        {isSyncingThis ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>Sync</span>
                      </button>
                    )}
                  </div>

                  <p className="text-[11px] leading-snug mq-muted">{item.syncNote}</p>
                </div>
              );
            })}
          </div>

          {/* Synced Submissions Results */}
          {(syncError || syncNote || syncResults.length > 0) && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold" style={{ color: 'var(--mq-text)' }}>
                  Recent Catches Ready to Save
                </h3>
                {syncNote && <span className="text-xs mq-muted">{syncNote}</span>}
              </div>

              {syncError && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                  {syncError}
                </div>
              )}

              {syncResults.length > 0 && (
                <div className="space-y-2">
                  {syncResults.map((sub) => {
                    const saved = isAlreadySaved(sub.externalId, sub.link);
                    const isSaving = savingExternalId === sub.externalId;

                    return (
                      <div
                        key={sub.externalId}
                        className="mq-card-soft flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <PlatformBadge platform={sub.platform} />
                            <OutcomeBadge outcome={sub.outcome} />
                            <span className="text-[11px] mq-muted tabular-nums">
                              {sub.submittedAt} · {sub.language}
                            </span>
                          </div>
                          <div
                            className="mt-1 truncate text-sm font-bold"
                            style={{ color: 'var(--mq-text)' }}
                          >
                            {sub.problemName}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              onPrefillFromSubmission(sub);
                              onClose();
                            }}
                            className="rounded-xl px-2.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                            style={{
                              backgroundColor: 'var(--mq-surface)',
                              border: '1px solid var(--mq-border)',
                              color: 'var(--mq-text)',
                            }}
                          >
                            Paste code &amp; judge
                          </button>

                          {saved ? (
                            <span className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Saved</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={isSaving}
                              onClick={() => handleQuickSave(sub)}
                              className="mq-btn-primary inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold disabled:opacity-60 whitespace-nowrap cursor-pointer"
                            >
                              {isSaving ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              ) : (
                                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              <span>Save (+20 XP)</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Universal 1-Click Bookmarklet for GfG, HackerRank, CodeChef, CodeStudio */}
          <div
            className="mq-card-soft p-4 space-y-2"
            style={{ backgroundColor: 'var(--mq-accent-soft)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bookmark className="h-4 w-4" style={{ color: 'var(--mq-accent)' }} aria-hidden="true" />
                <span className="text-xs font-extrabold" style={{ color: 'var(--mq-text)' }}>
                  1-Click Bookmarklet for GfG, HackerRank, CodeChef &amp; CodeStudio
                </span>
              </div>

              <button
                type="button"
                onClick={handleCopyBookmarklet}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: 'var(--mq-surface)',
                  border: '1px solid var(--mq-border)',
                  color: 'var(--mq-text)',
                }}
              >
                {copiedBookmarklet ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                    <span>Copied bookmarklet!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy bookmarklet</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-xs leading-relaxed mq-muted">
              Save this as a browser bookmark URL. Whenever you hit a tricky test on GfG,
              LeetCode, HackerRank, Codeforces, CodeChef, or CodeStudio, highlight your code and
              click the bookmark to open MistakeQuest pre-filled with the problem and code!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
