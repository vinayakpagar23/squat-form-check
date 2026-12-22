// Why tracking could not run at all, as opposed to a problem with the video itself
// (VideoCheckError). The two need different advice: reload the page, or switch browser.
export type TTrackingProblem = 'load' | 'unsupported';

export class TrackingError extends Error {
  constructor(
    readonly problem: TTrackingProblem,
    options?: ErrorOptions,
  ) {
    super(
      problem === 'load' ? 'Tracking engine failed to load' : 'Browser cannot run tracking',
      options,
    );
    this.name = 'TrackingError';
  }
}

export const canRunTracking = (): boolean => typeof WebAssembly === 'object';
