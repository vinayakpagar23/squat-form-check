import { qualityOf, round, torsoAngle } from '../geometry';
import { cannotAssess, judged, listNames, pointsAt } from './context';
import type { TCheckOf } from './registry-types';

export const backAngle: TCheckOf<'back_angle'> = (check, ctx) => {
  const frame = ctx.rep.bottom;
  const found = pointsAt(ctx, frame, ['shoulder', 'hip'] as const);
  if (!found.ok) {
    return cannotAssess(
      `The ${listNames(found.missing)} was not visible at the bottom.`,
      ctx,
      frame,
    );
  }
  const { shoulder, hip } = found.points;
  // Judge the same whole-degree value the lifter is shown.
  const angle = round(torsoAngle(shoulder, hip), 0);
  const { target, tolerance } = check.params;
  const off = angle - target.value;
  const meets = Math.abs(off) <= tolerance.value;

  return judged(
    meets,
    ctx,
    frame,
    { value: angle, unit: 'deg', label: 'Back angle above the floor at the bottom' },
    qualityOf([shoulder, hip]),
    meets
      ? `The back was at ${angle}°, within ${tolerance.value}° of ${target.value}°.`
      : `The back was at ${angle}°, ${off > 0 ? 'more upright' : 'flatter'} than ${target.value}° ± ${tolerance.value}°.`,
  );
};
