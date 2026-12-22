import { median } from '@sfc/shared';

import { DETECTION } from '../config';
import { round, type TPx } from '../geometry';
import { cannotAssess, judged, repFrames, type TMetricContext } from './context';
import type { TCheckOf } from './registry-types';

type TBarSample = { frame: number; bar: TPx };

const barSamples = (ctx: TMetricContext): TBarSample[] | string => {
  const frames = repFrames(ctx);
  const samples = frames.flatMap((frame) => {
    const bar = ctx.frames[frame]?.bar;
    return bar ? [{ frame, bar }] : [];
  });
  if (samples.length < frames.length * DETECTION.minCoverage) {
    return 'The bar was lost for too much of this rep.';
  }
  return samples;
};

const evidenceOf = (samples: readonly TBarSample[]): 'measured' | 'estimated' =>
  samples.some(({ bar }) => bar.q === 'estimated') ? 'estimated' : 'measured';

// The feet do not move during a rep, so one midfoot position per rep is steadier than
// a noisy one per frame. The document defines midfoot as halfway between heel and toe.
const midfootX = (ctx: TMetricContext): number | undefined =>
  median(
    repFrames(ctx).flatMap((frame) => {
      const { heel, toe } = ctx.frames[frame]?.points ?? {};
      return heel && toe ? [(heel.x + toe.x) / 2] : [];
    }),
  );

export const barMidfootOffset: TCheckOf<'bar_midfoot_offset'> = (check, ctx) => {
  const { footPx } = ctx.scale;
  if (!footPx) return cannotAssess('The foot was never clearly visible, so there is no scale.');
  const samples = barSamples(ctx);
  if (typeof samples === 'string') return cannotAssess(samples);
  const midfoot = midfootX(ctx);
  if (midfoot === undefined) return cannotAssess('The heel and toe were not visible in this rep.');

  const worst = samples.reduce((a, b) =>
    Math.abs(b.bar.x - midfoot) > Math.abs(a.bar.x - midfoot) ? b : a,
  );
  const offset = round(Math.abs(worst.bar.x - midfoot) / footPx);
  const meets = offset <= check.params.maxOffset.value;

  return judged(
    meets,
    ctx,
    worst.frame,
    { value: offset, unit: 'foot_length', label: 'Largest distance of the bar from midfoot' },
    evidenceOf(samples),
    meets
      ? 'The bar stayed close to midfoot throughout.'
      : 'The bar moved away from midfoot at this point.',
  );
};

export const barPathDrift: TCheckOf<'bar_path_drift'> = (check, ctx) => {
  const { footPx } = ctx.scale;
  if (!footPx) return cannotAssess('The foot was never clearly visible, so there is no scale.');
  const samples = barSamples(ctx);
  if (typeof samples === 'string') return cannotAssess(samples);

  const xs = samples.map(({ bar }) => bar.x);
  const drift = round((Math.max(...xs) - Math.min(...xs)) / footPx);
  const startX = samples[0]?.bar.x ?? 0;
  const farthest = samples.reduce((a, b) =>
    Math.abs(b.bar.x - startX) > Math.abs(a.bar.x - startX) ? b : a,
  );
  const meets = drift <= check.params.maxDrift.value;

  return judged(
    meets,
    ctx,
    farthest.frame,
    { value: drift, unit: 'foot_length', label: 'Forward and back travel of the bar' },
    evidenceOf(samples),
    meets
      ? 'The bar moved in a nearly vertical line.'
      : 'The bar travelled forward or back during the rep, furthest at this point.',
  );
};
