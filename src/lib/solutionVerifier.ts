import type { MistakeFind, VerifiedFix } from '../types';

export interface FixRevealOutcome {
  offlineLocked: boolean;
  offlineMessage?: string;
  fix?: VerifiedFix;
}

const VERIFY_TIMEOUT_MS = 22000;

/**
 * Unlocks and verifies the corrected fix using Gemini + code execution tool.
 * Only called AFTER the user crosses all 3 hints.
 * In offline mode (or when AI is unavailable), returns the offline locked message
 * instead of an unverified guess.
 */
export async function verifyAndRevealFix(
  find: MistakeFind,
  options: { useAI: boolean }
): Promise<FixRevealOutcome> {
  if (!options.useAI) {
    return {
      offlineLocked: true,
      offlineMessage: 'Connect to AI to unlock the verified fix',
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), VERIFY_TIMEOUT_MS);

  try {
    const res = await fetch('/api/verify-fix', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        platform: find.platform,
        problemName: find.problemName,
        topic: find.topic,
        outcome: find.outcome,
        language: find.language,
        problemStatement: find.problemStatement || '',
        code: find.code,
        whatWentWrong: find.whatWentWrong,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      if (res.status === 503) {
        return {
          offlineLocked: true,
          offlineMessage: 'Connect to AI to unlock the verified fix',
        };
      }
      return {
        offlineLocked: false,
        fix: {
          correctedCode: find.code || '// Connect to AI to unlock the verified fix',
          mistakeSummary: find.whatWentWrong,
          whyItHappened: find.explanation,
          howFixSolves: 'Review the 3 progressive hints and test the edge cases on the platform.',
          timeComplexity: 'See target complexity',
          verified: false,
          testsPassed: 0,
          verificationNote: "Unverified: double-check with the platform's tests",
          source: 'Offline helper',
        },
      };
    }

    const data = (await res.json()) as Partial<VerifiedFix>;
    if (!data || typeof data.correctedCode !== 'string' || !data.correctedCode.trim()) {
      return {
        offlineLocked: true,
        offlineMessage: 'Connect to AI to unlock the verified fix',
      };
    }

    const isVerified = Boolean(data.verified && (data.testsPassed ?? 0) >= 5);

    return {
      offlineLocked: false,
      fix: {
        correctedCode: data.correctedCode.trim(),
        mistakeSummary: data.mistakeSummary?.trim() || find.whatWentWrong,
        whyItHappened: data.whyItHappened?.trim() || find.explanation,
        howFixSolves:
          data.howFixSolves?.trim() ||
          'Handles the edge cases and complexity bottleneck cleanly.',
        timeComplexity: data.timeComplexity?.trim() || 'Optimal',
        verified: isVerified,
        testsPassed: Number(data.testsPassed || 0),
        verificationNote: isVerified
          ? `Verified on ${data.testsPassed} tests`
          : "Unverified: double-check with the platform's tests",
        source: 'AI',
      },
    };
  } catch {
    return {
      offlineLocked: true,
      offlineMessage: 'Connect to AI to unlock the verified fix',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
