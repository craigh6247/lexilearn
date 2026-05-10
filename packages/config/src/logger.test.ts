import { describe, expect, it, mock } from 'bun:test';
import { createLogger } from './logger.ts';

describe('createLogger', () => {
  it('respects scope in the prefix', () => {
    const log = mock(() => {});
    const original = console.log;
    console.log = log;
    try {
      createLogger('test').info('hello');
      expect(log).toHaveBeenCalledWith('[info] [test]', 'hello');
    } finally {
      console.log = original;
    }
  });

  it('routes errors to console.error', () => {
    const err = mock(() => {});
    const original = console.error;
    console.error = err;
    try {
      createLogger('x').error('boom');
      expect(err).toHaveBeenCalled();
    } finally {
      console.error = original;
    }
  });
});
