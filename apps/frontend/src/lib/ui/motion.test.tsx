import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { flash, stagger, useReveal } from './motion';

const Revealing = (): React.ReactElement => {
  useReveal();
  return <p data-reveal>hello</p>;
};

describe('motion helpers', () => {
  afterEach(() => document.documentElement.classList.remove('reveal-ready'));

  it('spaces staggered items by the step', () => {
    expect(stagger(3)).toEqual({ '--d': '240ms' });
    expect(stagger(2, 40)).toEqual({ '--d': '80ms' });
  });

  it('restarts the highlight each time', () => {
    const element = document.createElement('div');
    flash(element);
    flash(element);
    expect(element.classList.contains('animate-flash')).toBe(true);
  });

  it('marks an element as seen once it scrolls into view, then stops watching it', () => {
    let report: IntersectionObserverCallback = () => {};
    const unobserve = vi.fn();
    vi.stubGlobal(
      'IntersectionObserver',
      vi.fn(function (this: unknown, callback: IntersectionObserverCallback) {
        report = callback;
        return { observe: vi.fn(), unobserve, disconnect: vi.fn() };
      }),
    );
    const { getByText } = render(<Revealing />);
    const element = getByText('hello');
    expect(document.documentElement).toHaveClass('reveal-ready');
    expect(element).not.toHaveAttribute('data-seen');

    report(
      [{ isIntersecting: true, target: element } as unknown as IntersectionObserverEntry],
      {} as IntersectionObserver,
    );

    expect(element).toHaveAttribute('data-seen');
    expect(unobserve).toHaveBeenCalledWith(element);
  });

  it('leaves everything visible where the browser cannot watch scrolling', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    Reflect.deleteProperty(window, 'IntersectionObserver');
    render(<Revealing />);
    expect(document.documentElement).not.toHaveClass('reveal-ready');
  });
});
