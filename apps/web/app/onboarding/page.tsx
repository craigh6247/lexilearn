'use client';

import { Button } from '@lexilearn/ui';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LevelPicker } from '../../components/onboarding/LevelPicker.tsx';
import { TopicPicker } from '../../components/onboarding/TopicPicker.tsx';
import { usePack } from '../providers/PackProvider.tsx';

const STORAGE_LEVEL = 'lexilearn:onboarding:level';
const STORAGE_TOPICS = 'lexilearn:onboarding:topics';

const OnboardingPage = () => {
  const router = useRouter();
  const { pack } = usePack();
  const [level, setLevel] = useState<string | undefined>(pack.levelScale.labels[0]);
  const [topics, setTopics] = useState<readonly string[]>([]);

  const submit = (): void => {
    if (!level || topics.length === 0) return;
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_LEVEL, level);
      window.localStorage.setItem(STORAGE_TOPICS, JSON.stringify(topics));
    }
    router.push('/tutor');
  };

  return (
    <main
      style={{
        maxWidth: 'var(--max-width-app)',
        margin: '0 auto',
        padding: 'var(--space-xl) var(--space-lg)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-2xl)',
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
          Welcome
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
          {pack.description} Tell me where you're starting and what you'd like to talk about.
        </p>
      </header>

      <LevelPicker pack={pack} value={level} onChange={setLevel} />
      <TopicPicker pack={pack} selected={topics} onChange={setTopics} />

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant="primary" disabled={!level || topics.length === 0} onClick={submit}>
          Start tutor →
        </Button>
      </div>
    </main>
  );
};

export default OnboardingPage;
