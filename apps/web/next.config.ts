import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: [
    '@lexilearn/config',
    '@lexilearn/content',
    '@lexilearn/srs',
    '@lexilearn/ui',
    '@lexilearn/workers',
    '@lexilearn/convex',
    '@lexilearn/testing',
  ],
  // Turbopack-native config — Next 16 enables Turbopack by default. The
  // alias stubs replace what was a webpack rule in Next 15 (block
  // `onnxruntime-node`, the Node-only sibling of `onnxruntime-web` that
  // Transformers.js conditionally requires).
  turbopack: {
    resolveAlias: {
      'onnxruntime-node': { browser: '@huggingface/transformers' },
      sharp: { browser: '@huggingface/transformers' },
    },
  },
  typedRoutes: true,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          // `credentialless` (vs `require-corp`) keeps cross-origin isolation
          // intact for WebGPU/SharedArrayBuffer while letting cross-origin
          // no-credentials responses (Hugging Face / xethub model weights)
          // land in the browser Cache API. With `require-corp`, HF responses
          // load fine but `cache.put()` silently rejects them because they
          // don't carry `Cross-Origin-Resource-Policy: cross-origin`. That
          // re-downloaded the model every page reload.
          { key: 'Cross-Origin-Embedder-Policy', value: 'credentialless' },
          { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' },
        ],
      },
      {
        // Self-hosted AI model weights — content-addressed by repo + filename,
        // so the contents at a given URL never change. Cache forever.
        source: '/models/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
          { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;
