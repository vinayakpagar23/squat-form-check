import type { TTrackPoint } from '@sfc/shared';

import type { TRawLandmark } from '../types';

// Model visibility needed to call a point measured or estimated. Below that it is missing.
export const VISIBILITY = { measured: 0.7, estimated: 0.4 } as const;

const PRECISION = 10_000;

export const roundCoord = (value: number): number => Math.round(value * PRECISION) / PRECISION;

export const isInFrame = ({ x, y }: { x: number; y: number }): boolean =>
  x >= 0 && x <= 1 && y >= 0 && y <= 1;

export const classifyPoint = (raw: TRawLandmark | undefined): TTrackPoint => {
  // The model extrapolates joints outside the picture; those are not observations.
  if (!raw || !isInFrame(raw) || raw.visibility < VISIBILITY.estimated) return null;

  return {
    x: roundCoord(raw.x),
    y: roundCoord(raw.y),
    q: raw.visibility >= VISIBILITY.measured ? 'measured' : 'estimated',
  };
};
