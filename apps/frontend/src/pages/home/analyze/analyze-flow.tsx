import type { ReactElement } from 'react';

import { ReportView } from '../report/report-view';
import { Assessing } from './assessing';
import { BarTap } from './bar-tap';
import { TrackingProgress } from './tracking-progress';
import { UploadPanel } from './upload-panel';
import { useAnalysis } from './use-analysis';

export const AnalyzeFlow = (): ReactElement => {
  const { state, pick, track, retryAssessment, reset } = useAnalysis();

  switch (state.step) {
    case 'pick':
    case 'checking':
      return (
        <UploadPanel
          busy={state.step === 'checking'}
          error={state.step === 'pick' ? state.error : undefined}
          onPick={(file) => void pick(file)}
        />
      );
    case 'tap':
      return (
        <BarTap
          url={state.clip.url}
          info={state.clip.info}
          onConfirm={(seed) => void track(state.clip, seed)}
          onCancel={reset}
        />
      );
    case 'tracking':
      return <TrackingProgress progress={state.progress} onCancel={reset} />;
    case 'assessing':
      return <Assessing onReset={reset} />;
    case 'assess_failed':
      return (
        <Assessing error={state.error} onRetry={() => void retryAssessment()} onReset={reset} />
      );
    case 'report':
      return (
        <ReportView
          url={state.clip.url}
          info={state.clip.info}
          track={state.track}
          result={state.result}
          onReset={reset}
        />
      );
  }
};
