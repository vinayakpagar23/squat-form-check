import type { ReactElement } from 'react';

import { BUTTON } from '@/lib/ui/styles';

import type { TTrackingFailure } from './tracking-failure';

type TProps = {
  failure: TTrackingFailure;
  onRetry: () => void;
  onReset: () => void;
  onReload?: () => void;
};

export const TrackingFailed = ({
  failure,
  onRetry,
  onReset,
  onReload = () => window.location.reload(),
}: TProps): ReactElement => (
  <section className="flex flex-col items-center gap-4 py-10 text-center">
    <h1 className="text-2xl font-semibold text-ink">{failure.title}</h1>
    <p role="alert" className="max-w-lg rounded-lg bg-bad p-4 text-sm text-bad-ink">
      {failure.message}
    </p>
    <div className="flex flex-wrap justify-center gap-3">
      {failure.kind === 'load' ? (
        <button type="button" onClick={onReload} className={BUTTON.primary}>
          Reload page
        </button>
      ) : null}
      {failure.kind === 'unexpected' ? (
        <button type="button" onClick={onRetry} className={BUTTON.primary}>
          Try again
        </button>
      ) : null}
      <button type="button" onClick={onReset} className={BUTTON.secondary}>
        Choose another video
      </button>
    </div>
  </section>
);
