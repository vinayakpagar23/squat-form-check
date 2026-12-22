import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ANDROID_APP_URL } from '@/lib/ui/platform';

import { AndroidDownload } from './android-download';

describe('AndroidDownload', () => {
  it('links to the APK on Android', () => {
    render(<AndroidDownload platform="android" installed={false} />);
    expect(screen.getByRole('link', { name: 'Download the Android app' })).toHaveAttribute(
      'href',
      ANDROID_APP_URL,
    );
  });

  it('is hidden on iPhone, computers and inside the installed app', () => {
    const { container, rerender } = render(<AndroidDownload platform="ios" installed={false} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<AndroidDownload platform="other" installed={false} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<AndroidDownload platform="android" installed />);
    expect(container).toBeEmptyDOMElement();
  });
});
