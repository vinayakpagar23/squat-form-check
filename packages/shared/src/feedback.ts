import { publicSkillSchema } from '@sfc/squat-skill/public';
import { z } from 'zod';

import { assessmentSchema } from './assessment';

export const FEEDBACK_WRITERS = ['ai', 'rules'] as const;

export const findingFeedbackSchema = z.strictObject({
  ruleId: z.string().min(1),
  rep: z.number().int().min(1),
  explanation: z.string().min(1).max(600),
  action: z.string().min(1).max(400),
});

export const feedbackSchema = z.strictObject({
  // "rules" means the AI was unavailable and the wording comes straight from the rule files.
  writer: z.enum(FEEDBACK_WRITERS),
  model: z.string().nullable(),
  summary: z.string().min(1).max(1200),
  findings: z.array(findingFeedbackSchema),
});

export const assessmentResponseSchema = z.strictObject({
  assessment: assessmentSchema,
  feedback: feedbackSchema,
  skill: publicSkillSchema,
});

export type TFeedbackWriter = (typeof FEEDBACK_WRITERS)[number];
export type TFindingFeedback = z.infer<typeof findingFeedbackSchema>;
export type TFeedback = z.infer<typeof feedbackSchema>;
export type TAssessmentResponse = z.infer<typeof assessmentResponseSchema>;
