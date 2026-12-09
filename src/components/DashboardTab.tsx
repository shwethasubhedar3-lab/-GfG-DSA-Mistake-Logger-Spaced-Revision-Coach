import React from 'react';
import {
  Award,
  CalendarClock,
  Flame,
  Lock,
  PlusCircle,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import type { DashboardAnalytics } from '../lib/analytics';
import {
  ALL_BADGES,
  computeLearningScore,
  getFriendlyMessageOfTheDay,
  getLevelProgress,
  getTopPowerUpTopic,
} from '../lib/gamification';
import type { AppTab, GamificationState, MistakeFind } from '../types';
import { BugsyMascot } from './BugsyMascot';

interface DashboardTabProps {
  finds: MistakeFind[];
  dueCount: number;
  gamification: GamificationState;
  analytics: DashboardAnalytics;
  onNavigate: (tab: AppTab) => void;
  onLoadDemoData: () => void;
}

/**
 * Home Dashboard:
 * Playful themed hero greeting with Bugsy, 4 pastel/pop/cosmic stat tiles,
 * Weekly Quest, Latest Badge, "Where you're growing" charts, and Trophy Shelf.
 */
export function DashboardTab({
  finds,
  dueCount,
  gamification,
  analytics,
  onNavigate,
  onLoadDemoData,
}: DashboardTabProps) {
  const levelInfo = getLevelProgress(gamification.xp);
  const learningScore = computeLearningScore(finds);
  const messageOfTheDay = getFriendlyMessageOfTheDay();

  const latestBadgeId =
    gamification.unlockedBadges[gamification.unlockedBadges.length - 1] ?? null;
  const latestBadge = ALL_BADGES.find((b) => b.id === latestBadgeId) ?? null;

  const questTopic = gamification.weeklyQuest?.topic || getTopPowerUpTopic(finds);
  const questTarget = Math.max(1, gamification.weeklyQuest?.targetCount || 2);
  const questProgress = Math.max(0, gamification.weeklyQuest?.currentCount || 0);
  const questPct = Math.min(100, Math.round((questProgress / questTarget) * 100));

  if (finds.length === 0) {
    return (
      <section className="mq-hero px-6 py-14 text-center">
        <div
          className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl shadow-md"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.22)',
            border: '2px solid rgba(255, 255, 255, 0.35)',
          }}
        >
          <BugsyMascot size="lg" />
        </div>
        <h1 className="mt-5 font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
          No Mistake Finds yet, ready for your first adventure?
        </h1>
        <p className="mx-auto mt-2.5 max-w-lg text-sm sm:text-base opacity-90">
          Hi, I&apos;m Bugsy! Every bug you spot on GeeksforGeeks, LeetCode, Codeforces, CodeChef,
          HackerRank, or CodeStudio earns +20 XP and turns tricky patterns into your superpower.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('log')}
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold shadow-md transition-transform hover:scale-[1.02] cursor-pointer"
            style={{
              backgroundColor: 'var(--mq-surface)',
              color: 'var(--mq-text)',
              border: 'var(--mq-border-width) solid var(--mq-border)',
            }}
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            <span>Log your first Mistake Find (+20 XP)</span>
          </button>
          <button
            type="button"
            onClick={onLoadDemoData}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              border: '1px solid rgba(255, 255, 255, 0.4)',
              color: 'var(--mq-hero-text)',
            }}
          >
            Load 8 demo Mistake Finds
          </button>
        </div>
      </section>
    );
  }

  const maxTopic = Math.max(...analytics.byTopic.map((d) => d.count), 1);
  const maxPlatform = Math.max(...analytics.byPlatform.map((d) => d.count), 1);

  return (
    <div className="space-y-6">
      {/* Playful Themed Hero Greeting Banner */}
      <section className="mq-hero flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-6">
        <div className="flex items-center gap-4">
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl shadow-sm"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.24)',
              border: '1.5px solid rgba(255, 255, 255, 0.35)',
            }}
          >
            <BugsyMascot size="md" className="h-12 w-12" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider opacity-85">
              Bugsy&apos;s Note of the Day
            </div>
            <h1 className="mt-0.5 font-display text-lg sm:text-xl font-extrabold">
              {messageOfTheDay}
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('log')}
          className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold shadow-sm transition-transform hover:scale-[1.02] whitespace-nowrap cursor-pointer"
          style={{
            backgroundColor: 'var(--mq-surface)',
            color: 'var(--mq-text)',
            border: 'var(--mq-border-width) solid var(--mq-border)',
          }}
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          <span>Log Mistake Find (+20 XP)</span>
        </button>
      </section>

      {/* Top 4 Stat Tiles (Clay / Cafe / Doodle Pop / Galaxy / Anime Flame) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Tile 1: Level & XP Bar */}
        <div className="mq-tile-1 p-5">
          <div className="flex items-center justify-between text-xs font-semibold mq-muted">
            <span>Current Level</span>
            <span
              className="font-mono font-bold tabular-nums"
              style={{ color: 'var(--mq-text)' }}
            >
              {gamification.xp} XP
            </span>
          </div>
          <div
            className="mt-1.5 font-display text-xl font-extrabold"
            style={{ color: 'var(--mq-text)' }}
          >
            {levelInfo.levelTitle}
          </div>
          <div
            className="mt-3 h-2.5 w-full overflow-hidden rounded-full"
            style={{ backgroundColor: 'rgba(128, 128, 128, 0.18)' }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${levelInfo.progressPercent}%`,
                backgroundColor: 'var(--mq-bar-1)',
              }}
            />
          </div>
          <div className="mt-1.5 text-xs mq-muted tabular-nums">
            {levelInfo.nextLevelTitle
              ? `${levelInfo.xpIntoLevel}/${levelInfo.xpForNextLevel} XP to ${levelInfo.nextLevelTitle}`
              : 'Max rank reached!'}
          </div>
        </div>

        {/* Tile 2: Daily Streak */}
        <div className="mq-tile-2 p-5">
          <div className="flex items-center justify-between text-xs font-semibold mq-muted">
            <span>Daily Streak</span>
            <Flame className="h-4 w-4 text-amber-500" aria-hidden="true" />
          </div>
          <div
            className="mt-1.5 font-display text-2xl font-extrabold tabular-nums"
            style={{ color: 'var(--mq-text)' }}
          >
            {gamification.streakDays} {gamification.streakDays === 1 ? 'day' : 'days'}
          </div>
          <p className="mt-2 text-xs mq-muted">
            {gamification.streakNeedsRestart
              ? 'Welcome back! Your streak is ready to restart'
              : 'Every Mistake Find keeps your curiosity burning.'}
          </p>
        </div>

        {/* Tile 3: Revision Time Today */}
        <button
          type="button"
          onClick={() => onNavigate('revision')}
          className="mq-tile-3 p-5 text-left transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-semibold mq-muted">
            <span>Revision Time Today</span>
            <CalendarClock className="h-4 w-4 text-sky-500" aria-hidden="true" />
          </div>
          <div
            className="mt-1.5 font-display text-2xl font-extrabold tabular-nums"
            style={{ color: 'var(--mq-text)' }}
          >
            {dueCount} due
          </div>
          <p className="mt-2 text-xs font-semibold" style={{ color: 'var(--mq-text)' }}>
            {dueCount > 0 ? 'Tap to jump into Revision Time (+30 XP each) →' : 'All caught up today!'}
          </p>
        </button>

        {/* Tile 4: Learning Score (never goes down) */}
        <div className="mq-tile-4 p-5">
          <div className="flex items-center justify-between text-xs font-semibold mq-muted">
            <span>Learning Score</span>
            <TrendingUp className="h-4 w-4 text-emerald-500" aria-hidden="true" />
          </div>
          <div
            className="mt-1.5 font-display text-2xl font-extrabold tabular-nums"
            style={{ color: 'var(--mq-text)' }}
          >
            {learningScore}
          </div>
          <p className="mt-2 text-xs mq-muted tabular-nums">
            {analytics.totalFinds} finds · {analytics.masteredCount} Mastered
          </p>
        </div>
      </div>

      {/* Weekly Quest + Latest Badge */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="mq-card lg:col-span-7 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-amber-500" aria-hidden="true" />
              <h2 className="text-base font-bold" style={{ color: 'var(--mq-text)' }}>
                Current Weekly Quest
              </h2>
            </div>
            <span
              className="rounded-lg px-2.5 py-0.5 text-xs font-bold"
              style={{
                backgroundColor: 'var(--mq-accent-soft)',
                color: 'var(--mq-text)',
                border: '1px solid var(--mq-border)',
              }}
            >
              {gamification.weeklyQuest?.completed ? 'Quest Complete! +15 XP' : 'Reward: +15 XP'}
            </span>
          </div>
          <p className="mt-2 text-sm mq-muted">
            Power-up challenge: Log or review{' '}
            <strong className="font-bold" style={{ color: 'var(--mq-text)' }}>
              {questTarget} {questTopic}
            </strong>{' '}
            Mistake Finds this week.
          </p>
          <div className="mt-3 flex items-center gap-3">
            <div
              className="h-2.5 flex-1 overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--mq-surface-soft)' }}
            >
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${questPct}%`, backgroundColor: 'var(--mq-bar-2)' }}
              />
            </div>
            <span
              className="font-mono text-xs font-bold tabular-nums"
              style={{ color: 'var(--mq-text)' }}
            >
              {Math.min(questProgress, questTarget)}/{questTarget}
            </span>
          </div>
        </section>

        <section className="mq-card lg:col-span-5 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-emerald-500" aria-hidden="true" />
              <h2 className="text-base font-bold" style={{ color: 'var(--mq-text)' }}>
                Latest Badge
              </h2>
            </div>
            <span className="text-xs mq-muted tabular-nums">
              {gamification.unlockedBadges.length}/{ALL_BADGES.length} unlocked
            </span>
          </div>

          {latestBadge ? (
            <div className="mq-card-soft mt-3 flex items-center gap-3 p-3">
              <div className="text-2xl" aria-hidden="true">
                {latestBadge.icon}
              </div>
              <div>
                <div className="text-sm font-bold" style={{ color: 'var(--mq-text)' }}>
                  {latestBadge.name}
                </div>
                <div className="text-xs mq-muted">{latestBadge.description}</div>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-xs mq-muted">
              Log your first Mistake Find to unlock your first trophy!
            </p>
          )}
        </section>
      </div>

      {/* Where You're Growing: Charts by Topic & Platform */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="mq-card p-5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" style={{ color: 'var(--mq-bar-1)' }} aria-hidden="true" />
            <h2 className="text-base font-bold" style={{ color: 'var(--mq-text)' }}>
              Where you&apos;re growing · By Topic
            </h2>
          </div>
          <div className="mt-4 space-y-3">
            {analytics.byTopic.map((item) => {
              const pct = Math.round((item.count / maxTopic) * 100);
              return (
                <div key={item.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-semibold" style={{ color: 'var(--mq-text)' }}>
                      {item.name}
                    </span>
                    <span className="font-mono text-xs font-bold mq-muted tabular-nums">
                      {item.count}
                    </span>
                  </div>
                  <div
                    className="h-2.5 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: 'var(--mq-surface-soft)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: 'var(--mq-bar-1)' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mq-card p-5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" style={{ color: 'var(--mq-bar-2)' }} aria-hidden="true" />
            <h2 className="text-base font-bold" style={{ color: 'var(--mq-text)' }}>
              Where you&apos;re growing · By Platform
            </h2>
          </div>
          <div className="mt-4 space-y-3">
            {analytics.byPlatform.map((item) => {
              const pct = Math.round((item.count / maxPlatform) * 100);
              return (
                <div key={item.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-semibold" style={{ color: 'var(--mq-text)' }}>
                      {item.name}
                    </span>
                    <span className="font-mono text-xs font-bold mq-muted tabular-nums">
                      {item.count}
                    </span>
                  </div>
                  <div
                    className="h-2.5 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: 'var(--mq-surface-soft)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: 'var(--mq-bar-2)' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Trophy Shelf: All 10 Badges */}
      <section className="mq-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold" style={{ color: 'var(--mq-text)' }}>
              Trophy Shelf
            </h2>
            <p className="text-xs mq-muted">
              Unlock badges by hunting patterns, crossing hints, and building steady streaks.
            </p>
          </div>
          <span className="font-mono text-xs font-bold mq-muted tabular-nums">
            {gamification.unlockedBadges.length}/{ALL_BADGES.length}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {ALL_BADGES.map((badge) => {
            const unlocked = gamification.unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`mq-card-soft p-3.5 transition-all ${
                  unlocked ? '' : 'opacity-60 grayscale'
                }`}
                style={
                  unlocked
                    ? {
                        backgroundColor: 'var(--mq-accent-soft)',
                      }
                    : undefined
                }
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl" aria-hidden="true">
                    {badge.icon}
                  </span>
                  {!unlocked && <Lock className="h-3.5 w-3.5 mq-muted" aria-hidden="true" />}
                </div>
                <div className="mt-2 text-xs font-bold" style={{ color: 'var(--mq-text)' }}>
                  {badge.name}
                </div>
                <p className="mt-0.5 text-[11px] leading-snug mq-muted">{badge.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
