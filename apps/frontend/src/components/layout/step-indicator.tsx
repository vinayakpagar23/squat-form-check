import type { ReactElement } from 'react';

type TProps = { steps: readonly string[]; current: number };

const CheckIcon = (): ReactElement => (
  <svg viewBox="0 0 16 16" className="size-3" aria-hidden="true">
    <path
      d="M3.5 8.5 6.5 11.5 12.5 4.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Where the user is in the flow. Full list on wider screens; on phones a short "Step 2 of 4"
// line, with a thin bar under the header doing the same job visually.
export const StepIndicator = ({ steps, current }: TProps): ReactElement => {
  const label = steps[current] ?? '';
  return (
    <nav aria-label="Progress" className="min-w-0">
      <ol className="hidden items-center gap-2 text-sm md:flex">
        {steps.map((step, index) => {
          const state = index < current ? 'done' : index === current ? 'current' : 'next';
          return (
            <li key={step} className="flex items-center gap-2">
              {index > 0 ? (
                <span
                  aria-hidden="true"
                  className={`h-px w-6 transition-colors duration-300 ${index <= current ? 'bg-accent' : 'bg-line-strong'}`}
                />
              ) : null}
              <span
                aria-current={state === 'current' ? 'step' : undefined}
                className={`flex items-center gap-1.5 whitespace-nowrap transition-colors duration-300 ${
                  state === 'next'
                    ? 'text-faint'
                    : state === 'current'
                      ? 'font-medium text-ink'
                      : 'text-muted'
                }`}
              >
                <span
                  className={`grid size-5 place-items-center rounded-full text-[0.7rem] font-semibold transition-colors duration-300 ${
                    state === 'done'
                      ? 'bg-accent text-surface'
                      : state === 'current'
                        ? 'bg-sky-700 text-white ring-4 ring-sky-500/20'
                        : 'border border-line-strong text-faint'
                  }`}
                >
                  {state === 'done' ? <CheckIcon /> : index + 1}
                </span>
                {step}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="truncate text-sm md:hidden">
        <span className="text-faint">
          Step {current + 1} of {steps.length} ·{' '}
        </span>
        <span aria-current="step" className="font-medium text-ink">
          {label}
        </span>
      </p>
    </nav>
  );
};
