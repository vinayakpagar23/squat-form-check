import { qualityOf, round } from '../geometry';
import { cannotAssess, judged, listNames, pointsAt } from './context';
import type { TCheckOf } from './registry-types';

export const hipBelowKnee: TCheckOf<'hip_below_knee'> = (check, ctx) => {
  const { thighPx } = ctx.scale;
  if (!thighPx) return cannotAssess('The thigh was never clearly visible, so depth has no scale.');

  const frame = ctx.rep.bottom;
  const found = pointsAt(ctx, frame, ['hip', 'knee'] as const);
  if (!found.ok) {
    return cannotAssess(
      `The ${listNames(found.missing)} was not visible at the bottom.`,
      ctx,
      frame,
    );
  }
  const { hip, knee } = found.points;
  // Positive when the hip is lower in the picture than the knee centre.
  const below = round((hip.y - knee.y) / thighPx);
  const kneecapTop = -check.params.patellaTopOffset.value;
  const measurement = {
    value: below,
    unit: 'thigh_length',
    label: 'Hip height below the knee centre (negative means above)',
  };

  if (below < 0 && below >= kneecapTop) {
    return cannotAssess(
      'The hip ended between the knee centre and the estimated top of the kneecap, which is too close to call from video.',
      ctx,
      frame,
      measurement,
    );
  }
  return judged(
    below >= 0,
    ctx,
    frame,
    measurement,
    qualityOf([hip, knee]),
    below >= 0
      ? 'The hip went below the knee centre, so it is also below the top of the kneecap.'
      : 'The hip stayed above the estimated top of the kneecap.',
  );
};
