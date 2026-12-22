import type { TCheck, TMetric } from '@sfc/squat-skill';

import type { TMetricContext, TResult } from './context';

export type TCheckOf<M extends TMetric> = (
  check: Extract<TCheck, { metric: M }>,
  ctx: TMetricContext,
) => TResult;
