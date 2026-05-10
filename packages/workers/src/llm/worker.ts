/// <reference lib="webworker" />

/**
 * LLM Web Worker shell. Runs Transformers.js text-generation off the main thread
 * (NFR-07). Default model is set by the caller — see apps/web/app/providers/
 * LlmProvider.tsx for the active choice (currently Gemma 3 1B; downgraded from
 * Gemma 4 E2B for memory headroom on consumer GPUs).
 *
 * Pure logic in ./logic/. Tested by Playwright integration only (worker shells
 * cannot be unit-tested without mocking WebGPU; per-package coverage gate
 * excludes this file — see CLAUDE.md §5).
 */

import {
  type TextGenerationPipeline,
  TextStreamer,
  env,
  pipeline,
} from '@huggingface/transformers';
import type { LlmInbound, LlmOutbound } from '../messages.ts';
import { chunkResponse } from './logic/chunking.ts';
import { parseBenchmarkResponse, parseExtractionResponse } from './logic/parse.ts';
import { buildBenchmarkPrompt, buildExtractionPrompt, buildTutorPrompt } from './logic/prompts.ts';

declare const self: DedicatedWorkerGlobalScope;

// Local-first model loading. If the file lives at /models/{modelId}/{path}
// on our origin (downloaded via `bun run download-models`), it loads from
// there — no Hugging Face round-trip, no COEP/CORP cache issues, fully
// offline. Falls back to remote HF when the local file is missing.
// Per PRD NFR-09, browser Cache API is also enabled as a second-tier cache
// for any remote fetches that do happen.
env.useBrowserCache = true;
env.allowLocalModels = true;
env.localModelPath = '/models/';
env.allowRemoteModels = true;

let llm: TextGenerationPipeline | null = null;
let modelId = '';

const send = (m: LlmOutbound): void => {
  self.postMessage(m);
};

const ensureLlm = (): TextGenerationPipeline => {
  if (!llm) throw new Error('LLM worker not initialised — send {kind:"init"} first');
  return llm;
};

const handleInit = async (msg: Extract<LlmInbound, { kind: 'init' }>): Promise<void> => {
  modelId = msg.modelId;
  const device = msg.backend === 'webgpu' ? 'webgpu' : 'wasm';
  const dtype = msg.backend === 'webgpu' ? 'q4f16' : 'q4';
  const start = performance.now();
  // Cache-hit heuristic: Transformers.js fires `status: 'progress'` with
  // intermediate `loaded`/`total` byte counts only when bytes are actually
  // flowing from the network. A cache hit jumps straight to `status: 'done'`
  // without any 'progress' events. We track whether *any* progress event
  // arrived to label the load as Downloaded vs Cached afterwards.
  let sawNetworkProgress = false;
  llm = (await pipeline('text-generation', msg.modelId, {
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
  })) as TextGenerationPipeline;
  const loadDurationMs = Math.round(performance.now() - start);
  // Heuristic: <5s + no network progress events = cache hit. The threshold
  // catches the GPU-init phase (which can take 1–3s even on a cache hit).
  const fromCache = !sawNetworkProgress && loadDurationMs < 15_000;
  send({ kind: 'ready', modelId, loadDurationMs, fromCache });
};

const messagesToString = (
  messages: readonly { role: 'system' | 'user' | 'assistant'; content: string }[],
  tokenizer: TextGenerationPipeline['tokenizer'],
): string => {
  // Use the model's chat template if available — Gemma 4 ships one.
  const applied = tokenizer.apply_chat_template(messages as never, {
    tokenize: false,
    add_generation_prompt: true,
  });
  return typeof applied === 'string' ? applied : String(applied);
};

const handleTutor = async (
  msg: Extract<LlmInbound, { kind: 'generateTutorResponse' }>,
): Promise<void> => {
  const e = ensureLlm();
  const messages = buildTutorPrompt(msg.pack, msg.sessionContext, msg.userInput);
  const prompt = messagesToString(messages, e.tokenizer);
  const streamer = new TextStreamer(e.tokenizer, {
    skip_prompt: true,
    skip_special_tokens: true,
    callback_function: (text: string) => {
      if (text) send({ kind: 'chunk', requestId: msg.requestId, text, done: false });
    },
  });
  await e(prompt, {
    max_new_tokens: 256,
    temperature: 0.7,
    do_sample: true,
    streamer,
  });
  send({ kind: 'chunk', requestId: msg.requestId, text: '', done: true });
};

const handleExtract = async (msg: Extract<LlmInbound, { kind: 'extractItems' }>): Promise<void> => {
  const e = ensureLlm();
  const messages = buildExtractionPrompt(msg.pack, msg.transcript, msg.level, msg.topicTag);
  const prompt = messagesToString(messages, e.tokenizer);
  const result = (await e(prompt, {
    max_new_tokens: 512,
    temperature: 0.3,
    do_sample: false,
  })) as ReadonlyArray<{ generated_text: string }>;
  const text = result[0]?.generated_text ?? '';
  // Strip the prompt prefix so the parser only sees the model output.
  const reply = text.startsWith(prompt) ? text.slice(prompt.length) : text;
  const items = parseExtractionResponse(reply, msg.pack, msg.topicTag);
  send({ kind: 'extractionResult', requestId: msg.requestId, items });
};

const handleBenchmark = async (
  msg: Extract<LlmInbound, { kind: 'administeredBenchmark' }>,
): Promise<void> => {
  const e = ensureLlm();
  const messages = buildBenchmarkPrompt(msg.pack, msg.exchanges);
  const prompt = messagesToString(messages, e.tokenizer);
  const result = (await e(prompt, {
    max_new_tokens: 256,
    temperature: 0.2,
    do_sample: false,
  })) as ReadonlyArray<{ generated_text: string }>;
  const text = result[0]?.generated_text ?? '';
  const reply = text.startsWith(prompt) ? text.slice(prompt.length) : text;
  const parsed = parseBenchmarkResponse(reply, msg.pack);
  send({ kind: 'benchmarkResult', requestId: msg.requestId, result: parsed });
};

self.addEventListener('message', (event: MessageEvent<LlmInbound>) => {
  const msg = event.data;
  const dispatch = async (): Promise<void> => {
    switch (msg.kind) {
      case 'init':
        await handleInit(msg);
        return;
      case 'generateTutorResponse':
        await handleTutor(msg);
        return;
      case 'extractItems':
        await handleExtract(msg);
        return;
      case 'administeredBenchmark':
        await handleBenchmark(msg);
        return;
      case 'terminate':
        llm = null;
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

// silence unused-import lint if chunkResponse isn't directly referenced
void chunkResponse;
