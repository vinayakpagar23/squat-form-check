import type { ReactElement } from 'react';

import { AnalyzeFlow } from './analyze/analyze-flow';
import { ServerStatus } from './server-status';

const STEPS = [
  {
    title: 'Film from the side',
    body: 'Phone at hip height, whole body and both bar ends in frame.',
  },
  {
    title: 'We track every rep',
    body: 'Hips, knees, ankles, torso and the bar path, frame by frame.',
  },
  {
    title: 'Feedback you can check',
    body: 'Each finding points to the rep, the moment and the page of the guide it comes from.',
  },
] as const;

export const HomePage = (): ReactElement => (
  <main className="mx-auto flex min-h-dvh max-w-6xl flex-col gap-10 px-5 py-12 sm:py-20">
    <header className="flex max-w-3xl flex-col gap-4">
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
        Squat Form Check
      </h1>
      <p className="max-w-xl text-lg text-slate-600">
        Upload a side-view video of your barbell squats and get rep-by-rep feedback against a
        coaching reference, with the evidence marked on your video.
      </p>
      <ServerStatus />
    </header>

    <ol className="grid max-w-3xl gap-4 sm:grid-cols-3">
      {STEPS.map((step, index) => (
        <li key={step.title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-sm font-medium text-sky-700">Step {index + 1}</span>
          <h2 className="mt-1 font-semibold text-slate-900">{step.title}</h2>
          <p className="mt-2 text-sm text-slate-600">{step.body}</p>
        </li>
      ))}
    </ol>

    <AnalyzeFlow />
  </main>
);
