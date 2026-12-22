import type { TFinding } from '@sfc/shared';
import type { TPublicSkill } from '@sfc/squat-skill/public';
import type { ReactElement } from 'react';

import { stagger } from '@/lib/ui/motion';

import { VERDICT_LABEL, VERDICT_SHORT, VERDICT_STYLE } from './format';

type TProps = {
  skill: TPublicSkill;
  findings: readonly TFinding[];
  repCount: number;
  onShow: (finding: TFinding) => void;
};

// One row per rule, one column per rep: patterns across reps stand out at a glance.
export const RuleGrid = ({ skill, findings, repCount, onShow }: TProps): ReactElement => {
  const reps = Array.from({ length: repCount }, (_, index) => index + 1);
  const judged = skill.rules.filter((rule) => rule.check);
  const lookup = new Map(findings.map((finding) => [`${finding.ruleId}#${finding.rep}`, finding]));

  return (
    <section aria-labelledby="grid-title" className="flex flex-col gap-3">
      <h3 id="grid-title" className="text-lg font-semibold text-ink">
        Every rule, every rep
      </h3>
      <p className="-mt-1 text-sm text-faint print:hidden">
        Click any cell to see the evidence on your video.
      </p>
      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full text-sm">
          <thead className="bg-sunken text-left text-muted">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">
                Rule
              </th>
              {reps.map((rep) => (
                <th key={rep} scope="col" className="px-2 py-2 text-center font-medium">
                  Rep {rep}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {judged.map((rule, index) => (
              <tr
                key={rule.id}
                className="border-t border-line-soft"
                data-reveal
                style={stagger(index, 40)}
              >
                <th scope="row" className="px-3 py-2 text-left font-normal text-ink-2">
                  {rule.title}
                </th>
                {reps.map((rep) => {
                  const finding = lookup.get(`${rule.id}#${rep}`);
                  if (!finding) return <td key={rep} />;
                  return (
                    <td key={rep} className="px-2 py-1.5 text-center">
                      <button
                        type="button"
                        onClick={() => onShow(finding)}
                        aria-label={`${rule.title}, rep ${rep}: ${VERDICT_LABEL[finding.verdict]}. Show details.`}
                        title={VERDICT_LABEL[finding.verdict]}
                        className={`size-8 rounded-md font-semibold ring-1 transition hover:scale-110 hover:shadow-sm hover:brightness-95 ${VERDICT_STYLE[finding.verdict]}`}
                      >
                        {VERDICT_SHORT[finding.verdict]}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
