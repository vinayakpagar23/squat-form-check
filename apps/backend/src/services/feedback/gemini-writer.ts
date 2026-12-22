import type { TAssessment, TFeedback } from '@sfc/shared';
import { findingFeedbackSchema } from '@sfc/shared';
import type { TSkill } from '@sfc/squat-skill';
import { z } from 'zod';

import { buildFeedbackInput } from './feedback-input';

const API_ROOT = 'https://generativelanguage.googleapis.com/v1beta/models';

export type TGeminiOptions = {
  apiKey: string;
  model: string;
  timeoutMs: number;
  fetch?: typeof fetch;
};

const OUTPUT_RULES = `
Return JSON only, matching the response schema:
- "summary": two to four sentences for the lifter: how many reps, what went well, the one or two things to work on first, and anything the video could not show.
- "findings": exactly one entry for every finding you were given, with the same ruleId and rep. "explanation" is one or two sentences on what was measured and why it led to that verdict. "action" is one thing to do, from the rule's cue, ending with the reference pages as "ref. p. N".
Never change a verdict, never mention a rule you were not given, and never present a number marked "set by this app" as the document's rule.`;

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    summary: { type: 'STRING' },
    findings: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          ruleId: { type: 'STRING' },
          rep: { type: 'INTEGER' },
          explanation: { type: 'STRING' },
          action: { type: 'STRING' },
        },
        required: ['ruleId', 'rep', 'explanation', 'action'],
      },
    },
  },
  required: ['summary', 'findings'],
} as const;

const replySchema = z.object({
  candidates: z
    .array(
      z.object({ content: z.object({ parts: z.array(z.object({ text: z.string() })).min(1) }) }),
    )
    .min(1),
});

const writtenSchema = z.object({
  summary: z.string().min(1).max(1200),
  findings: z.array(findingFeedbackSchema),
});

export class FeedbackWriterError extends Error {}

const keyOf = ({ ruleId, rep }: { ruleId: string; rep: number }): string => `${ruleId}#${rep}`;

// The model only writes words. Its output is thrown away unless it covers exactly the findings
// the engine produced.
export const writeWithGemini = async (
  assessment: TAssessment,
  skill: TSkill,
  { apiKey, model, timeoutMs, fetch: send = fetch }: TGeminiOptions,
): Promise<TFeedback> => {
  const response = await send(`${API_ROOT}/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
    signal: AbortSignal.timeout(timeoutMs),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: `${skill.instructions}\n${OUTPUT_RULES}` }] },
      contents: [
        { role: 'user', parts: [{ text: JSON.stringify(buildFeedbackInput(assessment, skill)) }] },
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
      },
    }),
  });
  if (!response.ok) throw new FeedbackWriterError(`Gemini answered ${response.status}`);

  const reply = replySchema.parse(await response.json());
  const text = reply.candidates[0]?.content.parts.map((part) => part.text).join('') ?? '';
  const written = writtenSchema.parse(JSON.parse(text));

  const expected = new Set(assessment.findings.map(keyOf));
  const got = new Set(written.findings.map(keyOf));
  const sameFindings =
    got.size === written.findings.length &&
    got.size === expected.size &&
    [...expected].every((key) => got.has(key));
  if (!sameFindings) throw new FeedbackWriterError('Gemini did not cover the findings exactly');

  // Keep the engine's order so the report reads rep by rep.
  const byKey = new Map(written.findings.map((finding) => [keyOf(finding), finding]));
  return {
    writer: 'ai',
    model,
    summary: written.summary,
    findings: assessment.findings.flatMap((finding) => byKey.get(keyOf(finding)) ?? []),
  };
};
