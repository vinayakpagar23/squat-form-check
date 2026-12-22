import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ANDROID_APP_URL, detectPlatform } from '@/lib/ui/platform';

import { InstallHint } from './install-hint';

describe('InstallHint', () => {
  it('offers the APK download on Android', () => {
    render(<InstallHint platform="android" installed={false} />);
    expect(screen.getByRole('link', { name: 'Download' })).toHaveAttribute('href', ANDROID_APP_URL);
  });

  it('explains Add to Home Screen on iPhone, with no download', () => {
    render(<InstallHint platform="ios" installed={false} />);
    expect(screen.getByText(/Add to Home Screen/)).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('stays out of the way on computers and inside the installed app', () => {
    const { container, rerender } = render(<InstallHint platform="other" installed={false} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<InstallHint platform="android" installed />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('detectPlatform', () => {
  it('reads Android and iPhone user agents', () => {
    expect(detectPlatform('Mozilla/5.0 (Linux; Android 14; Pixel 8)')).toBe('android');
    expect(detectPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)')).toBe('ios');
    expect(detectPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('other');
  });
});
