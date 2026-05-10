/// <reference lib="webworker" />

/**
 * STT Web Worker shell. Whisper-base via Transformers.js, off the main thread (NFR-07).
 * Pure logic in ./logic/. Tested by Playwright integration only.
 */

import { type AutomaticSpeechRecognitionPipeline, env, pipeline } from '@huggingface/transformers';
import type { SttInbound, SttOutbound } from '../messages.ts';
import { cleanTranscript } from './logic/postprocess.ts';

declare const self: DedicatedWorkerGlobalScope;

// Local-first model loading via /models/ (see LLM worker). Browser Cache API
// is the second-tier fallback per NFR-09.
env.useBrowserCache = true;
env.allowLocalModels = true;
env.localModelPath = '/models/';
env.allowRemoteModels = true;

let stt: AutomaticSpeechRecognitionPipeline | null = null;
let modelId = '';

const send = (m: SttOutbound): void => {
  self.postMessage(m);
};

const handleInit = async (msg: Extract<SttInbound, { kind: 'init' }>): Promise<void> => {
  modelId = msg.modelId;
  const device = msg.backend === 'webgpu' ? 'webgpu' : 'wasm';
  const dtype = msg.backend === 'webgpu' ? 'fp16' : 'q8';
  const start = performance.now();
  let sawNetworkProgress = false;
  stt = (await pipeline('automatic-speech-recognition', msg.modelId, {
    device,
    dtype,
    progress_callback: (report) => {
      const r = report as {
        progress?: number;
        status?: string;
        file?: string;
        loaded?: number;
        total?: number;
      };
      if (r.status === 'progress' && typeof r.loaded === 'number' && r.loaded > 0) {
        sawNetworkProgress = true;
      }
      send({
        kind: 'progress',
        report: {
          progress: typeof r.progress === 'number' ? r.progress / 100 : 0,
          text: `${r.status ?? 'Loading'} ${r.file ?? ''}`.trim(),
        },
      });
    },
  })) as AutomaticSpeechRecognitionPipeline;
  const loadDurationMs = Math.round(performance.now() - start);
  const fromCache = !sawNetworkProgress && loadDurationMs < 15_000;
  send({ kind: 'ready', modelId, loadDurationMs, fromCache });
};

const handleTranscribe = async (
  msg: Extract<SttInbound, { kind: 'transcribe' }>,
): Promise<void> => {
  if (!stt) throw new Error('STT worker not initialised');
  const start = performance.now();
  const result = (await stt(msg.pcm, {
    ...(msg.languageHint ? { language: msg.languageHint } : {}),
    task: 'transcribe',
    return_timestamps: false,
  })) as { text: string };
  const text = cleanTranscript(result.text ?? '');
  send({
    kind: 'transcript',
    requestId: msg.requestId,
    text,
    durationMs: Math.round(performance.now() - start),
  });
};

self.addEventListener('message', (event: MessageEvent<SttInbound>) => {
  const msg = event.data;
  const dispatch = async (): Promise<void> => {
    switch (msg.kind) {
      case 'init':
        await handleInit(msg);
        return;
      case 'transcribe':
        await handleTranscribe(msg);
        return;
      case 'terminate':
        stt = null;
        self.close();
        return;
    }
  };
  dispatch().catch((err: unknown) => {
    const message = err instanceof Error ? err.message : String(err);
    const requestId = 'requestId' in msg ? msg.requestId : undefined;
    send({ kind: 'error', message, ...(requestId ? { requestId } : {}) });
  });
});
