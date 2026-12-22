import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { TrackingError } from '@/vision/tracking-error';

import { TrackingFailed } from './tracking-failed';
import { describeTrackingFailure } from './tracking-failure';

const show = (error: unknown) => {
  const handlers = { onRetry: vi.fn(), onReset: vi.fn(), onReload: vi.fn() };
  render(<TrackingFailed failure={describeTrackingFailure(error)} {...handlers} />);
  return handlers;
};

describe('TrackingFailed', () => {
  it('asks for a reload when part of the app did not download', () => {
    const { onReload } = show(new TrackingError('load'));
    expect(
      screen.getByRole('heading', { name: "The tracking engine didn't load" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reload page' }));
    expect(onReload).toHaveBeenCalledOnce();
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
  });

  it('only blames the browser when the browser really cannot run it', () => {
    show(new TrackingError('unsupported'));
    expect(screen.getByRole('alert')).toHaveTextContent(/recent Chrome, Edge or Safari/);
    expect(screen.queryByRole('button', { name: 'Reload page' })).not.toBeInTheDocument();
  });

  it('offers a retry for anything else, without browser advice', () => {
    const { onRetry } = show(new Error('decoder hiccup'));
    expect(
      screen.getByRole('heading', { name: 'Tracking stopped unexpectedly' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('alert')).not.toHaveTextContent(/Chrome/);
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
