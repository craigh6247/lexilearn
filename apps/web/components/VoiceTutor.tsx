'use client';

import type { ContentPack, Exchange } from '@lexilearn/content';
import { TranscriptChunk, VoiceButton, initialVoiceState, transition } from '@lexilearn/ui';
import { chunkResponse } from '@lexilearn/workers';
import { type ReactNode, useCallback, useReducer, useRef, useState } from 'react';
import { useLlm } from '../app/providers/LlmProvider.tsx';
import { usePack } from '../app/providers/PackProvider.tsx';
import { useStt } from '../app/providers/SttProvider.tsx';
import { useTts } from '../app/providers/TtsProvider.tsx';
import { createVoiceRecorder } from '../lib/voice-recorder.ts';

interface DisplayBlock {
  readonly id: string;
  readonly speaker: 'tutor' | 'learner';
  readonly chunks: readonly string[];
}

const NEW_ITEMS_PER_TURN = 5;

export const VoiceTutor = ({ level, topicTag }: { level: string; topicTag: string }): ReactNode => {
  const { pack } = usePack();
  const { adapter: llm, status: llmStatus } = useLlm();
  const { adapter: stt, status: sttStatus, ensureReady: ensureStt } = useStt();
  const tts = useTts();

  const [voiceState, dispatch] = useReducer(transition, initialVoiceState);
  const [transcript, setTranscript] = useState<readonly DisplayBlock[]>([]);
  const [streaming, setStreaming] = useState<string>('');
  const [voiceError, setVoiceError] = useState<string | undefined>(undefined);
  const recorderRef = useRef<ReturnType<typeof createVoiceRecorder> | null>(null);

  const onPress = useCallback(async () => {
    if (llmStatus !== 'ready') return;
    setVoiceError(undefined);
    dispatch({ kind: 'press' });
    try {
      if (sttStatus !== 'ready') await ensureStt();
      const recorder = createVoiceRecorder();
      recorderRef.current = recorder;
      await recorder.start();
      dispatch({ kind: 'micGranted' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Mic unavailable';
      setVoiceError(message);
      dispatch({ kind: 'micDenied', reason: message });
    }
  }, [ensureStt, llmStatus, sttStatus]);

  const onRelease = useCallback(async () => {
    const recorder = recorderRef.current;
    if (!recorder?.isRecording) {
      // Nothing to do — likely a release after a denied mic.
      return;
    }
    dispatch({ kind: 'release' });
    try {
      const blob = await recorder.stop();
      recorderRef.current = null;
      if (!stt || !llm) {
        dispatch({ kind: 'transcribed' });
        return;
      }
      const { text } = await stt.transcribeBlob(blob, {
        ...(pack.sttLanguageHint ? { languageHint: pack.sttLanguageHint } : {}),
      });
      const trimmed = text.trim();
      if (!trimmed) {
        dispatch({ kind: 'transcribed' });
        return;
      }
      // Append learner block, then stream tutor reply.
      const learnerBlock: DisplayBlock = {
        id: `l-${Date.now()}`,
        speaker: 'learner',
        chunks: [trimmed],
      };
      setTranscript((prev) => [...prev, learnerBlock]);
      const recentExchanges: readonly Exchange[] = [
        ...transcript.flatMap<Exchange>((b) =>
          b.chunks.map((c) => ({ speaker: b.speaker, text: c })),
        ),
        { speaker: 'learner', text: trimmed },
      ];
      let buffer = '';
      await llm.generateTutorResponse(
        pack as ContentPack,
        {
          level,
          topicTag,
          nativeLanguage: 'English',
          recentExchanges,
          newItemsRemaining: NEW_ITEMS_PER_TURN,
        },
        trimmed,
        (delta) => {
          buffer += delta;
          setStreaming(buffer);
        },
      );
      const tutorBlock: DisplayBlock = {
        id: `t-${Date.now()}`,
        speaker: 'tutor',
        chunks: chunkResponse(buffer),
      };
      setTranscript((prev) => [...prev, tutorBlock]);
      setStreaming('');
      dispatch({ kind: 'transcribed' });
      // Speak the tutor reply (Spanish via SpeechSynthesis es-ES per OQ-4).
      if (tts.available && buffer.trim()) {
        void tts.speak(buffer, pack);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Voice round-trip failed';
      setVoiceError(message);
      dispatch({ kind: 'micDenied', reason: message });
    }
  }, [level, llm, pack, stt, topicTag, transcript, tts]);

  const playChunkAudio = useCallback(
    (text: string) => {
      if (tts.available) void tts.speak(text, pack);
    },
    [pack, tts],
  );

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)', width: '100%' }}
    >
      <div
        aria-live="polite"
        style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}
      >
        {transcript.map((block) => (
          <TranscriptChunk
            key={block.id}
            speaker={block.speaker}
            chunks={block.chunks}
            {...(block.speaker === 'tutor'
              ? { onPlayAudio: () => playChunkAudio(block.chunks.join(' ')) }
              : {})}
          />
        ))}
        {streaming ? (
          <TranscriptChunk speaker="tutor" chunks={chunkResponse(streaming)} streaming />
        ) : null}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <VoiceButton
          state={voiceState}
          onPointerDown={onPress}
          onPointerUp={onRelease}
          {...(voiceError ? { errorMessage: voiceError } : {})}
        />
      </div>
    </div>
  );
};
