import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

interface DiagnoseBody {
  platform?: string;
  problemName?: string;
  link?: string;
  topic?: string;
  outcome?: string;
  language?: string;
  problemStatement?: string;
  code?: string;
}

interface VerifyFixBody {
  platform?: string;
  problemName?: string;
  topic?: string;
  outcome?: string;
  language?: string;
  problemStatement?: string;
  code?: string;
  whatWentWrong?: string;
}

interface JudgeReviewPayload {
  compliments: string[];
  reviewSummary: string;
  judgeScore: number;
  verdictLabel: string;
  strengths: string[];
  edgeCaseToCheck: string;
  complexityReadout: string;
}

interface DiagnosisPayload {
  label: string;
  explanation: string;
  mistakeType: string;
  buggyLines: number[];
  lineTooltips: Record<number, string>;
  whatWentWrong: string;
  hints: string[];
  judgeReview?: JudgeReviewPayload;
}

function hasConfiguredApiKey(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

function createGeminiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Calls gemini-4-hydrogen with low thinking latency and falls back to gemini-3.1-flash-lite on 503/429.
async function generateWithFallback(
  ai: GoogleGenAI,
  userPrompt: string,
  systemInstruction: string,
  options?: {
    responseSchema?: Record<string, unknown>;
    useCodeExecution?: boolean;
  }
) {
  const baseConfig: Record<string, unknown> = {
    systemInstruction,
  };

  if (options?.useCodeExecution) {
    baseConfig.tools = [{ codeExecution: {} }];
  } else if (options?.responseSchema) {
    baseConfig.responseMimeType = 'application/json';
    baseConfig.responseSchema = options.responseSchema;
  }

  try {
    return await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: userPrompt,
      config: {
        ...baseConfig,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('429')) {
      return await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: userPrompt,
        config: baseConfig,
      });
    }
    throw err;
  }
}

function validateDiagnosisPayload(raw: unknown): DiagnosisPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  if (
    typeof obj.label !== 'string' ||
    typeof obj.explanation !== 'string' ||
    typeof obj.mistakeType !== 'string' ||
    typeof obj.whatWentWrong !== 'string'
  ) {
    return null;
  }

  const label = obj.label.trim();
  const explanation = obj.explanation.trim();
  if (!label || !explanation) return null;
  if (label.split(/\s+/).length > 6) return null;
  if (label.includes('```') || explanation.includes('```')) return null;

  if (!Array.isArray(obj.hints) || obj.hints.length !== 3) {
    return null;
  }

  const hints: string[] = [];
  for (const h of obj.hints) {
    if (typeof h !== 'string') return null;
    const trimmed = h.trim();
    if (!trimmed || trimmed.includes('```') || trimmed.length > 400) return null;
    hints.push(trimmed);
  }

  const buggyLines = Array.isArray(obj.buggyLines)
    ? obj.buggyLines.filter((n): n is number => typeof n === 'number' && Number.isInteger(n) && n > 0)
    : [];

  const lineTooltips: Record<number, string> = {};
  if (Array.isArray(obj.lineNotes)) {
    for (const note of obj.lineNotes) {
      if (
        note &&
        typeof note === 'object' &&
        typeof (note as Record<string, unknown>).line === 'number' &&
        typeof (note as Record<string, unknown>).tip === 'string'
      ) {
        const ln = (note as { line: number }).line;
        const tip = (note as { tip: string }).tip.trim();
        if (ln > 0 && tip) {
          lineTooltips[ln] = tip;
        }
      }
    }
  }

  let judgeReview: JudgeReviewPayload | undefined;
  if (obj.judgeReview && typeof obj.judgeReview === 'object') {
    const jr = obj.judgeReview as Record<string, unknown>;
    const compliments = Array.isArray(jr.compliments)
      ? jr.compliments.filter((c): c is string => typeof c === 'string' && c.trim().length > 0).map((c) => c.trim())
      : [];
    const strengths = Array.isArray(jr.strengths)
      ? jr.strengths.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).map((s) => s.trim())
      : [];
    const score = typeof jr.judgeScore === 'number' ? Math.max(35, Math.min(98, Math.round(jr.judgeScore))) : 72;
    if (compliments.length > 0 && typeof jr.reviewSummary === 'string' && jr.reviewSummary.trim()) {
      judgeReview = {
        compliments: compliments.slice(0, 3),
        reviewSummary: jr.reviewSummary.trim(),
        judgeScore: score,
        verdictLabel:
          typeof jr.verdictLabel === 'string' && jr.verdictLabel.trim()
            ? jr.verdictLabel.trim()
            : 'Solid Start · Edge Case Away',
        strengths: strengths.slice(0, 3),
        edgeCaseToCheck:
          typeof jr.edgeCaseToCheck === 'string' && jr.edgeCaseToCheck.trim()
            ? jr.edgeCaseToCheck.trim()
            : 'Trace small boundary inputs step by step.',
        complexityReadout:
          typeof jr.complexityReadout === 'string' && jr.complexityReadout.trim()
            ? jr.complexityReadout.trim()
            : 'Keep optimizing step count',
      };
    }
  }

  return {
    label,
    explanation,
    mistakeType: obj.mistakeType.trim(),
    buggyLines,
    lineTooltips,
    whatWentWrong: obj.whatWentWrong.trim(),
    hints,
    judgeReview,
  };
}

function extractJsonFromText(text: string): Record<string, unknown> | null {
  const cleaned = text.trim();
  // Try direct JSON parse first
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    // Extract JSON block from markdown or mixed prose
    const fenced = cleaned.match(/```json\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
      try {
        return JSON.parse(fenced[1].trim()) as Record<string, unknown>;
      } catch {
        // continue
      }
    }
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      try {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '128kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiAvailable: hasConfiguredApiKey(),
    });
  });

  // 1. Anti-spoiler Diagnosis endpoint
  app.post('/api/diagnose', async (req, res) => {
    if (!hasConfiguredApiKey()) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const body = (req.body || {}) as DiagnoseBody;
    const platform = String(body.platform || 'GfG').trim().slice(0, 50);
    const problemName = String(body.problemName || '').trim().slice(0, 200);
    const topic = String(body.topic || 'Other').trim().slice(0, 80);
    const outcome = String(body.outcome || 'Wrong Answer').trim().slice(0, 60);
    const language = String(body.language || 'Python').trim().slice(0, 30);
    const problemStatement = String(body.problemStatement || '').trim().slice(0, 2000);
    const code = String(body.code || '').slice(0, 5000);

    if (!problemName) {
      res.status(400).json({ error: 'problemName is required.' });
      return;
    }

    // Number lines of student's code so Gemini returns exact line numbers
    const numberedCode = code
      .split('\n')
      .map((line, i) => `${i + 1}: ${line}`)
      .join('\n');

    try {
      const ai = createGeminiClient();
      const systemInstruction = [
        'You are Bugsy’s encouraging DSA mentor & fair code judge in MistakeQuest.',
        'Keep tone upbeat, warm, and celebratory—always compliment genuine strengths first, never use harsh words like fail/bad/weak/poor.',
        'Return JSON ONLY matching the schema: { label, explanation, mistakeType, buggyLines, lineNotes, whatWentWrong, hints, judgeReview }.',
        'Rules:',
        '1. label: max 6 words naming the pattern found (e.g., "All-Negative Initialization Spot").',
        '2. explanation: 1-2 friendly sentences celebrating the catch and explaining the concept.',
        '3. mistakeType: short category such as "Time Complexity", "Boundary / Off-by-One", "Greedy vs DP / State", "Runtime Safety", or "Edge Case / Invariant".',
        '4. buggyLines: array of 1-indexed integer line numbers in the numbered user code where the bug lives (empty [] if no code).',
        '5. lineNotes: array of { line, tip } giving a short friendly 1-sentence tooltip per buggy line.',
        '6. whatWentWrong: exact reason in plain English (1 sentence).',
        '7. hints: EXACTLY 3 progressive anti-spoiler strings (conceptual nudge, structural direction, edge cases to test).',
        '8. Hints MUST NEVER contain code or ``` fences, and each hint MUST be <= 400 characters.',
        '9. judgeReview: { compliments: [2 specific praises about what the student did well in their code or thinking], reviewSummary: 1-2 warm mentor review sentences, judgeScore: integer 45-95 reflecting how close their approach is, verdictLabel: short encouraging verdict e.g. "Great Structure · 1 Edge Case Away", strengths: [2 short bullet strengths], edgeCaseToCheck: 1 non-spoiler input to dry-run, complexityReadout: e.g. "Current ~O(N^2) · Target O(N)" }.',
      ].join('\n');

      const userPrompt = [
        `Platform: ${platform}`,
        `Problem: ${problemName}`,
        `Topic: ${topic}`,
        `Outcome: ${outcome}`,
        `Language: ${language}`,
        problemStatement ? `Problem Statement:\n${problemStatement}` : null,
        `User Code (with 1-indexed line numbers):\n${numberedCode || '(No code provided)'}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          explanation: { type: Type.STRING },
          mistakeType: { type: Type.STRING },
          buggyLines: {
            type: Type.ARRAY,
            items: { type: Type.INTEGER },
          },
          lineNotes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                line: { type: Type.INTEGER },
                tip: { type: Type.STRING },
              },
              required: ['line', 'tip'],
            },
          },
          whatWentWrong: { type: Type.STRING },
          hints: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          judgeReview: {
            type: Type.OBJECT,
            properties: {
              compliments: { type: Type.ARRAY, items: { type: Type.STRING } },
              reviewSummary: { type: Type.STRING },
              judgeScore: { type: Type.INTEGER },
              verdictLabel: { type: Type.STRING },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              edgeCaseToCheck: { type: Type.STRING },
              complexityReadout: { type: Type.STRING },
            },
            required: [
              'compliments',
              'reviewSummary',
              'judgeScore',
              'verdictLabel',
              'strengths',
              'edgeCaseToCheck',
              'complexityReadout',
            ],
          },
        },
        required: [
          'label',
          'explanation',
          'mistakeType',
          'buggyLines',
          'lineNotes',
          'whatWentWrong',
          'hints',
          'judgeReview',
        ],
      };

      const response = await generateWithFallback(ai, userPrompt, systemInstruction, {
        responseSchema,
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty diagnosis response.' });
        return;
      }

      const validated = validateDiagnosisPayload(JSON.parse(rawText));
      if (!validated) {
        res.status(502).json({ error: 'Diagnosis payload failed validation.' });
        return;
      }

      res.json(validated);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('Gemini diagnosis error:', msg);
      res.status(502).json({ error: 'Diagnosis unavailable.', detail: msg });
    }
  });

  // 2. Code-Execution Verified Fix Reveal endpoint (called only after crossing 3 hints)
  app.post('/api/verify-fix', async (req, res) => {
    if (!hasConfiguredApiKey()) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const body = (req.body || {}) as VerifyFixBody;
    const platform = String(body.platform || 'GfG').trim().slice(0, 50);
    const problemName = String(body.problemName || '').trim().slice(0, 200);
    const topic = String(body.topic || 'Other').trim().slice(0, 80);
    const outcome = String(body.outcome || 'Wrong Answer').trim().slice(0, 60);
    const language = String(body.language || 'Python').trim().slice(0, 30);
    const problemStatement = String(body.problemStatement || '').trim().slice(0, 2000);
    const code = String(body.code || '').slice(0, 5000);
    const whatWentWrong = String(body.whatWentWrong || '').trim().slice(0, 400);

    if (!problemName) {
      res.status(400).json({ error: 'problemName is required.' });
      return;
    }

    const runVerificationAttempt = async (previousError?: string) => {
      const ai = createGeminiClient();
      const systemInstruction = [
        'You are a DSA coach verifying a bug-free fix using the Python code execution tool.',
        `The student solved "${problemName}" (${platform}) in ${language}.`,
        'Step 1: Write the complete, runnable, commented corrected solution in the target language (' +
          language +
          ').',
        'Step 2: Use the code execution tool to write and execute at least 5 thorough test cases (including edge cases like empty/1-element/negatives/duplicates/boundaries) against a Python implementation of your exact corrected algorithm, printing "ALL_TESTS_PASSED:<count>" only if every assert succeeds.',
        'Step 3: After running code execution, output ONLY a JSON object with keys:',
        '{ "correctedCode": string, "mistakeSummary": string, "whyItHappened": string, "howFixSolves": string, "timeComplexity": string, "testsPassed": number, "allPassed": boolean }',
        'Do not wrap correctedCode in markdown backticks inside the JSON string.',
      ].join('\n');

      const prompt = [
        `Platform: ${platform}`,
        `Problem: ${problemName}`,
        `Topic: ${topic}`,
        `Outcome: ${outcome}`,
        `Target Language: ${language}`,
        whatWentWrong ? `Identified Mistake: ${whatWentWrong}` : null,
        problemStatement ? `Problem Statement:\n${problemStatement}` : null,
        `User's Original Code:\n${code || '(none)'}`,
        previousError
          ? `Previous test verification failed with this error—fix the algorithm or test harness and re-run:\n${previousError}`
          : null,
      ]
        .filter(Boolean)
        .join('\n\n');

      const response = await generateWithFallback(ai, prompt, systemInstruction, {
        useCodeExecution: true,
      });

      const parts = response.candidates?.[0]?.content?.parts ?? [];
      const execResults = parts
        .map((p) => p.codeExecutionResult)
        .filter((r): r is NonNullable<typeof r> => Boolean(r));

      const execOutputs = execResults.map((r) => `${r.outcome}: ${r.output || ''}`).join('\n');
      const allExecOk =
        execResults.length > 0 &&
        execResults.every((r) => r.outcome === 'OUTCOME_OK') &&
        !execOutputs.toLowerCase().includes('assertionerror') &&
        !execOutputs.toLowerCase().includes('traceback');

      const parsed = extractJsonFromText(response.text ?? '');
      return { parsed, allExecOk, execOutputs };
    };

    try {
      let attemptResult = await runVerificationAttempt();

      const firstPassed =
        attemptResult.allExecOk &&
        Boolean(attemptResult.parsed?.allPassed) &&
        Number(attemptResult.parsed?.testsPassed || 0) >= 5;

      // Retry once with error output if verification failed
      if (!firstPassed) {
        const retryReason =
          attemptResult.execOutputs || 'Code execution did not pass >= 5 verified tests.';
        attemptResult = await runVerificationAttempt(retryReason);
      }

      const parsed = attemptResult.parsed;
      const testsPassed = Number(parsed?.testsPassed || 0);
      const verified =
        attemptResult.allExecOk && Boolean(parsed?.allPassed) && testsPassed >= 5;

      const rawCode = typeof parsed?.correctedCode === 'string' ? parsed.correctedCode : '';
      const cleanCode = rawCode
        .replace(/^```[\w+-]*\n?/i, '')
        .replace(/\n?```$/i, '')
        .trim();

      if (!cleanCode) {
        res.status(502).json({ error: 'Could not produce corrected code.' });
        return;
      }

      res.json({
        correctedCode: cleanCode,
        mistakeSummary:
          typeof parsed?.mistakeSummary === 'string'
            ? parsed.mistakeSummary.trim()
            : whatWentWrong,
        whyItHappened:
          typeof parsed?.whyItHappened === 'string'
            ? parsed.whyItHappened.trim()
            : 'An edge case or complexity bottleneck tripped up the original code.',
        howFixSolves:
          typeof parsed?.howFixSolves === 'string'
            ? parsed.howFixSolves.trim()
            : 'Updates the invariant and boundary checks so all edge cases pass cleanly.',
        timeComplexity:
          typeof parsed?.timeComplexity === 'string' ? parsed.timeComplexity.trim() : 'O(N)',
        testsPassed: verified ? testsPassed : 0,
        verified,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('Gemini verify-fix error:', msg);
      res.status(502).json({ error: 'Verification unavailable.', detail: msg });
    }
  });

  // 3. Real Platform Sync endpoint (Codeforces & LeetCode public APIs)
  app.post('/api/platform/sync', async (req, res) => {
    const body = (req.body || {}) as { platform?: string; handle?: string };
    const platform = String(body.platform || '').trim();
    const handle = String(body.handle || '').trim();

    if (!/^[a-zA-Z0-9._-]{1,40}$/.test(handle)) {
      res.status(400).json({
        error: 'Please enter a valid username/handle (letters, numbers, _, ., - only).',
      });
      return;
    }

    const mapOutcome = (verdict: string): string => {
      const v = verdict.toLowerCase();
      if (v.includes('time') || v.includes('tle')) return 'TLE';
      if (v.includes('runtime') || v.includes('memory') || v.includes('seg')) return 'Runtime Error';
      if (v.includes('compil')) return 'Stuck';
      return 'Wrong Answer';
    };

    const mapLang = (lang: string): string => {
      const l = lang.toLowerCase();
      if (l.includes('python') || l.includes('pypy')) return 'Python';
      if (l.includes('c++') || l.includes('gnu c++') || l.includes('clang')) return 'C++';
      if (l.includes('java') && !l.includes('javascript')) return 'Java';
      if (l.includes('javascript') || l.includes('node') || l.includes('typescript')) return 'JavaScript';
      return 'Python';
    };

    const mapCfTopic = (tags: string[]): string => {
      const joined = tags.join(' ').toLowerCase();
      if (joined.includes('dp') || joined.includes('recursion') || joined.includes('dfs')) return 'Recursion/DP';
      if (joined.includes('graph') || joined.includes('tree')) return 'Trees/Graphs';
      if (joined.includes('sort') || joined.includes('binary search')) return 'Sorting/Searching';
      if (joined.includes('greedy')) return 'Greedy';
      if (joined.includes('string')) return 'Strings';
      if (joined.includes('hash') || joined.includes('prefix')) return 'Hashing/Prefix Sum';
      if (joined.includes('array') || joined.includes('two pointers')) return 'Arrays';
      return 'Other';
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);

    try {
      if (platform === 'Codeforces') {
        const cfRes = await fetch(
          `https://codeforces.com/api/user.status?handle=${encodeURIComponent(handle)}&from=1&count=30`,
          { signal: controller.signal }
        );
        const cfJson = (await cfRes.json()) as {
          status?: string;
          comment?: string;
          result?: Array<{
            id: number;
            creationTimeSeconds: number;
            programmingLanguage?: string;
            verdict?: string;
            problem?: {
              contestId?: number;
              index?: string;
              name?: string;
              tags?: string[];
            };
          }>;
        };

        if (cfJson.status !== 'OK' || !Array.isArray(cfJson.result)) {
          res.status(404).json({
            error: cfJson.comment || `Could not find Codeforces handle "${handle}".`,
          });
          return;
        }

        const submissions = cfJson.result
          .filter((s) => s.verdict && s.verdict !== 'OK' && s.problem?.name)
          .slice(0, 12)
          .map((s) => {
            const contestId = s.problem?.contestId;
            const index = s.problem?.index || '';
            const link =
              contestId && index
                ? `https://codeforces.com/problemset/problem/${contestId}/${index}`
                : 'https://codeforces.com/problemset';
            return {
              externalId: `cf-${s.id}`,
              platform: 'Codeforces' as const,
              problemName: index ? `${index}. ${s.problem?.name}` : String(s.problem?.name),
              link,
              outcome: mapOutcome(s.verdict || ''),
              language: mapLang(s.programmingLanguage || ''),
              topic: mapCfTopic(s.problem?.tags || []),
              submittedAt: new Date((s.creationTimeSeconds || 0) * 1000).toISOString().slice(0, 10),
              rawVerdict: String(s.verdict || 'WRONG_ANSWER'),
            };
          });

        res.json({
          ok: true,
          submissions,
          note: 'Fetched directly from Codeforces public submissions API.',
        });
        return;
      }

      if (platform === 'LeetCode') {
        const lcRes = await fetch('https://leetcode.com/graphql', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Referer: 'https://leetcode.com',
          },
          body: JSON.stringify({
            query: `query recentSubmissions($username: String!, $limit: Int!) {
              recentSubmissionList(username: $username, limit: $limit) {
                id
                title
                titleSlug
                timestamp
                statusDisplay
                lang
              }
            }`,
            variables: { username: handle, limit: 25 },
          }),
          signal: controller.signal,
        });

        const lcJson = (await lcRes.json()) as {
          data?: {
            recentSubmissionList?: Array<{
              id: string;
              title: string;
              titleSlug: string;
              timestamp: string;
              statusDisplay: string;
              lang: string;
            }> | null;
          };
        };

        const list = lcJson.data?.recentSubmissionList;
        if (!Array.isArray(list)) {
          res.status(404).json({
            error: `Could not read public submissions for LeetCode user "${handle}".`,
          });
          return;
        }

        const submissions = list
          .filter((s) => s.statusDisplay && s.statusDisplay !== 'Accepted')
          .slice(0, 12)
          .map((s) => ({
            externalId: `lc-${s.id || s.titleSlug}-${s.timestamp}`,
            platform: 'LeetCode' as const,
            problemName: s.title,
            link: `https://leetcode.com/problems/${s.titleSlug}/`,
            outcome: mapOutcome(s.statusDisplay),
            language: mapLang(s.lang || ''),
            topic: 'Other',
            submittedAt: new Date(Number(s.timestamp || 0) * 1000).toISOString().slice(0, 10),
            rawVerdict: s.statusDisplay,
          }));

        res.json({
          ok: true,
          submissions,
          note: 'Fetched directly from LeetCode public recent submissions.',
        });
        return;
      }

      res.status(400).json({
        error: `${platform} does not provide an open public submissions API—use the Bookmarklet or URL auto-import!`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      res.status(502).json({
        error: `Could not reach ${platform} right now (${msg}). You can still paste your problem URL directly.`,
      });
    } finally {
      clearTimeout(timeoutId);
    }
  });

  // 4. Live AI Code Judge & Compliments endpoint (tests student's attempt/retry with codeExecution)
  app.post('/api/judge-code', async (req, res) => {
    if (!hasConfiguredApiKey()) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const body = (req.body || {}) as DiagnoseBody;
    const platform = String(body.platform || 'GfG').trim().slice(0, 50);
    const problemName = String(body.problemName || '').trim().slice(0, 200);
    const topic = String(body.topic || 'Arrays').trim().slice(0, 80);
    const language = String(body.language || 'Python').trim().slice(0, 30);
    const problemStatement = String(body.problemStatement || '').trim().slice(0, 2000);
    const code = String(body.code || '').trim().slice(0, 5000);

    if (!problemName || !code) {
      res.status(400).json({ error: 'problemName and code are required to run the judge.' });
      return;
    }

    try {
      const ai = createGeminiClient();
      const systemInstruction = [
        'You are Bugsy’s encouraging AI DSA Judge in MistakeQuest.',
        'Step 1: Translate/run the student’s EXACT submitted algorithm logic (bugs intact! Do NOT fix their bugs during testing) in Python using the code execution tool across 5 diverse test cases (2 normal cases + 3 tricky edge cases like duplicates, negatives, single element, or empty).',
        'Step 2: Output JSON ONLY with keys:',
        '{ "allPassed": boolean, "passedCount": number, "totalCount": number, "compliments": [string, string], "review": string, "judgeScore": number, "testCases": [{ "name": string, "inputSummary": string, "expected": string, "actual": string, "passed": boolean }] }',
        'STRICT TONE & ANTI-SPOILER RULES:',
        '- Always include 2 warm, genuine compliments praising what is good about their structure, naming, or logic.',
        '- Never use harsh words like fail, failed, bad, weak, or poor.',
        '- NEVER reveal the corrected solution code in "review". If a test case needs tweaking, explain WHICH test case differed without giving away the code fix.',
      ].join('\n');

      const userPrompt = [
        `Platform: ${platform}`,
        `Problem: ${problemName}`,
        `Topic: ${topic}`,
        `Language: ${language}`,
        problemStatement ? `Problem Statement:\n${problemStatement}` : null,
        `Student Code to Judge:\n${code}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const response = await generateWithFallback(ai, userPrompt, systemInstruction, {
        useCodeExecution: true,
      });

      const parsed = extractJsonFromText(response.text ?? '');
      if (!parsed || !Array.isArray(parsed.testCases)) {
        res.status(502).json({ error: 'Judge could not parse test output.' });
        return;
      }

      const testCases = parsed.testCases.slice(0, 6).map((tc) => {
        const item = (tc || {}) as Record<string, unknown>;
        return {
          name: String(item.name || 'Test case').slice(0, 60),
          inputSummary: String(item.inputSummary || '').slice(0, 100),
          expected: String(item.expected || '').slice(0, 80),
          actual: String(item.actual || '').slice(0, 80),
          passed: Boolean(item.passed),
        };
      });

      const passedCount = testCases.filter((t) => t.passed).length;
      const totalCount = testCases.length || 5;
      const allPassed = totalCount > 0 && passedCount === totalCount;
      const compliments = Array.isArray(parsed.compliments)
        ? parsed.compliments.filter((c): c is string => typeof c === 'string' && c.trim().length > 0).slice(0, 3)
        : ['Nice clean structure and clear intent in your solution!'];

      res.json({
        allPassed,
        passedCount,
        totalCount,
        compliments,
        review:
          typeof parsed.review === 'string' && parsed.review.trim()
            ? parsed.review.trim()
            : allPassed
              ? 'All test cases passed cleanly! Your edge-case handling is rock solid.'
              : 'Your core approach is strong—take a peek at the test case above that needs a tiny tweak.',
        judgeScore:
          typeof parsed.judgeScore === 'number'
            ? Math.max(40, Math.min(100, Math.round(parsed.judgeScore)))
            : Math.round(45 + (passedCount / totalCount) * 55),
        testCases,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('Gemini judge-code error:', msg);
      res.status(502).json({ error: 'Judge unavailable right now.', detail: msg });
    }
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.join(distPath, 'index.html');

    app.use(
      '/assets',
      express.static(path.join(distPath, 'assets'), {
        maxAge: '1y',
        immutable: true,
        fallthrough: false,
      })
    );
    app.use('/assets', (_err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
      res.status(404).end();
    });

    app.use(express.static(distPath, { index: false }));
    app.get('*', (req, res) => {
      // Never serve index.html for missing static file extensions (avoids JS/CSS MIME type white screens)
      if (/\.(js|mjs|css|map|png|jpg|jpeg|svg|ico|woff2?|json)$/i.test(req.path)) {
        res.status(404).end();
        return;
      }
      if (!fs.existsSync(indexHtmlPath)) {
        res.status(503).send('MistakeQuest production build is missing. Run npm run build first.');
        return;
      }
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.sendFile(indexHtmlPath);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MistakeQuest server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
