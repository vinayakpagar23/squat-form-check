import { qualityOf, round } from '../geometry';
import { cannotAssess, judged, listNames, pointsAt } from './context';
import type { TCheckOf } from './registry-types';

export const kneeToeOffset: TCheckOf<'knee_toe_offset'> = (check, ctx) => {
  const { footPx } = ctx.scale;
  if (!footPx) return cannotAssess('The foot was never clearly visible, so there is no scale.');

  const frame = ctx.rep.bottom;
  const found = pointsAt(ctx, frame, ['knee', 'heel', 'toe'] as const);
  if (!found.ok) {
    return cannotAssess(
      `The ${listNames(found.missing)} was not visible at the bottom.`,
      ctx,
      frame,
    );
  }
  const { knee, heel, toe } = found.points;
  // Heel to toe gives the direction the lifter faces.
  const facing = Math.sign(toe.x - heel.x);
  if (facing === 0) return cannotAssess('The foot direction could not be worked out.', ctx, frame);

  const forward = round(((knee.x - toe.x) * facing) / footPx);
  const { minForward, maxForward } = check.params;
  const meets = forward >= minForward.value && forward <= maxForward.value;
  const where =
    forward < minForward.value
      ? 'behind the toes'
      : forward > maxForward.value
        ? 'far past the toes'
        : 'just in front of the toes';

  return judged(
    meets,
    ctx,
    frame,
    {
      value: forward,
      unit: 'foot_length',
      label: 'Knee in front of the toes at the bottom (negative means behind)',
    },
    qualityOf([knee, heel, toe]),
    `The knee was ${where}.`,
  );
};
