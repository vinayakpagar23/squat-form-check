import type { THealthResponse } from '@sfc/shared';
import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query/keys';
import { fetchHealth } from '@/service/api/health.api';

export const useHealth = (): UseQueryResult<THealthResponse> =>
  useQuery({ queryKey: queryKeys.health, queryFn: fetchHealth });
