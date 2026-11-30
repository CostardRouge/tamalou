// What the launch screen offers, and when (the owner's picks on the 2026-11-30 canvas, ADR-0033): the hand on the
// «Jouer» tab holds the games to play right now, the day's challenge first while it waits; the path and «Classé» open as
// the player plays, shown greyed with their condition until then. Pure: the screen reads the facts, this decides.

/** The games a player has finished on this device, and what they have done besides. */
export interface Facts {
  /** Games in «Mes parties». */
  games: number;
  /** A setup is remembered: there is a last game to play again. */
  hasLast: boolean;
  /** The last game was online: its seats and rules are the room's, so it is not replayed from here. */
  lastOnline: boolean;
  lessonsDone: number;
  lessonsTotal: number;
  /** The path has been started (a star, or a day played on it). */
  pathStarted: boolean;
  pathFinished: boolean;
  /** A ranked profile exists on this device. */
  rankedProfile: boolean;
  /** What this page offers: the day's challenge (a clock after its first day), the path, ranked play, the lessons. */
  daily: 'none' | 'toPlay' | 'played';
  hasPath: boolean;
  hasRanked: boolean;
  hasLessons: boolean;
}

/** Games before the path opens on its own (the lessons all passed open it too). */
export const PATH_AFTER = 3;
/** Games before «Classé» opens. */
export const RANKED_AFTER = 10;

/** The path opens once the lessons are passed or a few games played; a path already started stays open. */
export const pathOpen = (f: Facts): boolean =>
  f.pathStarted || f.games >= PATH_AFTER || (f.lessonsTotal > 0 && f.lessonsDone >= f.lessonsTotal);

/** «Classé» opens after ten games, or at once for a device that already has a ranked profile. */
export const rankedOpen = (f: Facts): boolean => f.rankedProfile || f.games >= RANKED_AFTER;

/** A player who has not played here yet: the hand offers the lessons and a first game, nothing else. */
export const isNewPlayer = (f: Facts): boolean => f.games === 0 && !f.hasLast;

export type Offer = 'lessons' | 'first' | 'daily' | 'again' | 'path' | 'ranked';

/**
 * The hand's cards, the one on top first: for a new player the lessons (while some are left) and the first game; then
 * the day's challenge while it waits, the last game again, the path's next step, a ranked game, and the lessons left.
 */
export function offers(f: Facts): Offer[] {
  const lessonsLeft = f.hasLessons && f.lessonsDone < f.lessonsTotal;
  if (isNewPlayer(f)) return [...(lessonsLeft ? ['lessons' as const] : []), 'first'];
  const out: Offer[] = [];
  if (f.daily === 'toPlay') out.push('daily');
  // An online game is not replayed: its room is gone.
  if (!f.lastOnline) out.push(f.hasLast ? 'again' : 'first');
  if (f.hasPath && pathOpen(f) && !f.pathFinished) out.push('path');
  if (f.hasRanked && rankedOpen(f)) out.push('ranked');
  if (lessonsLeft) out.push('lessons');
  return out;
}

/** Where the top card goes when the hand is cut `by` cards (one to the right, minus one to the left), round the hand. */
export const cut = (top: number, by: number, count: number): number =>
  count > 0 ? (((top + by) % count) + count) % count : 0;

/** A card's place behind the top one (0 for the top card), for a hand cut at `top`. */
export const depth = (index: number, top: number, count: number): number => cut(index, -top, count);
