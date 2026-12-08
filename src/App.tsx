import React, { useEffect, useMemo, useState } from 'react';
import { AllFindsTab } from './components/AllFindsTab';
import { BugsyMascot } from './components/BugsyMascot';
import { ConfettiBurst } from './components/ConfettiBurst';
import { ConfirmModal } from './components/ConfirmModal';
import { DashboardTab } from './components/DashboardTab';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { LogFindTab } from './components/LogFindTab';
import { PlatformConnectModal } from './components/PlatformConnectModal';
import { RevisionTab } from './components/RevisionTab';
import { ThemeBackdrop } from './components/ThemeBackdrop';
import { WeeklyReviewTab } from './components/WeeklyReviewTab';
import { computeDashboardAnalytics } from './lib/analytics';
import { createDemoGamification, createDemoMistakeFinds } from './lib/demoData';
import { getDiagnosis } from './lib/diagnosis';
import {
  XP_REWARDS,
  evaluateBadges,
  getTopPowerUpTopic,
  touchDailyStreak,
} from './lib/gamification';
import {
  addDays,
  applyRevisionOutcome,
  getInitialReviewDate,
  getTodayDateStr,
  isDueForRevision,
} from './lib/revision';
import { verifyAndRevealFix } from './lib/solutionVerifier';
import {
  clearAllMistakeQuestData,
  loadConnectedProfiles,
  loadGamification,
  loadLatestReport,
  loadMistakeFinds,
  loadSettings,
  saveConnectedProfiles,
  saveGamification,
  saveLatestReport,
  saveMistakeFinds,
  saveSettings,
} from './lib/storage';
import { generateWeeklyReport, isWeeklyReportDue } from './lib/weeklyReport';
import {
  PLATFORMS,
  type AppSettings,
  type AppTab,
  type CodeJudgeReport,
  type ConnectedPlatformProfile,
  type GamificationState,
  type MistakeFind,
  type MistakeFindInput,
  type Platform,
  type SyncedSubmission,
} from './types';

function createFindId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `find-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function MistakeQuestApp() {
  const [finds, setFinds] = useState<MistakeFind[]>(() => loadMistakeFinds());
  const [gamification, setGamification] = useState<GamificationState>(() => loadGamification());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [latestReport, setLatestReport] = useState(() => loadLatestReport());
  const [connectedProfiles, setConnectedProfiles] = useState<
    Partial<Record<Platform, ConnectedPlatformProfile>>
  >(() => loadConnectedProfiles());

  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [latestFindId, setLatestFindId] = useState<string | null>(null);
  const [prefillDraft, setPrefillDraft] = useState<Partial<MistakeFindInput> | null>(null);
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [isPlatformModalOpen, setIsPlatformModalOpen] = useState(false);

  const [cheerToast, setCheerToast] = useState<string | null>(null);
  const [confettiKey, setConfettiKey] = useState(0);

  const triggerCheer = (message: string, withConfetti = false) => {
    setCheerToast(message);
    if (withConfetti) {
      setConfettiKey((k) => k + 1);
    }
  };

  useEffect(() => {
    if (!cheerToast) return;
    const id = window.setTimeout(() => setCheerToast(null), 3600);
    return () => window.clearTimeout(id);
  }, [cheerToast]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveMistakeFinds(finds);
  }, [finds]);

  useEffect(() => {
    saveGamification(gamification);
  }, [gamification]);

  useEffect(() => {
    saveLatestReport(latestReport);
  }, [latestReport]);

  useEffect(() => {
    saveConnectedProfiles(connectedProfiles);
  }, [connectedProfiles]);

  // Read 1-click bookmarklet import query parameters if opened from a coding platform tab
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.search) return;
    const params = new URLSearchParams(window.location.search);
    const importProblem = params.get('importProblem');
    const importLink = params.get('importLink');
    const importPlatformRaw = params.get('importPlatform') as Platform | null;
    const importCode = params.get('importCode');

    if (importProblem || importLink || importCode) {
      const validPlatform =
        importPlatformRaw && PLATFORMS.includes(importPlatformRaw) ? importPlatformRaw : 'Other';
      setPrefillDraft({
        platform: validPlatform,
        problemName: importProblem || '',
        link: importLink || undefined,
        code: importCode || '',
      });
      setActiveTab('log');
      triggerCheer('Captured problem from your coding platform! Ready to diagnose!');
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && data && typeof data.aiAvailable === 'boolean') {
          setAiAvailable(data.aiAvailable);
        }
      })
      .catch(() => {
        if (mounted) setAiAvailable(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const today = getTodayDateStr();

  const dueFinds = useMemo(
    () =>
      finds
        .filter((f) => isDueForRevision(f, today))
        .sort((a, b) => a.nextReview.localeCompare(b.nextReview)),
    [finds, today]
  );

  const weeklyDue = useMemo(
    () =>
      isWeeklyReportDue(
        settings.lastWeeklyReportDate,
        settings.weeklyIntervalDays,
        finds.length,
        today
      ),
    [settings.lastWeeklyReportDate, settings.weeklyIntervalDays, finds.length, today]
  );

  const analytics = useMemo(() => computeDashboardAnalytics(finds), [finds]);

  const latestFind = useMemo(
    () => finds.find((f) => f.id === latestFindId) ?? null,
    [finds, latestFindId]
  );

  // Updates gamification XP, streak, weekly quest, and badges cleanly
  const awardProgress = (
    xpDelta: number,
    nextFinds: MistakeFind[],
    options?: {
      hintIncrement?: number;
      questTopicMatch?: string;
      weeklyCompletedIncrement?: number;
    }
  ) => {
    setGamification((prev) => {
      let next = touchDailyStreak(prev, today);
      next = {
        ...next,
        xp: next.xp + xpDelta,
        hintsRevealedTotal: next.hintsRevealedTotal + (options?.hintIncrement ?? 0),
        weeklyReportsCompleted:
          next.weeklyReportsCompleted + (options?.weeklyCompletedIncrement ?? 0),
      };

      // Update or initialize Weekly Quest from top Power-up area
      const topTopic = next.weeklyQuest?.topic || getTopPowerUpTopic(nextFinds);
      const quest = next.weeklyQuest ?? {
        topic: topTopic,
        targetCount: 2,
        currentCount: 0,
        completed: false,
        rewardClaimed: false,
        weekKey: today,
      };

      if (options?.questTopicMatch && options.questTopicMatch === quest.topic && !quest.completed) {
        const updatedCount = quest.currentCount + 1;
        const completed = updatedCount >= quest.targetCount;
        next.weeklyQuest = {
          ...quest,
          currentCount: updatedCount,
          completed,
          rewardClaimed: completed,
        };
        if (completed && !quest.rewardClaimed) {
          next.xp += XP_REWARDS.WEEKLY_QUEST;
        }
      } else {
        next.weeklyQuest = quest;
      }

      const { nextState, newlyUnlocked } = evaluateBadges(next, nextFinds);
      if (newlyUnlocked.length > 0) {
        triggerCheer(
          `Badge unlocked: ${newlyUnlocked[0].icon} ${newlyUnlocked[0].name}!`,
          true
        );
      }
      return nextState;
    });
  };

  const handleLogFind = async (input: MistakeFindInput): Promise<MistakeFind> => {
    const diagnosis = await getDiagnosis(input, { useAI: settings.useAI });
    const createdAt = getTodayDateStr();

    const newFind: MistakeFind = {
      id: createFindId(),
      createdAt,
      ...input,
      label: diagnosis.label,
      explanation: diagnosis.explanation,
      mistakeType: diagnosis.mistakeType,
      buggyLines: diagnosis.buggyLines,
      lineTooltips: diagnosis.lineTooltips,
      whatWentWrong: diagnosis.whatWentWrong,
      hints: diagnosis.hints,
      judgeReview: diagnosis.judgeReview,
      source: diagnosis.source,
      hintsRevealed: 0,
      fixRevealed: false,
      nextReview: getInitialReviewDate(input.outcome, createdAt),
      reviewStage: 0,
      reviewsDone: 0,
      status: 'active',
    };

    const nextFinds = [newFind, ...finds];
    setFinds(nextFinds);
    setLatestFindId(newFind.id);

    awardProgress(XP_REWARDS.LOG_FIND, nextFinds, { questTopicMatch: input.topic });
    triggerCheer(`Nice catch! +${XP_REWARDS.LOG_FIND} XP · Compliments & Judge Review ready!`, true);
    return newFind;
  };

  const handleSaveJudgeReport = (findId: string, report: CodeJudgeReport) => {
    setFinds((prev) =>
      prev.map((f) => (f.id === findId ? { ...f, latestJudgeReport: report } : f))
    );
    triggerCheer(
      report.allPassed
        ? `Judge passed ${report.passedCount}/${report.totalCount} tests! Score ${report.judgeScore}/100!`
        : `Judge checked ${report.totalCount} cases — score ${report.judgeScore}/100!`,
      report.allPassed
    );
  };

  const handleSaveProfile = (platform: Platform, handle: string) => {
    const clean = handle.trim();
    setConnectedProfiles((prev) => {
      const next = { ...prev };
      if (!clean) {
        delete next[platform];
      } else {
        next[platform] = {
          platform,
          handle: clean,
          lastSyncedAt: today,
        };
      }
      return next;
    });
    if (clean) {
      triggerCheer(`Connected ${platform} profile @${clean}!`);
    }
  };

  const handleQuickSaveSubmission = async (input: MistakeFindInput) => {
    await handleLogFind(input);
    setActiveTab('log');
  };

  const handlePrefillFromSubmission = (sub: SyncedSubmission) => {
    setPrefillDraft({
      platform: sub.platform,
      problemName: sub.problemName,
      link: sub.link,
      topic: sub.topic,
      outcome: sub.outcome,
      language: sub.language,
      problemStatement: `Synced from ${sub.platform} (${sub.rawVerdict} on ${sub.submittedAt}).`,
      code: '',
      externalId: sub.externalId,
    });
    setActiveTab('log');
    triggerCheer(`Loaded ${sub.problemName}! Paste your code for line-by-line judging.`);
  };

  const handleRevealNextHint = (findId: string) => {
    let didReveal = false;
    const nextFinds = finds.map((f) => {
      if (f.id === findId && f.hintsRevealed < 3) {
        didReveal = true;
        return { ...f, hintsRevealed: f.hintsRevealed + 1 };
      }
      return f;
    });

    if (!didReveal) return;
    setFinds(nextFinds);
    awardProgress(XP_REWARDS.REVEAL_HINT, nextFinds, { hintIncrement: 1 });
    triggerCheer(`Brave thinker! +${XP_REWARDS.REVEAL_HINT} XP`);
  };

  const handleRevealFix = async (findId: string) => {
    const target = finds.find((f) => f.id === findId);
    if (!target) {
      return { offlineLocked: true, offlineMessage: 'Connect to AI to unlock the verified fix' };
    }

    const result = await verifyAndRevealFix(target, { useAI: settings.useAI });
    if (result.offlineLocked || !result.fix) {
      return {
        offlineLocked: true,
        offlineMessage: result.offlineMessage || 'Connect to AI to unlock the verified fix',
      };
    }

    const nextFinds = finds.map((f) =>
      f.id === findId ? { ...f, fixRevealed: true, verifiedFix: result.fix } : f
    );
    setFinds(nextFinds);
    return { offlineLocked: false };
  };

  const handleReportWrongSolution = (findId: string) => {
    let flagged = false;
    const nextFinds = finds.map((f) => {
      if (f.id === findId && !f.reportedWrongSolution) {
        flagged = true;
        return { ...f, reportedWrongSolution: true };
      }
      return f;
    });
    if (!flagged) return;
    setFinds(nextFinds);
    awardProgress(XP_REWARDS.REPORT_SOLUTION, nextFinds);
    triggerCheer(`Thanks, you made the coach smarter! +${XP_REWARDS.REPORT_SOLUTION} XP`);
  };

  const handleRevisionDecision = (findId: string, outcome: 'solved' | 'retry') => {
    let becameMastered = false;
    let topicMatched: string | undefined;

    const nextFinds = finds.map((f) => {
      if (f.id !== findId) return f;
      const res = applyRevisionOutcome(f, outcome, today);
      becameMastered = res.becameMastered;
      topicMatched = f.topic;
      return res.updated;
    });

    setFinds(nextFinds);

    if (outcome === 'solved') {
      const xp = becameMastered
        ? XP_REWARDS.SUCCESS_REVIEW + XP_REWARDS.MASTERED
        : XP_REWARDS.SUCCESS_REVIEW;
      awardProgress(xp, nextFinds, { questTopicMatch: topicMatched });
      triggerCheer(
        becameMastered
          ? `Mastered! +${xp} XP! Bugsy is doing backflips!`
          : `Bug hunted! +${XP_REWARDS.SUCCESS_REVIEW} XP!`,
        becameMastered
      );
    } else {
      triggerCheer('No rush—scheduled again for tomorrow! Keep exploring.');
    }
  };

  const handleGenerateWeeklyReport = () => {
    const report = generateWeeklyReport(finds, settings.weeklyIntervalDays, today);
    setLatestReport(report);
    setSettings((prev) => ({ ...prev, lastWeeklyReportDate: today }));
    awardProgress(0, finds, { weeklyCompletedIncrement: 1 });
    triggerCheer('Weekly Review generated! Weekly Warrior progress updated!', true);
  };

  const handleLoadDemoData = () => {
    const demoFinds = createDemoMistakeFinds();
    const demoGamification = createDemoGamification(demoFinds);
    setFinds(demoFinds);
    setGamification(demoGamification);
    setLatestFindId(demoFinds[0].id);
    setLatestReport(null);
    setSettings((prev) => ({ ...prev, lastWeeklyReportDate: null }));
    triggerCheer('Loaded 8 multi-platform Mistake Finds! Ready to demo!', true);
  };

  const handleFastForwardSevenDays = () => {
    setSettings((prev) => ({
      ...prev,
      lastWeeklyReportDate: addDays(today, -prev.weeklyIntervalDays),
    }));
    const report = generateWeeklyReport(finds, settings.weeklyIntervalDays, today);
    setLatestReport(report);
    setActiveTab('weekly');
    triggerCheer('Fast-forwarded 7 days—Weekly Review is ready!', true);
  };

  const handleClearAll = () => {
    clearAllMistakeQuestData();
    setFinds([]);
    setGamification({
      xp: 0,
      streakDays: 0,
      lastActiveDate: null,
      streakNeedsRestart: false,
      unlockedBadges: [],
      hintsRevealedTotal: 0,
      weeklyReportsCompleted: 0,
      weeklyQuest: null,
    });
    setLatestReport(null);
    setLatestFindId(null);
    setSettings((prev) => ({ ...prev, lastWeeklyReportDate: null }));
    setIsClearModalOpen(false);
    triggerCheer('Fresh slate ready for your next adventure!');
  };

  const connectedPlatformsCount = Object.values(connectedProfiles).filter(
    (p) => Boolean(p?.handle)
  ).length;

  return (
    <div className="mq-page overflow-x-hidden">
      <ThemeBackdrop theme={settings.theme} />
      <ConfettiBurst burstKey={confettiKey} />

      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        dueCount={dueFinds.length}
        weeklyDue={weeklyDue}
        useAI={settings.useAI}
        onToggleAI={() => setSettings((p) => ({ ...p, useAI: !p.useAI }))}
        aiAvailable={aiAvailable}
        theme={settings.theme}
        onSelectTheme={(theme) => setSettings((p) => ({ ...p, theme }))}
        connectedPlatformsCount={connectedPlatformsCount}
        onOpenPlatforms={() => setIsPlatformModalOpen(true)}
        onLoadDemoData={handleLoadDemoData}
        onFastForwardSevenDays={handleFastForwardSevenDays}
        onRequestClearData={() => setIsClearModalOpen(true)}
        hasFinds={finds.length > 0}
      />

      {/* Bugsy Floating Cheer Banner */}
      {cheerToast && (
        <div
          role="status"
          className="mq-card fixed bottom-4 right-4 z-40 flex items-center gap-2.5 px-4 py-3 text-sm font-semibold print:hidden"
          style={{ color: 'var(--mq-text)' }}
        >
          <BugsyMascot size="sm" />
          <span>{cheerToast}</span>
        </div>
      )}

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'dashboard' && (
          <DashboardTab
            finds={finds}
            dueCount={dueFinds.length}
            gamification={gamification}
            analytics={analytics}
            onNavigate={setActiveTab}
            onLoadDemoData={handleLoadDemoData}
          />
        )}

        {activeTab === 'log' && (
          <LogFindTab
            useAI={settings.useAI}
            onLogFind={handleLogFind}
            latestFind={latestFind}
            prefillDraft={prefillDraft}
            onClearPrefill={() => setPrefillDraft(null)}
            onOpenPlatforms={() => setIsPlatformModalOpen(true)}
            onRevealNextHint={handleRevealNextHint}
            onRevealFix={handleRevealFix}
            onReportWrongSolution={handleReportWrongSolution}
            onSaveJudgeReport={handleSaveJudgeReport}
          />
        )}

        {activeTab === 'revision' && (
          <RevisionTab
            dueFinds={dueFinds}
            useAI={settings.useAI}
            onRevisionDecision={handleRevisionDecision}
            onRevealNextHint={handleRevealNextHint}
            onRevealFix={handleRevealFix}
            onReportWrongSolution={handleReportWrongSolution}
            onSaveJudgeReport={handleSaveJudgeReport}
            onGoToLog={() => setActiveTab('log')}
          />
        )}

        {activeTab === 'weekly' && (
          <WeeklyReviewTab
            report={latestReport}
            intervalDays={settings.weeklyIntervalDays}
            weeklyDue={weeklyDue}
            hasFinds={finds.length > 0}
            onChangeInterval={(days) =>
              setSettings((prev) => ({ ...prev, weeklyIntervalDays: days }))
            }
            onGenerateReport={handleGenerateWeeklyReport}
            onGoToLog={() => setActiveTab('log')}
          />
        )}

        {activeTab === 'all' && (
          <AllFindsTab
            finds={finds}
            useAI={settings.useAI}
            onRevealNextHint={handleRevealNextHint}
            onRevealFix={handleRevealFix}
            onReportWrongSolution={handleReportWrongSolution}
            onSaveJudgeReport={handleSaveJudgeReport}
            onGoToLog={() => setActiveTab('log')}
          />
        )}
      </main>

      <PlatformConnectModal
        isOpen={isPlatformModalOpen}
        onClose={() => setIsPlatformModalOpen(false)}
        profiles={connectedProfiles}
        onSaveProfile={handleSaveProfile}
        existingFinds={finds}
        onQuickSaveSubmission={handleQuickSaveSubmission}
        onPrefillFromSubmission={handlePrefillFromSubmission}
      />

      <ConfirmModal
        isOpen={isClearModalOpen}
        title="Clear all MistakeQuest data?"
        message="This will remove your logged Mistake Finds, XP, badges, and weekly reports from this browser."
        confirmLabel="Clear all data"
        onConfirm={handleClearAll}
        onCancel={() => setIsClearModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MistakeQuestApp />
    </ErrorBoundary>
  );
}
