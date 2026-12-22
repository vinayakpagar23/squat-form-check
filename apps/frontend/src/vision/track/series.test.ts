import type { TTrackPoint } from '@sfc/shared';
import { describe, expect, it } from 'vitest';

import { fillShortGaps, smoothSeries } from './series';

const at = (y: number): TTrackPoint => ({ x: 0.5, y, q: 'measured' });

describe('smoothSeries', () => {
  it('keeps the lowest point of a smooth curve, so depth is not understated', () => {
    const curve = Array.from({ length: 21 }, (_, index) =>
      at(0.5 + 0.2 - 0.002 * (index - 10) ** 2),
    );
    const smoothed = smoothSeries(curve);

    expect(smoothed[10]?.y).toBeCloseTo(0.7, 4);
  });

  it('damps single-frame jitter', () => {
    const jittery = [0.5, 0.5, 0.56, 0.5, 0.5].map(at);

    expect(Math.abs((smoothSeries(jittery)[2]?.y ?? 0) - 0.5)).toBeLessThan(0.06 * 0.6);
  });

  it('never smooths across a gap', () => {
    const series = [at(0.1), at(0.1), at(0.1), null, at(0.9), at(0.9), at(0.9)];

    expect(smoothSeries(series)).toEqual(series);
  });
});

describe('fillShortGaps', () => {
  it('bridges a short gap with estimated points on a straight line', () => {
    const filled = fillShortGaps([at(0.2), null, null, null, at(0.6)], 4);

    expect(filled.map((point) => point?.y)).toEqual([0.2, 0.3, 0.4, 0.5, 0.6]);
    expect(filled[2]?.q).toBe('estimated');
  });

  it('leaves long gaps and gaps at the edges missing', () => {
    const longGap = [at(0.2), null, null, null, null, null, at(0.6)];
    const edges = [null, at(0.2), at(0.3), null];

    expect(fillShortGaps(longGap, 4)).toEqual(longGap);
    expect(fillShortGaps(edges, 4)).toEqual(edges);
  });
});
