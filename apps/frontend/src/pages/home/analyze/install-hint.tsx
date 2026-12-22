import type { ReactElement } from 'react';

import { ANDROID_APP_URL, detectPlatform, isInstalled, type TPlatform } from '@/lib/ui/platform';
import { BUTTON } from '@/lib/ui/styles';

type TProps = { platform?: TPlatform; installed?: boolean };

// Phones only, and not once the app is already installed.
export const InstallHint = ({
  platform = detectPlatform(),
  installed = isInstalled(),
}: TProps): ReactElement | null => {
  if (installed || platform === 'other') return null;

  return (
    <aside
      aria-label="Use it as an app"
      className="flex max-w-3xl flex-col gap-2 rounded-xl border border-line bg-surface p-4 text-sm sm:flex-row sm:items-center sm:justify-between"
    >
      {platform === 'android' ? (
        <>
          <p className="text-ink-2">
            <span className="font-medium text-ink">Android app.</span> It isn't from the Play Store,
            so your phone asks you to allow installs from Chrome. That's expected.
          </p>
          <a href={ANDROID_APP_URL} download className={`${BUTTON.secondarySmall} shrink-0`}>
            Download
          </a>
        </>
      ) : (
        <p className="text-ink-2">
          <span className="font-medium text-ink">Use it as an app.</span> In Safari, tap Share, then{' '}
          <span className="font-medium text-ink">Add to Home Screen</span>.
        </p>
      )}
    </aside>
  );
};
