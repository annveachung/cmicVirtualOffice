import { describe, expect, it } from 'vitest';
import { MAX_SAY_LENGTH, cleanMotion, cleanSay, isValidName, nameKey, newPlayer } from './protocol.js';
import { DEFAULT_STATUS } from './status.js';

describe('isValidName', () => {
  it('accepts 1–12 letters, numbers, spaces, _ and -', () => {
    for (const n of ['A', 'Ann', 'ann_chung', 'Ann-2', 'Mary Jane', 'abcdefghijkl', '  Ann  ']) expect(isValidName(n)).toBe(true);
  });

  it('rejects empty, too long, odd characters and non-strings', () => {
    for (const n of ['', '   ', 'abcdefghijklm', '<b>', 'Ann!', 'Zoë', '🙂', null, undefined, 42, {}]) expect(isValidName(n)).toBe(false);
  });
});

describe('nameKey', () => {
  it('treats names as the same ignoring case and outer spaces', () => {
    expect(nameKey(' Ann ')).toBe(nameKey('ann'));
    expect(nameKey('Ann')).not.toBe(nameKey('Anne'));
  });
});

describe('cleanMotion', () => {
  const ok = { x: 10, y: 20, dir: 'left', anim: 'walk' };

  it('keeps a valid motion and drops any extra fields', () => {
    expect(cleanMotion({ ...ok, evil: true })).toEqual(ok);
  });

  it('rejects junk', () => {
    const bad: unknown[] = [
      null,
      'move',
      { ...ok, x: '10' },
      { ...ok, x: Number.NaN },
      { ...ok, y: Number.POSITIVE_INFINITY },
      { ...ok, x: -1 },
      { ...ok, x: 1e9 },
      { ...ok, dir: 'diagonal' },
      { ...ok, anim: '' },
      { ...ok, anim: 'walk<script>' },
      { ...ok, anim: 'a'.repeat(25) },
    ];
    for (const m of bad) expect(cleanMotion(m)).toBeNull();
  });
});

describe('cleanSay', () => {
  it('trims, replaces control characters and caps the length', () => {
    expect(cleanSay('  hi  ')).toBe('hi');
    expect(cleanSay('a\nb\tc')).toBe('a b c');
    expect(cleanSay('x'.repeat(500))).toHaveLength(MAX_SAY_LENGTH);
  });

  it('returns null for nothing worth saying', () => {
    for (const t of ['', '   ', '\n\n', null, 5, {}]) expect(cleanSay(t)).toBeNull();
  });
});

describe('newPlayer', () => {
  it('starts someone at the spawn, idle, with the default status and a safe look', () => {
    const p = newPlayer('id1', '  Ann ', { skin: 999 }, { x: 5, y: 6 });
    expect(p).toMatchObject({ id: 'id1', name: 'Ann', x: 5, y: 6, dir: 'up', anim: 'idle', status: DEFAULT_STATUS, costume: false });
    expect(p.appearance.skin).toBe(0);
  });
});
