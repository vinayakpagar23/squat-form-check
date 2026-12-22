import type { TLandmark, TMeasurement, TMoment, TPointQuality, TQualityFlag } from '@sfc/shared';

import type { TPx, TPxFrame } from '../geometry';
import type { TRepWindow } from '../reps';
import type { TScale } from '../scale';

export type TMetricContext = {
  frames: readonly TPxFrame[];
  rep: TRepWindow;
  scale: TScale;
  fps: number;
};

export type TResult =
  | {
      verdict: 'meets' | 'does_not_meet';
      at: TMoment;
      measurement: TMeasurement;
      evidence: TPointQuality;
      reason: string;
    }
  | {
      verdict: 'cannot_assess';
      at: TMoment | null;
      measurement: TMeasurement | null;
      evidence: null;
      reason: string;
    };

export const momentOf = (ctx: TMetricContext, frame: number): TMoment => ({
  frame,
  t: ctx.frames[frame]?.t ?? 0,
});

export const cannotAssess = (
  reason: string,
  ctx?: TMetricContext,
  frame?: number,
  measurement: TMeasurement | null = null,
): TResult => ({
  verdict: 'cannot_assess',
  at: ctx && frame !== undefined ? momentOf(ctx, frame) : null,
  measurement,
  evidence: null,
  reason,
});

export const judged = (
  meets: boolean,
  ctx: TMetricContext,
  frame: number,
  measurement: TMeasurement,
  evidence: TPointQuality,
  reason: string,
): TResult => ({
  verdict: meets ? 'meets' : 'does_not_meet',
  at: momentOf(ctx, frame),
  measurement,
  evidence,
  reason,
});

const LANDMARK_NAMES: Record<TLandmark, string> = {
  ear: 'head',
  shoulder: 'shoulder',
  wrist: 'wrist',
  hip: 'hip',
  knee: 'knee',
  ankle: 'ankle',
  heel: 'heel',
  toe: 'toe',
};

export const listNames = (names: readonly TLandmark[]): string => {
  const words = names.map((name) => LANDMARK_NAMES[name]);
  return words.length > 1
    ? `${words.slice(0, -1).join(', ')} or ${words.at(-1)}`
    : (words[0] ?? '');
};

// The named points at one frame, or the names that were missing.
export const pointsAt = <N extends TLandmark>(
  ctx: TMetricContext,
  frame: number,
  names: readonly N[],
): { ok: true; points: Record<N, TPx> } | { ok: false; missing: N[] } => {
  const found = ctx.frames[frame]?.points ?? {};
  const missing = names.filter((name) => !found[name]);
  if (missing.length > 0) return { ok: false, missing };
  return { ok: true, points: found as Record<N, TPx> };
};

export const repFrames = (ctx: TMetricContext): number[] =>
  Array.from({ length: ctx.rep.end - ctx.rep.start + 1 }, (_, index) => ctx.rep.start + index);

export type TFlagBlock = Partial<Record<TQualityFlag, string>>;
