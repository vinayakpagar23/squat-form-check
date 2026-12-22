import type { ReactElement } from 'react';

import { PhoneDownloadIcon } from '@/lib/ui/icons';
import { ANDROID_APP_URL, detectPlatform, isInstalled, type TPlatform } from '@/lib/ui/platform';
import { BUTTON } from '@/lib/ui/styles';

type TProps = { platform?: TPlatform; installed?: boolean };

// An APK is no use on a computer or an iPhone, so only Android browsers see this.
export const AndroidDownload = ({
  platform = detectPlatform(),
  installed = isInstalled(),
}: TProps): ReactElement | null => {
  if (installed || platform !== 'android') return null;

  return (
    <a
      href={ANDROID_APP_URL}
      download
      className={BUTTON.icon}
      aria-label="Download the Android app"
      title="Download the Android app"
    >
      <PhoneDownloadIcon />
    </a>
  );
};
