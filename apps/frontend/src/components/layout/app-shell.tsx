import type { ReactElement, ReactNode } from 'react';

import { PlusIcon } from '@/lib/ui/icons';
import { BUTTON } from '@/lib/ui/styles';
import { useScrolled } from '@/lib/ui/use-scrolled';

import { AndroidDownload } from './android-download';
import { StepIndicator } from './step-indicator';
import { ThemeToggle } from './theme-toggle';

type TProps = {
  // Changing it replays the enter animation, so each new screen fades in.
  screenKey: string;
  onNewVideo?: () => void;
  progress?: { steps: readonly string[]; current: number };
  // A soft light behind the top of the page, for the landing screen only.
  glow?: boolean;
  children: ReactNode;
};

export const AppShell = ({
  screenKey,
  onNewVideo,
  progress,
  glow = false,
  children,
}: TProps): ReactElement => {
  // Clear at the top so the page shows through; solid with a shadow once content slides under.
  const scrolled = useScrolled();

  return (
    <div className="relative isolate min-h-dvh">
      {glow ? (
        <div
          aria-hidden="true"
          className="hero-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem] print:hidden"
        />
      ) : null}
      <header
        className={`sticky top-0 z-30 border-b transition-[background-color,box-shadow,border-color] duration-200 print:hidden ${
          scrolled
            ? 'border-line bg-surface/85 shadow-md shadow-slate-900/5 backdrop-blur dark:shadow-black/40'
            : 'border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-5">
          <span className="flex shrink-0 items-center gap-2 font-semibold text-ink">
            <img src="/favicon.svg" alt="" className="size-6" />
            <span className={progress ? 'hidden sm:inline' : undefined}>Squat Form Check</span>
          </span>
          {progress ? <StepIndicator steps={progress.steps} current={progress.current} /> : null}
          <div className="flex shrink-0 items-center gap-1.5">
            <AndroidDownload />
            <ThemeToggle />
            {onNewVideo ? (
              <button type="button" onClick={onNewVideo} className={BUTTON.secondarySmall}>
                <PlusIcon />
                <span className="sr-only sm:not-sr-only">New video</span>
              </button>
            ) : null}
          </div>
        </div>
        {progress ? (
          <div className="h-0.5 bg-transparent md:hidden" aria-hidden="true">
            <div
              className="h-full bg-accent transition-[width] duration-500 ease-out"
              style={{ width: `${((progress.current + 1) / progress.steps.length) * 100}%` }}
            />
          </div>
        ) : null}
      </header>
      <main
        key={screenKey}
        className="mx-auto flex max-w-6xl animate-enter flex-col gap-10 px-5 py-10 sm:py-14 print:py-0"
      >
        {children}
      </main>
    </div>
  );
};
