import type { ReactElement, ReactNode } from 'react';

import { InstallHint } from './install-hint';

const STEPS = [
  {
    title: 'Film from the side',
    body: 'Phone at hip height, whole body and both bar ends in frame.',
  },
  {
    title: 'We track every rep',
    body: 'Hips, knees, ankles, torso and the bar path, frame by frame, on your device.',
  },
  {
    title: 'Feedback you can check',
    body: 'Each finding points to the rep, the moment on the video and the page of the guide it comes from.',
  },
] as const;

// The upload goes straight under the heading so it is on screen without scrolling, even on
// a phone; how it works comes after.
export const Intro = ({ children }: { children: ReactNode }): ReactElement => (
  <section className="flex flex-col gap-8">
    <div className="flex max-w-3xl flex-col gap-4">
      <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
        Check your squat against the book
      </h1>
      <p className="text-lg text-muted">
        Upload a side-view video of your barbell squats. You get rep-by-rep feedback against a
        coaching reference, with the evidence marked on your own video.
      </p>
    </div>
    {children}
    <InstallHint />
    <h2 className="sr-only">How it works</h2>
    <ol className="grid max-w-3xl gap-4 sm:grid-cols-3">
      {STEPS.map((step, index) => (
        <li key={step.title} className="rounded-xl border border-line bg-surface p-5 shadow-sm">
          <span className="text-sm font-medium text-accent">Step {index + 1}</span>
          <h3 className="mt-1 font-semibold text-ink">{step.title}</h3>
          <p className="mt-2 text-sm text-muted">{step.body}</p>
        </li>
      ))}
    </ol>
  </section>
);
