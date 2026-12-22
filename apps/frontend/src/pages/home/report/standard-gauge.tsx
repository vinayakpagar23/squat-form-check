import type { TVerdict } from '@sfc/shared';
import type { ReactElement } from 'react';

import type { TGauge } from './measure-view';

const MARKER: Record<TVerdict, string> = {
  meets: 'bg-emerald-600',
  does_not_meet: 'bg-rose-600',
  cannot_assess: 'bg-faint',
};

const ZONE: Record<'ok' | 'unsure', string> = {
  ok: 'bg-ok-zone',
  unsure: 'bg-warn-zone',
};

type TProps = { gauge: TGauge; verdict: TVerdict; description: string };

// Where the lifter landed against the standard: green is the allowed range, amber too close
// to call.
export const StandardGauge = ({ gauge, verdict, description }: TProps): ReactElement => {
  const span = gauge.max - gauge.min || 1;
  const at = (value: number): number =>
    Math.min(100, Math.max(0, ((value - gauge.min) / span) * 100));

  return (
    <div role="img" aria-label={description} className="flex flex-col gap-1" data-reveal>
      <div className="relative h-2.5 rounded-full bg-track">
        {gauge.zones.map((zone) => (
          <span
            key={`${zone.kind}-${zone.from}`}
            className={`absolute inset-y-0 rounded-full ${ZONE[zone.kind]}`}
            style={{ left: `${at(zone.from)}%`, width: `${at(zone.to) - at(zone.from)}%` }}
          />
        ))}
        <span
          className={`gauge-marker absolute top-1/2 size-4 -translate-1/2 rounded-full border-2 border-surface shadow ${MARKER[verdict]}`}
          style={{ left: `${at(gauge.value)}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-faint">
        <span>{gauge.lowLabel}</span>
        <span>{gauge.highLabel}</span>
      </div>
    </div>
  );
};
