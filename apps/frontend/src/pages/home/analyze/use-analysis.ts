import type { TAssessmentResponse, TTrack } from '@sfc/shared';
import { useCallback, useEffect, useRef, useState } from 'react';

import { ApiError } from '@/lib/api';
import { logger } from '@/lib/logger';
import { postAssessment } from '@/service/api/assessments.api';
import type { TAnalysisProgress } from '@/vision/analyze-video';
import { probeVideo } from '@/vision/intake/probe-video';
import { VideoCheckError } from '@/vision/intake/video-check-error';
import { TrackingError } from '@/vision/tracking-error';
import type { TNormalizedPoint, TVideoInfo } from '@/vision/types';

import { describeTrackingFailure, type TTrackingFailure } from './tracking-failure';

export type TClip = { file: File; url: string; info: TVideoInfo };

export type TAnalysisState =
  | { step: 'pick'; error?: string }
  | { step: 'checking' }
  | { step: 'tap'; clip: TClip }
  | { step: 'tracking'; clip: TClip; progress: TAnalysisProgress }
  | {
      step: 'track_failed';
      clip: TClip;
      barSeed: TNormalizedPoint | null;
      failure: TTrackingFailure;
    }
  | { step: 'assessing'; clip: TClip; track: TTrack }
  | { step: 'report'; clip: TClip; track: TTrack; result: TAssessmentResponse }
  | { step: 'assess_failed'; clip: TClip; track: TTrack; error: string };

export type TStep = TAnalysisState['step'];

const UNREADABLE_VIDEO =
  'This video could not be opened in this browser. Try another file, such as an MP4 straight from your phone.';

const pickMessage = (error: unknown): string => {
  if (error instanceof VideoCheckError) return error.message;
  logger.error('Video check failed', error);
  return UNREADABLE_VIDEO;
};

const assessmentMessage = (error: unknown): string => {
  if (error instanceof ApiError) return error.message;
  logger.error('Assessment failed', error);
  return 'The assessment could not be completed. Try again in a moment.';
};

type TAnalysis = {
  state: TAnalysisState;
  pick: (file: File) => Promise<void>;
  track: (clip: TClip, barSeed: TNormalizedPoint | null) => Promise<void>;
  retryTracking: () => Promise<void>;
  retryAssessment: () => Promise<void>;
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
        setState({ step: 'pick', error: pickMessage(error) });
      }
    },
    [release],
  );

  const assessTrack = useCallback(async (clip: TClip, tracked: TTrack, signal: AbortSignal) => {
    setState({ step: 'assessing', clip, track: tracked });
    try {
      const result = await postAssessment(tracked);
      if (!signal.aborted) setState({ step: 'report', clip, track: tracked, result });
    } catch (error) {
      if (!signal.aborted) {
        setState({ step: 'assess_failed', clip, track: tracked, error: assessmentMessage(error) });
      }
    }
  }, []);

  const track = useCallback(
    async (clip: TClip, barSeed: TNormalizedPoint | null) => {
      const controller = new AbortController();
      abortRef.current = controller;
      const onProgress = (progress: TAnalysisProgress): void => {
        if (!controller.signal.aborted) setState({ step: 'tracking', clip, progress });
      };

      let tracked: TTrack;
      try {
        // MediaPipe is large, so it only loads once someone actually analyses a video. A page
        // left open across a deploy asks for files that no longer exist; that is a load problem.
        const { analyzeVideo } = await import('@/vision/analyze-video').catch((error: unknown) => {
          throw new TrackingError('load', { cause: error });
        });
        tracked = await analyzeVideo({
          url: clip.url,
          info: clip.info,
          barSeed,
          onProgress,
          signal: controller.signal,
        });
      } catch (error) {
        if (controller.signal.aborted) return;
        // A problem with the video itself means picking another one; anything else keeps the
        // clip and the tap so it can be retried.
        if (error instanceof VideoCheckError) {
          setState({ step: 'pick', error: error.message });
        } else {
          setState({
            step: 'track_failed',
            clip,
            barSeed,
            failure: describeTrackingFailure(error),
          });
        }
        return;
      }
      if (!controller.signal.aborted) await assessTrack(clip, tracked, controller.signal);
    },
    [assessTrack],
  );

  const retryTracking = useCallback(async () => {
    if (state.step !== 'track_failed') return;
    await track(state.clip, state.barSeed);
  }, [track, state]);

  // Tracking is the slow part, so a failed assessment is retried without tracking again.
  const retryAssessment = useCallback(async () => {
    if (state.step !== 'assess_failed') return;
    const controller = new AbortController();
    abortRef.current = controller;
    await assessTrack(state.clip, state.track, controller.signal);
  }, [assessTrack, state]);

  const reset = useCallback(() => {
    release();
    setState({ step: 'pick' });
  }, [release]);

  return { state, pick, track, retryTracking, retryAssessment, reset };
};
