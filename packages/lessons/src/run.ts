import { apply, buildCards, cardValue, createGame, type GameState, viewFor } from '@tamalou/engine';
import {
  type Action,
  type Card,
  type CardId,
  type GameEvent,
  type PlayerView,
  parseRules,
  RANKS,
  type Rank,
  type RuleSet,
  type SlotRef,
} from '@tamalou/shared';
import type { CardSpec, Lesson, LessonStep, Move, Param, Spot, Target, YouStep } from './types.ts';
import { MALO, YOU } from './types.ts';

// A lesson played on the real engine (the owner's pick E: the game's own table, in a spotlight). Pure, like the
// engine: a run is plain data, every function returns a new one. The web app's LessonConnection holds a run, sends the
// learner's moves to `submit` and plays `auto` moves (Malo's, the host's) on a timer.

export interface LessonRun {
  lesson: Lesson;
  rules: RuleSet;
  state: GameState;
  /** The step waited for; `lesson.steps.length` once the lesson is done. */
  at: number;
  /** The last move refused, and what the guide says about it, until the next accepted move. */
  refused: { say: string; step: number } | null;
}

export type Submitted = { ok: true; run: LessonRun; events: GameEvent[] } | { ok: false; run: LessonRun };

/** The lessons are played under the default rules (Classique): what they teach is the game as it is first met. */
export const lessonRules = (): RuleSet => parseRules();

/** The card a spec names in the rules' first deck. */
export function cardOfSpec(spec: CardSpec, rules: RuleSet): Card {
  const [rank, suit] = spec.split('-') as [Rank, Card['suit']];
  const card = buildCards(rules).find((c) => c.rank === rank && c.suit === suit && c.deck === 0);
  if (!card || !RANKS.includes(rank)) throw new Error(`no card ${spec}`);
  return card;
}

/**
 * The pile in dealing order (the engine deals from its end): the learner and Malo take a card each in turn, then the
 * deal turns one over, then the pile's first cards; every other card lies under them, in the deck's order.
 */
export function stackFor(lesson: Lesson, rules: RuleSet): CardId[] {
  const id = (s: CardSpec) => cardOfSpec(s, rules).id;
  const { you, malo, discard, pile } = lesson.deal;
  const dealt: CardId[] = [];
  for (let i = 0; i < you.length; i++) dealt.push(id(you[i] as CardSpec), id(malo[i] as CardSpec));
  const top = [...dealt, id(discard), ...pile.map(id)];
  if (new Set(top).size !== top.length) throw new Error(`${lesson.id}: a card is dealt twice`);
  const rest = buildCards(rules)
    .map((c) => c.id)
    .filter((c) => !top.includes(c));
  return [...rest, ...top.reverse()];
}

export function startLesson(
  lesson: Lesson,
  names: { you: string; malo: string },
  rules: RuleSet = lessonRules(),
): { run: LessonRun; events: GameEvent[] } {
  const created = createGame({
    seed: 1,
    players: [
      { id: YOU, name: names.you },
      { id: MALO, name: names.malo },
    ],
    rules,
    stack: stackFor(lesson, rules),
  });
  // Malo has looked at his cards before the learner has: the game waits for the learner alone.
  const ready = apply(created.state, { type: 'ready', by: MALO }, rules);
  if (!ready.ok) throw new Error(ready.error);
  return {
    run: { lesson, rules, state: ready.state, at: 0, refused: null },
    events: [...created.events, ...ready.events],
  };
}

export const stepOf = (run: LessonRun): LessonStep | null => run.lesson.steps[run.at] ?? null;
export const isDone = (run: LessonRun) => run.at >= run.lesson.steps.length;
export const viewOfRun = (run: LessonRun, seat = YOU): PlayerView => viewFor(run.state, seat, run.rules);

/** The slots a target may mean right now (`unseen`: the learner's slots whose card they have not seen this round). */
export function slotsOf(run: LessonRun, t: Target): number[] {
  if (t.slot === 'unseen') {
    const hand = run.state.hands[t.who] ?? [];
    const knows = run.state.knows[YOU] ?? [];
    return hand.flatMap((c, i) => (c !== null && !knows.includes(c) ? [i] : []));
  }
  return typeof t.slot === 'number' ? [t.slot] : [...t.slot];
}

const hits = (run: LessonRun, t: Target, ref: SlotRef) => ref.player === t.who && slotsOf(run, t).includes(ref.slot);

/** Whether an action is the move a step waits for (its player, and the table's `expectTop`, aside). */
export function matches(run: LessonRun, move: Move, a: Action): boolean {
  if (a.type !== move.type) return false;
  switch (move.type) {
    case 'draw':
      return a.type === 'draw' && a.from === move.from;
    case 'swap':
    case 'giveCard':
      return (a.type === 'swap' || a.type === 'giveCard') && a.slot === move.slot;
    case 'usePower':
      return (
        a.type === 'usePower' &&
        a.targets.length === move.targets.length &&
        move.targets.every((t, i) => {
          const ref = a.targets[i];
          return ref !== undefined && hits(run, t, ref);
        })
      );
    case 'queenDecide':
      if (a.type !== 'queenDecide') return false;
      return move.swapWith === null ? a.swapWith === null : a.swapWith !== null && hits(run, move.swapWith, a.swapWith);
    case 'quickDiscard':
      return a.type === 'quickDiscard' && hits(run, move.target, a.target);
    default:
      return true;
  }
}

/** The move as an action of `by`: the first slot a target allows, the discard's top for a claim. */
export function actionOf(run: LessonRun, move: Move, by: string): Action {
  const ref = (t: Target): SlotRef => ({ player: t.who, slot: slotsOf(run, t)[0] ?? 0 });
  switch (move.type) {
    case 'endRound':
      return { type: 'endRound', by: 'host' };
    case 'usePower':
      return { type: 'usePower', by, targets: move.targets.map(ref) };
    case 'queenDecide':
      return { type: 'queenDecide', by, swapWith: move.swapWith ? ref(move.swapWith) : null };
    case 'quickDiscard':
      return { type: 'quickDiscard', by, target: ref(move.target), expectTop: run.state.discard.at(-1) ?? -1 };
    default:
      return { ...move, by } as Action;
  }
}

function advance(run: LessonRun, action: Action): Submitted {
  const r = apply(run.state, action, run.rules);
  if (!r.ok) throw new Error(`${run.lesson.id} step ${run.at}: ${r.error}`);
  return { ok: true, run: { ...run, state: r.state, at: run.at + 1, refused: null }, events: r.events };
}

/**
 * The learner's move: played when it is the one the step waits for, refused kindly otherwise (the owner's pick E1),
 * the guide then saying why. Nothing else reaches the engine, so a lesson never goes off its deal.
 */
export function submit(run: LessonRun, action: Action): Submitted {
  const step = stepOf(run);
  if (!step || step.who !== YOU || !matches(run, step.move, action)) {
    const say = step?.who === YOU ? (step.wrong ?? 'wrong') : 'wait';
    return { ok: false, run: { ...run, refused: { say, step: run.at } } };
  }
  return advance(run, action);
}

/** The move the lesson plays itself now (Malo's, the host's), if the step is one. */
export function autoAction(run: LessonRun): Action | null {
  const step = stepOf(run);
  if (!step || step.who === YOU) return null;
  return actionOf(run, step.move, step.who === MALO ? MALO : 'host');
}

export function playAuto(run: LessonRun): Submitted {
  const action = autoAction(run);
  if (!action) return { ok: false, run };
  return advance(run, action);
}

/** The learner's move a step waits for, as an action (the tests play every lesson through with it). */
export function solution(run: LessonRun): Action | null {
  const step = stepOf(run);
  return step?.who === YOU ? actionOf(run, step.move, YOU) : null;
}

// ------------------------------------------------------------------------------------------------- the guide's words

/** A number says what it counts, so each language words it with its own plural: points, or penalty cards. */
export type ParamValue = { card: Card } | { n: number; unit: 'points' | 'cards' } | { ranks: Rank[] };

/** Every value a sentence names, worked out from the deal, the table and the rules: none is written in a text. */
export function resolveParams(
  run: LessonRun,
  params: Readonly<Record<string, Param>> = {},
): Record<string, ParamValue> {
  const out: Record<string, ParamValue> = {};
  for (const [k, p] of Object.entries(params)) out[k] = resolveParam(run, p);
  return out;
}

function resolveParam(run: LessonRun, p: Param): ParamValue {
  const { rules, state } = run;
  if ('card' in p) return { card: cardOfSpec(p.card, rules) };
  if ('points' in p) return { n: cardValue(cardOfSpec(p.points, rules), rules), unit: 'points' };
  if ('ranks' in p) return { ranks: RANKS.filter((r) => rules.powers.byRank[r] === p.ranks) };
  if ('penalty' in p) {
    return p.penalty === 'quick'
      ? { n: rules.quickDiscard.penaltyCards, unit: 'cards' }
      : { n: rules.tamalou.failPenalty.amount, unit: 'points' };
  }
  if ('revealed' in p) {
    const id = state.reveal?.card ?? lastSeen(state);
    return { card: state.cards[id] as Card };
  }
  // What the learner knows they hold: the sum of the cards in their hand they have seen.
  const knows = state.knows[YOU] ?? [];
  const n = (state.hands[YOU] ?? []).reduce<number>(
    (sum, c) => (c !== null && knows.includes(c) ? sum + cardValue(state.cards[c] as Card, rules) : sum),
    0,
  );
  return { n, unit: 'points' };
}

/** The card the learner saw last (after a reveal is closed, the guide still names it). */
const lastSeen = (state: GameState): CardId => state.knows[YOU]?.at(-1) ?? 0;

/** The guide's sentence for the step waited for: its key's last part and its values. */
export function guideOf(
  run: LessonRun,
): { say: string; params: Record<string, ParamValue>; show: readonly Spot[] } | null {
  const step = stepOf(run);
  if (!step) return null;
  const params = resolveParams(run, step.with);
  if (step.who === YOU) return { say: step.say, params, show: (step as YouStep).show };
  return step.say ? { say: step.say, params, show: [] } : null;
}
