'use client';

import type { ContentPack } from '@lexilearn/content';
import {
  Button,
  Card,
  Flashcard,
  type Rating,
  RatingButtons,
  StreakCounter,
  SyllableDisplay,
} from '@lexilearn/ui';
import { type ReactNode, useState } from 'react';
import type { LocalItem } from '../../lib/items-store.ts';
import { useTts } from '../../app/providers/TtsProvider.tsx';

export interface FlashcardSessionProps {
  readonly queue: readonly LocalItem[];
  readonly pack: ContentPack;
  readonly onRate: (item: LocalItem, rating: Rating) => void;
  /** Whether to track score+streak (Grind Mode) or hide them (SRS). */
  readonly showScore?: boolean;
  readonly onComplete?: (summary: { reviewed: number; streak: number; score: number }) => void;
}

export const FlashcardSession = ({
  queue,
  pack,
  onRate,
  showScore = false,
  onComplete,
}: FlashcardSessionProps): ReactNode => {
  const tts = useTts();
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const current = queue[index];

  const handleRate = (rating: Rating): void => {
    if (!current) return;
    onRate(current, rating);
    if (rating === 'easy' || rating === 'got-it') {
      setStreak((s) => s + 1);
      setScore((s) => s + (rating === 'easy' ? 2 : 1));
    } else {
      setStreak(0);
    }
    const next = index + 1;
    if (next >= queue.length) {
      setDone(true);
      onComplete?.({
        reviewed: queue.length,
        streak: streak + (rating === 'easy' || rating === 'got-it' ? 1 : 0),
        score: score + (rating === 'easy' ? 2 : rating === 'got-it' ? 1 : 0),
      });
    } else {
      setIndex(next);
      setRevealed(false);
    }
  };

  if (done) {
    return (
      <Card>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-lg)',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          <h2 style={{ margin: 0, fontSize: 'var(--text-h2)' }}>Done.</h2>
          <p style={{ margin: 0, color: 'var(--color-text-secondary)' }}>
            You reviewed {queue.length} item{queue.length === 1 ? '' : 's'}.
            {showScore ? ` Score ${score}, longest streak ${streak}.` : ''}
          </p>
        </div>
      </Card>
    );
  }

  if (!current) {
    return (
      <Card>
        <p style={{ margin: 0, color: 'var(--color-text-secondary)', textAlign: 'center' }}>
          Nothing due right now — well done.
        </p>
      </Card>
    );
  }

  const syllables = pack.phonicsRules?.syllabify(current.term) ?? [];
  const showSyllables = syllables.length > 1; // FR-CP-07 — only language packs with phonics

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-lg)',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          width: '100%',
          maxWidth: 600,
          alignItems: 'center',
        }}
      >
        <span style={{ fontSize: 'var(--text-caption)', color: 'var(--color-text-secondary)' }}>
          Card {index + 1} of {queue.length}
        </span>
        {showScore ? <StreakCounter streak={streak} score={score} /> : null}
      </div>

      <Flashcard
        term={current.term}
        definition={current.definition}
        exampleUsage={current.exampleUsage}
        showingFront={!revealed}
        onFlip={(front) => setRevealed(!front)}
        frontExtras={
          showSyllables ? (
            <SyllableDisplay
              syllables={syllables}
              {...(tts.available
                ? {
                    onPlay: (s) => void tts.speak(s, pack),
                    onPlayAll: () => void tts.speak(current.term, pack),
                  }
                : {})}
            />
          ) : null
        }
      />

      {revealed ? (
        <RatingButtons onRate={handleRate} />
      ) : (
        <Button variant="secondary" onClick={() => setRevealed(true)}>
          Reveal
        </Button>
      )}
    </div>
  );
};
