import { z } from 'zod';

import { SAMPLE_FPS, VIDEO_LIMITS } from './video';

export const LANDMARKS = [
  'ear',
  'shoulder',
  'wrist',
  'hip',
  'knee',
  'ankle',
  'heel',
  'toe',
] as const;
export const POINT_QUALITIES = ['measured', 'estimated'] as const;
export const BODY_SIDES = ['left', 'right'] as const;

export const QUALITY_FLAGS = [
  'low_detection',
  'angled_view',
  'body_cropped',
  'unstable_feet',
  'bar_not_tracked',
] as const;

export const BAR_SEEDS = ['tap', 'none'] as const;

const MAX_FRAMES = VIDEO_LIMITS.maxDurationS * SAMPLE_FPS + 1;

const unit = z.number().min(-0.25).max(1.25);

// A point the pose model could not place is null rather than a guess.
export const trackPointSchema = z
  .strictObject({
    x: unit,
    y: unit,
    q: z.enum(POINT_QUALITIES),
  })
  .nullable();

export const trackFrameSchema = z.strictObject({
  t: z
    .number()
    .min(0)
    .max(VIDEO_LIMITS.maxDurationS + 1),
  points: z.strictObject(
    Object.fromEntries(LANDMARKS.map((name) => [name, trackPointSchema])) as Record<
      TLandmark,
      typeof trackPointSchema
    >,
  ),
  bar: trackPointSchema,
});

export const trackSchema = z.strictObject({
  video: z.strictObject({
    width: z.number().int().positive().max(10_000),
    height: z.number().int().positive().max(10_000),
    durationS: z
      .number()
      .positive()
      .max(VIDEO_LIMITS.maxDurationS + 1),
    sampleFps: z.literal(SAMPLE_FPS),
  }),
  side: z.enum(BODY_SIDES),
  barSeed: z.enum(BAR_SEEDS),
  flags: z.array(z.enum(QUALITY_FLAGS)).max(QUALITY_FLAGS.length),
  frames: z.array(trackFrameSchema).min(1).max(MAX_FRAMES),
});

export type TLandmark = (typeof LANDMARKS)[number];
export type TPointQuality = (typeof POINT_QUALITIES)[number];
export type TBodySide = (typeof BODY_SIDES)[number];
export type TQualityFlag = (typeof QUALITY_FLAGS)[number];
export type TBarSeed = (typeof BAR_SEEDS)[number];
export type TTrackPoint = z.infer<typeof trackPointSchema>;
export type TTrackFrame = z.infer<typeof trackFrameSchema>;
export type TTrack = z.infer<typeof trackSchema>;
