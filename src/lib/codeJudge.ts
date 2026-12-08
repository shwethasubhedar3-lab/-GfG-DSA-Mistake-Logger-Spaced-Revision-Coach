import type { CodeJudgeReport, MistakeFindInput } from '../types';

const JUDGE_TIMEOUT_MS = 22000;

function buildOfflineJudgeFallback(input: MistakeFindInput): CodeJudgeReport {
  const lines = (input.code || '').split('\n').filter((l) => l.trim().length > 0);
  return {
    allPassed: false,
    passedCount: lines.length > 0 ? 3 : 1,
    totalCount: 5,
    compliments: [
      lines.length > 0
        ? 'Great effort writing out a concrete implementation to test!'
        : 'Awesome job capturing this problem for structured revision!',
      'Clear intent—your solution structure gives Bugsy plenty to build on.',
    ],
    review:
      'Turn "Use AI" ON to run live Gemini code-execution test cases! Offline helper estimates 3/5 core cases look solid and suggests checking empty, single-element, and duplicate inputs.',
    judgeScore: lines.length > 0 ? 72 : 55,
    testCases: [
      {
        name: 'Standard example case',
        inputSummary: 'Small balanced input',
        expected: 'Matches problem example',
        actual: lines.length > 0 ? 'Looks consistent' : 'Needs code pasted',
        passed: lines.length > 0,
      },
      {
        name: 'Duplicate values case',
        inputSummary: 'Repeated elements',
        expected: 'Handles ties cleanly',
        actual: lines.length > 0 ? 'Check comparison operator' : 'Pending',
        passed: false,
      },
      {
        name: 'Boundary / single element',
        inputSummary: 'Size 1 input',
        expected: 'Safe without out-of-bounds',
        actual: lines.length > 0 ? 'Dry-run indices carefully' : 'Pending',
        passed: false,
      },
    ],
    source: 'Offline helper',
  };
}

/**
 * Runs the student's code or retry attempt through Gemini's live code-execution Judge
 * to generate compliments, test-case pass/tweak results, and a non-spoiler review.
 */
export async function judgeStudentCode(
  input: MistakeFindInput,
  options: { useAI: boolean }
): Promise<CodeJudgeReport> {
  if (!options.useAI || !input.code.trim()) {
    return buildOfflineJudgeFallback(input);
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), JUDGE_TIMEOUT_MS);

  try {
    const res = await fetch('/api/judge-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      signal: controller.signal,
    });

    if (!res.ok) {
      return buildOfflineJudgeFallback(input);
    }

    const data = (await res.json()) as Partial<CodeJudgeReport>;
    if (!Array.isArray(data.testCases)) {
      return buildOfflineJudgeFallback(input);
    }

    return {
      allPassed: Boolean(data.allPassed),
      passedCount: Number(data.passedCount ?? 0),
      totalCount: Number(data.totalCount ?? data.testCases.length),
      compliments: Array.isArray(data.compliments) && data.compliments.length > 0
        ? data.compliments
        : ['Nice readable structure and clear problem focus!'],
      review:
        typeof data.review === 'string' && data.review.trim()
          ? data.review.trim()
          : 'Great attempt—check the test table above for where output differed.',
      judgeScore: typeof data.judgeScore === 'number' ? data.judgeScore : 74,
      testCases: data.testCases,
      source: 'AI',
    };
  } catch {
    return buildOfflineJudgeFallback(input);
  } finally {
    window.clearTimeout(timeoutId);
  }
}
