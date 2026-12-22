import type { TTrackPoint } from '@sfc/shared';

import { roundCoord } from '../pose/classify-point';

type TPoint = NonNullable<TTrackPoint>;

// Savitzky–Golay, 5 points, quadratic. Runs over the whole clip after recording,
// so unlike a live filter it has no lag and keeps the depth of the bottom position.
const SG_WEIGHTS = [-3, 12, 17, 12, -3] as const;
const SG_NORM = 35;
const SG_HALF = 2;

const smoothRun = (run: TPoint[]): TPoint[] =>
  run.map((point, index) => {
    if (index < SG_HALF || index >= run.length - SG_HALF) return point;
    let x = 0;
    let y = 0;
    SG_WEIGHTS.forEach((weight, offset) => {
      const neighbour = run[index + offset - SG_HALF] ?? point;
      x += weight * neighbour.x;
      y += weight * neighbour.y;
    });
    return { x: roundCoord(x / SG_NORM), y: roundCoord(y / SG_NORM), q: point.q };
  });

// Smooths each unbroken run separately; a gap is never smoothed across.
export const smoothSeries = (series: readonly TTrackPoint[]): TTrackPoint[] => {
  const result: TTrackPoint[] = [];
  let run: TPoint[] = [];

  const flush = (): void => {
    result.push(...smoothRun(run));
    run = [];
  };

  for (const point of series) {
    if (point) {
      run.push(point);
    } else {
      flush();
      result.push(null);
    }
  }
  flush();
  return result;
};

// Bridges short gaps with a straight line, marked estimated. Longer gaps stay missing.
export const fillShortGaps = (series: readonly TTrackPoint[], maxGap: number): TTrackPoint[] => {
  const result = [...series];
  let index = 0;

  while (index < result.length) {
    if (result[index]) {
      index += 1;
      continue;
    }
    const start = index;
    while (index < result.length && !result[index]) index += 1;

    const before = result[start - 1];
    const after = result[index];
    const length = index - start;
    if (!before || !after || length > maxGap) continue;

    for (let step = 1; step <= length; step += 1) {
      const ratio = step / (length + 1);
      result[start + step - 1] = {
        x: roundCoord(before.x + (after.x - before.x) * ratio),
        y: roundCoord(before.y + (after.y - before.y) * ratio),
        q: 'estimated',
      };
    }
  }
  return result;
};
