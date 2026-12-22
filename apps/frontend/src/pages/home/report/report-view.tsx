import type { TAssessmentResponse, TFinding, TTrack } from '@sfc/shared';
import { type ReactElement, useRef } from 'react';

import type { TVideoInfo } from '@/vision/types';

import { AnnotatedVideo } from './annotated-video';
import { findingAnchor } from './format';
import { HowMade } from './how-made';
import { NotJudged } from './not-judged';
import { RepSection } from './rep-section';
import { ReportSummary } from './report-summary';
import { RuleGrid } from './rule-grid';

type TProps = {
  url: string;
  info: TVideoInfo;
  track: TTrack;
  result: TAssessmentResponse;
  onReset: () => void;
};

export const ReportView = ({ url, info, track, result, onReset }: TProps): ReactElement => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { assessment, feedback, skill } = result;

  const rules = new Map(skill.rules.map((rule) => [rule.id, rule]));
  const written = new Map(feedback.findings.map((item) => [`${item.ruleId}#${item.rep}`, item]));
  const feedbackFor = (finding: TFinding) => written.get(`${finding.ruleId}#${finding.rep}`);
  const ruleFor = (finding: TFinding) => rules.get(finding.ruleId);

  const seek = (seconds: number): void => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    video.currentTime = seconds;
    video.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const showFinding = (finding: TFinding): void => {
    const card = document.getElementById(findingAnchor(finding));
    card?.closest('details')?.setAttribute('open', '');
    card?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    card?.focus({ preventScroll: true });
    if (finding.at) seek(finding.at.t);
  };

  return (
    <div className="flex flex-col gap-10">
      <ReportSummary result={result} />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="lg:sticky lg:top-6 lg:self-start">
          <AnnotatedVideo
            ref={videoRef}
            url={url}
            info={info}
            track={track}
            reps={assessment.reps}
          />
        </div>

        <div className="flex flex-col gap-10">
          {assessment.reps.length > 0 ? (
            <RuleGrid
              skill={skill}
              findings={assessment.findings}
              repCount={assessment.reps.length}
              onShow={showFinding}
            />
          ) : (
            <p className="rounded-lg bg-amber-50 p-4 text-amber-900">
              No complete squat reps were found, so nothing could be judged. Check the filming tips
              and try another video.
            </p>
          )}
          {assessment.reps.map((rep) => (
            <RepSection
              key={rep.rep}
              rep={rep}
              findings={assessment.findings.filter((finding) => finding.rep === rep.rep)}
              feedbackFor={feedbackFor}
              ruleFor={ruleFor}
              onSeek={seek}
            />
          ))}
        </div>
      </div>

      <NotJudged skill={skill} />
      <HowMade result={result} barTapped={track.barSeed === 'tap'} />

      <button
        type="button"
        onClick={onReset}
        className="self-center rounded-lg bg-sky-700 px-5 py-2.5 font-medium text-white"
      >
        Analyse another video
      </button>
    </div>
  );
};
