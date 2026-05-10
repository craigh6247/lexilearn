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
  experimental: {
    typedRoutes: true,
  },
  webpack: (config) => {
    // Transformers.js v3 conditionally requires onnxruntime-node for Node;
    // we only target the browser, so stub it out for every webpack pass
    // (client, edge, and Web Worker bundles all walk through here).
    config.resolve = config.resolve ?? {};
    config.resolve.alias = {
      ...(config.resolve.alias ?? {}),
      'onnxruntime-node': false,
      sharp$: false,
    };
    config.module = config.module ?? {};
    config.module.rules = config.module.rules ?? [];
    // Skip native binary files that webpack tries to parse as JS.
    config.module.rules.push({ test: /\.node$/, loader: 'ignore-loader' });
    return config;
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
