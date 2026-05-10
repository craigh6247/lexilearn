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
      <Link
        href="/tutor"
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
        Start text tutor →
      </Link>
    </div>
  </main>
);

export default HomePage;
