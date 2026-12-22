import { useEffect, useState } from 'react';

// True once the page has moved off the very top. Passive and state only flips at the edge, so
// scrolling does not re-render on every frame.
export const useScrolled = (threshold = 4): boolean => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = (): void => setScrolled(window.scrollY > threshold);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [threshold]);
  return scrolled;
};
