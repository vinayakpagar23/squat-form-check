import type { TFinding, TFindingFeedback } from '@sfc/shared';
import { describeLimit, type TRule } from '@sfc/squat-skill/public';
import type { ReactElement } from 'react';

import { BUTTON } from '@/lib/ui/styles';

import { citeRule, findingAnchor, formatMeasurement, formatTime } from './format';
import { gaugeFor, plainResult } from './measure-view';
import { StandardGauge } from './standard-gauge';
import { VerdictBadge } from './verdict-badge';

type TProps = {
  finding: TFinding;
  feedback: TFindingFeedback | undefined;
  rule: TRule | undefined;
  onSeek: (seconds: number) => void;
};

export const FindingCard = ({ finding, feedback, rule, onSeek }: TProps): ReactElement => {
  const check = rule?.check;
  const headline = check ? plainResult(check, finding) : finding.reason;
  const value = finding.measurement?.value;

  return (
    <article
      id={findingAnchor(finding)}
      tabIndex={-1}
      className="flex scroll-mt-[calc(46vh+3.5rem)] flex-col lg:scroll-mt-24 gap-3 rounded-xl border border-line bg-surface p-4 shadow-sm transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 [&:focus]:ring-2 [&:focus]:ring-sky-500"
    >
      <header className="flex flex-wrap items-start justify-between gap-2">
        <h4 className="font-semibold text-ink">{rule?.title ?? finding.ruleId}</h4>
        <VerdictBadge verdict={finding.verdict} />
      </header>

      <p className="text-ink">{headline}</p>

      {check && value !== undefined && finding.verdict !== 'cannot_assess' ? (
        <StandardGauge
          gauge={gaugeFor(check, value)}
          verdict={finding.verdict}
          description={`${headline} Standard: ${describeLimit(check)}`}
        />
      ) : null}

      {feedback ? (
        <div className="flex flex-col gap-2 text-sm leading-relaxed">
          <p className="text-ink-2">{feedback.explanation}</p>
          <p className="rounded-lg bg-info px-3 py-2 text-info-ink">
            <span className="font-semibold">What to do: </span>
            {feedback.action}
          </p>
        </div>
      ) : null}

      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border-t border-line-soft pt-3 text-xs text-muted">
        {finding.at ? (
          <>
            <dt className="text-faint">Evidence</dt>
            <dd>
              <button
                type="button"
                onClick={() => finding.at && onSeek(finding.at.t)}
                className={BUTTON.link}
              >
                ▶ Show at {formatTime(finding.at.t)} (frame {finding.at.frame})
              </button>
            </dd>
          </>
        ) : null}
        {finding.measurement ? (
          <>
            <dt className="text-faint">Measured</dt>
            <dd>
              {formatMeasurement(finding.measurement)} · {finding.measurement.label}
              {finding.evidence === 'estimated' ? (
                <span className="ml-2 rounded bg-warn-strong px-1.5 py-0.5 text-warn-ink">
                  partly estimated points
                </span>
              ) : null}
            </dd>
          </>
        ) : null}
        {check ? (
          <>
            <dt className="text-faint">Standard</dt>
            <dd>{describeLimit(check)}</dd>
          </>
        ) : null}
        {rule ? (
          <>
            <dt className="text-faint">Source</dt>
            <dd>
              {citeRule(rule)}
              {rule.sideView.status === 'partial' ? (
                <span className="block text-faint">
                  Only partly visible from the side: {rule.sideView.reason}
                </span>
              ) : null}
            </dd>
          </>
        ) : null}
      </dl>
    </article>
  );
};
