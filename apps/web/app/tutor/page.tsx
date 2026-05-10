'use client';

import { Banner } from '@lexilearn/ui';
import { useEffect, useState } from 'react';
import { ModelDownloadProgress } from '../../components/ModelDownloadProgress.tsx';
import { TextTutor } from '../../components/TextTutor.tsx';
import { VoiceTutor } from '../../components/VoiceTutor.tsx';
import { useBackend } from '../providers/BackendProvider.tsx';
import { useLlm } from '../providers/LlmProvider.tsx';
import { usePack } from '../providers/PackProvider.tsx';
import { useStt } from '../providers/SttProvider.tsx';

const STORAGE_LEVEL = 'lexilearn:onboarding:level';
const STORAGE_TOPICS = 'lexilearn:onboarding:topics';

const readLocal = (key: string): string | null => {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(key);
};

const TutorPage = () => {
  const { backend } = useBackend();
  const { pack } = usePack();
  const llm = useLlm();
  const stt = useStt();
  const [autoStarted, setAutoStarted] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);

  // Resolve level/topic from localStorage (set during onboarding) or fall back to pack defaults.
  const storedLevel = readLocal(STORAGE_LEVEL);
  const level =
    storedLevel && pack.levelScale.labels.includes(storedLevel)
      ? storedLevel
      : (pack.levelScale.labels[0] ?? 'A1');
  const storedTopicsRaw = readLocal(STORAGE_TOPICS);
  let storedTopics: readonly string[] = [];
  if (storedTopicsRaw) {
    try {
      const parsed = JSON.parse(storedTopicsRaw);
      if (Array.isArray(parsed)) storedTopics = parsed.filter((s) => typeof s === 'string');
    } catch {
      /* ignore */
    }
  }
  const topicTag = storedTopics[0] ?? pack.topicPacks[0]?.id ?? 'general';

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
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 'var(--space-lg)',
            flexWrap: 'wrap',
          }}
        >
          <div>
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
              Level: <strong>{level}</strong> · Topic: <strong>{topicTag}</strong>
            </p>
            {llm.loadInfo ? (
              <p
                style={{
                  marginTop: 'var(--space-xs)',
                  marginBottom: 0,
                  fontSize: 'var(--text-caption)',
                  color: llm.loadInfo.fromCache
                    ? 'var(--color-success)'
                    : 'var(--color-text-muted)',
                }}
              >
                Model {llm.loadInfo.fromCache ? 'loaded from cache' : 'downloaded'} in{' '}
                {(llm.loadInfo.loadDurationMs / 1000).toFixed(1)}s · cached for next time
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => setVoiceMode((v) => !v)}
            style={{
              minHeight: 48,
              padding: 'var(--space-sm) var(--space-lg)',
              backgroundColor: voiceMode ? 'var(--color-primary)' : 'var(--color-bg-surface)',
              color: voiceMode ? 'var(--color-text-on-primary)' : 'var(--color-text-primary)',
              border: '2px solid var(--color-border-strong)',
              borderRadius: 'var(--radius-md)',
              fontFamily: 'var(--font-default)',
              fontSize: 'var(--text-body)',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {voiceMode ? 'Switch to text' : 'Switch to voice'}
          </button>
        </header>

        {llm.status === 'loading' && llm.progress ? (
          <ModelDownloadProgress report={llm.progress} modelId={llm.modelId} />
        ) : null}
        {voiceMode && stt.status === 'loading' && stt.progress ? (
          <ModelDownloadProgress report={stt.progress} modelId="whisper-base (STT)" />
        ) : null}

        {llm.status === 'error' ? (
          <Banner variant="danger">
            The model could not load. {llm.error ?? 'Try refreshing.'}
          </Banner>
        ) : null}

        {llm.status === 'idle' && !backend ? (
          <p style={{ color: 'var(--color-text-secondary)' }}>Detecting your hardware…</p>
        ) : null}

        {llm.status === 'ready' ? (
          voiceMode ? (
            <VoiceTutor level={level} topicTag={topicTag} />
          ) : (
            <TextTutor />
          )
        ) : null}
      </div>
    </main>
  );
};

export default TutorPage;
