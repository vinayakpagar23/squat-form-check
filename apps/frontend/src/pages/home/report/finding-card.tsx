import type { TFinding, TFindingFeedback } from '@sfc/shared';
import { describeLimit, type TRule } from '@sfc/squat-skill/public';
import type { ReactElement } from 'react';

import { citeRule, findingAnchor, formatMeasurement, formatTime } from './format';
import { VerdictBadge } from './verdict-badge';

type TProps = {
  finding: TFinding;
  feedback: TFindingFeedback | undefined;
  rule: TRule | undefined;
  onSeek: (seconds: number) => void;
};

export const FindingCard = ({ finding, feedback, rule, onSeek }: TProps): ReactElement => (
  <article
    id={findingAnchor(finding)}
    tabIndex={-1}
    className="flex scroll-mt-6 flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 focus:ring-2 focus:ring-sky-500 focus:outline-none"
  >
    <header className="flex flex-wrap items-start justify-between gap-2">
      <h4 className="font-semibold text-slate-900">{rule?.title ?? finding.ruleId}</h4>
      <VerdictBadge verdict={finding.verdict} />
    </header>

    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
      {finding.at ? (
        <>
          <dt className="text-slate-500">When</dt>
          <dd>
            <button
              type="button"
              onClick={() => finding.at && onSeek(finding.at.t)}
              className="font-medium text-sky-700 underline underline-offset-2"
            >
              {formatTime(finding.at.t)} · frame {finding.at.frame}
            </button>
          </dd>
        </>
      ) : null}
      {finding.measurement ? (
        <>
          <dt className="text-slate-500">Measured</dt>
          <dd className="text-slate-800">
            {formatMeasurement(finding.measurement)}
            <span className="text-slate-500"> · {finding.measurement.label}</span>
            {finding.evidence === 'estimated' ? (
              <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-900">
                partly estimated
              </span>
            ) : null}
          </dd>
        </>
      ) : null}
      {rule?.check ? (
        <>
          <dt className="text-slate-500">Standard</dt>
          <dd className="text-slate-800">{describeLimit(rule.check)}</dd>
        </>
      ) : null}
    </dl>

    {feedback ? (
      <div className="flex flex-col gap-2 text-sm leading-relaxed">
        <p className="text-slate-800">{feedback.explanation}</p>
        <p className="rounded-lg bg-sky-50 p-3 text-sky-950">
          <span className="font-semibold">What to do: </span>
          {feedback.action}
        </p>
      </div>
    ) : (
      <p className="text-sm text-slate-800">{finding.reason}</p>
    )}

    {rule ? (
      <footer className="text-xs text-slate-500">
        {citeRule(rule)}
        {rule.sideView.status === 'partial'
          ? ` · Only partly visible from the side: ${rule.sideView.reason}`
          : ''}
      </footer>
    ) : null}
  </article>
);
