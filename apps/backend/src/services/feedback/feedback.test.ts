import type { TAssessment } from '@sfc/shared';
import { feedbackSchema } from '@sfc/shared';
import { assess } from '@sfc/squat-engine';
import { lifterTrack } from '@sfc/squat-engine/testing';
import { skill } from '@sfc/squat-skill';
import { describe, expect, it, vi } from 'vitest';

import { writeWithGemini } from './gemini-writer';
import { writeFeedback, writeFromRules } from './index';

const assessment: TAssessment = assess(lifterTrack({ reps: 1, bottomHipBelowKnee: -80 }), skill);

const geminiReply = (body: unknown, status = 200): Response =>
  new Response(
    JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(body) }] } }] }),
    { status, headers: { 'content-type': 'application/json' } },
  );

const goodAnswer = {
  summary: 'One rep, mostly solid. Work on depth first.',
  findings: assessment.findings.map(({ ruleId, rep }) => ({
    ruleId,
    rep,
    explanation: 'Measured and explained.',
    action: 'Do the cue. ref. p. 15',
  })),
};

const options = (send: typeof fetch) => ({
  apiKey: 'test-key-123',
  model: 'm',
  timeoutMs: 1000,
  fetch: send,
});

describe('feedback from the rule files', () => {
  it('explains every finding with the rule wording and page references', () => {
    const feedback = writeFromRules(assessment, skill);
    const depth = feedback.findings.find((finding) => finding.ruleId === 'depth.hip-below-knee');

    expect(feedbackSchema.safeParse(feedback).success).toBe(true);
    expect(feedback.findings).toHaveLength(assessment.findings.length);
    expect(depth?.explanation).toMatch(/partial squat/);
    expect(feedback.summary).toMatch(/Work on full depth/);
    expect(depth?.action).toMatch(/ref\. p\. 2, 15, 33, 35/);
  });
});

describe('feedback from Gemini', () => {
  it('uses the model wording when it covers every finding', async () => {
    const send = vi.fn<typeof fetch>().mockResolvedValue(geminiReply(goodAnswer));

    const feedback = await writeWithGemini(assessment, skill, options(send));

    expect(feedback).toMatchObject({ writer: 'ai', model: 'm', summary: goodAnswer.summary });
    const [, init] = send.mock.calls[0] ?? [];
    const sent = JSON.parse(init?.body as string);
    // The skill's own instructions drive the model, and verdicts are given, not asked for.
    expect(sent.systemInstruction.parts[0].text).toContain('Squat form skill');
    expect(sent.contents[0].parts[0].text).toContain('"verdict":"does_not_meet"');
  });

  it('throws away an answer that skips or invents findings', async () => {
    const skipped = { ...goodAnswer, findings: goodAnswer.findings.slice(1) };
    const invented = {
      ...goodAnswer,
      findings: [...goodAnswer.findings, { ...goodAnswer.findings[0], ruleId: 'made.up' }],
    };

    for (const answer of [skipped, invented]) {
      const send = vi.fn<typeof fetch>().mockResolvedValue(geminiReply(answer));
      await expect(writeWithGemini(assessment, skill, options(send))).rejects.toThrow();
    }
  });

  it('falls back to the rule wording when Gemini fails', async () => {
    const failures = [
      () => Promise.resolve(new Response('quota', { status: 429 })),
      () => Promise.resolve(new Response('not json at all', { status: 200 })),
      () => Promise.reject(new DOMException('timed out', 'TimeoutError')),
    ];

    for (const failure of failures) {
      const send = vi.fn<typeof fetch>().mockImplementation(failure);
      const feedback = await writeFeedback(assessment, skill, { ai: options(send) });

      expect(feedback.writer).toBe('rules');
      expect(feedback.findings).toHaveLength(assessment.findings.length);
    }
  });
});
