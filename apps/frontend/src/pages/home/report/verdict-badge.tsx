import type { TVerdict } from '@sfc/shared';
import type { ReactElement } from 'react';

import { VERDICT_LABEL, VERDICT_STYLE } from './format';

export const VerdictBadge = ({ verdict }: { verdict: TVerdict }): ReactElement => (
  <span
    className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${VERDICT_STYLE[verdict]}`}
  >
    {VERDICT_LABEL[verdict]}
  </span>
);
