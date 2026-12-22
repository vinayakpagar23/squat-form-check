import type { ReactElement } from 'react';

import { useHealth } from '@/service/hooks/use-health';

export const ServerStatus = (): ReactElement => {
  const { data, isPending, isError } = useHealth();

  const [dotClass, label] = isPending
    ? ['bg-amber-400', 'Connecting to the server…']
    : isError
      ? ['bg-rose-500', 'Server is not reachable right now']
      : ['bg-emerald-500', `Server online · ${data.version}`];

  return (
    <p role="status" className="inline-flex items-center gap-2 text-sm text-slate-600">
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${dotClass}`} />
      {label}
    </p>
  );
};
