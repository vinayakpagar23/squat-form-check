import { median, type TTrackPoint } from '@sfc/shared';

import { roundCoord } from '../pose/classify-point';
import type { TRawBar } from '../types';

// Tracker confidence needed to call the bar measured or estimated.
export const BAR_SCORE = { measured: 0.8, estimated: 0.6 } as const;

const MIN_PAIRS_FOR_FALLBACK = 5;

export const classifyBar = (raw: TRawBar | null): TTrackPoint => {
  if (!raw || raw.score < BAR_SCORE.estimated) return null;
  return {
    x: roundCoord(raw.x),
    y: roundCoord(raw.y),
    q: raw.score >= BAR_SCORE.measured ? 'measured' : 'estimated',
  };
};

// Where the bar was lost but the wrist is visible, place the bar at the wrist plus the usual
// bar-to-wrist offset from frames where both were seen. These points are always estimated.
export const fillBarFromWrist = (
  bar: readonly TTrackPoint[],
  wrist: readonly TTrackPoint[],
): TTrackPoint[] => {
  const dx: number[] = [];
  const dy: number[] = [];
  bar.forEach((point, index) => {
    const hand = wrist[index];
    if (point?.q === 'measured' && hand) {
      dx.push(point.x - hand.x);
      dy.push(point.y - hand.y);
    }
  });

  const offsetX = median(dx);
  const offsetY = median(dy);
  if (dx.length < MIN_PAIRS_FOR_FALLBACK || offsetX === undefined || offsetY === undefined) {
    return [...bar];
  }

  return bar.map((point, index) => {
    const hand = wrist[index];
    if (point || !hand) return point;
    return { x: roundCoord(hand.x + offsetX), y: roundCoord(hand.y + offsetY), q: 'estimated' };
  });
};
