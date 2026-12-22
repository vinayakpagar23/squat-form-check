import { DETECTION } from '../config';
import { qualityOf, round, torsoAngle } from '../geometry';
import { hipDepth } from '../reps';
import { cannotAssess, judged, listNames, pointsAt } from './context';
import type { TCheckOf } from './registry-types';

export const bottomPause: TCheckOf<'bottom_pause'> = (check, ctx) => {
  const { thighPx } = ctx.scale;
  if (!thighPx) return cannotAssess('The thigh was never clearly visible, so there is no scale.');

  const hipY = (frame: number): number | null => hipDepth(ctx.frames[frame]);
  const lowest = hipY(ctx.rep.bottom);
  if (lowest === null) return cannotAssess('The hip or ankle was not visible at the bottom.');
  const band = lowest - DETECTION.bottomBand * thighPx;
  const inBand = (frame: number): boolean => (hipY(frame) ?? -Infinity) >= band;

  let first = ctx.rep.bottom;
  let last = ctx.rep.bottom;
  while (first > ctx.rep.start && inBand(first - 1)) first -= 1;
  while (last < ctx.rep.end && inBand(last + 1)) last += 1;
  const seconds = round((last - first) / ctx.fps);
  const meets = seconds <= check.params.maxPause.value;
  const hips = Array.from(
    { length: last - first + 1 },
    (_, index) => ctx.frames[first + index]?.points.hip,
  ).filter((hip) => hip !== undefined);

  return judged(
    meets,
    ctx,
    ctx.rep.bottom,
    { value: seconds, unit: 's', label: 'Time spent at the bottom' },
    qualityOf(hips),
    meets
      ? 'The lifter turned around at the bottom without stopping.'
      : `The lifter stayed at the bottom for ${round(seconds, 1)} s.`,
  );
};

export const hipDrive: TCheckOf<'hip_drive'> = (check, ctx) => {
  const { bottom, end } = ctx.rep;
  const windowEnd = bottom + Math.max(1, Math.round((end - bottom) * check.params.window.value));
  const atBottom = pointsAt(ctx, bottom, ['shoulder', 'hip'] as const);
  const atWindowEnd = pointsAt(ctx, windowEnd, ['shoulder', 'hip'] as const);
  if (!atBottom.ok || !atWindowEnd.ok) {
    const missing = [
      ...(atBottom.ok ? [] : atBottom.missing),
      ...(atWindowEnd.ok ? [] : atWindowEnd.missing),
    ];
    return cannotAssess(
      `The ${listNames([...new Set(missing)])} was not visible leaving the bottom.`,
      ctx,
      bottom,
    );
  }

  const before = torsoAngle(atBottom.points.shoulder, atBottom.points.hip);
  const after = torsoAngle(atWindowEnd.points.shoulder, atWindowEnd.points.hip);
  const rise = round(after - before, 0);
  const meets = rise <= check.params.maxBackAngleRise.value;

  return judged(
    meets,
    ctx,
    windowEnd,
    {
      value: rise,
      unit: 'deg',
      label: 'How much more upright the back got early in the ascent',
    },
    qualityOf([
      atBottom.points.shoulder,
      atBottom.points.hip,
      atWindowEnd.points.shoulder,
      atWindowEnd.points.hip,
    ]),
    meets
      ? 'The back angle held while the hips started up.'
      : `The back became ${rise}° more upright early in the ascent, so the chest led.`,
  );
};

export const heelLift: TCheckOf<'heel_lift'> = (check, ctx) => {
  const { footPx } = ctx.scale;
  if (!footPx) return cannotAssess('The foot was never clearly visible, so there is no scale.');

  const frames = Array.from(
    { length: ctx.rep.end - ctx.rep.start + 1 },
    (_, index) => ctx.rep.start + index,
  );
  const heels = frames.flatMap((frame) => {
    const heel = ctx.frames[frame]?.points.heel;
    return heel ? [{ frame, heel }] : [];
  });
  if (heels.length < frames.length * DETECTION.minCoverage) {
    return cannotAssess(`The ${listNames(['heel'])} was hidden for too much of this rep.`);
  }

  // Standing position of the heel at the start of the rep.
  const resting = Math.max(...heels.slice(0, 3).map(({ heel }) => heel.y));
  const highest = heels.reduce((a, b) => (b.heel.y < a.heel.y ? b : a));
  const lift = round(Math.max(0, resting - highest.heel.y) / footPx);
  const meets = lift <= check.params.maxLift.value;

  return judged(
    meets,
    ctx,
    highest.frame,
    { value: lift, unit: 'foot_length', label: 'Highest heel lift during the rep' },
    qualityOf(heels.map(({ heel }) => heel)),
    meets ? 'The heels stayed on the floor.' : 'The heel came up at this point.',
  );
};
