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
  experimental: {
    typedRoutes: true,
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Cross-Origin-Embedder-Policy', value: 'require-corp' },
          { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;
