import { playMatch } from '@tamalou/bots';
import { LESSON_IDS } from '@tamalou/lessons';
import { type GameEvent, PRESETS, type RoundResult, rulesOf } from '@tamalou/shared';
import { describe, expect, it } from 'vitest';
import {
  CHAPTERS,
  countStars,
  currentStep,
  emptyProgress,
  goalMet,
  goalsMet,
  isWon,
  keepReward,
  MAX_STARS,
  mergeProgress,
  pathDone,
  readProgress,
  recordStep,
  rewardStep,
  STEPS,
  starsOf,
  statusOf,
  stepById,
  stepNumber,
  stepsOf,
  totalStars,
  unlockedRewards,
} from '../src/index.ts';

const ME = 'you';
const card = { id: 1, rank: '7', suit: 'H', deck: 0 } as const;
const round = (r: Partial<RoundResult>): GameEvent => ({
  type: 'roundEnded',
  result: { round: 1, caller: null, callerFailed: false, scores: [], eliminated: [], ...r },
});

describe('the steps', () => {
  it('are fifteen in three chapters, ids unique, the first goal always a win', () => {
    expect(STEPS).toHaveLength(15);
    expect(MAX_STARS).toBe(45);
    expect(new Set(STEPS.map((s) => s.id)).size).toBe(STEPS.length);
    expect(CHAPTERS.map((c) => stepsOf(c.id).length)).toEqual([5, 5, 5]);
    for (const s of STEPS) expect(s.goals[0]).toEqual({ kind: 'win' });
    expect(stepNumber('look')).toBe(1);
    expect(stepNumber('final')).toBe(15);
    expect(stepById('nope')).toBeUndefined();
  });

  it('impose rules by a preset and a diff that parse, short games only', () => {
    for (const s of STEPS) {
      expect(PRESETS.some((p) => p.id === s.rules.preset)).toBe(true);
      const rules = rulesOf(s.rules);
      expect(rules.gameEnd.mode).toBe('rounds');
      expect(rules.gameEnd.rounds).toBeLessThanOrEqual(3);
    }
  });

  it('teach every lesson in chapter 1, and only there', () => {
    const taught = stepsOf(1).flatMap((s) => s.lessons);
    expect([...taught].sort()).toEqual([...LESSON_IDS].sort());
    for (const s of stepsOf(1)) expect(s.goals.some((g) => g.kind === 'lessons')).toBe(true);
    for (const s of STEPS.filter((x) => x.chapter > 1)) {
      expect(s.lessons).toEqual([]);
      expect(s.goals.some((g) => g.kind === 'lessons')).toBe(false);
    }
  });

  it('grow stronger: easy bots, then novice and medium ones, then hard', () => {
    const levels = CHAPTERS.map((c) => new Set(stepsOf(c.id).flatMap((s) => s.bots.map((b) => b.level))));
    expect(levels.map((l) => [...l].sort())).toEqual([['easy'], ['medium', 'novice'], ['hard']]);
    // Step P3: the café opens on the novice bot, which no other chapter seats, and ends on medium bots only.
    const cafe = stepsOf(2);
    expect(cafe[0]?.bots.map((b) => b.level)).toEqual(['novice']);
    expect(cafe.at(-1)?.bots.map((b) => b.level)).toEqual(['medium', 'medium']);
  });

  it('give Irisé at the end of chapter 2 and Holo at the end of the path', () => {
    expect(rewardStep('iris')?.id).toBe(stepsOf(2).at(-1)?.id);
    expect(rewardStep('holo')?.id).toBe(STEPS.at(-1)?.id);
  });

  it('are played to their end by bots, every one', () => {
    for (const [i, s] of STEPS.entries()) {
      const levels = ['medium' as const, ...s.bots.map((b) => b.level)];
      const match = playMatch({ seed: 1000 + i, rules: rulesOf(s.rules), levels });
      expect(match.outcome, s.id).toBe('finished');
    }
  });
});

describe('the goals', () => {
  it('read a win, a made call and a low round from the events', () => {
    const events: GameEvent[] = [
      round({ caller: ME, callerFailed: false, scores: [{ player: ME, hand: 3, scored: 3, total: 3 }] }),
      { type: 'gameEnded', winners: [ME], totals: [{ player: ME, total: 3 }] },
    ];
    expect(goalMet({ kind: 'win' }, events, ME)).toBe(true);
    expect(goalMet({ kind: 'win' }, events, 'bot1')).toBe(false);
    expect(goalMet({ kind: 'call' }, events, ME)).toBe(true);
    expect(goalMet({ kind: 'under', points: 5 }, events, ME)).toBe(true);
    expect(goalMet({ kind: 'under', points: 3 }, events, ME)).toBe(false);
  });

  it('do not count a failed call, nor a round under the line by someone else', () => {
    const events = [
      round({ caller: ME, callerFailed: true, scores: [{ player: 'bot1', hand: 0, scored: 0, total: 0 }] }),
    ];
    expect(goalMet({ kind: 'call' }, events, ME)).toBe(false);
    expect(goalMet({ kind: 'under', points: 5 }, events, ME)).toBe(false);
  });

  it('read the powers and the quick discards I played', () => {
    const look: GameEvent = { type: 'powerUsed', player: ME, power: 'peekOther', targets: [] };
    const swap: GameEvent = { type: 'powerUsed', player: ME, power: 'peekThenSwap', targets: [] };
    const mine: GameEvent = { type: 'quickDiscard', player: ME, target: { player: ME, slot: 0 }, card };
    const theirs: GameEvent = { type: 'quickDiscard', player: ME, target: { player: 'bot1', slot: 2 }, card };
    expect(goalMet({ kind: 'look' }, [look], ME)).toBe(true);
    expect(goalMet({ kind: 'look' }, [swap], ME)).toBe(false);
    expect(goalMet({ kind: 'swap' }, [swap], ME)).toBe(true);
    expect(goalMet({ kind: 'look' }, [look], 'bot1')).toBe(false);
    expect(goalMet({ kind: 'quick' }, [mine], ME)).toBe(true);
    expect(goalMet({ kind: 'steal' }, [mine], ME)).toBe(false);
    expect(goalMet({ kind: 'steal' }, [theirs], ME)).toBe(true);
  });

  it('take the lessons from the caller', () => {
    const step = stepById('look');
    if (!step) throw new Error('look');
    expect(goalsMet(step, [], ME, true)).toEqual([false, false, true]);
    expect(goalsMet(step, [], ME)).toEqual([false, false, false]);
  });
});

describe('the progress', () => {
  const first = STEPS[0]?.id ?? '';
  const second = STEPS[1]?.id ?? '';

  it('opens the first step only, and the next once a step is won', () => {
    let p = emptyProgress();
    expect(statusOf(p, 0)).toBe('open');
    expect(statusOf(p, 1)).toBe('locked');
    expect(statusOf(p, 99)).toBe('locked');
    expect(currentStep(p).id).toBe(first);
    // A game lost but with a goal met: a star, the step not won.
    p = recordStep(p, first, [false, true, false], '2026-11-29').progress;
    expect(isWon(p, STEPS[0] as never)).toBe(false);
    expect(statusOf(p, 1)).toBe('locked');
    const won = recordStep(p, first, [true, false, false], '2026-11-30');
    expect(won.firstWin).toBe(true);
    expect(won.fresh).toEqual([0]);
    p = won.progress;
    expect(statusOf(p, 0)).toBe('won');
    expect(statusOf(p, 1)).toBe('open');
    expect(currentStep(p).id).toBe(second);
    expect(p.days).toEqual(['2026-11-29', '2026-11-30']);
  });

  it('keeps a star once won, and never stores the lessons one', () => {
    let p = recordStep(emptyProgress(), first, [true, true, true], '2026-11-29').progress;
    p = recordStep(p, first, [false, false, false], '2026-11-29').progress;
    expect(p.stars[first]).toBe(3);
    const step = STEPS[0];
    if (!step) throw new Error('step');
    expect(countStars(starsOf(p, step))).toBe(2);
    expect(countStars(starsOf(p, step, new Set(step.lessons)))).toBe(3);
    expect(totalStars(p, new Set(step.lessons))).toBe(3);
    expect(p.days).toEqual(['2026-11-29']);
  });

  it('gives a step reward once, on its first win, and lists what is unlocked', () => {
    const last = STEPS.at(-1);
    if (!last) throw new Error('last');
    const won = recordStep(emptyProgress(), last.id, [true, false, false], '2026-12-01');
    expect(won.reward).toBe('holo');
    expect(unlockedRewards(won.progress)).toEqual(['holo']);
    expect(recordStep(won.progress, last.id, [true, true, true], '2026-12-02').reward).toBeUndefined();
    expect(unlockedRewards(keepReward(emptyProgress(), 'iris'))).toEqual(['iris']);
    expect(keepReward(keepReward(emptyProgress(), 'iris'), 'iris').kept).toEqual(['iris']);
    expect(keepReward(emptyProgress(), 'none').kept).toEqual([]);
  });

  it('is done once every step is won', () => {
    let p = emptyProgress();
    for (const s of STEPS) p = recordStep(p, s.id, [true, false, false], '2026-12-01').progress;
    expect(pathDone(p)).toBe(true);
    expect(currentStep(p).id).toBe(STEPS.at(-1)?.id);
  });

  it('reads back what it wrote, leaves out what it does not understand, keeps unknown step ids', () => {
    const p = recordStep(keepReward(emptyProgress(), 'holo'), first, [true, true, false], '2026-11-29').progress;
    expect(readProgress(JSON.parse(JSON.stringify(p)))).toEqual(p);
    expect(readProgress(null)).toEqual(emptyProgress());
    expect(
      readProgress({
        stars: { later: 5, bad: 9, 'no way': 1, zero: 0 },
        days: ['2026-11-29', 'x', 3],
        kept: ['holo', 'x'],
      }),
    ).toEqual({ stars: { later: 5 }, days: ['2026-11-29'], kept: ['holo'], feats: {} });
  });

  it('merges two devices: every star and every day of both', () => {
    const a = recordStep(emptyProgress(), first, [true, false, false], '2026-11-29').progress;
    const b = keepReward(recordStep(emptyProgress(), first, [false, true, false], '2026-11-30').progress, 'iris');
    expect(mergeProgress(a, b)).toEqual({
      stars: { [first]: 3 },
      days: ['2026-11-29', '2026-11-30'],
      kept: ['iris'],
      feats: {},
    });
  });
});
