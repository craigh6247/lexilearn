/**
 * Worker message contracts (NFR-16). Every postMessage in either direction MUST
 * use one of these discriminated unions. Untyped postMessage calls are forbidden
 * (CLAUDE.md §6.1).
 */

import type {
  ContentPack,
  KnowledgeItemCandidate,
  LevelResult,
  SessionContext,
} from '@lexilearn/content';

export type Backend = 'webgpu' | 'wasm';

export interface ProgressReport {
  /** 0–1. */
  readonly progress: number;
  readonly text: string;
}

/* ---------- LLM ---------- */

export type LlmInbound =
  | {
      readonly kind: 'init';
      readonly backend: Backend;
      readonly modelId: string;
    }
  | {
      readonly kind: 'generateTutorResponse';
      readonly requestId: string;
      readonly pack: ContentPack;
      readonly sessionContext: SessionContext;
      readonly userInput: string;
    }
  | {
      readonly kind: 'extractItems';
      readonly requestId: string;
      readonly pack: ContentPack;
      readonly transcript: string;
      readonly level: string;
      readonly topicTag: string;
    }
  | {
      readonly kind: 'administeredBenchmark';
      readonly requestId: string;
      readonly pack: ContentPack;
      readonly exchanges: SessionContext['recentExchanges'];
    }
  | {
      readonly kind: 'terminate';
    };

export type LlmOutbound =
  | {
      readonly kind: 'progress';
      readonly report: ProgressReport;
    }
  | {
      readonly kind: 'ready';
      readonly modelId: string;
      readonly loadDurationMs: number;
      /** True if every weight file came from the browser Cache API. */
      readonly fromCache: boolean;
    }
  | {
      readonly kind: 'chunk';
      readonly requestId: string;
      readonly text: string;
      readonly done: boolean;
    }
  | {
      readonly kind: 'extractionResult';
      readonly requestId: string;
      readonly items: readonly KnowledgeItemCandidate[];
    }
  | {
      readonly kind: 'benchmarkResult';
      readonly requestId: string;
      readonly result: LevelResult;
    }
  | {
      readonly kind: 'error';
      readonly requestId?: string;
      readonly message: string;
    };

/* ---------- STT ---------- */

export type SttInbound =
  | {
      readonly kind: 'init';
      readonly backend: Backend;
      readonly modelId: string;
    }
  | {
      readonly kind: 'transcribe';
      readonly requestId: string;
      /** PCM Float32, 16 kHz mono. */
      readonly pcm: Float32Array;
      readonly languageHint?: string;
    }
  | {
      readonly kind: 'terminate';
    };

export type SttOutbound =
  | {
      readonly kind: 'progress';
      readonly report: ProgressReport;
    }
  | {
      readonly kind: 'ready';
      readonly modelId: string;
      readonly loadDurationMs: number;
      readonly fromCache: boolean;
    }
  | {
      readonly kind: 'transcript';
      readonly requestId: string;
      readonly text: string;
      readonly durationMs: number;
    }
  | {
      readonly kind: 'error';
      readonly requestId?: string;
      readonly message: string;
    };
