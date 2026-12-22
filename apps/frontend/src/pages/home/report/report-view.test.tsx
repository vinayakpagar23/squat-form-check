import type { TAssessmentResponse } from '@sfc/shared';
import { assess } from '@sfc/squat-engine';
import { lifterTrack } from '@sfc/squat-engine/testing';
import { skill, toPublicSkill } from '@sfc/squat-skill';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ReportView } from './report-view';

const track = lifterTrack({ reps: 2, bottomHipBelowKnee: -80 });
const assessment = assess(track, skill);
const result: TAssessmentResponse = {
  assessment,
  skill: toPublicSkill(skill),
  feedback: {
    writer: 'rules',
    model: null,
    summary: 'Two reps. Depth needs work.',
    findings: assessment.findings.map(({ ruleId, rep }) => ({
      ruleId,
      rep,
      explanation: `Explanation for ${ruleId} on rep ${rep}.`,
      action: 'Do the cue.',
    })),
  },
};

const show = () =>
  render(
    <ReportView
      url="blob:video"
      info={{ width: 1080, height: 1920, durationS: 5 }}
      track={track}
      result={result}
      onReset={vi.fn()}
    />,
  );

describe('ReportView', () => {
  it('leads with the summary and the verdict counts', () => {
    show();

    expect(screen.getByText('Two reps. Depth needs work.')).toBeInTheDocument();
    expect(screen.getByText(/2 × does not meet standard/)).toBeInTheDocument();
  });

  it('shows every finding with its rule, time, measurement, standard and source', () => {
    show();
    const rep1 = screen.getByRole('region', { name: 'Rep 1' });
    const depth = within(rep1).getByRole('heading', { name: 'Full depth' }).closest('article');

    expect(depth).not.toBeNull();
    const card = within(depth as HTMLElement);
    expect(card.getByText('Does not meet standard')).toBeInTheDocument();
    expect(card.getByRole('button', { name: /Show at 0:01\.5 \(frame 22\)/ })).toBeInTheDocument();
    expect(
      card.getByText(/Your hip stopped \d+% of a thigh length above your knee/),
    ).toBeInTheDocument();
    expect(card.getByRole('img', { name: /Standard:/ })).toBeInTheDocument();
    const measured = assessment.findings.find(
      (finding) => finding.rep === 1 && finding.ruleId === 'depth.hip-below-knee',
    )?.measurement;
    expect(
      card.getByText(
        (_, element) =>
          element?.tagName === 'DD' &&
          (element.textContent ?? '').startsWith(`${measured?.value} thigh lengths`),
      ),
    ).toBeInTheDocument();
    expect(card.getByText(/set by this app/)).toBeInTheDocument();
    expect(
      card.getByText(/Reference p\. 2, 15, 33, 35 \(PDF p\. 5, 18, 36, 38\)/),
    ).toBeInTheDocument();
    expect(card.getByText('Explanation for depth.hip-below-knee on rep 1.')).toBeInTheDocument();
  });

  it('says what to work on once per rule, with links to each rep', () => {
    show();
    const workOn = screen.getByRole('region', { name: 'What to work on' });
    const depth = within(workOn)
      .getByRole('heading', { name: /Full depth/ })
      .closest('li');

    expect(within(depth as HTMLElement).getByText('Missed on 2 of 2 reps')).toBeInTheDocument();
    fireEvent.click(within(depth as HTMLElement).getByRole('button', { name: /Rep 2/ }));
    expect(document.activeElement?.id).toBe('finding-2-depth-hip-below-knee');
  });

  it('opens the matching finding from the rule grid', () => {
    show();
    fireEvent.click(screen.getByRole('button', { name: /Full depth, rep 2: Does not meet/ }));

    expect(document.activeElement?.id).toBe('finding-2-depth-hip-below-knee');
  });

  it('folds passing checks away but opens them when picked from the grid', () => {
    show();
    const card = document.getElementById('finding-1-back-angle-bottom');

    expect(card?.closest('details')?.open).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: /Back angle at the bottom, rep 1: Meets/ }));
    expect(card?.closest('details')?.open).toBe(true);
  });

  it('lists what a side view cannot judge, with how to check it', () => {
    show();
    const section = screen.getByRole('region', { name: 'Not judged from a side view' });

    expect(within(section).getAllByText(/Check it:/).length).toBe(
      skill.rules.filter((rule) => !rule.check).length,
    );
  });

  it('says plainly which parts were manual and who wrote the wording', () => {
    show();
    const section = screen.getByRole('region', { name: 'How this report was made' });

    expect(within(section).getByText(/one manual step/)).toBeInTheDocument();
    expect(within(section).getByText(/straight from the rule files/)).toBeInTheDocument();
  });
});
