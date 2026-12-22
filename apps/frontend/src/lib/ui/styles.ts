// Shared looks for clickable things, so every button gets hover, press and disabled states.
const BASE =
  'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-150 disabled:opacity-40';
const REGULAR = 'px-5 py-2.5';
const SMALL = 'px-3 py-1.5 text-sm';
const OUTLINE =
  'border border-line-strong bg-surface text-ink-2 shadow-xs hover:border-faint hover:bg-sunken hover:text-ink active:bg-sunken';

export const BUTTON = {
  primary: `${BASE} ${REGULAR} bg-sky-700 text-white shadow-sm hover:bg-sky-800 active:bg-sky-900`,
  secondary: `${BASE} ${REGULAR} ${OUTLINE}`,
  secondarySmall: `${BASE} ${SMALL} ${OUTLINE}`,
  icon: `${BASE} size-9 text-muted hover:bg-sunken hover:text-ink`,
  quiet: `${BASE} px-3 py-2 text-muted hover:bg-sunken hover:text-ink`,
  link: 'rounded font-medium text-accent underline decoration-accent-soft underline-offset-2 transition-colors hover:text-accent-strong hover:decoration-accent',
} as const;
