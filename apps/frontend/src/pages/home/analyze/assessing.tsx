import type { ReactElement } from 'react';

import { BUTTON } from '@/lib/ui/styles';

type TProps = { error?: string; onRetry?: () => void; onReset: () => void };

export const Assessing = ({ error, onRetry, onReset }: TProps): ReactElement => (
  <section className="flex flex-col items-center gap-4 py-10 text-center">
    <h1 className="text-2xl font-semibold text-ink">
      {error ? 'Checking against the document failed' : 'Checking each rep against the document'}
    </h1>
    {error ? (
      <>
        <p role="alert" className="max-w-md rounded-lg bg-bad p-4 text-sm text-bad-ink">
          {error}
        </p>
        <div className="flex gap-3">
          <button type="button" onClick={onRetry} className={BUTTON.primary}>
            Try again
          </button>
          <button type="button" onClick={onReset} className={BUTTON.quiet}>
            Start over
          </button>
        </div>
      </>
    ) : (
      <>
        <p className="text-sm text-muted" aria-live="polite">
          Finding reps, measuring each one and writing your feedback…
        </p>
        <progress className="h-2 w-full max-w-md" aria-label="Checking progress" />
      </>
    )}
  </section>
);
