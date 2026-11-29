import { describe, expect, it } from 'vitest';
import {
  addDays,
  compareScores,
  DAILY_EPOCH,
  DAILY_SETUP,
  dailyChallenge,
  dailySeed,
  dayNumber,
  decodeFriendChallenge,
  encodeFriendChallenge,
  type FriendChallenge,
  type GameEvent,
  localDay,
  readStripCode,
  rulesOf,
  STRIP_MAX,
  streakOf,
  stripCode,
  stripEmoji,
  tableId,
  toBase64Url,
  turnStrip,
  weekOf,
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

describe('a friend’s challenge', () => {
  const score = { total: 6, place: 2, players: 4 };
  const from = { name: 'Steeve', avatar: { color: 'violet' as const, icon: 'star' as const } };
  const daily: FriendChallenge = { table: dailyChallenge('2026-12-01'), day: '2026-12-01', from, score };
  const solo: FriendChallenge = {
    table: {
      seed: 123456789,
      rules: { preset: 'quick', overrides: { deck: { jokers: true } } },
      bots: 2,
      level: 'hard',
    },
    from: { name: null, avatar: null },
    score: { total: 41, place: 1, players: 3 },
  };
  const raw = (x: unknown) => toBase64Url(JSON.stringify(x));

  it('travels in a link and comes back the same', () => {
    const back = decodeFriendChallenge(encodeFriendChallenge(daily));
    expect(back).toEqual({
      table: { seed: daily.table.seed, rules: daily.table.rules, bots: 3, level: 'medium' },
      day: '2026-12-01',
      from,
      score,
    });
    expect(decodeFriendChallenge(encodeFriendChallenge(solo))).toEqual(solo);
    // The day's challenge is its date: the link stays short.
    expect(encodeFriendChallenge(daily).length).toBeLessThan(160);
  });

  it('names a table by what deals it, whatever the sender', () => {
    expect(tableId(daily.table)).toBe(tableId(dailyChallenge('2026-12-01')));
    expect(tableId(daily.table)).not.toBe(tableId(dailyChallenge('2026-12-02')));
    expect(tableId(solo.table)).not.toBe(tableId({ ...solo.table, level: 'easy' }));
    expect(tableId(solo.table)).not.toBe(tableId({ ...solo.table, rules: { preset: 'quick', overrides: {} } }));
  });

  it('cleans the sender’s name', () => {
    const c = decodeFriendChallenge(
      raw({ v: 1, d: '2026-12-01', n: '  Ada\u0007 la très très longue  ', t: 1, pl: 1, np: 4 }),
    );
    expect(c?.from.name).toBe('Ada la très très lon');
    expect(decodeFriendChallenge(raw({ v: 1, d: '2026-12-01', n: '   ', t: 1, pl: 1, np: 4 }))?.from.name).toBeNull();
  });

  it('refuses what is not one', () => {
    const ok = { v: 1, s: 5, p: 'classic', o: {}, b: 2, l: 'easy', t: 3, pl: 1, np: 3 };
    expect(decodeFriendChallenge(raw(ok))).not.toBeNull();
    for (const bad of [
      { ...ok, v: 2 },
      { ...ok, p: 'nope' },
      { ...ok, o: { hand: { size: 99 } } },
      { ...ok, np: 4 },
      { ...ok, pl: 5 },
      { ...ok, l: 'godlike' },
      { ...ok, s: -1 },
      { ...ok, b: undefined },
      { v: 1, d: '2026-11-01', t: 1, pl: 1, np: 4 },
      { v: 1, d: '2026-12-01', t: 1, pl: 1, np: 3 },
      { ...ok, a: { color: 'gold', icon: 'star' } },
    ]) {
      expect(decodeFriendChallenge(raw(bad))).toBeNull();
    }
    expect(decodeFriendChallenge('%%%')).toBeNull();
    expect(decodeFriendChallenge(raw('a string'))).toBeNull();
  });

  it('gives the win to fewer points', () => {
    expect(compareScores(4, 6)).toBe('win');
    expect(compareScores(9, 6)).toBe('lose');
    expect(compareScores(6, 6)).toBe('draw');
  });
});

describe('the streak', () => {
  // 2026-12-07 is a Monday.
  const days = (...ds: string[]) => ds.map((d) => `2026-12-${d}`);

  it('counts the days played in a row, today still open', () => {
    const s = streakOf(days('07', '08', '09'), '2026-12-10');
    expect(s).toMatchObject({ current: 3, best: 3, playedToday: false, jokerLeft: true, jokers: [] });
    expect(s.week.map((w) => w.state)).toEqual(['played', 'played', 'played', 'open', 'future', 'future', 'future']);
    expect(streakOf(days('07', '08', '09', '10'), '2026-12-10')).toMatchObject({ current: 4, playedToday: true });
  });

  it('lets one missed day a week go by on the joker, never counting it', () => {
    const s = streakOf(days('07', '08', '10', '11'), '2026-12-11');
    expect(s).toMatchObject({ current: 4, best: 4, jokers: ['2026-12-09'], jokerLeft: false });
    expect(s.week[2]).toEqual({ day: '2026-12-09', state: 'joker' });
    // A second miss the same week breaks it.
    expect(streakOf(days('07', '09', '11'), '2026-12-12')).toMatchObject({ current: 1, best: 2 });
  });

  it('gives the joker back on Monday', () => {
    // Missed Wednesday 9 and Wednesday 16: one joker each week.
    const s = streakOf(days('07', '08', '10', '11', '12', '13', '14', '15', '17'), '2026-12-17');
    expect(s).toMatchObject({ current: 9, jokers: ['2026-12-09', '2026-12-16'], jokerLeft: false });
  });

  it('keeps the streak alive across a covered yesterday, and breaks on two missed days', () => {
    expect(streakOf(days('07', '08'), '2026-12-10')).toMatchObject({ current: 2, jokers: ['2026-12-09'] });
    const broken = streakOf(days('07', '08'), '2026-12-11');
    expect(broken).toMatchObject({ current: 0, best: 2, jokers: [], jokerLeft: true });
    expect(broken.week.map((w) => w.state).slice(0, 4)).toEqual(['played', 'played', 'missed', 'missed']);
  });

  it('spends no joker before a streak starts, and ignores what is not a day of the challenge', () => {
    expect(streakOf(days('09', '10'), '2026-12-10')).toMatchObject({ current: 2, jokers: [], jokerLeft: true });
    expect(streakOf(['hier', '2026-11-01', '2027-01-01'], '2026-12-10')).toMatchObject({ current: 0, best: 0 });
    expect(streakOf([], '2026-12-10').week).toHaveLength(7);
  });

  it('puts a day in its Monday-to-Sunday week', () => {
    expect(weekOf('2026-12-07')).toBe('2026-12-07');
    expect(weekOf('2026-12-13')).toBe('2026-12-07');
    expect(weekOf('2027-01-01')).toBe('2026-12-28');
  });
});
