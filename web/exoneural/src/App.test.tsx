import { fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import type { PredictionFields } from './components/PredictionForm';

const candidate = { koi_period: 41.749 };

vi.mock('./components/IntroSequence', () => ({
  default: ({ onComplete }: { onComplete: () => void }) => (
    <button onClick={onComplete}>Skip intro</button>
  ),
}));

vi.mock('./components/MissionBriefing', () => ({
  default: ({ onComplete }: { onComplete: () => void }) => (
    <button onClick={onComplete}>Finish briefing</button>
  ),
}));

vi.mock('./components/PredictionForm', () => ({
  default: ({ onPredict }: { onPredict: (data: PredictionFields | PredictionFields[]) => void }) => (
    <>
      <button onClick={() => onPredict(candidate)}>Send candidate</button>
      <button onClick={() => onPredict([candidate])}>Send batch</button>
    </>
  ),
}));

vi.mock('./components/LightCurveChart', () => ({ default: () => null }));
vi.mock('./components/SpaceBackground', () => ({ default: () => null }));

afterEach(() => vi.restoreAllMocks());

describe('ExoNeural predictions', () => {
  it('sends single and batch inputs to their respective API endpoints', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    const prediction = { prediction: 'Candidate Exoplanet', confidence: 0.85 };
    const post = vi.spyOn(axios, 'post')
      .mockResolvedValueOnce({ data: prediction })
      .mockResolvedValueOnce({ data: { results: [prediction] } });

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Skip intro' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Finish briefing' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Send candidate' }));

    await screen.findAllByText('Candidate Exoplanet');
    expect(post).toHaveBeenNthCalledWith(1, expect.stringMatching(/\/predict$/), candidate);

    fireEvent.click(screen.getByRole('button', { name: 'Send batch' }));
    expect(await screen.findByText('Candidate Exoplanet · 85.0%')).toBeInTheDocument();
    expect(post).toHaveBeenNthCalledWith(2, expect.stringMatching(/\/batch_predict$/), { data: [candidate] });
  });
});
