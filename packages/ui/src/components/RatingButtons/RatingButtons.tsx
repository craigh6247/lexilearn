'use client';

import type { ReactNode } from 'react';

export type Rating = 'easy' | 'got-it' | 'hard' | 'missed';

const LABEL: Record<Rating, string> = {
  easy: 'Easy',
  'got-it': 'Got it',
  hard: 'Hard',
  missed: 'Missed',
};

const COLOR: Record<Rating, string> = {
  easy: 'var(--color-rating-easy)',
  'got-it': 'var(--color-rating-got-it)',
  hard: 'var(--color-rating-hard)',
  missed: 'var(--color-rating-missed)',
};

const VOICE: Record<Rating, string> = {
  easy: 'easy',
  'got-it': 'got it',
  hard: 'hard',
  missed: 'missed',
};

const ORDER: readonly Rating[] = ['missed', 'hard', 'got-it', 'easy'];

export interface RatingButtonsProps {
  readonly onRate: (rating: Rating) => void;
  readonly disabled?: boolean;
}

export const RatingButtons = ({ onRate, disabled }: RatingButtonsProps): ReactNode => (
  <fieldset
    aria-label="Rate your recall"
    style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: 'var(--space-sm)',
      width: '100%',
      maxWidth: 600,
      border: 'none',
      padding: 0,
      margin: 0,
    }}
  >
    {ORDER.map((rating) => (
      <button
        key={rating}
        type="button"
        disabled={disabled}
        onClick={() => onRate(rating)}
        aria-label={`Rate as ${LABEL[rating]} (voice: "${VOICE[rating]}")`}
        style={{
          minHeight: 64,
          padding: 'var(--space-sm) var(--space-md)',
          borderRadius: 'var(--radius-pill)',
          border: 'none',
          fontFamily: 'var(--font-default)',
          fontSize: 'var(--text-body-lg)',
          fontWeight: 700,
          letterSpacing: 'var(--tracking-body)',
          cursor: disabled ? 'not-allowed' : 'pointer',
          backgroundColor: COLOR[rating],
          color: 'var(--color-text-on-primary)',
          opacity: disabled ? 0.5 : 1,
          transition: 'opacity var(--duration-fast) var(--easing-standard)',
        }}
      >
        {LABEL[rating]}
      </button>
    ))}
  </fieldset>
);
