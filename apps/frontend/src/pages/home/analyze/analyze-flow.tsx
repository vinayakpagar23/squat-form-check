import type { ReactElement } from 'react';

import { BarTap } from './bar-tap';
import { TrackPreview } from './track-preview';
import { TrackingProgress } from './tracking-progress';
import { UploadPanel } from './upload-panel';
import { useAnalysis } from './use-analysis';

export const AnalyzeFlow = (): ReactElement => {
  const { state, pick, track, reset } = useAnalysis();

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
    case 'done':
      return (
        <TrackPreview
          url={state.clip.url}
          info={state.clip.info}
          track={state.track}
          onReset={reset}
        />
      );
  }
};
