import type { ReactElement } from 'react';

import { MoonIcon, SunIcon } from '@/lib/ui/icons';
import { BUTTON } from '@/lib/ui/styles';
import { useTheme } from '@/lib/ui/theme';

export const ThemeToggle = (): ReactElement => {
  const { theme, toggle } = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      onClick={toggle}
      className={BUTTON.icon}
      aria-label={`Switch to ${next} mode`}
    >
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </button>
  );
};
