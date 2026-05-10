import type { Backend, ProgressReport, SttInbound, SttOutbound } from '../messages.ts';
import { downmixToMono, resampleTo16k, vadTrim } from './logic/audio.ts';

const WHISPER_MODEL_ID = 'onnx-community/whisper-base';
let nextRequestId = 0;
const newRequestId = (): string => `stt-${++nextRequestId}`;

export interface SttTranscribeOptions {
  readonly languageHint?: string;
  readonly trimSilence?: boolean;
}

export interface SttAdapter {
  init(opts: {
    backend: Backend;
    onProgress?: (report: ProgressReport) => void;
  }): Promise<{ loadDurationMs: number; fromCache: boolean }>;
  /** Decode an audio blob (any format browser supports), then transcribe. */
  transcribeBlob(
    blob: Blob,
    opts?: SttTranscribeOptions,
  ): Promise<{ text: string; durationMs: number }>;
  /** Transcribe pre-prepared 16kHz Float32 mono PCM. */
  transcribePcm(
    pcm: Float32Array,
    opts?: SttTranscribeOptions,
  ): Promise<{ text: string; durationMs: number }>;
  terminate(): void;
}

export interface SttAdapterOptions {
  readonly workerFactory?: () => Worker;
  readonly modelId?: string;
}

const defaultWorkerFactory = (): Worker =>
  new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });

export const createSttAdapter = (options: SttAdapterOptions = {}): SttAdapter => {
  const factory = options.workerFactory ?? defaultWorkerFactory;
  const modelId = options.modelId ?? WHISPER_MODEL_ID;
  let worker: Worker | null = null;
  let onProgress: ((report: ProgressReport) => void) | undefined;
  type Pending = {
    resolve: (value: { text: string; durationMs: number }) => void;
    reject: (e: Error) => void;
  };
  const pending = new Map<string, Pending>();
  let initResolve: ((info: { loadDurationMs: number; fromCache: boolean }) => void) | null = null;
  let initReject: ((e: Error) => void) | null = null;

  const handleMessage = (event: MessageEvent<SttOutbound>): void => {
    const msg = event.data;
    switch (msg.kind) {
      case 'progress':
        onProgress?.(msg.report);
        return;
      case 'ready':
        initResolve?.({ loadDurationMs: msg.loadDurationMs, fromCache: msg.fromCache });
        initResolve = null;
        initReject = null;
        return;
      case 'transcript': {
        const entry = pending.get(msg.requestId);
        entry?.resolve({ text: msg.text, durationMs: msg.durationMs });
        pending.delete(msg.requestId);
        return;
      }
      case 'error': {
        const err = new Error(msg.message);
        if (msg.requestId) {
          pending.get(msg.requestId)?.reject(err);
          pending.delete(msg.requestId);
        } else {
          initReject?.(err);
          initReject = null;
        }
        return;
      }
    }
  };

  const post = (m: SttInbound): void => {
    if (!worker) throw new Error('SttAdapter not initialised');
    worker.postMessage(m);
  };

  const decodeBlobToPcm16k = async (blob: Blob): Promise<Float32Array> => {
    const arrayBuffer = await blob.arrayBuffer();
    const audioCtx = new AudioContext({ sampleRate: 16_000 });
    try {
      const decoded = await audioCtx.decodeAudioData(arrayBuffer);
      const channels: Float32Array[] = [];
      for (let c = 0; c < decoded.numberOfChannels; c++) channels.push(decoded.getChannelData(c));
      const mono = downmixToMono(channels);
      return resampleTo16k(mono, decoded.sampleRate);
    } finally {
      void audioCtx.close();
    }
  };

  return {
    init: ({ backend, onProgress: cb }) => {
      if (worker) worker.terminate();
      worker = factory();
      worker.addEventListener('message', handleMessage);
      onProgress = cb;
      return new Promise<{ loadDurationMs: number; fromCache: boolean }>((resolve, reject) => {
        initResolve = resolve;
        initReject = reject;
        post({ kind: 'init', backend, modelId });
      });
    },
    transcribeBlob: async (blob, opts = {}) => {
      const pcm = await decodeBlobToPcm16k(blob);
      const trimmed = opts.trimSilence === false ? pcm : vadTrim(pcm);
      return new Promise((resolve, reject) => {
        const requestId = newRequestId();
        pending.set(requestId, { resolve, reject });
        post({
          kind: 'transcribe',
          requestId,
          pcm: trimmed,
          ...(opts.languageHint ? { languageHint: opts.languageHint } : {}),
        });
      });
    },
    transcribePcm: (pcm, opts = {}) =>
      new Promise((resolve, reject) => {
        const requestId = newRequestId();
        pending.set(requestId, { resolve, reject });
        post({
          kind: 'transcribe',
          requestId,
          pcm,
          ...(opts.languageHint ? { languageHint: opts.languageHint } : {}),
        });
      }),
    terminate: () => {
      if (!worker) return;
      try {
        worker.postMessage({ kind: 'terminate' } satisfies SttInbound);
      } catch {
        /* ignore */
      }
      worker.terminate();
      worker = null;
      pending.clear();
    },
  };
};
