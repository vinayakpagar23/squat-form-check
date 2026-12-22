import { SAMPLE_FPS, trackSchema, type TTrack } from '@sfc/shared';

import { BarTracker } from './bar/bar-tracker';
import { FrameReader } from './frames/frame-reader';
import { loadPoseDetector } from './pose/pose-detector';
import { buildTrack } from './track/build-track';
import type { TNormalizedPoint, TRawBar, TRawFrame, TVideoInfo } from './types';

export type TAnalysisStage = 'loading_model' | 'tracking' | 'finishing';

export type TAnalysisProgress = {
  stage: TAnalysisStage;
  done: number;
  total: number;
};

type TAnalyzeInput = {
  url: string;
  info: TVideoInfo;
  barSeed: TNormalizedPoint | null;
  onProgress: (progress: TAnalysisProgress) => void;
  signal: AbortSignal;
};

export const analyzeVideo = async ({
  url,
  info,
  barSeed,
  onProgress,
  signal,
}: TAnalyzeInput): Promise<TTrack> => {
  onProgress({ stage: 'loading_model', done: 0, total: 1 });
  const [detector, reader] = await Promise.all([loadPoseDetector(), FrameReader.open(url, info)]);

  try {
    const total = Math.max(1, Math.floor(info.durationS * SAMPLE_FPS));
    const frames: TRawFrame[] = [];
    let tracker: BarTracker | null = null;
    detector.startClip();

    for (let index = 0; index < total; index += 1) {
      signal.throwIfAborted();
      const t = index / SAMPLE_FPS;
      await reader.seek(t);

      const pose = detector.detect(reader.video, Math.round(t * 1000));
      let bar: TRawBar | null = null;
      if (barSeed) {
        const gray = reader.grayFrame();
        if (tracker) {
          bar = tracker.step(gray);
        } else {
          // The first frame is where the lifter tapped, so that position is certain.
          tracker = new BarTracker(gray, barSeed);
          bar = { ...barSeed, score: 1 };
        }
      }

      frames.push({ t, pose, bar });
      onProgress({ stage: 'tracking', done: index + 1, total });
    }

    onProgress({ stage: 'finishing', done: total, total });
    return trackSchema.parse(
      buildTrack({ frames, video: info, barSeed: barSeed ? 'tap' : 'none' }),
    );
  } finally {
    reader.close();
  }
};
