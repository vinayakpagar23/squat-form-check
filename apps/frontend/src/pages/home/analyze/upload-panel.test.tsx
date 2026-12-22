import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { UploadPanel } from './upload-panel';

describe('UploadPanel', () => {
  it('shows the limits and recording tips before anything is picked', () => {
    render(<UploadPanel busy={false} onPick={vi.fn()} />);

    expect(screen.getByText(/MP4, MOV or WebM · 2–60 seconds · up to 200 MB/)).toBeInTheDocument();
    expect(screen.getByText(/Film from the side/)).toBeInTheDocument();
  });

  it('hands the picked file over', () => {
    const onPick = vi.fn();
    render(<UploadPanel busy={false} onPick={onPick} />);
    const video = new File(['x'], 'squat.mp4', { type: 'video/mp4' });

    fireEvent.change(screen.getByLabelText(/Choose a video/), { target: { files: [video] } });

    expect(onPick).toHaveBeenCalledWith(video);
  });

  it('shows why a video was refused', () => {
    render(<UploadPanel busy={false} error="That video is too short." onPick={vi.fn()} />);

    expect(screen.getByRole('alert')).toHaveTextContent('That video is too short.');
  });
});
