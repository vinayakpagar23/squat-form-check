import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AppShell } from './app-shell';

describe('AppShell', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    );
  });

  it('switches between light and dark from the header', () => {
    render(<AppShell screenKey="pick">content</AppShell>);

    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }));

    expect(document.documentElement).toHaveClass('dark');
    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument();
  });

  it('offers a new video only when there is something to leave', () => {
    const onNewVideo = vi.fn();
    const { rerender } = render(<AppShell screenKey="pick">content</AppShell>);
    expect(screen.queryByRole('button', { name: 'New video' })).not.toBeInTheDocument();

    rerender(
      <AppShell screenKey="report" onNewVideo={onNewVideo}>
        content
      </AppShell>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'New video' }));
    expect(onNewVideo).toHaveBeenCalledOnce();
  });

  it('shows progress only when given, so the landing screen stays clean', () => {
    const { rerender } = render(<AppShell screenKey="pick">content</AppShell>);
    expect(screen.queryByRole('navigation', { name: 'Progress' })).not.toBeInTheDocument();

    rerender(
      <AppShell screenKey="report" progress={{ steps: ['Upload', 'Report'], current: 1 }}>
        content
      </AppShell>,
    );
    expect(screen.getByRole('navigation', { name: 'Progress' })).toBeInTheDocument();
  });
});
