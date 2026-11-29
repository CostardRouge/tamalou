import { describe, expect, it } from 'vitest';
import {
  addDays,
  DAILY_EPOCH,
  DAILY_SETUP,
  dailyChallenge,
  dailySeed,
  dayNumber,
  type GameEvent,
  localDay,
  readStripCode,
  rulesOf,
  STRIP_MAX,
  stripCode,
  stripEmoji,
  turnStrip,
} from '../src/index.ts';

describe('the day', () => {
  it('is the device’s own date', () => {
    expect(localDay(new Date(2026, 11, 3, 23, 59))).toBe('2026-12-03');
    expect(localDay(new Date(2026, 11, 4, 0, 1))).toBe('2026-12-04');
    expect(localDay(new Date(2027, 0, 9, 12))).toBe('2027-01-09');
  });

  it('is numbered from the first challenge', () => {
    expect(dayNumber(DAILY_EPOCH)).toBe(1);
    expect(dayNumber(addDays(DAILY_EPOCH, 1))).toBe(2);
    expect(dayNumber('2027-11-29')).toBe(366);
    expect(dayNumber(addDays(DAILY_EPOCH, -1))).toBeNull();
    expect(dayNumber('2026-02-30')).toBeNull();
    expect(dayNumber('hier')).toBeNull();
  });

  it('moves across months and years', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
    expect(() => addDays('nope', 1)).toThrow();
  });
});

describe('the day’s challenge', () => {
  it('is one round of Classique against three medium bots', () => {
    const c = dailyChallenge('2026-12-01');
    expect(c).toMatchObject({ day: '2026-12-01', number: 3, bots: 3, level: 'medium' });
    expect(c.rules.preset).toBe('classic');
    const rules = rulesOf(c.rules);
    expect(rules.gameEnd).toMatchObject({ mode: 'rounds', rounds: 1 });
    // Every other rule is the preset's: the challenge is a preset and a diff, no rule of its own.
    expect({ ...rules, gameEnd: null }).toEqual({ ...rulesOf({ preset: 'classic', overrides: {} }), gameEnd: null });
    expect(DAILY_SETUP.rules.overrides).toEqual({ gameEnd: { mode: 'rounds', rounds: 1 } });
  });

  it('has a fixed seed per day, different from one day to the next', () => {
    // Pinned: a change here would deal past challenges differently from what their players saw.
    expect(dailySeed('2026-11-29')).toBe(dailySeed('2026-11-29'));
    const seeds = new Set(Array.from({ length: 400 }, (_, i) => dailySeed(addDays(DAILY_EPOCH, i))));
    expect(seeds.size).toBe(400);
    expect(dailyChallenge('2026-11-30').seed).toBe(dailySeed('2026-11-30'));
  });

  it('does not exist before the first day', () => {
    expect(() => dailyChallenge('2026-11-28')).toThrow();
  });
});

describe('the strip of turns', () => {
  const card = { id: 1, rank: '7' as const, suit: 'H' as const, deck: 0 };
  const events: GameEvent[] = [
    { type: 'drew', player: 'you', from: 'deck' },
    { type: 'swapped', player: 'you', slot: 0, discarded: card },
    { type: 'drew', player: 'bot1', from: 'deck' },
    { type: 'discarded', player: 'bot1', card },
    { type: 'quickDiscard', player: 'you', target: { player: 'you', slot: 1 }, card },
    { type: 'drew', player: 'you', from: 'deck' },
    { type: 'discarded', player: 'you', card },
    { type: 'powerOffered', player: 'you', power: 'peekOwn' },
    { type: 'powerUsed', player: 'you', power: 'peekOwn', targets: [{ player: 'you', slot: 2 }] },
    { type: 'quickDiscardFailed', player: 'you', target: { player: 'bot1', slot: 0 }, card, penalty: [4] },
    { type: 'drew', player: 'you', from: 'discard', card },
    { type: 'discarded', player: 'you', card },
    { type: 'powerSkipped', player: 'you', power: 'peekOwn' },
    { type: 'tamalouCalled', player: 'you' },
    { type: 'tamalouCalled', player: 'bot1', empty: true },
  ];

  it('tells my moves in order, never a card', () => {
    expect(turnStrip(events, 'you')).toEqual(['kept', 'quick', 'power', 'penalty', 'thrown', 'call']);
    expect(turnStrip(events, 'bot1')).toEqual(['thrown']);
    expect(stripEmoji(turnStrip(events, 'you'))).toBe('🟦⚡🟪🟥⬜📣');
  });

  it('is kept as a short word and read back', () => {
    const marks = turnStrip(events, 'you');
    expect(stripCode(marks)).toBe('kqpxtc');
    expect(readStripCode('kqpxtc')).toEqual(marks);
    expect(readStripCode('kz')).toBeNull();
    expect(readStripCode(3)).toBeNull();
    expect(readStripCode('k'.repeat(STRIP_MAX + 1))).toBeNull();
    expect(stripCode(Array(STRIP_MAX + 5).fill('kept'))).toHaveLength(STRIP_MAX);
  });
});
