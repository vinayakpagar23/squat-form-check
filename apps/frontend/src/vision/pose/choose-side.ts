import { BODY_SIDES, LANDMARKS, type TBodySide } from '@sfc/shared';

import type { TRawFrame } from '../types';

// The side facing the camera is the one the model sees best.
export const chooseSide = (frames: readonly TRawFrame[]): TBodySide => {
  const totals: Record<TBodySide, number> = { left: 0, right: 0 };

  for (const { pose } of frames) {
    if (!pose) continue;
    for (const side of BODY_SIDES) {
      for (const landmark of LANDMARKS) totals[side] += pose[side][landmark]?.visibility ?? 0;
    }
  }

  return totals.right > totals.left ? 'right' : 'left';
};
