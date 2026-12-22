import { describe, expect, it } from 'vitest';

import { BarTracker } from './bar-tracker';
import type { TGrayImage } from './gray-image';

const WIDTH = 160;
const HEIGHT = 288;

// A grey background with a dark plate and a lighter hub, like a loaded bar seen from the side.
const frameWithPlate = (centre: { x: number; y: number } | null): TGrayImage => {
  const data = new Float32Array(WIDTH * HEIGHT).fill(170);
  if (centre) {
    for (let y = 0; y < HEIGHT; y += 1) {
      for (let x = 0; x < WIDTH; x += 1) {
        const distance = Math.hypot(x - centre.x, y - centre.y);
        if (distance < 16) data[y * WIDTH + x] = distance < 4 ? 220 : 40;
      }
    }
  }
  return { width: WIDTH, height: HEIGHT, data };
};

describe('BarTracker', () => {
  it('follows a plate moving down and back up', () => {
    const path = Array.from({ length: 30 }, (_, index) => ({
      x: 80 + Math.round(Math.sin(index / 5) * 3),
      y: 80 + Math.round(60 * Math.sin((Math.PI * index) / 29)),
    }));
    const first = path[0] ?? { x: 80, y: 80 };
    const tracker = new BarTracker(frameWithPlate(first), {
      x: first.x / WIDTH,
      y: first.y / HEIGHT,
    });

    for (const expected of path.slice(1)) {
      const found = tracker.step(frameWithPlate(expected));

      expect(found).not.toBeNull();
      expect(Math.abs((found?.x ?? 0) * WIDTH - expected.x)).toBeLessThanOrEqual(1);
      expect(Math.abs((found?.y ?? 0) * HEIGHT - expected.y)).toBeLessThanOrEqual(1);
      expect(found?.score).toBeGreaterThan(0.9);
    }
  });

  it('reports nothing when the plate disappears instead of guessing', () => {
    const tracker = new BarTracker(frameWithPlate({ x: 80, y: 80 }), {
      x: 80 / WIDTH,
      y: 80 / HEIGHT,
    });

    expect(tracker.step(frameWithPlate(null))).toBeNull();
  });
});
