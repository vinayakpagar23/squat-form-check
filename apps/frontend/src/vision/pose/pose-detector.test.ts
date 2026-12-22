import { beforeEach, describe, expect, it, vi } from 'vitest';

const detectForVideo = vi.fn((_video: unknown, _timestamp: number) => ({ landmarks: [] }));
const close = vi.fn();
const createFromOptions = vi.fn(() => Promise.resolve({ detectForVideo, close }));

vi.mock('@mediapipe/tasks-vision', () => ({
  FilesetResolver: { forVisionTasks: vi.fn(() => Promise.resolve({})) },
  PoseLandmarker: { createFromOptions },
}));

const video = {} as HTMLVideoElement;
const timestamps = (): number[] => detectForVideo.mock.calls.map(([, timestamp]) => timestamp);

describe('loadPoseDetector', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  it('keeps frame times increasing across clips that share the model', async () => {
    const { loadPoseDetector } = await import('./pose-detector');

    const first = await loadPoseDetector();
    first.startClip();
    first.detect(video, 0);
    first.detect(video, 8_800);

    const second = await loadPoseDetector();
    second.startClip();
    second.detect(video, 0);
    second.detect(video, 200);

    const times = timestamps();
    expect(times.every((time, index) => index === 0 || time > (times[index - 1] ?? 0))).toBe(true);
    expect(createFromOptions).toHaveBeenCalledOnce();
  });

  it('never steps back when a cancelled clip overlaps the next one', async () => {
    const { loadPoseDetector } = await import('./pose-detector');
    const old = await loadPoseDetector();
    old.startClip();
    old.detect(video, 5_000);

    const next = await loadPoseDetector();
    next.startClip();
    next.detect(video, 0);
    old.detect(video, 5_200);
    next.detect(video, 200);

    const times = timestamps();
    expect(times.every((time, index) => index === 0 || time > (times[index - 1] ?? 0))).toBe(true);
  });

  it('loads a fresh model after the old one fails, so a retry can work', async () => {
    const { loadPoseDetector } = await import('./pose-detector');
    const broken = await loadPoseDetector();
    detectForVideo.mockImplementationOnce(() => {
      throw new Error('Packet timestamp mismatch');
    });
    expect(() => broken.detect(video, 0)).toThrow('Packet timestamp mismatch');
    expect(close).toHaveBeenCalledOnce();

    await loadPoseDetector();
    expect(createFromOptions).toHaveBeenCalledTimes(2);
  });
});
