import type { ReactElement } from 'react';

type TProps = { error?: string; onRetry?: () => void; onReset: () => void };

export const Assessing = ({ error, onRetry, onReset }: TProps): ReactElement => (
  <section className="flex flex-col items-center gap-4 py-10 text-center">
    <h2 className="text-xl font-semibold text-slate-900">
      {error ? 'Checking against the document failed' : 'Checking each rep against the document'}
    </h2>
    {error ? (
      <>
        <p role="alert" className="max-w-md rounded-lg bg-red-50 p-4 text-sm text-red-800">
          {error}
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onRetry}
            className="rounded-lg bg-sky-700 px-5 py-2.5 font-medium text-white"
          >
            Try again
          </button>
          <button type="button" onClick={onReset} className="px-3 text-slate-500 underline">
            Start over
          </button>
        </div>
      </>
    ) : (
      <>
        <p className="text-sm text-slate-600" aria-live="polite">
          Finding reps, measuring each one and writing your feedback…
        </p>
        <progress className="h-2 w-full max-w-md" aria-label="Checking progress" />
      </>
    )}
  </section>
);
