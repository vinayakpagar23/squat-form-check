import type { TLandmark, TPointQuality, TTrack } from '@sfc/shared';

export type TPx = { x: number; y: number; q: TPointQuality };

// Track points are fractions of width and height, so distances and angles are only
// meaningful after converting both axes back to pixels.
export type TPxFrame = {
  t: number;
  points: Partial<Record<TLandmark, TPx>>;
  bar: TPx | null;
};

export const toPxFrames = (track: TTrack): TPxFrame[] => {
  const { width, height } = track.video;
  const toPx = (point: { x: number; y: number; q: TPointQuality } | null): TPx | null =>
    point ? { x: point.x * width, y: point.y * height, q: point.q } : null;

  return track.frames.map((frame) => {
    const points: Partial<Record<TLandmark, TPx>> = {};
    for (const [name, point] of Object.entries(frame.points) as [TLandmark, TPx | null][]) {
      const px = toPx(point);
      if (px) points[name] = px;
    }
    return { t: frame.t, points, bar: toPx(frame.bar) };
  });
};

export const distance = (a: TPx, b: TPx): number => Math.hypot(a.x - b.x, a.y - b.y);

// Angle of the shoulder-hip line above the floor: 90° is upright, 0° is flat.
export const torsoAngle = (shoulder: TPx, hip: TPx): number =>
  (Math.atan2(Math.abs(hip.y - shoulder.y), Math.abs(hip.x - shoulder.x)) * 180) / Math.PI;

export const qualityOf = (points: readonly TPx[]): TPointQuality =>
  points.some((point) => point.q === 'estimated') ? 'estimated' : 'measured';

export const round = (value: number, digits = 2): number => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

// Inside angle at b, in degrees.
export const jointAngle = (a: TPx, b: TPx, c: TPx): number => {
  const first = Math.atan2(a.y - b.y, a.x - b.x);
  const second = Math.atan2(c.y - b.y, c.x - b.x);
  const degrees = Math.abs(((first - second) * 180) / Math.PI);
  return degrees > 180 ? 360 - degrees : degrees;
};
