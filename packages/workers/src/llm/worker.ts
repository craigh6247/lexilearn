/// <reference lib="webworker" />

/**
 * LLM Web Worker shell. Runs WebLLM in a dedicated worker, off the main thread
 * (NFR-07). This file is the postMessage glue — pure logic lives in ./logic/.
 *
 * Tested by Playwright E2E only (worker shells are not unit-testable without
 * mocking WebGPU; per-package coverage gate excludes this file — see CLAUDE.md §5).
 */

import {
  type ChatCompletionMessageParam,
  CreateMLCEngine,
  type MLCEngineInterface,
} from '@mlc-ai/web-llm';
import { buildBenchmarkPrompt, buildExtractionPrompt, buildTutorPrompt } from './logic/prompts.ts';
import { parseBenchmarkResponse, parseExtractionResponse } from './logic/parse.ts';
import type { LlmInbound, LlmOutbound } from '../messages.ts';

declare const self: DedicatedWorkerGlobalScope;

let engine: MLCEngineInterface | null = null;
let modelId = '';

const send = (message: LlmOutbound): void => {
  self.postMessage(message);
};

const ensureEngine = (): MLCEngineInterface => {
  if (!engine) throw new Error('LLM worker not initialised — send {kind:"init"} first');
  return engine;
};

const handleInit = async (msg: Extract<LlmInbound, { kind: 'init' }>): Promise<void> => {
  modelId = msg.modelId;
  engine = await CreateMLCEngine(msg.modelId, {
    initProgressCallback: (report) => {
      send({ kind: 'progress', report: { progress: report.progress, text: report.text } });
    },
  });
  send({ kind: 'ready', modelId });
};

const handleTutor = async (
  msg: Extract<LlmInbound, { kind: 'generateTutorResponse' }>,
): Promise<void> => {
  const e = ensureEngine();
  const messages = buildTutorPrompt(msg.pack, msg.sessionContext, msg.userInput);
  const stream = await e.chat.completions.create({
    messages: messages as ChatCompletionMessageParam[],
    stream: true,
    temperature: 0.7,
  });
  for await (const part of stream) {
    const delta = part.choices[0]?.delta.content ?? '';
    if (delta) send({ kind: 'chunk', requestId: msg.requestId, text: delta, done: false });
  }
  send({ kind: 'chunk', requestId: msg.requestId, text: '', done: true });
};

const handleExtract = async (msg: Extract<LlmInbound, { kind: 'extractItems' }>): Promise<void> => {
  const e = ensureEngine();
  const messages = buildExtractionPrompt(msg.pack, msg.transcript, msg.level, msg.topicTag);
  const result = await e.chat.completions.create({
    messages: messages as ChatCompletionMessageParam[],
    response_format: { type: 'json_object' },
    temperature: 0.3,
  });
  const text = result.choices[0]?.message.content ?? '';
  const items = parseExtractionResponse(text, msg.pack, msg.topicTag);
  send({ kind: 'extractionResult', requestId: msg.requestId, items });
};

const handleBenchmark = async (
  msg: Extract<LlmInbound, { kind: 'administeredBenchmark' }>,
): Promise<void> => {
  const e = ensureEngine();
  const messages = buildBenchmarkPrompt(msg.pack, msg.exchanges);
  const result = await e.chat.completions.create({
    messages: messages as ChatCompletionMessageParam[],
    response_format: { type: 'json_object' },
    temperature: 0.2,
  });
  const text = result.choices[0]?.message.content ?? '';
  const parsed = parseBenchmarkResponse(text, msg.pack);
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
        engine = null;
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
