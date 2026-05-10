'use client';

import { type ReactNode, useState } from 'react';

export interface FlashcardProps {
  readonly term: string;
  readonly definition: string;
  readonly exampleUsage?: string;
  /** Defer side rendering: 'term-first' (default) shows term, click flips to definition. */
  readonly direction?: 'term-first' | 'definition-first';
  /** Optional: callback when user clicks to flip; lets parent track interaction. */
  readonly onFlip?: (showingFront: boolean) => void;
  /** Override flip state for controlled use. */
  readonly showingFront?: boolean;
  /** Children rendered below the front side (e.g. SyllableDisplay). */
  readonly frontExtras?: ReactNode;
}

export const Flashcard = ({
  term,
  definition,
  exampleUsage,
  direction = 'term-first',
  onFlip,
  showingFront: controlledFront,
  frontExtras,
}: FlashcardProps): ReactNode => {
  const [internalFront, setInternalFront] = useState(true);
  const showingFront = controlledFront ?? internalFront;

  const front = direction === 'term-first' ? term : definition;
  const back = direction === 'term-first' ? definition : term;

  const flip = (): void => {
    const next = !showingFront;
    if (controlledFront === undefined) setInternalFront(next);
    onFlip?.(next);
  };

  return (
    <button
      type="button"
      onClick={flip}
      aria-label={`Flashcard. ${showingFront ? 'Front' : 'Back'}. Click to flip.`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-md)',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        minHeight: 320,
        width: '100%',
        maxWidth: '600px',
        padding: 'var(--space-2xl)',
        backgroundColor: 'var(--color-bg-surface)',
        border: '2px solid var(--color-border-subtle)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--elev-2)',
        fontFamily: 'var(--font-default)',
        cursor: 'pointer',
        transition: 'opacity var(--duration-base) var(--easing-standard)',
      }}
    >
      <span
        style={{
          fontSize: 'var(--text-h2)',
          lineHeight: 'var(--line-heading)',
          letterSpacing: 'var(--tracking-heading)',
          fontWeight: 700,
          color: 'var(--color-text-primary)',
        }}
      >
        {showingFront ? front : back}
      </span>
      {showingFront ? frontExtras : null}
      {!showingFront && exampleUsage ? (
        <span
          style={{
            fontSize: 'var(--text-body)',
            color: 'var(--color-text-secondary)',
            lineHeight: 'var(--line-body)',
            letterSpacing: 'var(--tracking-body)',
          }}
        >
          {exampleUsage}
        </span>
      ) : null}
      <span
        style={{
          fontSize: 'var(--text-caption)',
          color: 'var(--color-text-muted)',
          marginTop: 'var(--space-md)',
        }}
      >
        Tap to {showingFront ? 'reveal' : 'hide'}
      </span>
    </button>
  );
};
