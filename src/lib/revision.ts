import type { MistakeFind, Outcome } from '../types';

/** Formats a local Date into YYYY-MM-DD so dates match the student's local day. */
export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Returns today's YYYY-MM-DD date string. */
export function getTodayDateStr(): string {
  return formatLocalDate(new Date());
}

/** Shifts a YYYY-MM-DD date string by `days` calendar days. */
export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  date.setDate(date.getDate() + days);
  return formatLocalDate(date);
}

/** Counts whole calendar days from `startStr` to `endStr`. */
export function daysBetween(startStr: string, endStr: string): number {
  const [y1, m1, d1] = startStr.split('-').map(Number);
  const [y2, m2, d2] = endStr.split('-').map(Number);
  const a = new Date(y1, (m1 || 1) - 1, d1 || 1).getTime();
  const b = new Date(y2, (m2 || 1) - 1, d2 || 1).getTime();
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

/** First review rule: 2 days for TLE, 1 day for everything else. */
export function getInitialReviewDate(outcome: Outcome, baseDate = getTodayDateStr()): string {
  return addDays(baseDate, outcome === 'TLE' ? 2 : 1);
}

/** Checks if an active Mistake Find is due for Revision Time today or earlier. */
export function isDueForRevision(find: MistakeFind, today = getTodayDateStr()): boolean {
  return find.status === 'active' && find.nextReview <= today;
}

/**
 * Spaced revision ladder:
 * - "Need another try" -> reset to review again tomorrow (+1d)
 * - "Got it, re-solved!" -> 1 -> 3 -> 7 days -> Mastered
 */
export function applyRevisionOutcome(
  find: MistakeFind,
  outcome: 'solved' | 'retry',
  today = getTodayDateStr()
): { updated: MistakeFind; becameMastered: boolean } {
  const reviewsDone = find.reviewsDone + 1;

  if (outcome === 'retry') {
    return {
      becameMastered: false,
      updated: {
        ...find,
        reviewStage: 0,
        nextReview: addDays(today, 1),
        reviewsDone,
        neededAnotherTry: true,
        status: 'active',
      },
    };
  }

  if (find.reviewStage <= 0) {
    return {
      becameMastered: false,
      updated: {
        ...find,
        reviewStage: 1,
        nextReview: addDays(today, 3),
        reviewsDone,
        status: 'active',
      },
    };
  }

  if (find.reviewStage === 1) {
    return {
      becameMastered: false,
      updated: {
        ...find,
        reviewStage: 2,
        nextReview: addDays(today, 7),
        reviewsDone,
        status: 'active',
      },
    };
  }

  return {
    becameMastered: find.status !== 'mastered',
    updated: {
      ...find,
      reviewStage: 3,
      nextReview: today,
      reviewsDone,
      status: 'mastered',
    },
  };
}

/** Friendly next-step preview for Revision Time cards. */
export function getNextLadderLabel(find: MistakeFind): string {
  if (find.status === 'mastered') return 'Mastered';
  if (find.reviewStage <= 0) return 'Next step: +3 days';
  if (find.reviewStage === 1) return 'Next step: +7 days';
  return 'Next step: Mastered (+50 XP)';
}

/** Formats YYYY-MM-DD into Today / Tomorrow / Yesterday / Short date. */
export function formatFriendlyDate(dateStr: string, today = getTodayDateStr()): string {
  if (dateStr === today) return 'Today';
  if (dateStr === addDays(today, 1)) return 'Tomorrow';
  if (dateStr === addDays(today, -1)) return 'Yesterday';

  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
