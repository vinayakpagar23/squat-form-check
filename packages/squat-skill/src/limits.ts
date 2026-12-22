import type { TCheck, TParam } from './schema';

const tag = (param: TParam): string => (param.from === 'document' ? 'document' : 'set by this app');

const value = (param: TParam, suffix = ''): string => `${param.value}${suffix} (${tag(param)})`;

const feet = (param: TParam): string => value(param, ' foot lengths');

// The limit behind a check in plain words, with where each number comes from. Used in the
// report and in what the feedback writer is given, so neither can pass off an app number as
// the document's.
export const describeLimit = (check: TCheck): string => {
  switch (check.metric) {
    case 'hip_below_knee':
      return `Hip below the knee centre meets. Hip above the top of the kneecap, placed ${value(check.params.patellaTopOffset, ' thigh lengths')} above the knee centre, does not. In between is too close to call.`;
    case 'bar_midfoot_offset':
      return `Bar within ${feet(check.params.maxOffset)} of midfoot.`;
    case 'bar_path_drift':
      return `Bar travels forward or back by no more than ${feet(check.params.maxDrift)}.`;
    case 'back_angle':
      return `Back at ${value(check.params.target, '°')} give or take ${value(check.params.tolerance, '°')}.`;
    case 'knee_toe_offset':
      return `Knee between ${feet(check.params.minForward)} and ${feet(check.params.maxForward)} in front of the toes.`;
    case 'hip_drive':
      return `Back becomes no more than ${value(check.params.maxBackAngleRise, '°')} more upright in the first ${value(check.params.window)} of the ascent.`;
    case 'bottom_pause':
      return `No more than ${value(check.params.maxPause, ' s')} at the bottom.`;
    case 'heel_lift':
      return `Heel rises no more than ${feet(check.params.maxLift)}.`;
  }
};
