import { type CSSProperties, useEffect } from 'react';

export const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const scrollBehavior = (): ScrollBehavior => (prefersReducedMotion() ? 'auto' : 'smooth');

// Delay for the nth item of a group, read by both the enter animation and the reveal transition.
export const stagger = (index: number, stepMs = 80): CSSProperties => ({
  '--d': `${index * stepMs}ms`,
});

// Plays the highlight ring on an element. Reading offsetWidth makes the browser apply the
// removal first, so picking the same element twice still restarts the animation.
export const flash = (element: HTMLElement): void => {
  element.classList.remove('animate-flash');
  void element.offsetWidth;
  element.classList.add('animate-flash');
};

// Marks [data-reveal] elements as seen the first time they scroll into view; the CSS does the
// rest. The hidden starting state only applies once the observer is running, so content can
// never get stuck invisible.
export const useReveal = (): void => {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const root = document.documentElement;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-seen', '');
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    for (const element of document.querySelectorAll('[data-reveal]')) observer.observe(element);
    root.classList.add('reveal-ready');
    return () => {
      observer.disconnect();
      root.classList.remove('reveal-ready');
    };
  }, []);
};
