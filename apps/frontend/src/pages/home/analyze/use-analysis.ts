import type { TTrack } from '@sfc/shared';
import { useCallback, useEffect, useRef, useState } from 'react';

import { logger } from '@/lib/logger';
import type { TAnalysisProgress } from '@/vision/analyze-video';
import { probeVideo } from '@/vision/intake/probe-video';
import { VideoCheckError } from '@/vision/intake/video-check-error';
import type { TNormalizedPoint, TVideoInfo } from '@/vision/types';

type TClip = { file: File; url: string; info: TVideoInfo };

export type TAnalysisState =
  | { step: 'pick'; error?: string }
  | { step: 'checking' }
  | { step: 'tap'; clip: TClip }
  | { step: 'tracking'; clip: TClip; progress: TAnalysisProgress }
  | { step: 'done'; clip: TClip; track: TTrack };

const TRACKING_FAILED =
  'Tracking failed in this browser. Try again, or use a recent Chrome, Edge or Safari on a computer.';

const messageFor = (error: unknown): string => {
  if (error instanceof VideoCheckError) return error.message;
  logger.error('Video analysis failed', error);
  return TRACKING_FAILED;
};

type TAnalysis = {
  state: TAnalysisState;
  pick: (file: File) => Promise<void>;
  track: (clip: TClip, barSeed: TNormalizedPoint | null) => Promise<void>;
  reset: () => void;
};

export const useAnalysis = (): TAnalysis => {
  const [state, setState] = useState<TAnalysisState>({ step: 'pick' });
  const urlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const release = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
  }, []);

  useEffect(() => release, [release]);

  const pick = useCallback(
    async (file: File) => {
      release();
      const url = URL.createObjectURL(file);
      urlRef.current = url;
      setState({ step: 'checking' });
      try {
        const info = await probeVideo(file, url);
        setState({ step: 'tap', clip: { file, url, info } });
      } catch (error) {
        release();
        setState({ step: 'pick', error: messageFor(error) });
      }
    },
    [release],
  );

  const track = useCallback(async (clip: TClip, barSeed: TNormalizedPoint | null) => {
    const controller = new AbortController();
    abortRef.current = controller;
    const onProgress = (progress: TAnalysisProgress): void => {
      if (!controller.signal.aborted) setState({ step: 'tracking', clip, progress });
    };

    try {
      // MediaPipe is large, so it only loads once someone actually analyses a video.
      const { analyzeVideo } = await import('@/vision/analyze-video');
      const result = await analyzeVideo({
        url: clip.url,
        info: clip.info,
        barSeed,
        onProgress,
        signal: controller.signal,
      });
      if (!controller.signal.aborted) setState({ step: 'done', clip, track: result });
    } catch (error) {
      if (controller.signal.aborted) return;
      setState({ step: 'pick', error: messageFor(error) });
    }
  }, []);

  const reset = useCallback(() => {
    release();
    setState({ step: 'pick' });
  }, [release]);

  return { state, pick, track, reset };
};
