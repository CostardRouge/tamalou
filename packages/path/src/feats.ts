import type { GameEvent, PlayerId } from '@tamalou/shared';
import { countStars, isWon, type PathProgress, pathDone, starsOf } from './progress.ts';
import { CHAPTERS, stepsOf } from './steps.ts';

// The achievements (the owner's pick A on the 2026-11-29 canvas: medals, each saying how it is won — nothing secret,
// nothing drawn at random). Some are read from one game's events, as the player received them; the others from what the
// device already keeps (the path, the lessons, the streak, the day's challenge). An id is stored: never rename one.

export interface Feat {
  id: string;
  /** Read from a single game's events: what the player did in it. */
  kind: 'game' | 'state';
}

export const FEATS: readonly Feat[] = [
  { id: 'firstCall', kind: 'game' },
  { id: 'steal', kind: 'game' },
  { id: 'doubleQuick', kind: 'game' },
  { id: 'spy', kind: 'game' },
  { id: 'zero', kind: 'game' },
  { id: 'noPower', kind: 'game' },
  { id: 'queen', kind: 'game' },
  { id: 'scholar', kind: 'state' },
  { id: 'daily', kind: 'state' },
  { id: 'week', kind: 'state' },
  { id: 'grandSlam', kind: 'state' },
  { id: 'cafe', kind: 'state' },
  { id: 'boss', kind: 'state' },
];

export const featById = (id: string): Feat | undefined => FEATS.find((f) => f.id === id);

/** The events of each round, in order (a round starts at `roundStarted`). */
function rounds(events: readonly GameEvent[]): GameEvent[][] {
  const out: GameEvent[][] = [];
  for (const e of events) {
    if (e.type === 'roundStarted' || out.length === 0) out.push([]);
    out.at(-1)?.push(e);
  }
  return out;
}

const made = (round: readonly GameEvent[], me: PlayerId) =>
  round.some((e) => e.type === 'roundEnded' && e.result.caller === me && !e.result.callerFailed);

/** The achievements this game's events give, for player `me`. */
export function gameFeats(events: readonly GameEvent[], me: PlayerId): string[] {
  const byRound = rounds(events);
  const won = new Set<string>();
  if (byRound.some((r) => made(r, me))) won.add('firstCall');
  if (events.some((e) => e.type === 'quickDiscard' && e.player === me && e.target.player !== me)) won.add('steal');
  if (byRound.some((r) => r.filter((e) => e.type === 'quickDiscard' && e.player === me).length >= 2)) {
    won.add('doubleQuick');
  }
  if (byRound.some((r) => r.filter((e) => e.type === 'peeked' && e.to === me && e.target.player !== me).length >= 3)) {
    won.add('spy');
  }
  if (events.some((e) => e.type === 'roundEnded' && e.result.scores.some((s) => s.player === me && s.scored <= 0))) {
    won.add('zero');
  }
  const winner = events.some((e) => e.type === 'gameEnded' && e.winners.includes(me));
  if (winner && !events.some((e) => e.type === 'powerUsed' && e.player === me)) won.add('noPower');
  if (
    byRound.some(
      (r) => made(r, me) && r.some((e) => e.type === 'powerUsed' && e.player === me && e.power === 'peekThenSwap'),
    )
  ) {
    won.add('queen');
  }
  return FEATS.filter((f) => won.has(f.id)).map((f) => f.id);
}

export interface DeviceFacts {
  progress: PathProgress;
  /** The lessons passed, by id; `allLessons`: every lesson of this build among them. */
  lessonsDone: ReadonlySet<string>;
  allLessons: boolean;
  /** The best streak this device has had (days in a row). */
  bestStreak: number;
  /** A day's challenge was finished here. */
  dailyDone: boolean;
}

/** The achievements what the device keeps already gives. */
export function stateFeats(f: DeviceFacts): string[] {
  const won = new Set<string>();
  if (f.allLessons) won.add('scholar');
  if (f.dailyDone) won.add('daily');
  if (f.bestStreak >= 7) won.add('week');
  if (CHAPTERS.some((c) => stepsOf(c.id).every((s) => countStars(starsOf(f.progress, s, f.lessonsDone)) === 3))) {
    won.add('grandSlam');
  }
  const cafe = stepsOf(2).at(-1);
  if (cafe && isWon(f.progress, cafe)) won.add('cafe');
  if (pathDone(f.progress)) won.add('boss');
  return FEATS.filter((x) => won.has(x.id)).map((x) => x.id);
}

/** These achievements, won on `day`: the ones new to the progress, and the progress keeping them. */
export function earnFeats(
  p: PathProgress,
  ids: readonly string[],
  day: string,
): { progress: PathProgress; fresh: string[] } {
  const fresh = [...new Set(ids)].filter((id) => !(id in p.feats) && featById(id));
  if (!fresh.length) return { progress: p, fresh };
  const feats = { ...p.feats };
  for (const id of fresh) feats[id] = day;
  return { progress: { ...p, feats }, fresh };
}

/** The latest achievement won, if any. */
export function lastFeat(p: PathProgress): { id: string; day: string } | null {
  let last: { id: string; day: string } | null = null;
  for (const f of FEATS) {
    const day = p.feats[f.id];
    if (day && (!last || day >= last.day)) last = { id: f.id, day };
  }
  return last;
}
