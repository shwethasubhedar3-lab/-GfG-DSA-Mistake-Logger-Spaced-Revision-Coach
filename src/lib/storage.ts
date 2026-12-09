import { getTodayDateStr } from './revision';
import { isDarkTheme } from './themes';
import {
  LANGUAGES,
  OUTCOMES,
  PLATFORMS,
  TOPICS,
  type AppSettings,
  type CodeJudgeReport,
  type CodeLanguage,
  type ConnectedPlatformProfile,
  type DiagnosisSource,
  type GamificationState,
  type JudgeReview,
  type MistakeFind,
  type MistakeStatus,
  type Outcome,
  type Platform,
  type ThemeId,
  type Topic,
  type VerifiedFix,
  type WeeklyReportData,
} from '../types';

const FINDS_KEY = 'mistakequest_finds_v1';
const GAMIFICATION_KEY = 'mistakequest_gamification_v1';
const SETTINGS_KEY = 'mistakequest_settings_v1';
const REPORT_KEY = 'mistakequest_latest_report_v1';
const PROFILES_KEY = 'mistakequest_platform_profiles_v1';

const VALID_THEMES: ThemeId[] = [
  'lavender-clay',
  'mocha-cafe',
  'doodle-pop',
  'cosmic-galaxy',
  'anime-flame',
];

const DEFAULT_GAMIFICATION: GamificationState = {
  xp: 0,
  streakDays: 0,
  lastActiveDate: null,
  streakNeedsRestart: false,
  unlockedBadges: [],
  hintsRevealedTotal: 0,
  weeklyReportsCompleted: 0,
  weeklyQuest: null,
};

const DEFAULT_SETTINGS: AppSettings = {
  useAI: true,
  theme: 'lavender-clay',
  weeklyIntervalDays: 7,
  lastWeeklyReportDate: null,
};

function normalizeDateStr(val: unknown, fallback: string): string {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val) ? val : fallback;
}

function normalizeJudgeReview(raw: unknown): JudgeReview | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const compliments = Array.isArray(obj.compliments)
    ? obj.compliments.filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
    : [];
  const strengths = Array.isArray(obj.strengths)
    ? obj.strengths.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
    : [];
  const reviewSummary = typeof obj.reviewSummary === 'string' ? obj.reviewSummary.trim() : '';
  if (!reviewSummary && compliments.length === 0) return undefined;

  return {
    compliments: compliments.length > 0 ? compliments : ['Great catch logging this pattern!'],
    reviewSummary: reviewSummary || 'Solid start—review the highlighted edge case next.',
    judgeScore:
      typeof obj.judgeScore === 'number' && Number.isFinite(obj.judgeScore)
        ? Math.max(0, Math.min(100, Math.round(obj.judgeScore)))
        : 72,
    verdictLabel:
      typeof obj.verdictLabel === 'string' && obj.verdictLabel.trim()
        ? obj.verdictLabel.trim()
        : 'Strong Core Idea',
    strengths,
    edgeCaseToCheck:
      typeof obj.edgeCaseToCheck === 'string' && obj.edgeCaseToCheck.trim()
        ? obj.edgeCaseToCheck.trim()
        : 'Trace boundary inputs step by step.',
    complexityReadout:
      typeof obj.complexityReadout === 'string' && obj.complexityReadout.trim()
        ? obj.complexityReadout.trim()
        : 'Check time & space bounds',
  };
}

function normalizeJudgeReport(raw: unknown): CodeJudgeReport | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.testCases)) return undefined;

  const testCases = obj.testCases
    .filter((tc): tc is Record<string, unknown> => Boolean(tc && typeof tc === 'object'))
    .map((tc) => ({
      name: typeof tc.name === 'string' ? tc.name : 'Test case',
      inputSummary: typeof tc.inputSummary === 'string' ? tc.inputSummary : '',
      expected: typeof tc.expected === 'string' ? tc.expected : '',
      actual: typeof tc.actual === 'string' ? tc.actual : '',
      passed: Boolean(tc.passed),
    }));

  const compliments = Array.isArray(obj.compliments)
    ? obj.compliments.filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
    : ['Nice clean structure!'];

  return {
    allPassed: Boolean(obj.allPassed),
    passedCount:
      typeof obj.passedCount === 'number' && Number.isFinite(obj.passedCount) ? obj.passedCount : 0,
    totalCount:
      typeof obj.totalCount === 'number' && Number.isFinite(obj.totalCount)
        ? obj.totalCount
        : testCases.length,
    compliments: compliments.length > 0 ? compliments : ['Nice clean structure!'],
    review: typeof obj.review === 'string' ? obj.review : 'Review the test cases above.',
    judgeScore:
      typeof obj.judgeScore === 'number' && Number.isFinite(obj.judgeScore) ? obj.judgeScore : 70,
    testCases,
    source: obj.source === 'AI' ? 'AI' : 'Offline helper',
  };
}

function normalizeVerifiedFix(raw: unknown): VerifiedFix | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.correctedCode !== 'string' || !obj.correctedCode.trim()) return undefined;
  return {
    correctedCode: obj.correctedCode,
    mistakeSummary: typeof obj.mistakeSummary === 'string' ? obj.mistakeSummary : '',
    whyItHappened: typeof obj.whyItHappened === 'string' ? obj.whyItHappened : '',
    howFixSolves: typeof obj.howFixSolves === 'string' ? obj.howFixSolves : '',
    timeComplexity: typeof obj.timeComplexity === 'string' ? obj.timeComplexity : 'Optimal',
    verified: Boolean(obj.verified),
    testsPassed:
      typeof obj.testsPassed === 'number' && Number.isFinite(obj.testsPassed) ? obj.testsPassed : 0,
    verificationNote:
      typeof obj.verificationNote === 'string'
        ? obj.verificationNote
        : "Unverified: double-check with the platform's tests",
    source: obj.source === 'AI' ? 'AI' : 'Offline helper',
  };
}

function normalizeMistakeFind(item: unknown): MistakeFind | null {
  if (!item || typeof item !== 'object') return null;
  const obj = item as Record<string, unknown>;

  if (typeof obj.id !== 'string' || typeof obj.problemName !== 'string') return null;
  if (!Array.isArray(obj.hints) || obj.hints.length !== 3) return null;
  const hints = obj.hints.map((h) => (typeof h === 'string' ? h : String(h ?? ''))) as [
    string,
    string,
    string,
  ];

  const today = getTodayDateStr();
  const platform: Platform = PLATFORMS.includes(obj.platform as Platform)
    ? (obj.platform as Platform)
    : 'Other';
  const topic: Topic = TOPICS.includes(obj.topic as Topic) ? (obj.topic as Topic) : 'Other';
  const outcome: Outcome = OUTCOMES.includes(obj.outcome as Outcome)
    ? (obj.outcome as Outcome)
    : 'Wrong Answer';
  const language: CodeLanguage = LANGUAGES.includes(obj.language as CodeLanguage)
    ? (obj.language as CodeLanguage)
    : 'Python';
  const source: DiagnosisSource = obj.source === 'AI' ? 'AI' : 'Offline helper';
  const status: MistakeStatus = obj.status === 'mastered' ? 'mastered' : 'active';

  const buggyLines = Array.isArray(obj.buggyLines)
    ? obj.buggyLines.filter((n): n is number => typeof n === 'number' && Number.isInteger(n) && n > 0)
    : [];

  const lineTooltips: Record<number, string> = {};
  if (obj.lineTooltips && typeof obj.lineTooltips === 'object' && !Array.isArray(obj.lineTooltips)) {
    for (const [k, v] of Object.entries(obj.lineTooltips as Record<string, unknown>)) {
      const ln = Number(k);
      if (Number.isInteger(ln) && ln > 0 && typeof v === 'string') {
        lineTooltips[ln] = v;
      }
    }
  }

  return {
    id: obj.id,
    createdAt: normalizeDateStr(obj.createdAt, today),
    platform,
    problemName: obj.problemName,
    link: typeof obj.link === 'string' && obj.link.trim() ? obj.link : undefined,
    topic,
    outcome,
    language,
    problemStatement:
      typeof obj.problemStatement === 'string' ? obj.problemStatement : undefined,
    code: typeof obj.code === 'string' ? obj.code : '',
    externalId: typeof obj.externalId === 'string' ? obj.externalId : undefined,
    label: typeof obj.label === 'string' && obj.label.trim() ? obj.label : 'Pattern Spot',
    explanation:
      typeof obj.explanation === 'string'
        ? obj.explanation
        : 'Logged for step-by-step pattern mastery.',
    mistakeType:
      typeof obj.mistakeType === 'string' && obj.mistakeType.trim()
        ? obj.mistakeType
        : 'Edge Case / Invariant',
    buggyLines,
    lineTooltips,
    whatWentWrong:
      typeof obj.whatWentWrong === 'string'
        ? obj.whatWentWrong
        : 'Trace boundary cases and loop invariants.',
    hints,
    judgeReview: normalizeJudgeReview(obj.judgeReview),
    latestJudgeReport: normalizeJudgeReport(obj.latestJudgeReport),
    source,
    hintsRevealed:
      typeof obj.hintsRevealed === 'number' && Number.isFinite(obj.hintsRevealed)
        ? Math.max(0, Math.min(3, Math.round(obj.hintsRevealed)))
        : 0,
    fixRevealed: Boolean(obj.fixRevealed),
    verifiedFix: normalizeVerifiedFix(obj.verifiedFix),
    reportedWrongSolution: Boolean(obj.reportedWrongSolution),
    nextReview: normalizeDateStr(obj.nextReview, today),
    reviewStage:
      typeof obj.reviewStage === 'number' && Number.isFinite(obj.reviewStage)
        ? Math.max(0, Math.round(obj.reviewStage))
        : 0,
    reviewsDone:
      typeof obj.reviewsDone === 'number' && Number.isFinite(obj.reviewsDone)
        ? Math.max(0, Math.round(obj.reviewsDone))
        : 0,
    neededAnotherTry: Boolean(obj.neededAnotherTry),
    status,
  };
}

/** Loads all logged Mistake Finds safely from localStorage. */
export function loadMistakeFinds(): MistakeFind[] {
  try {
    const raw = localStorage.getItem(FINDS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeMistakeFind)
      .filter((item): item is MistakeFind => item !== null);
  } catch {
    return [];
  }
}

/** Persists Mistake Finds to localStorage. */
export function saveMistakeFinds(finds: MistakeFind[]): void {
  try {
    localStorage.setItem(FINDS_KEY, JSON.stringify(finds));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

/** Loads gamification state (XP, streak, badges, weekly quest). */
export function loadGamification(): GamificationState {
  try {
    const raw = localStorage.getItem(GAMIFICATION_KEY);
    if (!raw) return { ...DEFAULT_GAMIFICATION };
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ...DEFAULT_GAMIFICATION };
    }

    const rawQuest = parsed.weeklyQuest;
    const weeklyQuest =
      rawQuest &&
      typeof rawQuest === 'object' &&
      !Array.isArray(rawQuest) &&
      TOPICS.includes((rawQuest as Record<string, unknown>).topic as Topic)
        ? {
            topic: (rawQuest as Record<string, unknown>).topic as Topic,
            targetCount:
              typeof (rawQuest as Record<string, unknown>).targetCount === 'number' &&
              Number.isFinite((rawQuest as Record<string, unknown>).targetCount)
                ? Math.max(1, Number((rawQuest as Record<string, unknown>).targetCount))
                : 2,
            currentCount:
              typeof (rawQuest as Record<string, unknown>).currentCount === 'number' &&
              Number.isFinite((rawQuest as Record<string, unknown>).currentCount)
                ? Math.max(0, Number((rawQuest as Record<string, unknown>).currentCount))
                : 0,
            completed: Boolean((rawQuest as Record<string, unknown>).completed),
            rewardClaimed: Boolean((rawQuest as Record<string, unknown>).rewardClaimed),
            weekKey: normalizeDateStr(
              (rawQuest as Record<string, unknown>).weekKey,
              getTodayDateStr()
            ),
          }
        : null;

    return {
      xp:
        typeof parsed.xp === 'number' && Number.isFinite(parsed.xp)
          ? Math.max(0, Math.round(parsed.xp))
          : 0,
      streakDays:
        typeof parsed.streakDays === 'number' && Number.isFinite(parsed.streakDays)
          ? Math.max(0, Math.round(parsed.streakDays))
          : 0,
      lastActiveDate:
        typeof parsed.lastActiveDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.lastActiveDate)
          ? parsed.lastActiveDate
          : null,
      streakNeedsRestart: Boolean(parsed.streakNeedsRestart),
      unlockedBadges: Array.isArray(parsed.unlockedBadges)
        ? parsed.unlockedBadges.filter((b): b is string => typeof b === 'string')
        : [],
      hintsRevealedTotal:
        typeof parsed.hintsRevealedTotal === 'number' && Number.isFinite(parsed.hintsRevealedTotal)
          ? Math.max(0, Math.round(parsed.hintsRevealedTotal))
          : 0,
      weeklyReportsCompleted:
        typeof parsed.weeklyReportsCompleted === 'number' &&
        Number.isFinite(parsed.weeklyReportsCompleted)
          ? Math.max(0, Math.round(parsed.weeklyReportsCompleted))
          : 0,
      weeklyQuest,
    };
  } catch {
    return { ...DEFAULT_GAMIFICATION };
  }
}

/** Saves gamification state to localStorage. */
export function saveGamification(state: GamificationState): void {
  try {
    localStorage.setItem(GAMIFICATION_KEY, JSON.stringify(state));
  } catch {
    // Ignore
  }
}

/** Loads app settings (AI toggle, theme, weekly interval, last report date). */
export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return { ...DEFAULT_SETTINGS };
    }
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ...DEFAULT_SETTINGS };
    }
    const theme = VALID_THEMES.includes(parsed.theme as ThemeId)
      ? (parsed.theme as ThemeId)
      : 'lavender-clay';
    return {
      useAI: typeof parsed.useAI === 'boolean' ? parsed.useAI : true,
      theme,
      weeklyIntervalDays:
        typeof parsed.weeklyIntervalDays === 'number' &&
        Number.isFinite(parsed.weeklyIntervalDays) &&
        parsed.weeklyIntervalDays >= 1
          ? parsed.weeklyIntervalDays
          : 7,
      lastWeeklyReportDate:
        typeof parsed.lastWeeklyReportDate === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(parsed.lastWeeklyReportDate)
          ? parsed.lastWeeklyReportDate
          : null,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

/** Saves app settings and updates HTML data-theme and dark class. */
export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore
  }
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', settings.theme);
    document.documentElement.classList.toggle('dark', isDarkTheme(settings.theme));
  }
}

/** Loads the most recently generated weekly report from localStorage. */
export function loadLatestReport(): WeeklyReportData | null {
  try {
    const raw = localStorage.getItem(REPORT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed) ||
      typeof parsed.id !== 'string' ||
      typeof parsed.summaryMessage !== 'string' ||
      !Array.isArray(parsed.topPatterns) ||
      !Array.isArray(parsed.powerUpAreas) ||
      !Array.isArray(parsed.finds)
    ) {
      return null;
    }

    const finds = parsed.finds
      .map(normalizeMistakeFind)
      .filter((item): item is MistakeFind => item !== null);

    return {
      ...(parsed as unknown as WeeklyReportData),
      finds,
    };
  } catch {
    return null;
  }
}

/** Saves the latest generated weekly report to localStorage. */
export function saveLatestReport(report: WeeklyReportData | null): void {
  try {
    if (!report) {
      localStorage.removeItem(REPORT_KEY);
    } else {
      localStorage.setItem(REPORT_KEY, JSON.stringify(report));
    }
  } catch {
    // Ignore
  }
}

/** Loads connected coding platform handles from localStorage. */
export function loadConnectedProfiles(): Partial<Record<Platform, ConnectedPlatformProfile>> {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Partial<Record<Platform, ConnectedPlatformProfile>> = {};
    for (const [key, val] of Object.entries(parsed as Record<string, unknown>)) {
      if (
        PLATFORMS.includes(key as Platform) &&
        val &&
        typeof val === 'object' &&
        typeof (val as Record<string, unknown>).handle === 'string'
      ) {
        out[key as Platform] = {
          platform: key as Platform,
          handle: String((val as Record<string, unknown>).handle),
          lastSyncedAt:
            typeof (val as Record<string, unknown>).lastSyncedAt === 'string'
              ? String((val as Record<string, unknown>).lastSyncedAt)
              : undefined,
        };
      }
    }
    return out;
  } catch {
    return {};
  }
}

/** Saves connected coding platform handles to localStorage. */
export function saveConnectedProfiles(
  profiles: Partial<Record<Platform, ConnectedPlatformProfile>>
): void {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore
  }
}

/** Clears all MistakeQuest data from localStorage. */
export function clearAllMistakeQuestData(): void {
  try {
    localStorage.removeItem(FINDS_KEY);
    localStorage.removeItem(GAMIFICATION_KEY);
    localStorage.removeItem(REPORT_KEY);
  } catch {
    // Ignore
  }
}
