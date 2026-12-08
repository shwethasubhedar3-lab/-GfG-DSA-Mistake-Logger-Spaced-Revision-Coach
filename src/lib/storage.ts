import { isDarkTheme } from './themes';
import type {
  AppSettings,
  ConnectedPlatformProfile,
  GamificationState,
  MistakeFind,
  Platform,
  ThemeId,
  WeeklyReportData,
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

/** Loads all logged Mistake Finds safely from localStorage. */
export function loadMistakeFinds(): MistakeFind[] {
  try {
    const raw = localStorage.getItem(FINDS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidMistakeFind);
  } catch {
    return [];
  }
}

function isValidMistakeFind(item: unknown): item is MistakeFind {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.problemName === 'string' &&
    typeof obj.platform === 'string' &&
    typeof obj.topic === 'string' &&
    Array.isArray(obj.hints) &&
    obj.hints.length === 3
  );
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
    const parsed = JSON.parse(raw) as Partial<GamificationState>;
    return {
      ...DEFAULT_GAMIFICATION,
      ...parsed,
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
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
    const theme = VALID_THEMES.includes(parsed.theme as ThemeId)
      ? (parsed.theme as ThemeId)
      : 'lavender-clay';
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      theme,
      weeklyIntervalDays:
        typeof parsed.weeklyIntervalDays === 'number' && parsed.weeklyIntervalDays >= 1
          ? parsed.weeklyIntervalDays
          : 7,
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
    return JSON.parse(raw) as WeeklyReportData;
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
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Partial<Record<Platform, ConnectedPlatformProfile>>;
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
