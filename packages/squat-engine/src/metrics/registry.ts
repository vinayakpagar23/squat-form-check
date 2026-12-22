import type { TQualityFlag } from '@sfc/shared';
import type { TCheck, TMetric } from '@sfc/squat-skill';

import { backAngle } from './back-angle';
import { barMidfootOffset, barPathDrift } from './bar';
import type { TMetricContext, TResult } from './context';
import { hipBelowKnee } from './depth';
import { kneeToeOffset } from './knee-toe';
import type { TCheckOf } from './registry-types';
import { bottomPause, heelLift, hipDrive } from './timing';

const CHECKS: { [M in TMetric]: TCheckOf<M> } = {
  hip_below_knee: hipBelowKnee,
  back_angle: backAngle,
  knee_toe_offset: kneeToeOffset,
  bar_midfoot_offset: barMidfootOffset,
  bar_path_drift: barPathDrift,
  hip_drive: hipDrive,
  bottom_pause: bottomPause,
  heel_lift: heelLift,
};

const ANGLED = 'The camera is not side-on, so angles and forward-back distances are distorted.';
const CAMERA_MOVED = 'The camera moved, so movement in the picture is not the lifter’s movement.';
const NO_BAR = 'The bar was not tracked in this video.';

// Video problems that make a check meaningless whatever the numbers say.
export const BLOCKED_BY: Record<TMetric, Partial<Record<TQualityFlag, string>>> = {
  hip_below_knee: {},
  bottom_pause: {},
  back_angle: { angled_view: ANGLED },
  knee_toe_offset: { angled_view: ANGLED },
  hip_drive: { angled_view: ANGLED },
  heel_lift: { unstable_feet: CAMERA_MOVED },
  bar_path_drift: { unstable_feet: CAMERA_MOVED, bar_not_tracked: NO_BAR },
  bar_midfoot_offset: {
    angled_view: ANGLED,
    unstable_feet: CAMERA_MOVED,
    bar_not_tracked: NO_BAR,
  },
};

export const runCheck = (check: TCheck, ctx: TMetricContext): TResult => {
  const run = CHECKS[check.metric] as (check: TCheck, ctx: TMetricContext) => TResult;
  return run(check, ctx);
};
