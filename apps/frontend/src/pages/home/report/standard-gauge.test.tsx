import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { StandardGauge } from './standard-gauge';

describe('StandardGauge', () => {
  it('puts the marker at the measured value, whatever the animation does', () => {
    const { container, getByRole } = render(
      <StandardGauge
        gauge={{
          min: 0,
          max: 2,
          zones: [{ kind: 'ok', from: 0, to: 0.5 }],
          value: 1.5,
          lowLabel: 'Close',
          highLabel: 'Far',
        }}
        verdict="does_not_meet"
        description="Measured 1.5 against a limit of 0.5"
      />,
    );

    expect(getByRole('img', { name: 'Measured 1.5 against a limit of 0.5' })).toBeInTheDocument();
    const marker = container.querySelector<HTMLElement>('.gauge-marker');
    expect(marker?.style.left).toBe('75%');
  });
});
