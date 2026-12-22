import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { StepIndicator } from './step-indicator';

const STEPS = ['Upload', 'Mark bar', 'Analyse', 'Report'];

describe('StepIndicator', () => {
  it('marks the current step for screen readers and shows how far along it is', () => {
    render(<StepIndicator steps={STEPS} current={1} />);
    const nav = screen.getByRole('navigation', { name: 'Progress' });

    const current = within(nav)
      .getAllByText('Mark bar')
      .map((node) => node.closest('[aria-current="step"]'));
    expect(current.every(Boolean)).toBe(true);
    expect(within(nav).getByText(/Step 2 of 4/)).toBeInTheDocument();
  });
});
