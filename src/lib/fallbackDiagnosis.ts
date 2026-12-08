import type { DiagnosisPayload, JudgeReview, Outcome } from '../types';

function buildFallbackJudgeReview(
  outcome: Outcome,
  code: string,
  patternType: string,
  complexityReadout: string
): JudgeReview {
  const lineCount = (code || '').split('\n').filter((l) => l.trim().length > 0).length;
  const hasFunctions = /\b(def |function |class |int |void |public )/.test(code || '');
  const hasLoops = /\b(for|while)\b/.test(code || '');

  const compliments: string[] = [
    lineCount >= 4
      ? 'Great job writing out a complete working attempt instead of guessing—that makes spotting patterns way faster!'
      : 'Awesome initiative logging this early so you lock in the core idea right away!',
    hasFunctions
      ? 'Nice modular structure with clean function boundaries and readable flow.'
      : hasLoops
        ? 'Your loop logic clearly expresses the step-by-step traversal you intended.'
        : 'Clear problem-solving instinct—your direction points straight toward the core invariant.',
  ];

  const verdictByOutcome: Record<Outcome, { score: number; verdict: string; edge: string }> = {
    'Wrong Answer': {
      score: 76,
      verdict: 'Strong Core Logic · 1 Edge Case Away',
      edge: 'Dry-run an input with duplicates, zero, or negative numbers.',
    },
    TLE: {
      score: 72,
      verdict: 'Accurate Logic · Ready for Speed Boost',
      edge: 'Check what repeated work can be stored in a hash map or sliding window.',
    },
    'Runtime Error': {
      score: 70,
      verdict: 'Great Structure · Guard Boundary First',
      edge: 'Test empty input, single element, and null/last-index checks.',
    },
    Stuck: {
      score: 58,
      verdict: 'Brave Start · Pattern Hunt Active',
      edge: 'Walk through a tiny 3-item example by hand before coding.',
    },
  };

  const info = verdictByOutcome[outcome];
  return {
    compliments,
    reviewSummary: `Bugsy's Judge Review: Your ${patternType.toLowerCase()} attempt shows solid foundation. Tweak just one edge check or inner step to turn this into an Accepted win!`,
    judgeScore: info.score,
    verdictLabel: info.verdict,
    strengths: [
      lineCount > 0 ? 'Readable step-by-step code attempt' : 'Clear problem capture',
      'Smart decision to inspect and log for spaced revision',
    ],
    edgeCaseToCheck: info.edge,
    complexityReadout,
  };
}

/**
 * Helper to scan the student's code lines for common beginner bug patterns
 * so offline diagnosis can still highlight helpful lines and tooltips.
 */
function detectBuggyLinesFromCode(
  code: string,
  patternHint: 'time' | 'boundary' | 'dp' | 'general'
): { buggyLines: number[]; lineTooltips: Record<number, string> } {
  const lines = (code || '').split('\n');
  const buggyLines: number[] = [];
  const lineTooltips: Record<number, string> = {};

  lines.forEach((rawLine, idx) => {
    const lineNum = idx + 1;
    const line = rawLine.trim().toLowerCase();
    if (!line || line.startsWith('#') || line.startsWith('//')) return;

    if (patternHint === 'time' && /\b(for|while)\b/.test(line)) {
      if (buggyLines.length < 2) {
        buggyLines.push(lineNum);
        lineTooltips[lineNum] = 'Check how many times this loop repeats on large inputs.';
      }
    } else if (
      patternHint === 'boundary' &&
      (/<=/.test(line) || /\.next\.next/.test(line) || /\[.*[-+]1\]/.test(line) || /max\s*\(\s*0/.test(line))
    ) {
      if (buggyLines.length < 2) {
        buggyLines.push(lineNum);
        lineTooltips[lineNum] = 'Double-check the index bounds or initial state on this line.';
      }
    } else if (
      patternHint === 'dp' &&
      (/\bsort\b/.test(line) || /\breturn\b/.test(line) || /\bmax\b/.test(line))
    ) {
      if (buggyLines.length < 2) {
        buggyLines.push(lineNum);
        lineTooltips[lineNum] = 'Verify whether local choices or recursion states cover all subcases.';
      }
    }
  });

  // Fallback to first non-empty code line if none matched
  if (buggyLines.length === 0) {
    const firstCodeIdx = lines.findIndex((l) => l.trim().length > 0);
    if (firstCodeIdx >= 0) {
      const ln = firstCodeIdx + 1;
      buggyLines.push(ln);
      lineTooltips[ln] = 'Trace the assumptions and edge cases starting around this line.';
    }
  }

  return { buggyLines, lineTooltips };
}

/**
 * Rule-based offline diagnosis that requires zero internet.
 * Checks keywords in notes/problem description and code, then falls back to outcome.
 */
export function fallbackDiagnosis(
  outcome: Outcome,
  notes: string,
  code: string
): DiagnosisPayload {
  const combined = `${notes || ''}\n${code || ''}`.toLowerCase();

  // Rule 1: Time Complexity keywords (nested loops / brute force)
  const loopCount = (combined.match(/\b(for|while)\b/g) || []).length;
  if (
    /nested|brute\s*force|bruteforce|o\(n\^2\)|o\(n2\)|two\s+loops|timeout/.test(combined) ||
    (outcome === 'TLE' && loopCount >= 2)
  ) {
    const { buggyLines, lineTooltips } = detectBuggyLinesFromCode(code, 'time');
    return {
      label: 'Time Complexity Bottleneck Found',
      explanation:
        'Nice catch! Your logic is on the right track, and repeated inner scanning is just taking extra steps on big inputs.',
      mistakeType: 'Time Complexity',
      buggyLines,
      lineTooltips,
      whatWentWrong:
        'An inner scan or repeated calculation makes the runtime quadratic on large test sizes.',
      hints: [
        'Conceptual nudge: Spot which inner check repeats work you already computed in earlier steps.',
        'Structural direction: Try caching prior values in a hash map, prefix sum, or sliding window for O(1) lookup.',
        'Edge cases to test: Trace an input of size 10^5 with duplicates or strictly decreasing values.',
      ],
      judgeReview: buildFallbackJudgeReview(outcome, code, 'Time Complexity', 'Current ~O(N^2) · Target O(N)'),
    };
  }

  // Rule 2: Greedy vs DP / Recursion State keywords
  if (
    /greedy|dp|dynamic\s+programming|recursion|recursive|memo|subproblem|knapsack|coin/.test(
      combined
    )
  ) {
    const { buggyLines, lineTooltips } = detectBuggyLinesFromCode(code, 'dp');
    return {
      label: 'Greedy vs DP State Choice',
      explanation:
        'Great exploration! Local greedy picks or incomplete recursion states can skip a better combination down the road.',
      mistakeType: 'Greedy vs DP / State',
      buggyLines,
      lineTooltips,
      whatWentWrong:
        'Picking the locally best choice or missing a state parameter misses the global optimum.',
      hints: [
        'Conceptual nudge: Build a tiny 3-item example where grabbing the biggest local option blocks a better pair.',
        'Structural direction: Write the exact state parameters (like index and remaining target) and memoize overlapping calls.',
        'Edge cases to test: Check base cases at index 0, target 0, and items larger than capacity.',
      ],
      judgeReview: buildFallbackJudgeReview(outcome, code, 'DP / State Choice', 'Track full state · Avoid greedy trap'),
    };
  }

  // Rule 3: Boundary / Off-by-one / Index keywords
  if (
    /index|empty|boundary|off\s*by\s*one|off-by-one|out\s+of\s+bounds|null|nullptr|none|overflow|<=/.test(
      combined
    )
  ) {
    const { buggyLines, lineTooltips } = detectBuggyLinesFromCode(code, 'boundary');
    return {
      label: 'Boundary and Off-by-One Spot',
      explanation:
        'Awesome detective work! Your main idea is solid—one boundary check or starting index just needs a tiny nudge.',
      mistakeType: 'Boundary / Off-by-One',
      buggyLines,
      lineTooltips,
      whatWentWrong:
        'A loop condition, pointer dereference, or initial value steps slightly outside valid bounds.',
      hints: [
        'Conceptual nudge: Check whether your loop uses < vs <= and what happens on the very first and last step.',
        'Structural direction: Guard empty and 1-element inputs up front before reading neighbor indices.',
        'Edge cases to test: Dry-run an empty input, a 1-element input, and an all-negative input.',
      ],
      judgeReview: buildFallbackJudgeReview(outcome, code, 'Boundary / Off-by-One', 'Optimal time · Needs 1 bound guard'),
    };
  }

  // Outcome-based fallbacks
  const { buggyLines, lineTooltips } = detectBuggyLinesFromCode(code, 'general');

  switch (outcome) {
    case 'TLE':
      return {
        label: 'Repeated Scan Beyond Time Limit',
        explanation:
          'You solved the small cases cleanly! Now let us trim the extra inner work so large inputs fly.',
        mistakeType: 'Time Complexity',
        buggyLines,
        lineTooltips,
        whatWentWrong:
          'Repeated scanning or extra sorting inside a loop pushes runtime over the platform time limit.',
        hints: [
          'Conceptual nudge: Ask what partial answer you can carry forward instead of restarting from scratch.',
          'Structural direction: Replace linear lookups inside loops with a hash set, map, or two-pointer window.',
          'Edge cases to test: Test worst-case size inputs with all identical or reverse-sorted values.',
        ],
        judgeReview: buildFallbackJudgeReview(outcome, code, 'Time Complexity', 'Current >O(N log N) · Target O(N)'),
      };

    case 'Runtime Error':
      return {
        label: 'Guard Needed for Edge Input',
        explanation:
          'Nice catch! Finding a runtime crash early is huge—it usually points to a missing empty or null check.',
        mistakeType: 'Runtime Safety',
        buggyLines,
        lineTooltips,
        whatWentWrong:
          'An array read, pointer step, or recursive call ran without checking an empty or boundary condition first.',
        hints: [
          'Conceptual nudge: Check every index read or pointer hop—could it ever hit -1, length N, or null?',
          'Structural direction: Add explicit base-case guards at the top of your function before dereferencing.',
          'Edge cases to test: Try empty arrays, 1-node lists, and maximum recursion depth inputs.',
        ],
        judgeReview: buildFallbackJudgeReview(outcome, code, 'Runtime Safety', 'Add base-case guard up front'),
      };

    case 'Stuck':
      return {
        label: 'Pattern Hunt Opportunity',
        explanation:
          'Brave start! Logging when you feel stuck turns a blank page into a clear step-by-step puzzle.',
        mistakeType: 'Pattern Discovery',
        buggyLines,
        lineTooltips,
        whatWentWrong:
          'The problem constraints have not yet been mapped to a matching DSA pattern.',
        hints: [
          'Conceptual nudge: Solve two tiny 3-element examples by hand and watch what decision you repeat.',
          'Structural direction: Use the input size N as a clue (N <= 20 backtracking, N <= 10^5 hashing/two-pointer/DP).',
          'Edge cases to test: Write down the simplest brute-force idea first, then speed up its slowest step.',
        ],
        judgeReview: buildFallbackJudgeReview(outcome, code, 'Pattern Discovery', 'Start small · Map constraints'),
      };

    case 'Wrong Answer':
    default:
      return {
        label: 'Hidden Edge-Case Discovery',
        explanation:
          'Great find! Passing samples and catching a hidden edge case is one of the fastest ways to level up.',
        mistakeType: 'Edge Case / Invariant',
        buggyLines,
        lineTooltips,
        whatWentWrong:
          'An implicit assumption breaks on duplicates, negative numbers, or tie-breaking cases.',
        hints: [
          'Conceptual nudge: List every assumption your code makes (e.g., all positive or all unique) and verify against constraints.',
          'Structural direction: Trace your variables line by line on a 4-element test containing negatives and ties.',
          'Edge cases to test: Check all-negative arrays, zeros, duplicates, and already-sorted inputs.',
        ],
        judgeReview: buildFallbackJudgeReview(outcome, code, 'Edge Case / Invariant', 'Check tie-breakers & negatives'),
      };
  }
}
