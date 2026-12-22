import type { ReactElement } from 'react';

// Small line icons drawn in the current text colour. Decorative: the button carries the label.
const Icon = ({ d }: { d: string }): ReactElement => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-4.5 shrink-0"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

export const PlusIcon = (): ReactElement => <Icon d="M12 5v14M5 12h14" />;

export const SunIcon = (): ReactElement => (
  <Icon d="M12 3v2M12 19v2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M3 12h2M19 12h2M5.6 18.4 7 17M17 7l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" />
);

export const MoonIcon = (): ReactElement => (
  <Icon d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
);

export const PrintIcon = (): ReactElement => (
  <Icon d="M7 9V3h10v6M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M7 14h10v7H7z" />
);

export const PhoneDownloadIcon = (): ReactElement => (
  <Icon d="M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM12 7v7M9 11l3 3 3-3M11 18h2" />
);
