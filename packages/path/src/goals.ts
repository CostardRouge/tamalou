import type { GameEvent, PlayerId, Power } from '@tamalou/shared';
import type { Goal, Step } from './steps.ts';

// A step's goals, read from the events its player received in the game (never from the state: what a goal counts is
// what the player was shown). The lessons' goal is read from the lessons' progress, which the caller passes.

const LOOKS: readonly Power[] = ['peekOwn', 'peekOther'];
const SWAPS: readonly Power[] = ['blindSwap', 'peekThenSwap'];

/** Whether this game met the goal, for player `me`. */
export function goalMet(goal: Goal, events: readonly GameEvent[], me: PlayerId, lessonsPassed = false): boolean {
  switch (goal.kind) {
    case 'win':
      return events.some((e) => e.type === 'gameEnded' && e.winners.includes(me));
    case 'call':
      return events.some((e) => e.type === 'roundEnded' && e.result.caller === me && !e.result.callerFailed);
    case 'under':
      return events.some(
        (e) => e.type === 'roundEnded' && e.result.scores.some((s) => s.player === me && s.scored < goal.points),
      );
    case 'look':
      return events.some((e) => e.type === 'powerUsed' && e.player === me && LOOKS.includes(e.power));
    case 'swap':
      return events.some((e) => e.type === 'powerUsed' && e.player === me && SWAPS.includes(e.power));
    case 'quick':
      return events.some((e) => e.type === 'quickDiscard' && e.player === me);
    case 'steal':
      return events.some((e) => e.type === 'quickDiscard' && e.player === me && e.target.player !== me);
    case 'lessons':
      return lessonsPassed;
  }
}

/** The step's three goals for this game, in order. */
export function goalsMet(step: Step, events: readonly GameEvent[], me: PlayerId, lessonsPassed = false): boolean[] {
  return step.goals.map((g) => goalMet(g, events, me, lessonsPassed));
}

/** Whether every lesson the step names is in `done`. */
export const lessonsPassed = (step: Step, done: ReadonlySet<string>): boolean =>
  step.lessons.every((id) => done.has(id));
