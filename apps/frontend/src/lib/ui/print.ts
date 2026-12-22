import { useEffect } from 'react';

// Closed fold-outs print as nothing, so open them all for printing and close them again after.
export const useOpenFoldoutsForPrint = (): void => {
  useEffect(() => {
    let opened: HTMLDetailsElement[] = [];
    const before = (): void => {
      opened = [...document.querySelectorAll<HTMLDetailsElement>('details:not([open])')];
      for (const item of opened) item.open = true;
    };
    const after = (): void => {
      for (const item of opened) item.open = false;
      opened = [];
    };
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, []);
};
