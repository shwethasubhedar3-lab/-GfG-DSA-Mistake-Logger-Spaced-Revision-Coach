import type { MistakeFind, PowerUpGuidance, Topic, WeeklyReportData } from '../types';
import { addDays, daysBetween, getTodayDateStr } from './revision';

const POWER_UP_PLAYBOOKS: Record<
  Topic,
  { coreIdea: string; practiceTypes: [string, string, string] }
> = {
  Arrays: {
    coreIdea:
      'Keep track of running invariants (prefix extremes, two pointers, or monotonic stacks) so each array element is processed in one clean pass.',
    practiceTypes: [
      'Subarray sum & running maximum/minimum problems with negative numbers',
      'Two-pointer partitioning or in-place rearrangement drills',
      'Next greater / smaller element problems using a monotonic stack',
    ],
  },
  Strings: {
    coreIdea:
      'Combine sliding windows with fixed-size character frequency maps so substring validity updates in O(1) per step.',
    practiceTypes: [
      'Variable-length sliding window problems with character count maps',
      'Palindrome expansion & two-pointer symmetry checks',
      'Anagram grouping and frequency-parity verification tasks',
    ],
  },
  'Hashing/Prefix Sum': {
    coreIdea:
      'Store prefix sums or seen values in a hash map to turn nested subarray searches into constant-time lookups.',
    practiceTypes: [
      'Longest subarray with target sum K (including zeros & negatives)',
      'Count subarrays with exact sum or divisible remainders',
      'Two-sum and pair-difference lookup problems with duplicates',
    ],
  },
  'Recursion/DP': {
    coreIdea:
      'Define the exact state parameters needed for a subproblem, verify base cases first, and memoize overlapping choices.',
    practiceTypes: [
      'Pick-or-skip subset & knapsack decision problems',
      '1D/2D grid path counting and minimum-cost transitions',
      'Sequence matching and coin-combination recurrence drills',
    ],
  },
  'Linked List': {
    coreIdea:
      'Guard null pointers before jumping two steps and use dummy head nodes whenever the head position might shift.',
    practiceTypes: [
      'Fast & slow pointer cycle detection and midpoint finding',
      'In-place pointer reversal (full list and k-group segments)',
      'Merging or removing N-th node from the end with a dummy node',
    ],
  },
  'Trees/Graphs': {
    coreIdea:
      'Separate what each DFS call returns to its parent from global state, and mark BFS nodes visited upon enqueueing.',
    practiceTypes: [
      'Tree height, diameter, and lowest common ancestor traversals',
      'Grid island flood-fill and shortest-path BFS exercises',
      'Cycle detection and topological ordering on directed graphs',
    ],
  },
  'Sorting/Searching': {
    coreIdea:
      'Lock down one binary search loop invariant (such as closed [low, high]) and verify monotonic feasibility conditions.',
    practiceTypes: [
      'Lower/upper bound searches on arrays with duplicate elements',
      'Binary search on the answer space (minimum capacity / max distance)',
      'Custom comparator sorting and interval overlap merging',
    ],
  },
  Greedy: {
    coreIdea:
      'Test every greedy ordering rule against a small 3-item counterexample before trusting local choices.',
    practiceTypes: [
      'Interval scheduling & activity selection by earliest end time',
      'Greedy vs DP comparison drills (fractional vs 0-1 choices)',
      'Priority-queue / min-heap greedy simulation tasks',
    ],
  },
  Other: {
    coreIdea:
      'Map problem constraints to target time complexity first, then dry-run empty, single-item, and boundary cases.',
    practiceTypes: [
      'Constraint-reading drills (N <= 10^5 -> O(N) or O(N log N))',
      'Bit-manipulation parity & power-of-two edge-case checks',
      'Stack/queue simulation problems with strict boundary guards',
    ],
  },
};

/** Checks whether a Weekly Review report is due based on the user's interval setting (default 7 days). */
export function isWeeklyReportDue(
  lastReportDate: string | null,
  intervalDays: number,
  findsCount: number,
  today = getTodayDateStr()
): boolean {
  if (findsCount === 0) return false;
  if (!lastReportDate) return true;
  return daysBetween(lastReportDate, today) >= intervalDays;
}

/**
 * Generates the Weekly Review report covering Mistake Finds from the review cycle,
 * top 3 recurring patterns, and top 2-3 Power-up areas with guidance plans.
 */
export function generateWeeklyReport(
  finds: MistakeFind[],
  intervalDays = 7,
  today = getTodayDateStr()
): WeeklyReportData {
  const windowEnd = today;
  const windowStart = addDays(today, -(Math.max(1, intervalDays) - 1));

  // Include finds created inside the current cycle (or fallback to all recent finds if demoed across days)
  const inWindow = finds.filter(
    (item) => item.createdAt >= windowStart && item.createdAt <= windowEnd
  );
  const reportFinds = (inWindow.length > 0 ? inWindow : finds).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  const totalFound = reportFinds.length;
  const totalFixed = reportFinds.filter(
    (item) => item.reviewsDone > 0 || item.status === 'mastered'
  ).length;

  const summaryMessage =
    totalFound > 0
      ? `This week you found ${totalFound} ${totalFound === 1 ? 'mistake' : 'mistakes'} and fixed ${totalFixed}, you're levelling up!`
      : 'Ready to start your first week of Mistake Finds—every catch earns XP!';

  // Top 3 recurring mistake patterns
  const patternCounts = new Map<string, number>();
  for (const item of reportFinds) {
    const key = item.mistakeType || item.label;
    patternCounts.set(key, (patternCounts.get(key) ?? 0) + 1);
  }
  const topPatterns = Array.from(patternCounts.entries())
    .map(([pattern, count]) => ({ pattern, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  // Top 2-3 Power-up areas (topics)
  const topicCounts = new Map<Topic, number>();
  for (const item of reportFinds) {
    topicCounts.set(item.topic, (topicCounts.get(item.topic) ?? 0) + 1);
  }
  const powerUpAreas: PowerUpGuidance[] = Array.from(topicCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([topic, mistakeCount]) => {
      const playbook = POWER_UP_PLAYBOOKS[topic] || POWER_UP_PLAYBOOKS.Other;
      return {
        topic,
        mistakeCount,
        coreIdea: playbook.coreIdea,
        practiceTypes: playbook.practiceTypes,
        miniQuest: `Solve 2 ${topic} problems this week (+15 XP)`,
      };
    });

  return {
    id: `report-${today}-${Date.now()}`,
    generatedAt: today,
    windowStart,
    windowEnd,
    totalFound,
    totalFixed,
    summaryMessage,
    topPatterns,
    powerUpAreas,
    finds: reportFinds,
  };
}
