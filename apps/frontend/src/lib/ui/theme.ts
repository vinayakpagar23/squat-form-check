import { useCallback, useEffect, useState } from 'react';

export type TTheme = 'light' | 'dark';

const KEY = 'theme';
const systemQuery = (): MediaQueryList => window.matchMedia('(prefers-color-scheme: dark)');

const readSaved = (): TTheme | null => {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === 'light' || saved === 'dark' ? saved : null;
  } catch {
    return null;
  }
};

const apply = (theme: TTheme): void => {
  document.documentElement.classList.toggle('dark', theme === 'dark');
};

// public/theme.js sets the first value before React loads; this keeps it in step after that.
export const useTheme = (): { theme: TTheme; toggle: () => void } => {
  const [theme, setTheme] = useState<TTheme>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  );

  // Until someone picks a theme here, follow the device as it changes.
  useEffect(() => {
    const query = systemQuery();
    const onChange = (event: MediaQueryListEvent): void => {
      if (readSaved()) return;
      const next = event.matches ? 'dark' : 'light';
      apply(next);
      setTheme(next);
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const toggle = useCallback(() => {
    setTheme((current) => {
      const next = current === 'dark' ? 'light' : 'dark';
      apply(next);
      try {
        localStorage.setItem(KEY, next);
      } catch {
        // Not saved, but the switch still works for this visit.
      }
      return next;
    });
  }, []);

  return { theme, toggle };
};
