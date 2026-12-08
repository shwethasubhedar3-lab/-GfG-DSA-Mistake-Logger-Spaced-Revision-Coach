export const PLATFORMS = [
  'GfG',
  'LeetCode',
  'HackerRank',
  'Codeforces',
  'CodeChef',
  'CodeStudio',
  'Other',
] as const;

export type Platform = (typeof PLATFORMS)[number];

export const TOPICS = [
  'Arrays',
  'Strings',
  'Hashing/Prefix Sum',
  'Recursion/DP',
  'Linked List',
  'Trees/Graphs',
  'Sorting/Searching',
  'Greedy',
  'Other',
] as const;

export type Topic = (typeof TOPICS)[number];

export const OUTCOMES = [
  'Wrong Answer',
  'TLE',
  'Runtime Error',
  'Stuck',
] as const;

export type Outcome = (typeof OUTCOMES)[number];

export const LANGUAGES = ['Python', 'C++', 'Java', 'JavaScript'] as const;
export type CodeLanguage = (typeof LANGUAGES)[number];

export type MistakeStatus = 'active' | 'mastered';
export type DiagnosisSource = 'AI' | 'Offline helper';

export interface JudgeReview {
  compliments: string[];
  reviewSummary: string;
  judgeScore: number; // 0..100 constructive readiness score
  verdictLabel: string;
  strengths: string[];
  edgeCaseToCheck: string;
  complexityReadout: string;
}

export interface DiagnosisPayload {
  label: string;
  explanation: string;
  mistakeType: string;
  buggyLines: number[];
  lineTooltips: Record<number, string>;
  whatWentWrong: string;
  hints: [string, string, string];
  judgeReview?: JudgeReview;
}

export interface DiagnosisResult extends DiagnosisPayload {
  source: DiagnosisSource;
}

export interface ConnectedPlatformProfile {
  platform: Platform;
  handle: string;
  lastSyncedAt?: string;
}

export interface SyncedSubmission {
  externalId: string;
  platform: 'Codeforces' | 'LeetCode';
  problemName: string;
  link: string;
  outcome: Outcome;
  language: CodeLanguage;
  topic: Topic;
  submittedAt: string;
  rawVerdict: string;
}

export interface CodeJudgeTestCase {
  name: string;
  inputSummary: string;
  expected: string;
  actual: string;
  passed: boolean;
}

export interface CodeJudgeReport {
  allPassed: boolean;
  passedCount: number;
  totalCount: number;
  compliments: string[];
  review: string;
  judgeScore: number;
  testCases: CodeJudgeTestCase[];
  source: DiagnosisSource;
}

export interface VerifiedFix {
  correctedCode: string;
  mistakeSummary: string;
  whyItHappened: string;
  howFixSolves: string;
  timeComplexity: string;
  verified: boolean;
  testsPassed: number;
  verificationNote: string;
  source: DiagnosisSource;
}

export interface MistakeFindInput {
  platform: Platform;
  problemName: string;
  link?: string;
  topic: Topic;
  outcome: Outcome;
  language: CodeLanguage;
  problemStatement?: string;
  code: string;
  externalId?: string;
}

export interface MistakeFind extends MistakeFindInput {
  id: string;
  createdAt: string; // YYYY-MM-DD
  label: string;
  explanation: string;
  mistakeType: string;
  buggyLines: number[];
  lineTooltips: Record<number, string>;
  whatWentWrong: string;
  hints: [string, string, string];
  judgeReview?: JudgeReview;
  latestJudgeReport?: CodeJudgeReport;
  source: DiagnosisSource;
  hintsRevealed: number; // 0..3
  fixRevealed: boolean;
  verifiedFix?: VerifiedFix;
  reportedWrongSolution?: boolean;
  nextReview: string; // YYYY-MM-DD
  reviewStage: number; // 0 = first review, 1 = +3d, 2 = +7d, 3 = mastered
  reviewsDone: number;
  neededAnotherTry?: boolean;
  status: MistakeStatus;
}

export interface QuickPreset {
  id: string;
  title: string;
  data: MistakeFindInput;
}

export type LevelTitle =
  | 'Bug Spotter'
  | 'Pattern Finder'
  | 'Logic Ninja'
  | 'Algorithm Wizard'
  | 'DSA Legend';

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface WeeklyQuestState {
  topic: Topic;
  targetCount: number;
  currentCount: number;
  completed: boolean;
  rewardClaimed: boolean;
  weekKey: string;
}

export interface GamificationState {
  xp: number;
  streakDays: number;
  lastActiveDate: string | null;
  streakNeedsRestart: boolean;
  unlockedBadges: string[];
  hintsRevealedTotal: number;
  weeklyReportsCompleted: number;
  weeklyQuest: WeeklyQuestState | null;
}

export interface PowerUpGuidance {
  topic: Topic;
  mistakeCount: number;
  coreIdea: string;
  practiceTypes: [string, string, string];
  miniQuest: string;
}

export interface WeeklyReportData {
  id: string;
  generatedAt: string;
  windowStart: string;
  windowEnd: string;
  totalFound: number;
  totalFixed: number;
  summaryMessage: string;
  topPatterns: Array<{ pattern: string; count: number }>;
  powerUpAreas: PowerUpGuidance[];
  finds: MistakeFind[];
}

export type ThemeId =
  | 'lavender-clay'
  | 'mocha-cafe'
  | 'doodle-pop'
  | 'cosmic-galaxy'
  | 'anime-flame';

export interface AppSettings {
  useAI: boolean;
  theme: ThemeId;
  weeklyIntervalDays: number;
  lastWeeklyReportDate: string | null;
}

export type AppTab = 'dashboard' | 'log' | 'revision' | 'weekly' | 'all';
