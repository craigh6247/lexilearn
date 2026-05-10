type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface Logger {
  debug(message: string, ...args: unknown[]): void;
  info(message: string, ...args: unknown[]): void;
  warn(message: string, ...args: unknown[]): void;
  error(message: string, ...args: unknown[]): void;
}

const LEVEL_RANK: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const envLevel = (): LogLevel => {
  const raw =
    (typeof process !== 'undefined' ? process.env.LEXILEARN_LOG_LEVEL : undefined) ?? 'info';
  if (raw === 'debug' || raw === 'info' || raw === 'warn' || raw === 'error') return raw;
  return 'info';
};

export const createLogger = (scope: string): Logger => {
  const min = LEVEL_RANK[envLevel()];
  const emit = (level: LogLevel, message: string, args: unknown[]): void => {
    if (LEVEL_RANK[level] < min) return;
    const prefix = `[${level}] [${scope}]`;
    const target =
      level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;
    target(prefix, message, ...args);
  };
  return {
    debug: (m, ...a) => emit('debug', m, a),
    info: (m, ...a) => emit('info', m, a),
    warn: (m, ...a) => emit('warn', m, a),
    error: (m, ...a) => emit('error', m, a),
  };
};
