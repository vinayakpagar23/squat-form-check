import { z } from 'zod';

import { BODY_SIDES, POINT_QUALITIES, QUALITY_FLAGS } from './track';

export const VERDICTS = ['meets', 'does_not_meet', 'cannot_assess'] as const;

const moment = z.strictObject({
  frame: z.number().int().min(0),
  t: z.number().min(0),
});

export const repSchema = z.strictObject({
  rep: z.number().int().min(1),
  start: moment,
  bottom: moment,
  end: moment,
});

export const measurementSchema = z.strictObject({
  value: z.number().finite(),
  unit: z.string().min(1),
  label: z.string().min(1),
});

export const findingSchema = z.strictObject({
  ruleId: z.string().min(1),
  rep: z.number().int().min(1),
  verdict: z.enum(VERDICTS),
  at: moment.nullable(),
  measurement: measurementSchema.nullable(),
  // Whether the points behind the result were measured or partly estimated.
  evidence: z.enum(POINT_QUALITIES).nullable(),
  reason: z.string().min(1),
});

export const assessmentSchema = z.strictObject({
  skill: z.strictObject({
    name: z.string(),
    version: z.string(),
    hash: z.string(),
  }),
  side: z.enum(BODY_SIDES),
  flags: z.array(z.enum(QUALITY_FLAGS)),
  scale: z.strictObject({
    thighPx: z.number().positive().nullable(),
    footPx: z.number().positive().nullable(),
  }),
  reps: z.array(repSchema),
  findings: z.array(findingSchema),
  notes: z.array(z.string()),
});

export type TVerdict = (typeof VERDICTS)[number];
export type TMoment = z.infer<typeof moment>;
export type TRep = z.infer<typeof repSchema>;
export type TMeasurement = z.infer<typeof measurementSchema>;
export type TFinding = z.infer<typeof findingSchema>;
export type TAssessment = z.infer<typeof assessmentSchema>;
