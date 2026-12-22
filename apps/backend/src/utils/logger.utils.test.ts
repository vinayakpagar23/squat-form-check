import { describe, expect, it } from 'vitest';

import { sanitizeLogMeta } from './logger.utils';

describe('sanitizeLogMeta', () => {
  it('redacts sensitive keys at any depth', () => {
    const result = sanitizeLogMeta({
      user: { ownerToken: 'abc', name: 'x' },
      headers: { authorization: 'Bearer y' },
      apiKey: 'k',
      list: [{ password: 'p' }],
    });

    expect(result).toEqual({
      user: { ownerToken: '[redacted]', name: 'x' },
      headers: { authorization: '[redacted]' },
      apiKey: '[redacted]',
      list: [{ password: '[redacted]' }],
    });
  });

  it('turns errors into plain objects so JSON logs keep the message and stack', () => {
    const result = sanitizeLogMeta(new Error('boom')) as Record<string, unknown>;

    expect(result.message).toBe('boom');
    expect(result.stack).toContain('boom');
  });

  it('stops at a fixed depth', () => {
    const deep = { a: { b: { c: { d: { e: { f: 1 } } } } } };

    expect(JSON.stringify(sanitizeLogMeta(deep))).toContain('[truncated]');
  });
});
