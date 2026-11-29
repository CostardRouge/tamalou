import type { GameEvent, RoundResult } from '@tamalou/shared';
import { describe, expect, it } from 'vitest';
import {
  earnFeats,
  emptyProgress,
  FEATS,
  featById,
  gameFeats,
  lastFeat,
  mergeProgress,
  readProgress,
  recordStep,
  STEPS,
  stateFeats,
  stepsOf,
} from '../src/index.ts';

const ME = 'you';
const card = { id: 1, rank: '7', suit: 'H', deck: 0 } as const;
const start = (round: number): GameEvent => ({
  type: 'roundStarted',
  round,
  starter: ME,
  players: [ME, 'bot1'],
  discardTop: card,
});
const end = (r: Partial<RoundResult>): GameEvent => ({
  type: 'roundEnded',
  result: { round: 1, caller: null, callerFailed: false, scores: [], eliminated: [], ...r },
});
const quick = (player: string, owner: string): GameEvent => ({
  type: 'quickDiscard',
  player,
  target: { player: owner, slot: 0 },
  card,
});
const peek = (owner: string): GameEvent => ({ type: 'peeked', to: ME, target: { player: owner, slot: 1 }, card });
const winner: GameEvent = { type: 'gameEnded', winners: [ME], totals: [] };

describe('the achievements', () => {
  it('have unique ids', () => {
    expect(new Set(FEATS.map((f) => f.id)).size).toBe(FEATS.length);
    expect(featById('nope')).toBeUndefined();
  });

  it('read a made call, a low round and a win with no power from one game', () => {
    const events = [start(1), end({ caller: ME, scores: [{ player: ME, hand: -1, scored: -1, total: -1 }] }), winner];
    expect(gameFeats(events, ME)).toEqual(['firstCall', 'zero', 'noPower']);
    expect(gameFeats(events, 'bot1')).toEqual([]);
  });

  it('do not count a failed call, nor a win with a power played', () => {
    const events: GameEvent[] = [
      start(1),
      { type: 'powerUsed', player: ME, power: 'peekOwn', targets: [] },
      end({ caller: ME, callerFailed: true, scores: [{ player: ME, hand: 3, scored: 13, total: 13 }] }),
      winner,
    ];
    expect(gameFeats(events, ME)).toEqual([]);
  });

  it('count quick discards and looks round by round', () => {
    const split = [start(1), quick(ME, ME), peek('bot1'), peek('bot1'), start(2), quick(ME, ME), peek('bot1')];
    expect(gameFeats(split, ME)).toEqual([]);
    const together = [start(1), quick(ME, ME), quick(ME, 'bot1'), peek('bot1'), peek('bot1'), peek('bot1')];
    expect(gameFeats(together, ME)).toEqual(['steal', 'doubleQuick', 'spy']);
    // My own cards looked at are not spying, and another's quick discard is not mine.
    expect(gameFeats([start(1), peek(ME), peek(ME), peek(ME), quick('bot1', ME)], ME)).toEqual([]);
  });

  it('give the queen’s when a look-then-swap and a made call share a round', () => {
    const swap: GameEvent = { type: 'powerUsed', player: ME, power: 'peekThenSwap', targets: [] };
    expect(gameFeats([start(1), swap, end({ caller: ME })], ME)).toContain('queen');
    expect(gameFeats([start(1), swap, end({}), start(2), end({ caller: ME })], ME)).not.toContain('queen');
  });

  it('read the rest from what the device keeps', () => {
    const none = {
      progress: emptyProgress(),
      lessonsDone: new Set<string>(),
      allLessons: false,
      bestStreak: 6,
      dailyDone: false,
    };
    expect(stateFeats(none)).toEqual([]);
    let progress = emptyProgress();
    for (const s of stepsOf(2)) progress = recordStep(progress, s.id, [true, true, true], '2026-12-01').progress;
    expect(stateFeats({ ...none, progress, allLessons: true, bestStreak: 7, dailyDone: true })).toEqual([
      'scholar',
      'daily',
      'week',
      'grandSlam',
      'cafe',
    ]);
    for (const s of STEPS) progress = recordStep(progress, s.id, [true, false, false], '2026-12-02').progress;
    expect(stateFeats({ ...none, progress })).toEqual(['grandSlam', 'cafe', 'boss']);
  });

  it('are won once, on their first day, kept through a file and a merge', () => {
    const first = earnFeats(emptyProgress(), ['zero', 'zero', 'nope'], '2026-11-29');
    expect(first.fresh).toEqual(['zero']);
    const again = earnFeats(first.progress, ['zero', 'steal'], '2026-11-30');
    expect(again.fresh).toEqual(['steal']);
    expect(again.progress.feats).toEqual({ zero: '2026-11-29', steal: '2026-11-30' });
    expect(earnFeats(again.progress, ['zero'], '2026-12-01').progress).toBe(again.progress);
    expect(lastFeat(again.progress)).toEqual({ id: 'steal', day: '2026-11-30' });
    expect(lastFeat(emptyProgress())).toBeNull();
    expect(readProgress(JSON.parse(JSON.stringify(again.progress)))).toEqual(again.progress);
    expect(readProgress({ feats: { zero: 'x', 'no way': '2026-11-29', later: '2026-11-29' } }).feats).toEqual({
      later: '2026-11-29',
    });
    const other = earnFeats(emptyProgress(), ['zero', 'spy'], '2026-11-28').progress;
    expect(mergeProgress(again.progress, other).feats).toEqual({
      zero: '2026-11-28',
      steal: '2026-11-30',
      spy: '2026-11-28',
    });
  });
});
