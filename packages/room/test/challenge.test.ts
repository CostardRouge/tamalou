import { legalActions } from '@tamalou/engine';
import { dailyChallenge, type GameEvent } from '@tamalou/shared';
import { describe, expect, it } from 'vitest';
import { challengeSeating, Table } from '../src/index.ts';
import { FakeClock } from './clock.ts';

/** Plays the day's challenge to its end, the human always taking the first legal move but a call. */
function play(day: string, botName: (i: number) => string, human = 'Moi'): GameEvent[] {
  const clock = new FakeClock();
  const seating = challengeSeating(dailyChallenge(day), { id: 'you', name: human }, botName);
  const t = new Table({ ...seating, scheduler: clock });
  for (let i = 0; i < 5000 && t.view('you').phase !== 'gameOver'; i++) {
    const view = t.view('you');
    const moves = legalActions(view, seating.rules).filter(
      (a) => a.type !== 'callTamalou' && a.type !== 'quickDiscard',
    );
    const move = moves[0];
    if (move) t.submit(move);
    t.continue('you');
    clock.advance(500);
  }
  expect(t.view('you').phase).toBe('gameOver');
  return [...t.events('you')];
}

describe('the day’s challenge at the table', () => {
  it('seats the human first, then three medium bots, for one round', () => {
    const s = challengeSeating(dailyChallenge('2026-12-01'), { id: 'you', name: 'Ada' }, (i) => `B${i}`);
    expect(s.seats.map((x) => [x.id, x.kind, x.level])).toEqual([
      ['you', 'human', undefined],
      ['bot1', 'bot', 'medium'],
      ['bot2', 'bot', 'medium'],
      ['bot3', 'bot', 'medium'],
    ]);
    expect(s.rules.gameEnd.rounds).toBe(1);
  });

  it('deals the same game on two devices, whatever they call their bots and their player', () => {
    const a = play('2026-12-01', (i) => ['Ada', 'Basile', 'Cosette'][i] ?? '');
    const b = play('2026-12-01', (i) => `Bot ${i + 1}`, 'Steeve');
    // One round: the game ends on it.
    expect(a.filter((e) => e.type === 'roundEnded')).toHaveLength(1);
    expect(b).toEqual(a);
  });

  it('deals another game the next day', () => {
    const first = (events: GameEvent[]) => events.find((e) => e.type === 'initialPeek');
    expect(first(play('2026-12-02', String))).not.toEqual(first(play('2026-12-01', String)));
  });
});

describe('a challenge’s table', () => {
  it('fits only when its rules hold enough cards for its players', async () => {
    const { challengeFits } = await import('../src/index.ts');
    expect(challengeFits(dailyChallenge('2026-12-01'))).toBe(true);
    const big = { preset: 'classic', overrides: { hand: { size: 8 } } };
    expect(challengeFits({ seed: 1, rules: big, bots: 9, level: 'easy' })).toBe(false);
    expect(challengeFits({ seed: 1, rules: big, bots: 2, level: 'easy' })).toBe(true);
  });
});
