import type { DiagnosisPayload, DiagnosisResult, MistakeFindInput } from '../types';
import { fallbackDiagnosis } from './fallbackDiagnosis';

const DIAGNOSE_TIMEOUT_MS = 8000;

/**
 * Validates Gemini diagnosis JSON:
 * - Valid object with label (<= 6 words), explanation, mistakeType, whatWentWrong
 * - buggyLines array of numbers
 * - Exactly 3 hints, none containing ``` and none over 400 characters
 */
export function isValidDiagnosisPayload(raw: unknown): raw is DiagnosisPayload {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;

  if (
    typeof obj.label !== 'string' ||
    typeof obj.explanation !== 'string' ||
    typeof obj.mistakeType !== 'string' ||
    typeof obj.whatWentWrong !== 'string'
  ) {
    return false;
  }

  const label = obj.label.trim();
  const explanation = obj.explanation.trim();
  if (!label || !explanation) return false;
  if (label.split(/\s+/).length > 6) return false;
  if (label.includes('```') || explanation.includes('```')) return false;

  if (!Array.isArray(obj.buggyLines) || obj.buggyLines.some((n) => typeof n !== 'number')) {
    return false;
  }

  if (!Array.isArray(obj.hints) || obj.hints.length !== 3) {
    return false;
  }

  for (const hint of obj.hints) {
    if (typeof hint !== 'string') return false;
    const h = hint.trim();
    if (!h || h.includes('```') || h.length > 400) return false;
  }

  return true;
}

/**
 * Diagnoses a Mistake Find using Gemini, with silent fallback on offline mode,
 * missing key, 8s timeout, HTTP error, or invalid JSON. Never throws.
 */
export async function getDiagnosis(
  input: MistakeFindInput,
  options: { useAI: boolean }
): Promise<DiagnosisResult> {
  const notesText = input.problemStatement || '';

  if (!options.useAI) {
    return {
      ...fallbackDiagnosis(input.outcome, notesText, input.code),
      source: 'Offline helper',
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), DIAGNOSE_TIMEOUT_MS);

  try {
    const response = await fetch('/api/diagnose', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ...fallbackDiagnosis(input.outcome, notesText, input.code),
        source: 'Offline helper',
      };
    }

    const data: unknown = await response.json();
    if (!isValidDiagnosisPayload(data)) {
      return {
        ...fallbackDiagnosis(input.outcome, notesText, input.code),
        source: 'Offline helper',
      };
    }

    const offlineReview = fallbackDiagnosis(input.outcome, notesText, input.code).judgeReview;

    return {
      label: data.label.trim(),
      explanation: data.explanation.trim(),
      mistakeType: data.mistakeType.trim(),
      buggyLines: data.buggyLines.filter((n) => Number.isInteger(n) && n > 0),
      lineTooltips: data.lineTooltips || {},
      whatWentWrong: data.whatWentWrong.trim(),
      hints: [data.hints[0].trim(), data.hints[1].trim(), data.hints[2].trim()],
      judgeReview: data.judgeReview || offlineReview,
      source: 'AI',
    };
  } catch {
    return {
      ...fallbackDiagnosis(input.outcome, notesText, input.code),
      source: 'Offline helper',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
