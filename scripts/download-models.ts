#!/usr/bin/env bun
/**
 * Download AI model files from Hugging Face into apps/web/public/models/.
 * Once present, Transformers.js loads from the local origin (no HF round-trips,
 * no COEP/CORP issues, fully offline). Files are gitignored — re-run this
 * script after `git clone` or when adding a new model.
 *
 * Usage:
 *   bun run download-models                     # all default models
 *   bun run download-models gemma-3-1b-it-ONNX  # one specific model
 */

import { mkdir, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

interface HfTreeEntry {
  readonly path: string;
  readonly type: 'file' | 'directory';
  readonly size?: number;
  readonly oid: string;
}

interface ModelManifest {
  readonly id: string;
  /**
   * Predicate for which files to download. Receives the relative path
   * inside the model repo. Default: every file the model's tokenizer +
   * config + the q4f16 ONNX shards.
   */
  readonly include: (path: string) => boolean;
}

const MANIFEST: readonly ModelManifest[] = [
  {
    // Default LLM — Gemma 3 1B (~750MB total at q4f16, text-only).
    id: 'onnx-community/gemma-3-1b-it-ONNX',
    include: (p) => {
      // Always grab non-ONNX root files (configs, tokenizer, chat template).
      if (!p.startsWith('onnx/')) return !p.endsWith('.gitattributes');
      // ONNX: only the q4f16 shards we actually load.
      return p.includes('model_q4f16');
    },
  },
  {
    // STT — Whisper-base (~145MB at fp16).
    id: 'onnx-community/whisper-base',
    include: (p) => {
      if (!p.startsWith('onnx/')) return !p.endsWith('.gitattributes');
      return p.includes('_fp16');
    },
  },
];

const ROOT = new URL('..', import.meta.url).pathname;
const PUBLIC_DIR = join(ROOT, 'apps', 'web', 'public', 'models');

const fileExists = async (path: string): Promise<boolean> => {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
};

const listTree = async (modelId: string, subdir = ''): Promise<readonly HfTreeEntry[]> => {
  const url = `https://huggingface.co/api/models/${modelId}/tree/main${subdir ? `/${subdir}` : ''}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to list ${url}: ${res.status} ${res.statusText}`);
  return (await res.json()) as readonly HfTreeEntry[];
};

const walkAllFiles = async (modelId: string): Promise<readonly HfTreeEntry[]> => {
  const collected: HfTreeEntry[] = [];
  const visit = async (subdir: string): Promise<void> => {
    const entries = await listTree(modelId, subdir);
    for (const e of entries) {
      if (e.type === 'file') collected.push(e);
      else if (e.type === 'directory') await visit(e.path);
    }
  };
  await visit('');
  return collected;
};

const fmtBytes = (n: number): string => {
  if (n < 1024) return `${n} B`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  return `${(n / 1024 ** 3).toFixed(2)} GB`;
};

const downloadFile = async (
  modelId: string,
  remotePath: string,
  localPath: string,
  expectedSize?: number,
): Promise<{ skipped: boolean; bytes: number }> => {
  if (await fileExists(localPath)) {
    if (typeof expectedSize === 'number') {
      const s = await stat(localPath);
      if (s.size === expectedSize) return { skipped: true, bytes: s.size };
      // Size mismatch — re-download
    } else {
      const s = await stat(localPath);
      return { skipped: true, bytes: s.size };
    }
  }
  const url = `https://huggingface.co/${modelId}/resolve/main/${remotePath}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  const buf = new Uint8Array(await res.arrayBuffer());
  await mkdir(dirname(localPath), { recursive: true });
  await writeFile(localPath, buf);
  return { skipped: false, bytes: buf.byteLength };
};

const downloadModel = async (m: ModelManifest): Promise<void> => {
  process.stdout.write(`\n${m.id}\n`);
  const tree = await walkAllFiles(m.id);
  const files = tree.filter((f) => m.include(f.path));
  const totalBytes = files.reduce((acc, f) => acc + (f.size ?? 0), 0);
  process.stdout.write(`  ${files.length} files · ${fmtBytes(totalBytes)} total\n`);
  let downloaded = 0;
  let skipped = 0;
  for (const f of files) {
    const localPath = join(PUBLIC_DIR, m.id, f.path);
    const sizeStr = f.size ? fmtBytes(f.size) : '?';
    process.stdout.write(`  ${f.path.padEnd(50)} ${sizeStr.padStart(10)}  `);
    try {
      const expectedSize = f.size;
      const result =
        expectedSize !== undefined
          ? await downloadFile(m.id, f.path, localPath, expectedSize)
          : await downloadFile(m.id, f.path, localPath);
      if (result.skipped) {
        process.stdout.write('cached\n');
        skipped++;
      } else {
        process.stdout.write('downloaded\n');
        downloaded++;
      }
    } catch (err) {
      process.stdout.write(`failed: ${err instanceof Error ? err.message : err}\n`);
    }
  }
  process.stdout.write(`  done · ${downloaded} downloaded, ${skipped} cached\n`);
};

const main = async (): Promise<void> => {
  const filter = process.argv.slice(2);
  const targets =
    filter.length > 0 ? MANIFEST.filter((m) => filter.some((f) => m.id.includes(f))) : MANIFEST;
  if (targets.length === 0) {
    console.error(`No models matched: ${filter.join(', ')}`);
    console.error(`Available:\n  ${MANIFEST.map((m) => m.id).join('\n  ')}`);
    process.exit(1);
  }
  await mkdir(PUBLIC_DIR, { recursive: true });
  for (const m of targets) {
    await downloadModel(m);
  }
  process.stdout.write(`\nAll models present in ${PUBLIC_DIR}\n`);
  process.stdout.write('Workers will load from the local origin instead of huggingface.co.\n');
};

void main();
