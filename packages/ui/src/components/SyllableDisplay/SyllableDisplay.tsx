import type { ReactNode } from 'react';

export interface SyllableDisplayProps {
  readonly syllables: readonly string[];
  /** Optional callback per syllable. */
  readonly onPlay?: (syllable: string, index: number) => void;
  /** Optional callback to play the whole word. */
  readonly onPlayAll?: () => void;
}

export const SyllableDisplay = ({
  syllables,
  onPlay,
  onPlayAll,
}: SyllableDisplayProps): ReactNode => {
  if (syllables.length === 0) return null;
  return (
    <fieldset
      aria-label="Syllable breakdown"
      style={{
        display: 'inline-flex',
        gap: 'var(--space-xs)',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        border: 'none',
        padding: 0,
        margin: 0,
      }}
    >
      {syllables.map((s, i) => (
        <button
          // biome-ignore lint/suspicious/noArrayIndexKey: syllables list is stable per render
          key={i}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPlay?.(s, i);
          }}
          aria-label={`Play syllable ${s}`}
          style={{
            padding: 'var(--space-2xs) var(--space-sm)',
            backgroundColor: 'var(--color-bg-elevated)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border-strong)',
            borderRadius: 'var(--radius-sm)',
            fontFamily: 'var(--font-default)',
            fontSize: 'var(--text-body-lg)',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {s}
        </button>
      ))}
      {onPlayAll ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPlayAll();
          }}
          aria-label="Play whole word"
          style={{
            padding: 'var(--space-2xs) var(--space-sm)',
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-text-on-primary)',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            fontSize: 'var(--text-caption)',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          ▶ Word
        </button>
      ) : null}
    </fieldset>
  );
};
