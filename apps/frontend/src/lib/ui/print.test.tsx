import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useOpenFoldoutsForPrint } from './print';

const Report = (): React.ReactElement => {
  useOpenFoldoutsForPrint();
  return (
    <>
      <details data-testid="closed">
        <summary>Passing checks</summary>
        <p>details</p>
      </details>
      <details data-testid="open" open>
        <summary>Already open</summary>
        <p>details</p>
      </details>
    </>
  );
};

describe('useOpenFoldoutsForPrint', () => {
  it('opens closed fold-outs for printing and restores them after', () => {
    const { getByTestId } = render(<Report />);
    const closed = getByTestId('closed') as HTMLDetailsElement;
    const open = getByTestId('open') as HTMLDetailsElement;

    window.dispatchEvent(new Event('beforeprint'));
    expect(closed.open).toBe(true);

    window.dispatchEvent(new Event('afterprint'));
    expect(closed.open).toBe(false);
    expect(open.open).toBe(true);
  });
});
