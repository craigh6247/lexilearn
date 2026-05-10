type EnvShape = {
  NEXT_PUBLIC_CONVEX_URL?: string;
  CONVEX_DEPLOYMENT?: string;
  LEXILEARN_KEY_SECRET?: string;
  LEXILEARN_LOG_LEVEL?: 'debug' | 'info' | 'warn' | 'error';
  NODE_ENV?: 'development' | 'production' | 'test';
};

const read = (key: keyof EnvShape): string | undefined => {
  if (typeof process === 'undefined') return undefined;
  return process.env[key];
};

export const env = {
  convexUrl: () => read('NEXT_PUBLIC_CONVEX_URL'),
  convexDeployment: () => read('CONVEX_DEPLOYMENT'),
  keySecret: () => read('LEXILEARN_KEY_SECRET'),
  isProd: () => read('NODE_ENV') === 'production',
  isTest: () => read('NODE_ENV') === 'test',
};

export const requireEnv = (key: keyof EnvShape): string => {
  const value = read(key);
  if (!value) throw new Error(`Required env var ${key} is not set`);
  return value;
};
