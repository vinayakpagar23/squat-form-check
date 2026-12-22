import { logger } from '@/lib/logger';
import { TrackingError } from '@/vision/tracking-error';

export type TTrackingFailure = {
  kind: 'load' | 'unsupported' | 'unexpected';
  title: string;
  message: string;
};

const FAILURES: Record<TTrackingFailure['kind'], Omit<TTrackingFailure, 'kind'>> = {
  load: {
    title: "The tracking engine didn't load",
    message:
      'Part of the app could not be downloaded. Check your internet connection and reload the page. If the site was just updated, a reload also picks up the new version. You will need to choose the video again.',
  },
  unsupported: {
    title: "This browser can't run the tracking",
    message:
      'Tracking needs WebAssembly and canvas support. Use a recent Chrome, Edge or Safari, ideally on a computer.',
  },
  unexpected: {
    title: 'Tracking stopped unexpectedly',
    message:
      'Something went wrong while reading the video. This is usually temporary, so try again. If it keeps happening, try a shorter clip or another browser.',
  },
};

// The real error goes to the log; the person gets advice that matches what went wrong.
export const describeTrackingFailure = (error: unknown): TTrackingFailure => {
  logger.error('Video analysis failed', error);
  const kind = error instanceof TrackingError ? error.problem : 'unexpected';
  return { kind, ...FAILURES[kind] };
};
