import type { TLandmark, TRep, TTrack, TTrackFrame, TTrackPoint } from '@sfc/shared';
import { SAMPLE_FPS } from '@sfc/shared';

const SEGMENTS: ReadonlyArray<readonly [TLandmark, TLandmark]> = [
  ['ear', 'shoulder'],
  ['shoulder', 'hip'],
  ['hip', 'knee'],
  ['knee', 'ankle'],
  ['ankle', 'heel'],
  ['heel', 'toe'],
  ['shoulder', 'wrist'],
];

export const OVERLAY_COLORS = {
  body: '#38bdf8',
  bar: '#facc15',
  outline: 'rgba(15, 23, 42, 0.8)',
} as const;

const DASH = [6, 5];

type TSize = { width: number; height: number };

export const frameIndexAt = (timeS: number, frameCount: number): number =>
  Math.min(frameCount - 1, Math.max(0, Math.round(timeS * SAMPLE_FPS)));

const isEstimated = (...points: TTrackPoint[]): boolean =>
  points.some((point) => point?.q === 'estimated');

const line = (
  ctx: CanvasRenderingContext2D,
  size: TSize,
  from: NonNullable<TTrackPoint>,
  to: NonNullable<TTrackPoint>,
  color: string,
  dashed: boolean,
): void => {
  ctx.setLineDash(dashed ? DASH : []);
  ctx.beginPath();
  ctx.moveTo(from.x * size.width, from.y * size.height);
  ctx.lineTo(to.x * size.width, to.y * size.height);
  ctx.strokeStyle = OVERLAY_COLORS.outline;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();
};

// Measured points are filled, estimated ones hollow, so the difference survives a screenshot.
const dot = (
  ctx: CanvasRenderingContext2D,
  size: TSize,
  point: NonNullable<TTrackPoint>,
  color: string,
  radius: number,
): void => {
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(point.x * size.width, point.y * size.height, radius, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = point.q === 'measured' ? OVERLAY_COLORS.outline : color;
  ctx.fillStyle = point.q === 'measured' ? color : 'transparent';
  ctx.fill();
  ctx.stroke();
};

const drawBody = (ctx: CanvasRenderingContext2D, size: TSize, frame: TTrackFrame): void => {
  for (const [a, b] of SEGMENTS) {
    const from = frame.points[a];
    const to = frame.points[b];
    if (from && to) line(ctx, size, from, to, OVERLAY_COLORS.body, isEstimated(from, to));
  }
  for (const point of Object.values(frame.points)) {
    if (point) dot(ctx, size, point, OVERLAY_COLORS.body, 5);
  }
};

const drawBarPath = (
  ctx: CanvasRenderingContext2D,
  size: TSize,
  frames: TTrackFrame[],
  upTo: number,
): void => {
  for (let index = 1; index <= upTo; index += 1) {
    const from = frames[index - 1]?.bar;
    const to = frames[index]?.bar;
    if (from && to) line(ctx, size, from, to, OVERLAY_COLORS.bar, isEstimated(from, to));
  }
  const current = frames[upTo]?.bar;
  if (current) dot(ctx, size, current, OVERLAY_COLORS.bar, 8);
};

// Which rep a frame belongs to, so the video says what the findings refer to.
export const repLabelAt = (index: number, reps: readonly TRep[]): string | null => {
  const rep = reps.find(({ start, end }) => index >= start.frame && index <= end.frame);
  if (!rep) return null;
  return Math.abs(index - rep.bottom.frame) <= 1 ? `Rep ${rep.rep} · bottom` : `Rep ${rep.rep}`;
};

const drawLabel = (ctx: CanvasRenderingContext2D, text: string): void => {
  ctx.setLineDash([]);
  ctx.font = '600 14px system-ui, sans-serif';
  const width = ctx.measureText(text).width + 16;
  ctx.fillStyle = OVERLAY_COLORS.outline;
  ctx.beginPath();
  ctx.roundRect(10, 10, width, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, 18, 28);
};

export const drawTrack = (
  ctx: CanvasRenderingContext2D,
  size: TSize,
  track: TTrack,
  timeS: number,
  reps: readonly TRep[] = [],
): void => {
  ctx.clearRect(0, 0, size.width, size.height);
  ctx.lineCap = 'round';
  const index = frameIndexAt(timeS, track.frames.length);
  const frame = track.frames[index];
  drawBarPath(ctx, size, track.frames, index);
  if (frame) drawBody(ctx, size, frame);
  const label = repLabelAt(index, reps);
  if (label) drawLabel(ctx, label);
};
