'use client';

import { useEffect, useState } from 'react';
import { Banner } from '../../components/Banner.tsx';
import { ModelDownloadProgress } from '../../components/ModelDownloadProgress.tsx';
import { TextTutor } from '../../components/TextTutor.tsx';
import { useBackend } from '../providers/BackendProvider.tsx';
import { useLlm } from '../providers/LlmProvider.tsx';
import { usePack } from '../providers/PackProvider.tsx';

const TutorPage = () => {
  const { backend } = useBackend();
  const { pack } = usePack();
  const llm = useLlm();
  const [autoStarted, setAutoStarted] = useState(false);

  useEffect(() => {
    if (backend && llm.status === 'idle' && !autoStarted) {
      setAutoStarted(true);
      void llm.ensureReady();
    }
  }, [backend, llm, autoStarted]);

  return (
    <main>
      {backend === 'wasm' ? (
        <Banner variant="info">
          LexiLearn is running on your CPU. Performance may be slower than usual.
        </Banner>
      ) : null}
      <div
        style={{
          maxWidth: 'var(--max-width-app)',
          margin: '0 auto',
          padding: 'var(--space-xl) var(--space-lg)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-xl)',
        }}
      >
        <header>
          <h1
            style={{
              margin: 0,
              fontSize: 'var(--text-h1)',
              lineHeight: 'var(--line-heading)',
              letterSpacing: 'var(--tracking-heading)',
            }}
          >
            {pack.displayName}
          </h1>
          <p
            style={{
              marginTop: 'var(--space-sm)',
              marginBottom: 0,
              fontSize: 'var(--text-body)',
              color: 'var(--color-text-secondary)',
              maxWidth: 'var(--max-width-prose)',
            }}
          >
            {pack.description}
          </p>
        </header>

        {llm.status === 'loading' && llm.progress ? (
          <ModelDownloadProgress report={llm.progress} modelId={llm.modelId} />
        ) : null}

        {llm.status === 'error' ? (
          <Banner variant="danger">
            The model could not load. {llm.error ?? 'Try refreshing.'}
          </Banner>
        ) : null}

        {llm.status === 'idle' && !backend ? (
          <p style={{ color: 'var(--color-text-secondary)' }}>Detecting your hardware…</p>
        ) : null}

        {llm.status === 'ready' ? <TextTutor /> : null}
      </div>
    </main>
  );
};

export default TutorPage;
