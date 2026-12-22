import { describe, expect, it } from 'vitest';

import { classifyPoint, VISIBILITY } from './classify-point';

describe('classifyPoint', () => {
  it('grades points by model visibility', () => {
    expect(classifyPoint({ x: 0.5, y: 0.5, visibility: VISIBILITY.measured })?.q).toBe('measured');
    expect(classifyPoint({ x: 0.5, y: 0.5, visibility: 0.5 })?.q).toBe('estimated');
    expect(classifyPoint({ x: 0.5, y: 0.5, visibility: 0.2 })).toBeNull();
  });

  it('drops joints the model placed outside the picture', () => {
    expect(classifyPoint({ x: 0.5, y: 1.08, visibility: 0.99 })).toBeNull();
  });

  it('rounds coordinates to keep the payload small', () => {
    expect(classifyPoint({ x: 0.123456789, y: 0.5, visibility: 0.9 })?.x).toBe(0.1235);
  });
});
