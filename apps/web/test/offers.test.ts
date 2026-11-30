import { describe, expect, it } from 'vitest';
import { cut, depth, type Facts, isNewPlayer, offers, pathOpen, rankedOpen } from '../src/home/offers.ts';

// What the launch screen's hand offers, and when the path and «Classé» open (ADR-0033).

const fresh: Facts = {
  games: 0,
  hasLast: false,
  lastOnline: false,
  lessonsDone: 0,
  lessonsTotal: 8,
  pathStarted: false,
  pathFinished: false,
  rankedProfile: false,
  daily: 'toPlay',
  hasPath: true,
  hasRanked: true,
  hasLessons: true,
};
const regular: Facts = { ...fresh, games: 12, hasLast: true, lessonsDone: 8 };

describe('the hand', () => {
  it('gives a new player the lessons, then a first game, and nothing else', () => {
    expect(isNewPlayer(fresh)).toBe(true);
    expect(offers(fresh)).toEqual(['lessons', 'first']);
    expect(offers({ ...fresh, hasLessons: false })).toEqual(['first']);
  });

  it('puts the day’s challenge on top while it waits, then the last game, the path and a ranked game', () => {
    expect(offers(regular)).toEqual(['daily', 'again', 'path', 'ranked']);
    expect(offers({ ...regular, daily: 'played' })).toEqual(['again', 'path', 'ranked']);
    expect(offers({ ...regular, daily: 'none', hasRanked: false })).toEqual(['again', 'path']);
  });

  it('keeps the lessons left at the back, never replays an online game, drops a finished path', () => {
    expect(offers({ ...regular, lessonsDone: 3 })).toEqual(['daily', 'again', 'path', 'ranked', 'lessons']);
    expect(offers({ ...regular, lastOnline: true })).toEqual(['daily', 'path', 'ranked']);
    expect(offers({ ...regular, pathFinished: true })).toEqual(['daily', 'again', 'ranked']);
  });

  it('offers a first game to a player who has played but kept no setup (a room, the day’s challenge)', () => {
    expect(offers({ ...fresh, games: 1 })).toEqual(['daily', 'first', 'lessons']);
  });
});

describe('what opens as the player plays', () => {
  it('opens the path after three games, the lessons all passed, or once it was started', () => {
    expect(pathOpen(fresh)).toBe(false);
    expect(pathOpen({ ...fresh, games: 2 })).toBe(false);
    expect(pathOpen({ ...fresh, games: 3 })).toBe(true);
    expect(pathOpen({ ...fresh, lessonsDone: 8 })).toBe(true);
    expect(pathOpen({ ...fresh, pathStarted: true })).toBe(true);
  });

  it('opens «Classé» after ten games, or at once for a device with a ranked profile', () => {
    expect(rankedOpen({ ...fresh, games: 9 })).toBe(false);
    expect(rankedOpen({ ...fresh, games: 10 })).toBe(true);
    expect(rankedOpen({ ...fresh, rankedProfile: true })).toBe(true);
    expect(offers({ ...regular, games: 9 })).not.toContain('ranked');
  });
});

describe('cutting the hand', () => {
  it('goes round the hand both ways', () => {
    expect(cut(0, 1, 4)).toBe(1);
    expect(cut(3, 1, 4)).toBe(0);
    expect(cut(0, -1, 4)).toBe(3);
    expect(cut(0, 1, 0)).toBe(0);
  });

  it('puts each card behind the top one in order', () => {
    expect([0, 1, 2, 3].map((i) => depth(i, 0, 4))).toEqual([0, 1, 2, 3]);
    expect([0, 1, 2, 3].map((i) => depth(i, 2, 4))).toEqual([2, 3, 0, 1]);
  });
});
