import Link from 'next/link';

const HomePage = () => (
  <main
    style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 'var(--space-2xl) var(--space-lg)',
    }}
  >
    <div style={{ maxWidth: 'var(--max-width-prose)', textAlign: 'left' }}>
      <h1
        style={{
          fontSize: 'var(--text-h1)',
          lineHeight: 'var(--line-heading)',
          letterSpacing: 'var(--tracking-heading)',
          margin: 0,
          marginBottom: 'var(--space-lg)',
        }}
      >
        LexiLearn
      </h1>
      <p
        style={{
          fontSize: 'var(--text-body-lg)',
          marginTop: 0,
          marginBottom: 'var(--space-xl)',
        }}
      >
        Dyslexia-first adaptive learning. Voice-native. Runs entirely in your browser via WebGPU.
      </p>
      <p
        style={{
          fontSize: 'var(--text-body)',
          marginBottom: 'var(--space-xl)',
          color: 'var(--color-text-secondary)',
        }}
      >
        Two packs ship today: Spanish (default) and Computer science. Voice and STT/TTS land in M2.
      </p>
      <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
        <Link
          href="/dashboard"
          style={{
            display: 'inline-block',
            padding: 'var(--space-sm) var(--space-lg)',
            minHeight: 48,
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-text-on-primary)',
            textDecoration: 'none',
            borderRadius: 'var(--radius-md)',
            fontSize: 'var(--text-body)',
            fontWeight: 700,
            letterSpacing: 'var(--tracking-body)',
          }}
        >
          Open dashboard →
        </Link>
        <Link
          href="/onboarding"
          style={{
            display: 'inline-block',
            padding: 'var(--space-sm) var(--space-lg)',
            minHeight: 48,
            backgroundColor: 'var(--color-bg-surface)',
            color: 'var(--color-text-primary)',
            border: '2px solid var(--color-border-strong)',
            textDecoration: 'none',
            borderRadius: 'var(--radius-md)',
            fontSize: 'var(--text-body)',
            fontWeight: 700,
            letterSpacing: 'var(--tracking-body)',
          }}
        >
          Set up your level
        </Link>
        <Link
          href="/tutor"
          style={{
            display: 'inline-block',
            padding: 'var(--space-sm) var(--space-lg)',
            minHeight: 48,
            backgroundColor: 'transparent',
            color: 'var(--color-text-primary)',
            textDecoration: 'underline',
            borderRadius: 'var(--radius-md)',
            fontSize: 'var(--text-body)',
            fontWeight: 700,
            letterSpacing: 'var(--tracking-body)',
          }}
        >
          Skip to tutor
        </Link>
      </div>
    </div>
  </main>
);

export default HomePage;
