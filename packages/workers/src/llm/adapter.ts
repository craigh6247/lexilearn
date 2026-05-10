import type {
  ContentPack,
  KnowledgeItemCandidate,
  LevelResult,
  SessionContext,
} from '@lexilearn/content';
import type { Backend, LlmInbound, LlmOutbound, ProgressReport } from '../messages.ts';

/**
 * Main-thread API for the LLM worker. Owns the worker lifecycle and unwraps
 * postMessage traffic into typed promises / async iterables. The application
 * code never imports `@mlc-ai/web-llm` or the worker module directly.
 *
 * The adapter is the integration point — call sites depend only on this
 * interface, so the cloud-LLM adapter (M5) can fulfil the same contract by
 * fetching a Next.js Route Handler instead of spawning a worker.
 */

let nextRequestId = 0;

const newRequestId = (): string => `req-${++nextRequestId}`;

/**
 * Worker `postMessage` uses the structured-clone algorithm, which refuses
 * functions, classes, and DOM nodes. The active ContentPack carries methods
 * (notably `phonicsRules.syllabify`) that are only used on the main thread by
 * the syllable-display UI — the worker only needs the pack's strings + arrays
 * for prompt construction. JSON round-trip strips everything non-clonable in
 * one step and is correct for the data the worker actually consumes.
 */
const toSerialisablePack = (pack: ContentPack): ContentPack =>
  JSON.parse(JSON.stringify(pack)) as ContentPack;

export interface LlmAdapter {
  init(opts: {
    backend: Backend;
    modelId: string;
    onProgress?: (report: ProgressReport) => void;
  }): Promise<{ loadDurationMs: number; fromCache: boolean }>;
  generateTutorResponse(
    pack: ContentPack,
    sessionContext: SessionContext,
    userInput: string,
    onChunk: (text: string) => void,
  ): Promise<void>;
  extractItems(
    pack: ContentPack,
    transcript: string,
    level: string,
    topicTag: string,
  ): Promise<readonly KnowledgeItemCandidate[]>;
  administeredBenchmark(
    pack: ContentPack,
    exchanges: SessionContext['recentExchanges'],
  ): Promise<LevelResult>;
  terminate(): void;
}

export interface LlmAdapterOptions {
  /** Custom worker factory — defaults to the in-package worker URL. */
  workerFactory?: () => Worker;
}

const defaultWorkerFactory = (): Worker =>
  new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });

export const createLlmAdapter = (options: LlmAdapterOptions = {}): LlmAdapter => {
  const factory = options.workerFactory ?? defaultWorkerFactory;
  let worker: Worker | null = null;
  let onProgress: ((report: ProgressReport) => void) | undefined;
  type Pending = {
    chunkHandler?: (text: string) => void;
    resolve: (value: unknown) => void;
    reject: (err: Error) => void;
    accumulated?: string;
  };
  const pending = new Map<string, Pending>();
  let initResolve: ((info: { loadDurationMs: number; fromCache: boolean }) => void) | null = null;
  let initReject: ((err: Error) => void) | null = null;

  const ensureWorker = (): Worker => {
    if (!worker) throw new Error('LlmAdapter not initialised — call init() first');
    return worker;
  };

  const handleMessage = (event: MessageEvent<LlmOutbound>): void => {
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
      case 'chunk': {
        const entry = pending.get(msg.requestId);
        if (!entry) return;
        if (msg.text) {
          entry.chunkHandler?.(msg.text);
          entry.accumulated = (entry.accumulated ?? '') + msg.text;
        }
        if (msg.done) {
          entry.resolve(undefined);
          pending.delete(msg.requestId);
        }
        return;
      }
      case 'extractionResult': {
        const entry = pending.get(msg.requestId);
        entry?.resolve(msg.items);
        pending.delete(msg.requestId);
        return;
      }
      case 'benchmarkResult': {
        const entry = pending.get(msg.requestId);
        entry?.resolve(msg.result);
        pending.delete(msg.requestId);
        return;
      }
      case 'error': {
        const err = new Error(msg.message);
        if (msg.requestId) {
          const entry = pending.get(msg.requestId);
          entry?.reject(err);
          pending.delete(msg.requestId);
        } else {
          initReject?.(err);
          initReject = null;
        }
        return;
      }
    }
  };

  const post = (msg: LlmInbound): void => {
    ensureWorker().postMessage(msg);
  };

  return {
    init: ({ backend, modelId, onProgress: progressCb }) => {
      if (worker) worker.terminate();
      worker = factory();
      worker.addEventListener('message', handleMessage);
      onProgress = progressCb;
      return new Promise<{ loadDurationMs: number; fromCache: boolean }>((resolve, reject) => {
        initResolve = resolve;
        initReject = reject;
        post({ kind: 'init', backend, modelId });
      });
    },
    generateTutorResponse: (pack, sessionContext, userInput, onChunk) =>
      new Promise<void>((resolve, reject) => {
        const requestId = newRequestId();
        pending.set(requestId, {
          chunkHandler: onChunk,
          resolve: () => resolve(),
          reject,
        });
        post({
          kind: 'generateTutorResponse',
          requestId,
          pack: toSerialisablePack(pack),
          sessionContext,
          userInput,
        });
      }),
    extractItems: (pack, transcript, level, topicTag) =>
      new Promise((resolve, reject) => {
        const requestId = newRequestId();
        pending.set(requestId, {
          resolve: (value) => resolve(value as readonly KnowledgeItemCandidate[]),
          reject,
        });
        post({
          kind: 'extractItems',
          requestId,
          pack: toSerialisablePack(pack),
          transcript,
          level,
          topicTag,
        });
      }),
    administeredBenchmark: (pack, exchanges) =>
      new Promise((resolve, reject) => {
        const requestId = newRequestId();
        pending.set(requestId, {
          resolve: (value) => resolve(value as LevelResult),
          reject,
        });
        post({
          kind: 'administeredBenchmark',
          requestId,
          pack: toSerialisablePack(pack),
          exchanges,
        });
      }),
    terminate: () => {
      if (!worker) return;
      try {
        worker.postMessage({ kind: 'terminate' } satisfies LlmInbound);
      } catch {
        /* ignore */
      }
      worker.terminate();
      worker = null;
      pending.clear();
    },
  };
};
