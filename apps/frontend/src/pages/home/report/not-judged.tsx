import type { TPublicSkill } from '@sfc/squat-skill/public';
import type { ReactElement } from 'react';

import { citeRule } from './format';

export const NotJudged = ({ skill }: { skill: TPublicSkill }): ReactElement => {
  const rules = skill.rules.filter((rule) => !rule.check);

  return (
    <section aria-labelledby="not-judged-title" className="flex flex-col gap-3">
      <h3 id="not-judged-title" className="text-lg font-semibold text-slate-900">
        Not judged from a side view
      </h3>
      <p className="text-sm text-slate-600">
        The document covers these too, but a side-on camera can’t show them. Here’s how to check
        them yourself.
      </p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {rules.map((rule) => (
          <li key={rule.id} className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
            <p className="font-medium text-slate-900">{rule.title}</p>
            <p className="mt-1 text-slate-600">{rule.criterion}</p>
            <p className="mt-2 text-slate-800">
              <span className="font-medium">Why not: </span>
              {rule.sideView.reason}
            </p>
            {rule.howToCheck ? (
              <p className="mt-1 text-slate-800">
                <span className="font-medium">Check it: </span>
                {rule.howToCheck}
              </p>
            ) : null}
            <p className="mt-2 text-xs text-slate-500">{citeRule(rule)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
};
