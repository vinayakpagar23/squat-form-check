import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { jsonResponse, renderWithQuery } from '@/test/render';

import { ServerStatus } from './server-status';

describe('ServerStatus', () => {
  it('shows the version when the server answers', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse({ status: 'ok', version: 'abc1234' })),
    );

    renderWithQuery(<ServerStatus />);

    expect(await screen.findByText(/Server online · abc1234/)).toBeInTheDocument();
  });

  it('says so when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    renderWithQuery(<ServerStatus />);

    expect(await screen.findByText(/not reachable/)).toBeInTheDocument();
  });

  it('treats a reply with the wrong shape as an error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ status: 'weird' })));

    renderWithQuery(<ServerStatus />);

    expect(await screen.findByText(/not reachable/)).toBeInTheDocument();
  });
});
