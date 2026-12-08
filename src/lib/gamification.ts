import type {
  BadgeDefinition,
  GamificationState,
  LevelTitle,
  MistakeFind,
  Topic,
} from '../types';
import { addDays, getTodayDateStr } from './revision';

export const XP_REWARDS = {
  LOG_FIND: 20,
  REVEAL_HINT: 5,
  SUCCESS_REVIEW: 30,
  MASTERED: 50,
  REPORT_SOLUTION: 10,
  WEEKLY_QUEST: 15,
} as const;

export const LEVELS: Array<{ title: LevelTitle; minXp: number }> = [
  { title: 'Bug Spotter', minXp: 0 },
  { title: 'Pattern Finder', minXp: 100 },
  { title: 'Logic Ninja', minXp: 250 },
  { title: 'Algorithm Wizard', minXp: 500 },
  { title: 'DSA Legend', minXp: 900 },
];

export const ALL_BADGES: BadgeDefinition[] = [
  {
    id: 'first-find',
    name: 'First Mistake Find',
    description: 'Log your very first Mistake Find.',
    icon: '🔍',
  },
  {
    id: 'streak-3',
    name: '3-Day Streak',
    description: 'Stay curious for 3 days in a row.',
    icon: '🔥',
  },
  {
    id: 'streak-7',
    name: '7-Day Streak',
    description: 'Keep a 7-day learning streak going.',
    icon: '⚡',
  },
  {
    id: 'hint-explorer',
    name: 'Hint Explorer',
    description: 'Reveal 5 progressive hints while thinking.',
    icon: '💡',
  },
  {
    id: 'edge-case-hunter',
    name: 'Edge-Case Hunter',
    description: 'Cross all 3 hints on a problem to hunt down edge cases.',
    icon: '🎯',
  },
  {
    id: 'complexity-crusher',
    name: 'Complexity Crusher',
    description: 'Catch and log a TLE Mistake Find.',
    icon: '⏱️',
  },
  {
    id: 'multi-platform',
    name: 'Multi-Platform Explorer',
    description: 'Log Mistake Finds across 3 different coding platforms.',
    icon: '🌐',
  },
  {
    id: 'weekly-warrior',
    name: 'Weekly Warrior',
    description: 'Generate and review your Weekly Review report.',
    icon: '📜',
  },
  {
    id: 'mastery-moment',
    name: 'Mastery Moment',
    description: 'Level up any Mistake Find to Mastered.',
    icon: '🏆',
  },
  {
    id: 'comeback-kid',
    name: 'Comeback Kid',
    description: 'Take another try and come back stronger to solve a review.',
    icon: '🚀',
  },
];

/** Computes current level title and progress toward next level. */
export function getLevelProgress(xp: number) {
  let current = LEVELS[0];
  let next: { title: LevelTitle; minXp: number } | null = LEVELS[1];

  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].minXp) {
      current = LEVELS[i];
      next = LEVELS[i + 1] ?? null;
    }
  }

  if (!next) {
    return {
      levelTitle: current.title,
      nextLevelTitle: null,
      xpIntoLevel: xp - current.minXp,
      xpForNextLevel: 0,
      progressPercent: 100,
    };
  }

  const span = next.minXp - current.minXp;
  const gained = xp - current.minXp;
  return {
    levelTitle: current.title,
    nextLevelTitle: next.title,
    xpIntoLevel: gained,
    xpForNextLevel: span,
    progressPercent: Math.min(100, Math.round((gained / span) * 100)),
  };
}

/**
 * Learning Score always goes UP as the student logs and fixes Mistake Finds.
 * Never subtracts points!
 */
export function computeLearningScore(finds: MistakeFind[]): number {
  const totalLogged = finds.length;
  const reviewsDone = finds.reduce((sum, f) => sum + (f.reviewsDone || 0), 0);
  const masteredCount = finds.filter((f) => f.status === 'mastered').length;
  return totalLogged * 15 + reviewsDone * 25 + masteredCount * 40;
}

/** Updates daily streak gently (missed days never scold the student). */
export function touchDailyStreak(
  state: GamificationState,
  today = getTodayDateStr()
): GamificationState {
  if (state.lastActiveDate === today) {
    return { ...state, streakNeedsRestart: false };
  }

  if (state.lastActiveDate === addDays(today, -1)) {
    return {
      ...state,
      streakDays: state.streakDays + 1,
      lastActiveDate: today,
      streakNeedsRestart: false,
    };
  }

  // First day or restarting after a gap -> gentle start at 1
  return {
    ...state,
    streakDays: 1,
    lastActiveDate: today,
    streakNeedsRestart: state.lastActiveDate !== null,
  };
}

/** Picks the top Power-up area topic for the weekly quest. */
export function getTopPowerUpTopic(finds: MistakeFind[]): Topic {
  const counts = new Map<Topic, number>();
  for (const f of finds) {
    if (f.status === 'active') {
      counts.set(f.topic, (counts.get(f.topic) ?? 0) + 1);
    }
  }
  if (counts.size === 0) {
    for (const f of finds) {
      counts.set(f.topic, (counts.get(f.topic) ?? 0) + 1);
    }
  }
  let bestTopic: Topic = 'Arrays';
  let bestCount = -1;
  for (const [topic, count] of counts.entries()) {
    if (count > bestCount) {
      bestTopic = topic;
      bestCount = count;
    }
  }
  return bestTopic;
}

/** Evaluates all 10 badge unlock conditions and returns newly unlocked badge IDs. */
export function evaluateBadges(
  state: GamificationState,
  finds: MistakeFind[]
): { nextState: GamificationState; newlyUnlocked: BadgeDefinition[] } {
  const unlocked = new Set(state.unlockedBadges);
  const newlyUnlocked: BadgeDefinition[] = [];

  const grant = (id: string) => {
    if (!unlocked.has(id)) {
      unlocked.add(id);
      const def = ALL_BADGES.find((b) => b.id === id);
      if (def) newlyUnlocked.push(def);
    }
  };

  if (finds.length >= 1) grant('first-find');
  if (state.streakDays >= 3) grant('streak-3');
  if (state.streakDays >= 7) grant('streak-7');
  if (state.hintsRevealedTotal >= 5) grant('hint-explorer');
  if (finds.some((f) => f.hintsRevealed >= 3)) grant('edge-case-hunter');
  if (finds.some((f) => f.outcome === 'TLE')) grant('complexity-crusher');

  const uniquePlatforms = new Set(finds.map((f) => f.platform));
  if (uniquePlatforms.size >= 3) grant('multi-platform');

  if (state.weeklyReportsCompleted >= 1) grant('weekly-warrior');
  if (finds.some((f) => f.status === 'mastered')) grant('mastery-moment');
  if (finds.some((f) => f.neededAnotherTry && f.reviewsDone >= 2)) grant('comeback-kid');

  return {
    nextState: {
      ...state,
      unlockedBadges: Array.from(unlocked),
    },
    newlyUnlocked,
  };
}

const MESSAGES_OF_THE_DAY = [
  'Every bug you spot today is one bug you will never write in an interview!',
  'Great coders are just detectives who love finding tricky edge cases.',
  'Logging a Mistake Find is how patterns turn into muscle memory.',
  'Curious thinkers check hints one step at a time—keep hunting!',
  'Your Learning Score only goes up when you explore what tripped you up.',
];

export function getFriendlyMessageOfTheDay(today = getTodayDateStr()): string {
  const dayNum = Number(today.split('-').join('')) || 0;
  return MESSAGES_OF_THE_DAY[dayNum % MESSAGES_OF_THE_DAY.length];
}
