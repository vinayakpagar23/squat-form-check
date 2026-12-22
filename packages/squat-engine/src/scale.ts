import { median } from '@sfc/shared';

import { distance, type TPxFrame } from './geometry';

export type TScale = { thighPx: number | null; footPx: number | null };

// Body lengths in pixels, so rule numbers given in thigh or foot lengths work at any zoom.
// Only measured points are used: an estimated knee would distort every check.
export const measureScale = (frames: readonly TPxFrame[]): TScale => {
  const thighs: number[] = [];
  const feet: number[] = [];
  for (const { points } of frames) {
    const { hip, knee, heel, toe } = points;
    if (hip?.q === 'measured' && knee?.q === 'measured') thighs.push(distance(hip, knee));
    if (heel?.q === 'measured' && toe?.q === 'measured') feet.push(distance(heel, toe));
  }
  return { thighPx: median(thighs) ?? null, footPx: median(feet) ?? null };
};
