import { z } from 'zod';

export const REFERENCE_PAGE_COUNT = 35;
// Reference page 1 is page 4 of the combined assignment PDF.
export const PDF_PAGE_OFFSET = 3;

export const SIDE_VIEW_STATUSES = ['assessable', 'partial', 'not_assessable'] as const;
export const REP_PHASES = ['descent', 'bottom', 'ascent', 'whole_rep'] as const;

// Where a number comes from: quoted from the document, or chosen by this app.
export const VALUE_SOURCES = ['document', 'app'] as const;

const param = <U extends string>(unit: U) =>
  z.strictObject({
    value: z.number().finite(),
    unit: z.literal(unit),
    from: z.enum(VALUE_SOURCES),
    note: z.string().min(1).optional(),
  });

const checkOf = <M extends string, P extends z.ZodRawShape>(metric: M, params: P) =>
  z.strictObject({
    metric: z.literal(metric),
    phase: z.enum(REP_PHASES),
    params: z.strictObject(params),
  });

export const checkSchema = z.discriminatedUnion('metric', [
  checkOf('hip_below_knee', { patellaTopOffset: param('thigh_length') }),
  checkOf('bar_midfoot_offset', { maxOffset: param('foot_length') }),
  checkOf('bar_path_drift', { maxDrift: param('foot_length') }),
  checkOf('back_angle', { target: param('deg'), tolerance: param('deg') }),
  checkOf('knee_toe_offset', {
    minForward: param('foot_length'),
    maxForward: param('foot_length'),
  }),
  checkOf('hip_drive', { window: param('ascent_fraction'), maxBackAngleRise: param('deg') }),
  checkOf('bottom_pause', { maxPause: param('s') }),
  checkOf('heel_lift', { maxLift: param('foot_length') }),
]);

export const METRICS = checkSchema.options.map((option) => option.shape.metric.value);

const refPage = z.number().int().min(1).max(REFERENCE_PAGE_COUNT);

export const ruleSchema = z
  .strictObject({
    id: z.string().regex(/^[a-z][a-z-]*\.[a-z][a-z-]*$/, 'use area.short-name'),
    title: z.string().min(3).max(60),
    criterion: z.string().min(10),
    source: z.strictObject({
      refPages: z.array(refPage).min(1),
      section: z.string().min(3),
      quote: z.string().min(10).max(300),
    }),
    sideView: z.strictObject({
      status: z.enum(SIDE_VIEW_STATUSES),
      reason: z.string().min(10),
    }),
    check: checkSchema.optional(),
    feedback: z
      .strictObject({
        meets: z.string().min(5),
        doesNotMeet: z.string().min(5),
        cue: z.string().min(5),
      })
      .optional(),
    howToCheck: z.string().min(10).optional(),
  })
  .superRefine((rule, ctx) => {
    const judged = rule.sideView.status !== 'not_assessable';
    if (judged && (!rule.check || !rule.feedback)) {
      ctx.addIssue({
        code: 'custom',
        message: 'A rule judged from video needs check and feedback',
      });
    }
    if (!judged && rule.check) {
      ctx.addIssue({
        code: 'custom',
        message: 'A rule that cannot be judged must not have a check',
      });
    }
    if (!judged && !rule.howToCheck) {
      ctx.addIssue({ code: 'custom', message: 'Explain how the lifter could check this instead' });
    }
  });

export const manifestSchema = z.strictObject({
  name: z.string().min(1),
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  document: z.strictObject({
    title: z.string().min(1),
    referencePages: z.literal(REFERENCE_PAGE_COUNT),
  }),
});

export const skillSchema = manifestSchema.extend({
  hash: z.string().regex(/^[0-9a-f]{12}$/),
  instructions: z.string().min(1),
  rules: z.array(ruleSchema).min(1),
});

// The skill as the app serves it: the agent instructions stay on the server.
export const publicSkillSchema = skillSchema.omit({ instructions: true });

export type TSideViewStatus = (typeof SIDE_VIEW_STATUSES)[number];
export type TRepPhase = (typeof REP_PHASES)[number];
export type TValueSource = (typeof VALUE_SOURCES)[number];
export type TCheck = z.infer<typeof checkSchema>;
export type TMetric = TCheck['metric'];
export type TRule = z.infer<typeof ruleSchema>;
export type TManifest = z.infer<typeof manifestSchema>;
export type TSkill = z.infer<typeof skillSchema>;
export type TPublicSkill = z.infer<typeof publicSkillSchema>;

export type TParam = {
  value: number;
  unit: string;
  from: TValueSource;
  note?: string | undefined;
};

export const checkParams = (check: TCheck): [string, TParam][] => {
  const params: Record<string, TParam> = check.params;
  return Object.entries(params);
};

export const toPublicSkill = (skill: TSkill): TPublicSkill => {
  const { name, version, document, hash, rules } = skill;
  return { name, version, document, hash, rules };
};

export const toPdfPage = (refPageNumber: number): number => refPageNumber + PDF_PAGE_OFFSET;
