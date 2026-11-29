import type { Power } from '@tamalou/shared';

// What a lesson is made of (docs/IDEAS.md §3, the owner's picks of 2026-11-29): a fixed deal, then a list of steps
// played in order on the real engine. A step of `you` waits for one move and refuses any other kindly (the owner's
// pick E1: forgiven, and the guide says the real rule); a step of `malo` or `host` is played by the lesson itself.

/** The two seats of every lesson: the learner, and Malo, the home page's bot. */
export const YOU = 'you';
export const MALO = 'malo';
export type Who = typeof YOU | typeof MALO;

/** A card of the deck, written rank-suit: `7-H`, `10-S`, `K-D` (suits S, H, D, C as in `packages/shared`). */
export type CardSpec = string;

/**
 * A slot a move may aim at: one slot, any of a list, or any slot of that player its learner has not seen yet
 * (`unseen`, for a look that must teach something new).
 */
export interface Target {
  who: Who;
  slot: number | readonly number[] | 'unseen';
}

/** A move, as the lesson expects it: an `Action` without its player and without what the table decides (`expectTop`). */
export type Move =
  | { type: 'ready' }
  | { type: 'draw'; from: 'deck' | 'discard' }
  | { type: 'swap'; slot: number }
  | { type: 'discardDrawn' }
  | { type: 'usePower'; targets: readonly Target[] }
  | { type: 'endReveal' }
  | { type: 'queenDecide'; swapWith: Target | null }
  | { type: 'callTamalou' }
  | { type: 'quickDiscard'; target: Target }
  | { type: 'giveCard'; slot: number }
  | { type: 'endRound' };

/**
 * What the spotlight shows (option E): places of the table (`deck`, `discard`, `drawn`, a slot) and buttons of the
 * action bar by their key (`ready`, `deck`, `discard`, `end`, `keep`, `call`).
 */
export type Spot = 'deck' | 'discard' | 'drawn' | { slot: Target } | { act: string };

/**
 * A value the guide's sentence names, worked out from the deal and the rules, never written in the text: a card (its
 * name), a card's points, the ranks that carry a power, the points the learner knows they hold, the penalty of a
 * wrong quick discard or of a failed call, the card a power just showed.
 */
export type Param =
  | { card: CardSpec }
  | { points: CardSpec }
  | { ranks: Power }
  | { known: true }
  | { penalty: 'quick' | 'call' }
  | { revealed: true };

export interface YouStep {
  who: typeof YOU;
  move: Move;
  /** The guide's sentence: `lesson_<id>_<say>` in the dictionaries. */
  say: string;
  show: readonly Spot[];
  /** What the guide says to another move (`lesson_<id>_<wrong>`); the common one otherwise. */
  wrong?: string;
  with?: Readonly<Record<string, Param>>;
}

export interface AutoStep {
  who: typeof MALO | 'host';
  move: Move;
  /** What the guide says while it plays, if anything. */
  say?: string;
  with?: Readonly<Record<string, Param>>;
}

export type LessonStep = YouStep | AutoStep;

export interface Deal {
  /** Four cards each, slot 0 first. */
  you: readonly CardSpec[];
  malo: readonly CardSpec[];
  /** The card the deal turns over. */
  discard: CardSpec;
  /** The pile's first cards, top first; the rest of the deck lies under them. */
  pile: readonly CardSpec[];
}

export interface Lesson {
  /**
   * Stable: it names the lesson in the progress kept on the device and, later, in the solo path (docs/IDEAS.md §2).
   * Never renamed.
   */
  id: string;
  /** The power it teaches, if any: a test holds the deal to it under the default rules. */
  power?: Power;
  deal: Deal;
  steps: readonly LessonStep[];
  /** The card on the end-of-lesson card (the owner's pick K), and its sentence's values. */
  fiche: { card: CardSpec; with?: Readonly<Record<string, Param>> };
}
