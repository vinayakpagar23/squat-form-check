import type { TAssessmentResponse, TFinding, TTrack } from '@sfc/shared';
import { type ReactElement, useRef } from 'react';

import { PrintIcon } from '@/lib/ui/icons';
import { flash, scrollBehavior, stagger, useReveal } from '@/lib/ui/motion';
import { useOpenFoldoutsForPrint } from '@/lib/ui/print';
import { BUTTON } from '@/lib/ui/styles';
import type { TVideoInfo } from '@/vision/types';

import { AnnotatedVideo } from './annotated-video';
import { findingAnchor } from './format';
import { HowMade } from './how-made';
import { NotJudged } from './not-judged';
import { RepSection } from './rep-section';
import { ReportSummary } from './report-summary';
import { RuleGrid } from './rule-grid';
import { WorkOn } from './work-on';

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

  useOpenFoldoutsForPrint();
  useReveal();

  const seek = (seconds: number): void => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    video.currentTime = seconds;
    // The video is pinned on screen in most layouts; only scroll when it is out of view.
    const box = video.getBoundingClientRect();
    if (box.bottom < 0 || box.top > window.innerHeight) {
      video.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
    }
  };

  const showFinding = (finding: TFinding): void => {
    const card = document.getElementById(findingAnchor(finding));
    if (!card) return;
    card.closest('details')?.setAttribute('open', '');
    card.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    card.focus({ preventScroll: true });
    flash(card);
    if (finding.at) seek(finding.at.t);
  };

  return (
    <div className="flex flex-col gap-10">
      {/* The top of the report builds up in reading order; the rest reveals as it scrolls in. */}
      <div className="animate-enter" style={stagger(0)}>
        <ReportSummary result={result} onPrint={() => window.print()} />
      </div>

      <div className="animate-enter" style={stagger(2)}>
        <WorkOn
          skill={skill}
          reps={assessment.reps}
          findings={assessment.findings}
          feedbackFor={feedbackFor}
          onShow={showFinding}
        />
      </div>

      <div
        className="grid animate-enter gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] print:block"
        style={stagger(4)}
      >
        <div className="sticky top-[3.625rem] z-20 -mx-5 bg-canvas/95 px-5 py-2 backdrop-blur lg:top-20 lg:mx-0 lg:self-start lg:bg-transparent lg:p-0 lg:backdrop-blur-none print:hidden">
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
            <p className="rounded-lg bg-warn p-4 text-warn-ink">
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

      <div data-reveal>
        <NotJudged skill={skill} />
      </div>
      <div data-reveal>
        <HowMade result={result} barTapped={track.barSeed === 'tap'} />
      </div>

      <div className="flex flex-wrap justify-center gap-3 print:hidden">
        <button type="button" onClick={onReset} className={BUTTON.primary}>
          Analyse another video
        </button>
        <button type="button" onClick={() => window.print()} className={BUTTON.secondary}>
          <PrintIcon />
          Save report as PDF
        </button>
      </div>
    </div>
  );
};
