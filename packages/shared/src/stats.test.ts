import { describe, expect, it } from 'vitest';

import { median, percentile } from './stats';

describe('stats', () => {
  it('interpolates percentiles and handles empty input', () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([1, 2, 3, 4])).toBe(2.5);
    expect(percentile([0, 10], 0.9)).toBe(9);
    expect(median([])).toBeUndefined();
  });
});
