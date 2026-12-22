import type { TPointQuality, TQualityFlag, TTrack, TTrackFrame } from '@sfc/shared';
import { SAMPLE_FPS } from '@sfc/shared';

// A synthetic lifter facing right, built in pixels so every expected number can be worked out by
// hand. Distances: thigh about 300 px, foot 120 px, torso 350 px.
export type TLifter = {
  reps?: number;
  repSeconds?: number;
  pauseSeconds?: number;
  // Hip at the bottom relative to the knee centre, in pixels (positive means below).
  bottomHipBelowKnee?: number;
  bottomBackAngle?: number;
  kneePastToe?: number;
  barShift?: number;
  heelLift?: number;
  width?: number;
  height?: number;
  withBar?: boolean;
  flags?: TQualityFlag[];
  cutAtSeconds?: number;
  hide?: (frame: number, name: string) => boolean;
  estimated?: boolean;
};

const STANDING_ANGLE = 85;
const TORSO = 350;
const KNEE = { x: 600, y: 1200 };
const HEEL = { x: 460, y: 1530 };
const TOE = { x: 580, y: 1530 };
const MIDFOOT_X = (HEEL.x + TOE.x) / 2;

const lerp = (a: number, b: number, s: number): number => a + (b - a) * s;

// 0 standing, 1 at the bottom, with an optional hold at the bottom.
const depthAt = (t: number, repSeconds: number, pauseSeconds: number): number => {
  const cycle = repSeconds + pauseSeconds;
  const local = t % cycle;
  const half = repSeconds / 2;
  if (local < half) return (1 - Math.cos((Math.PI * local) / half)) / 2;
  if (local < half + pauseSeconds) return 1;
  const up = local - half - pauseSeconds;
  return (1 + Math.cos((Math.PI * up) / half)) / 2;
};

export const lifterTrack = ({
  reps = 3,
  repSeconds = 2,
  pauseSeconds = 0,
  bottomHipBelowKnee = 40,
  bottomBackAngle = 45,
  kneePastToe = 20,
  barShift = 0,
  heelLift = 0,
  width = 1080,
  height = 1920,
  withBar = true,
  flags = [],
  cutAtSeconds,
  hide = () => false,
  estimated = false,
}: TLifter = {}): TTrack => {
  // Half a second of standing before and after the set.
  const lead = 0.5;
  const setSeconds = reps * (repSeconds + pauseSeconds);
  const totalSeconds = cutAtSeconds ?? lead * 2 + setSeconds;
  const count = Math.round(totalSeconds * SAMPLE_FPS);
  const q: TPointQuality = estimated ? 'estimated' : 'measured';

  const frames: TTrackFrame[] = Array.from({ length: count }, (_, index) => {
    const t = index / SAMPLE_FPS;
    const inSet = t >= lead && t < lead + setSeconds;
    const s = inSet ? depthAt(t - lead, repSeconds, pauseSeconds) : 0;

    const angle = (lerp(STANDING_ANGLE, bottomBackAngle, s) * Math.PI) / 180;
    const knee = { x: lerp(KNEE.x - 40, TOE.x + kneePastToe, s), y: KNEE.y };
    const hipY = lerp(KNEE.y - 300, KNEE.y + bottomHipBelowKnee, s);
    // Hips go back so the shoulders, and the bar on them, stay over midfoot.
    const shoulderX = MIDFOOT_X + barShift * s;
    const hip = { x: shoulderX - TORSO * Math.cos(angle), y: hipY };
    const shoulder = { x: shoulderX, y: hipY - TORSO * Math.sin(angle) };
    const heel = { x: HEEL.x, y: HEEL.y - heelLift * s };

    const raw = {
      ear: { x: shoulder.x + 20, y: shoulder.y - 90 },
      shoulder,
      wrist: { x: shoulder.x - 30, y: shoulder.y + 10 },
      hip,
      knee,
      ankle: { x: 500, y: 1500 },
      heel,
      toe: TOE,
    };
    const points = Object.fromEntries(
      Object.entries(raw).map(([name, p]) => [
        name,
        hide(index, name) ? null : { x: p.x / width, y: p.y / height, q },
      ]),
    ) as TTrackFrame['points'];

    const bar =
      withBar && !hide(index, 'bar')
        ? { x: shoulder.x / width, y: (shoulder.y - 15) / height, q }
        : null;
    return { t, points, bar };
  });

  return {
    video: { width, height, durationS: totalSeconds, sampleFps: SAMPLE_FPS },
    side: 'right',
    barSeed: withBar ? 'tap' : 'none',
    flags: withBar ? flags : [...new Set<TQualityFlag>([...flags, 'bar_not_tracked'])],
    frames,
  };
};
