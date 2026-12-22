import { type ReactElement, type ReactNode, useEffect } from 'react';

import { AppShell } from '@/components/layout/app-shell';

import { ReportView } from '../report/report-view';
import { Assessing } from './assessing';
import { BarTap } from './bar-tap';
import { Intro } from './intro';
import { TrackingFailed } from './tracking-failed';
import { TrackingProgress } from './tracking-progress';
import { UploadPanel } from './upload-panel';
import { type TStep, useAnalysis } from './use-analysis';

const TITLES: Record<TStep, string> = {
  pick: 'Squat Form Check: rep-by-rep feedback on your squat',
  checking: 'Checking your video · Squat Form Check',
  tap: 'Mark the bar · Squat Form Check',
  tracking: 'Tracking your reps · Squat Form Check',
  track_failed: 'Tracking stopped · Squat Form Check',
  assessing: 'Checking each rep · Squat Form Check',
  assess_failed: 'Something went wrong · Squat Form Check',
  report: 'Your squat report · Squat Form Check',
};

const STEPS = ['Upload', 'Mark bar', 'Analyse', 'Report'] as const;

const STEP_INDEX: Record<TStep, number> = {
  pick: 0,
  checking: 0,
  tap: 1,
  tracking: 2,
  track_failed: 2,
  assessing: 2,
  assess_failed: 2,
  report: 3,
};

// Checking is the upload screen in a busy state, so it shares the upload screen's key and does
// not replay the enter animation. The landing screen has its own how-it-works steps, so the
// header only shows progress once a video is in.
const Shell = ({
  step,
  onReset,
  children,
}: {
  step: TStep;
  onReset?: () => void;
  children: ReactNode;
}): ReactElement => (
  <AppShell
    screenKey={step === 'checking' ? 'pick' : step}
    onNewVideo={onReset}
    glow={STEP_INDEX[step] === 0}
    progress={STEP_INDEX[step] > 0 ? { steps: STEPS, current: STEP_INDEX[step] } : undefined}
  >
    {children}
  </AppShell>
);

export const AnalyzeFlow = (): ReactElement => {
  const { state, pick, track, retryTracking, retryAssessment, reset } = useAnalysis();

  // Each step replaces the last, so start it at the top of the page.
  useEffect(() => {
    window.scrollTo({ top: 0 });
    document.title = TITLES[state.step];
  }, [state.step]);

  switch (state.step) {
    case 'pick':
    case 'checking':
      return (
        <Shell step={state.step}>
          <Intro>
            <UploadPanel
              busy={state.step === 'checking'}
              error={state.step === 'pick' ? state.error : undefined}
              onPick={(file) => void pick(file)}
            />
          </Intro>
        </Shell>
      );
    case 'tap':
      return (
        <Shell step={state.step} onReset={reset}>
          <BarTap
            url={state.clip.url}
            info={state.clip.info}
            onConfirm={(seed) => void track(state.clip, seed)}
            onCancel={reset}
          />
        </Shell>
      );
    case 'tracking':
      return (
        <Shell step={state.step} onReset={reset}>
          <TrackingProgress progress={state.progress} onCancel={reset} />
        </Shell>
      );
    case 'track_failed':
      return (
        <Shell step={state.step} onReset={reset}>
          <TrackingFailed
            failure={state.failure}
            onRetry={() => void retryTracking()}
            onReset={reset}
          />
        </Shell>
      );
    case 'assessing':
      return (
        <Shell step={state.step} onReset={reset}>
          <Assessing onReset={reset} />
        </Shell>
      );
    case 'assess_failed':
      return (
        <Shell step={state.step} onReset={reset}>
          <Assessing error={state.error} onRetry={() => void retryAssessment()} onReset={reset} />
        </Shell>
      );
    case 'report':
      return (
        <Shell step={state.step} onReset={reset}>
          <ReportView
            url={state.clip.url}
            info={state.clip.info}
            track={state.track}
            result={state.result}
            onReset={reset}
          />
        </Shell>
      );
  }
};
