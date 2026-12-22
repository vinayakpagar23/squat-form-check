import 'react';

// Lets components pass CSS custom properties (like --ratio or --d) through `style` without a cast.
declare module 'react' {
  interface CSSProperties {
    [property: `--${string}`]: string | number | undefined;
  }
}
