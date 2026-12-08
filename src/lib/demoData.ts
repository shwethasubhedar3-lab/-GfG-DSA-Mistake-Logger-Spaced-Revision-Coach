import type { GamificationState, MistakeFind, QuickPreset } from '../types';
import { addDays, getTodayDateStr } from './revision';

/** 4 quick presets for fast live hackathon demos. */
export const QUICK_PRESETS: QuickPreset[] = [
  {
    id: 'preset-lc-max-subarray',
    title: 'Maximum Subarray (LeetCode · Python · Wrong Answer)',
    data: {
      platform: 'LeetCode',
      problemName: 'Maximum Subarray',
      link: 'https://leetcode.com/problems/maximum-subarray/',
      topic: 'Arrays',
      outcome: 'Wrong Answer',
      language: 'Python',
      problemStatement: 'Find the contiguous subarray with the largest sum (array can contain negative numbers).',
      code: `def maxSubArray(nums):
    best = 0
    curr = 0
    for x in nums:
        curr = max(0, curr + x)
        best = max(best, curr)
    return best`,
    },
  },
  {
    id: 'preset-gfg-subarray-sum',
    title: 'Subarray with Given Sum (GfG · C++ · TLE)',
    data: {
      platform: 'GfG',
      problemName: 'Subarray with Given Sum',
      link: 'https://www.geeksforgeeks.org/problems/subarray-with-given-sum-1587115621/1',
      topic: 'Hashing/Prefix Sum',
      outcome: 'TLE',
      language: 'C++',
      problemStatement: 'Find a subarray whose sum equals K for N up to 10^5.',
      code: `int countSubarrays(vector<int>& arr, int k) {
    int ans = 0;
    for (int i = 0; i < arr.size(); i++) {
        int sum = 0;
        for (int j = i; j < arr.size(); j++) {
            sum += arr[j];
            if (sum == k) ans++;
        }
    }
    return ans;
}`,
    },
  },
  {
    id: 'preset-cf-binary-search',
    title: 'Binary Search Bounds (Codeforces · Python · Wrong Answer)',
    data: {
      platform: 'Codeforces',
      problemName: 'First Index >= Target',
      link: 'https://codeforces.com/problemset',
      topic: 'Sorting/Searching',
      outcome: 'Wrong Answer',
      language: 'Python',
      problemStatement: 'Return the smallest index i with nums[i] >= target, or -1 if none exists.',
      code: `def lower_bound(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] >= target:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
    },
  },
  {
    id: 'preset-hr-linked-list',
    title: 'Detect Cycle in Linked List (HackerRank · Java · Runtime Error)',
    data: {
      platform: 'HackerRank',
      problemName: 'Cycle Detection',
      link: 'https://www.hackerrank.com/challenges/detect-whether-a-linked-list-contains-a-cycle',
      topic: 'Linked List',
      outcome: 'Runtime Error',
      language: 'Java',
      problemStatement: 'Return true if a linked list contains a cycle, false otherwise.',
      code: `boolean hasCycle(Node head) {
    Node slow = head, fast = head;
    while (fast != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) return true;
    }
    return false;
}`,
    },
  },
];

/**
 * Generates 8 realistic Mistake Finds across multiple platforms with
 * past, today, and future review dates so Weekly Review and Revision Time work right away.
 */
export function createDemoMistakeFinds(): MistakeFind[] {
  const today = getTodayDateStr();

  return [
    {
      id: 'demo-1',
      platform: 'LeetCode',
      problemName: 'Maximum Subarray',
      link: 'https://leetcode.com/problems/maximum-subarray/',
      topic: 'Arrays',
      outcome: 'Wrong Answer',
      language: 'Python',
      problemStatement: 'Find the contiguous subarray with the largest sum.',
      code: `def maxSubArray(nums):
    best = 0
    curr = 0
    for x in nums:
        curr = max(0, curr + x)
        best = max(best, curr)
    return best`,
      createdAt: addDays(today, -2),
      label: 'All-Negative Initialization Spot',
      explanation:
        'Nice catch! Starting best at 0 assumes at least one non-negative sum exists, so all-negative inputs return 0 instead of the largest negative value.',
      mistakeType: 'Boundary / Off-by-One',
      buggyLines: [2, 5],
      lineTooltips: {
        2: 'Starting best at 0 breaks when every number in nums is negative.',
        5: 'Clamping curr to 0 before updating best skips single negative elements.',
      },
      whatWentWrong: 'Initializing best = 0 and clamping curr to 0 returned 0 for [-5, -2, -9].',
      hints: [
        'Conceptual nudge: Trace [-5, -2, -9] by hand and watch what best stays equal to.',
        'Structural direction: Start both curr and best at nums[0] and compare max(x, curr + x).',
        'Edge cases to test: Try [-1], [-5, -2, -9], and [0, -3, 0].',
      ],
      source: 'AI',
      hintsRevealed: 3,
      fixRevealed: true,
      verifiedFix: {
        correctedCode: `def maxSubArray(nums):
    # Start with nums[0] so all-negative arrays return the largest negative number
    best = nums[0]
    curr = nums[0]
    for x in nums[1:]:
        curr = max(x, curr + x)
        best = max(best, curr)
    return best`,
        mistakeSummary: 'Clamping curr and best at 0 ignored all-negative arrays.',
        whyItHappened: 'Zero was treated as a safe baseline even when all array values were < 0.',
        howFixSolves:
          'Starting from nums[0] and picking max(x, curr + x) ensures at least one element is always included.',
        timeComplexity: 'O(N)',
        verified: true,
        testsPassed: 6,
        verificationNote: 'Verified on 6 tests',
        source: 'AI',
      },
      nextReview: addDays(today, -1), // Due yesterday!
      reviewStage: 0,
      reviewsDone: 0,
      status: 'active',
    },
    {
      id: 'demo-2',
      platform: 'GfG',
      problemName: 'Longest Subarray with Sum K',
      link: 'https://www.geeksforgeeks.org/problems/longest-sub-array-with-sum-k0809/1',
      topic: 'Hashing/Prefix Sum',
      outcome: 'TLE',
      language: 'Python',
      problemStatement: 'Find the length of the longest subarray summing to K.',
      code: `def longestSubarray(arr, k):
    best = 0
    for i in range(len(arr)):
        s = 0
        for j in range(i, len(arr)):
            s += arr[j]
            if s == k:
                best = max(best, j - i + 1)
    return best`,
      createdAt: addDays(today, -3),
      label: 'Nested Loop Time Bottleneck',
      explanation:
        'Great find! Your logic is spot-on for small inputs, and a prefix-sum map will make large arrays run instantaneously.',
      mistakeType: 'Time Complexity',
      buggyLines: [3, 5],
      lineTooltips: {
        3: 'Outer loop restarts summation from every index i.',
        5: 'Inner loop creates O(N^2) work on N = 10^5 arrays.',
      },
      whatWentWrong: 'Nested loops took O(N^2) time instead of O(N) prefix-sum lookup.',
      hints: [
        'Conceptual nudge: If prefix[j] - prefix[i] == k, what value can you check in a dictionary?',
        'Structural direction: Store only the earliest index for each prefix sum so lengths stay maximal.',
        'Edge cases to test: Test zeros, negatives like [1, -1, 5, -2, 3], and prefix == k at index 0.',
      ],
      source: 'AI',
      hintsRevealed: 3,
      fixRevealed: true,
      verifiedFix: {
        correctedCode: `def longestSubarray(arr, k):
    first_index = {}
    prefix = 0
    best = 0
    for i, x in enumerate(arr):
        prefix += x
        if prefix == k:
            best = i + 1  # Handles subarrays starting at index 0
        if (prefix - k) in first_index:
            best = max(best, i - first_index[prefix - k])
        if prefix not in first_index:
            first_index[prefix] = i  # Keep earliest index only
    return best`,
        mistakeSummary: 'Nested O(N^2) loops exceeded time limit on N = 10^5.',
        whyItHappened: 'Subarray sums were recomputed from scratch for every starting index.',
        howFixSolves:
          'A single pass with a prefix-sum dictionary checks (prefix - k) in O(1) time per element.',
        timeComplexity: 'O(N)',
        verified: true,
        testsPassed: 5,
        verificationNote: 'Verified on 5 tests',
        source: 'AI',
      },
      nextReview: today, // Due today!
      reviewStage: 1,
      reviewsDone: 1,
      status: 'active',
    },
    {
      id: 'demo-3',
      platform: 'HackerRank',
      problemName: 'Cycle Detection in Linked List',
      link: 'https://www.hackerrank.com/challenges/detect-whether-a-linked-list-contains-a-cycle',
      topic: 'Linked List',
      outcome: 'Runtime Error',
      language: 'Java',
      problemStatement: 'Detect whether a singly linked list has a cycle.',
      code: `boolean hasCycle(Node head) {
    Node slow = head, fast = head;
    while (fast != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) return true;
    }
    return false;
}`,
      createdAt: addDays(today, -1),
      label: 'Fast Pointer Null Guard',
      explanation:
        'Nice catch! When fast sits on the last node of an odd-length list, fast.next is null right before fast.next.next runs.',
      mistakeType: 'Runtime Safety',
      buggyLines: [3, 5],
      lineTooltips: {
        3: 'Loop only checks fast != null, missing fast.next != null.',
        5: 'fast.next.next throws NullPointerException when fast is at the tail.',
      },
      whatWentWrong: 'Called fast.next.next without checking fast.next != null.',
      hints: [
        'Conceptual nudge: Trace a 3-node list with no cycle—where is fast before the final jump?',
        'Structural direction: Keep both fast != null && fast.next != null in the while condition.',
        'Edge cases to test: Empty list, 1-node list without loop, and 3-node acyclic list.',
      ],
      source: 'Offline helper',
      hintsRevealed: 2,
      fixRevealed: false,
      nextReview: today, // Due today!
      reviewStage: 0,
      reviewsDone: 0,
      status: 'active',
    },
    {
      id: 'demo-4',
      platform: 'Codeforces',
      problemName: 'Lower Bound Binary Search',
      link: 'https://codeforces.com/problemset',
      topic: 'Sorting/Searching',
      outcome: 'Wrong Answer',
      language: 'Python',
      problemStatement: 'Find smallest index >= target or -1 if every element is smaller.',
      code: `def lower_bound(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] >= target:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      createdAt: addDays(today, -4),
      label: 'Missing No-Match Return Guard',
      explanation:
        'Great pattern hunt! When target is larger than every item in nums, lo stops at len(nums) - 1 instead of returning -1.',
      mistakeType: 'Boundary / Off-by-One',
      buggyLines: [2, 9],
      lineTooltips: {
        2: 'hi = len(nums) - 1 cannot distinguish last element match from no match.',
        9: 'Returns lo unconditionally even if nums[lo] < target or nums is empty.',
      },
      whatWentWrong: 'Returned lo even when every element in nums was smaller than target.',
      hints: [
        'Conceptual nudge: Try nums = [1, 3, 5] with target = 10—what does lo equal at the end?',
        'Structural direction: Track an ans = -1 variable or verify nums[lo] >= target before returning.',
        'Edge cases to test: Empty array [], target smaller than all elements, target larger than all elements.',
      ],
      source: 'AI',
      hintsRevealed: 1,
      fixRevealed: false,
      nextReview: addDays(today, 2),
      reviewStage: 1,
      reviewsDone: 1,
      status: 'active',
    },
    {
      id: 'demo-5',
      platform: 'CodeChef',
      problemName: '0-1 Knapsack Max Value',
      link: 'https://www.codechef.com/',
      topic: 'Recursion/DP',
      outcome: 'Wrong Answer',
      language: 'C++',
      problemStatement: 'Pick items with weights and values to maximize total value within capacity W.',
      code: `int knapsack(int W, vector<int>& wt, vector<int>& val) {
    // Greedy by value/weight ratio
    vector<pair<double, int>> items;
    for (int i = 0; i < wt.size(); i++)
        items.push_back({(double)val[i]/wt[i], i});
    sort(items.rbegin(), items.rend());
    int total = 0;
    for (auto& p : items) {
        if (wt[p.second] <= W) { W -= wt[p.second]; total += val[p.second]; }
    }
    return total;
}`,
      createdAt: addDays(today, -5),
      label: 'Greedy Choice on 0-1 Items',
      explanation:
        'Awesome insight! Greedy ratio sorting works when items can be split, whereas whole 0-1 items need DP to avoid wasted space.',
      mistakeType: 'Greedy vs DP / State',
      buggyLines: [5, 6],
      lineTooltips: {
        5: 'Sorting by value/weight ratio greedily does not guarantee optimal whole-item packing.',
        6: 'Taking the highest-ratio item first can block two lighter items with higher combined value.',
      },
      whatWentWrong: 'Used greedy ratio sorting on indivisible 0-1 knapsack items.',
      hints: [
        'Conceptual nudge: Test W = 50 with items (w=10,v=60), (w=20,v=100), (w=30,v=120)... wait: try W=30 with (18, 25) and (15, 20), (15, 20).',
        'Structural direction: Compare taking vs skipping each item using dp[w] iterated backwards.',
        'Edge cases to test: Capacity 0, single item heavier than W, and equal-ratio items.',
      ],
      source: 'AI',
      hintsRevealed: 3,
      fixRevealed: true,
      verifiedFix: {
        correctedCode: `int knapsack(int W, vector<int>& wt, vector<int>& val) {
    vector<int> dp(W + 1, 0);
    for (size_t i = 0; i < wt.size(); i++) {
        // Iterate backwards so each item is used at most once
        for (int w = W; w >= wt[i]; w--) {
            dp[w] = max(dp[w], val[i] + dp[w - wt[i]]);
        }
    }
    return dp[W];
}`,
        mistakeSummary: 'Greedy ratio picking wasted remaining knapsack capacity.',
        whyItHappened: 'Indivisible items create combinations where two lower-ratio items beat one higher-ratio item.',
        howFixSolves:
          'Bottom-up 1D DP evaluates every feasible capacity sum in O(N * W) time.',
        timeComplexity: 'O(N * W)',
        verified: true,
        testsPassed: 5,
        verificationNote: 'Verified on 5 tests',
        source: 'AI',
      },
      nextReview: addDays(today, 3),
      reviewStage: 1,
      reviewsDone: 1,
      status: 'active',
    },
    {
      id: 'demo-6',
      platform: 'CodeStudio',
      problemName: 'Valid Anagram Check',
      link: 'https://www.naukri.com/code360',
      topic: 'Strings',
      outcome: 'Wrong Answer',
      language: 'JavaScript',
      problemStatement: 'Return true if strings s and t are anagrams.',
      code: `function isAnagram(s, t) {
  const setS = new Set(s);
  for (const ch of t) {
    if (!setS.has(ch)) return false;
  }
  return true;
}`,
      createdAt: addDays(today, -6),
      label: 'Set Membership Missed Frequencies',
      explanation:
        'Nice catch! Using a Set checks which letters appear, while an anagram needs the exact same count of every letter.',
      mistakeType: 'Edge Case / Invariant',
      buggyLines: [2, 4],
      lineTooltips: {
        2: 'Set removes duplicate counts, treating "aab" and "abb" as identical.',
        4: 'Missing length check lets shorter/longer strings pass.',
      },
      whatWentWrong: 'Set membership ignored character frequencies and string length parity.',
      hints: [
        'Conceptual nudge: Check what your function returns for s = "aab" and t = "abb".',
        'Structural direction: Verify s.length === t.length first, then count character frequencies in an array or map.',
        'Edge cases to test: Unequal lengths, repeated characters, and single-letter strings.',
      ],
      source: 'AI',
      hintsRevealed: 2,
      fixRevealed: false,
      nextReview: today,
      reviewStage: 2,
      reviewsDone: 3,
      status: 'mastered',
    },
    {
      id: 'demo-7',
      platform: 'GfG',
      problemName: 'Two Sum Count Pairs',
      link: 'https://www.geeksforgeeks.org/problems/count-pairs-with-given-sum5022/1',
      topic: 'Hashing/Prefix Sum',
      outcome: 'Wrong Answer',
      language: 'Python',
      problemStatement: 'Count pairs (i < j) with arr[i] + arr[j] == target.',
      code: `def countPairs(arr, target):
    seen = set(arr)
    ans = 0
    for x in arr:
        if (target - x) in seen:
            ans += 1
    return ans // 2`,
      createdAt: addDays(today, -2),
      label: 'Duplicate Pair Double-Counting',
      explanation:
        'Great pattern find! Using a set loses duplicate counts and accidentally pairs an element with itself when 2*x == target.',
      mistakeType: 'Edge Case / Invariant',
      buggyLines: [2, 5],
      lineTooltips: {
        2: 'set(arr) collapses duplicate values that can form multiple valid pairs.',
        5: 'Checks entire set at once, allowing x to pair with itself.',
      },
      whatWentWrong: 'Pre-populating a set collapsed duplicates and paired elements with themselves.',
      hints: [
        'Conceptual nudge: Trace [3, 3] with target = 6 and [3] with target = 6.',
        'Structural direction: Build a frequency map as you iterate left-to-right and add freq[target - x] before inserting x.',
        'Edge cases to test: [1, 1, 1, 1] with target = 2 and single element [3] with target = 6.',
      ],
      source: 'AI',
      hintsRevealed: 1,
      fixRevealed: false,
      nextReview: addDays(today, 1),
      reviewStage: 0,
      reviewsDone: 0,
      status: 'active',
    },
    {
      id: 'demo-8',
      platform: 'LeetCode',
      problemName: 'Merge Intervals',
      link: 'https://leetcode.com/problems/merge-intervals/',
      topic: 'Greedy',
      outcome: 'Wrong Answer',
      language: 'Python',
      problemStatement: 'Merge all overlapping intervals.',
      code: `def merge(intervals):
    merged = [intervals[0]]
    for start, end in intervals[1:]:
        if start <= merged[-1][1]:
            merged[-1][1] = end
        else:
            merged.append([start, end])
    return merged`,
      createdAt: addDays(today, -4),
      label: 'Unsorted & Nested Interval Overwrite',
      explanation:
        'Nice catch! Two subtle spots here: sorting by start time first, and taking max(merged[-1][1], end) when one interval sits inside another.',
      mistakeType: 'Greedy vs DP / State',
      buggyLines: [2, 5],
      lineTooltips: {
        2: 'Assumes intervals are already sorted by start time.',
        5: 'Overwriting with end shrinks [1, 10] when [2, 5] comes next.',
      },
      whatWentWrong: 'Skipped sorting by start time and overwrote end instead of taking max(end).',
      hints: [
        'Conceptual nudge: Trace [[1, 10], [2, 5]] and [[2, 6], [1, 3]] on your current loop.',
        'Structural direction: Sort intervals by start time first, then merge with max(merged[-1][1], end).',
        'Edge cases to test: Completely nested intervals, touching endpoints [[1, 4], [4, 5]], and unsorted input.',
      ],
      source: 'Offline helper',
      hintsRevealed: 0,
      fixRevealed: false,
      nextReview: addDays(today, 4),
      reviewStage: 0,
      reviewsDone: 0,
      status: 'active',
    },
  ];
}

export function createDemoGamification(finds: MistakeFind[]): GamificationState {
  const today = getTodayDateStr();
  return {
    xp: 295,
    streakDays: 4,
    lastActiveDate: today,
    streakNeedsRestart: false,
    unlockedBadges: [
      'first-find',
      'streak-3',
      'hint-explorer',
      'edge-case-hunter',
      'complexity-crusher',
      'multi-platform',
      'mastery-moment',
    ],
    hintsRevealedTotal: finds.reduce((sum, f) => sum + f.hintsRevealed, 0),
    weeklyReportsCompleted: 0,
    weeklyQuest: {
      topic: 'Hashing/Prefix Sum',
      targetCount: 2,
      currentCount: 1,
      completed: false,
      rewardClaimed: false,
      weekKey: today,
    },
  };
}
