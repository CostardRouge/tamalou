import type { PlayerId } from './actions.ts';
import type { GameEvent } from './events.ts';
import type { RulesChoice } from './rulesIO.ts';

// The «Partie du jour» (docs/IDEAS.md §1, the owner's picks of 2026-11-29): every day one deal, the same for everyone —
// the same seed, so the same shuffle and the same bots, and the same rules, Classique played over one round. A table is
// a seed and a setup; the engine and the bots are seeded, so two devices given one table deal the same cards and seat
// the same bots (who then react to each player's own moves: the games part ways after the first move, like a duplicate
// bridge board). Nothing here needs a server or an account; the day is the device's own (local midnight, the owner's
// pick, like Wordle).

export type ChallengeLevel = 'easy' | 'medium' | 'hard';

/** What a challenge is: who sits at the table and which cards they get. The human always takes the first seat. */
export interface ChallengeTable {
  /** 32 bits: the engine's and the bots' seed. */
  seed: number;
  rules: RulesChoice;
  bots: number;
  level: ChallengeLevel;
}

/** The day's table, but its seed: one round of Classique against three medium bots (the owner, 2026-11-29). */
export const DAILY_SETUP: Omit<ChallengeTable, 'seed'> = {
  rules: { preset: 'classic', overrides: { gameEnd: { mode: 'rounds', rounds: 1 } } },
  bots: 3,
  level: 'medium',
};

/** The first day: «n° 1». */
export const DAILY_EPOCH = '2026-11-29';

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** The date in the device's own time zone, as `YYYY-MM-DD`: the day changes at the player's midnight. */
export function localDay(at: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;
}

/** Days since 1970-01-01 of a `YYYY-MM-DD` date, or null when it is not one. */
function dayIndex(day: string): number | null {
  const m = DAY.exec(day);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const ms = Date.UTC(y, mo - 1, d);
  const back = new Date(ms);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return null;
  return ms / 86_400_000;
}

/** The day's number, 1 on DAILY_EPOCH; null for a date that is not one or comes before it. */
export function dayNumber(day: string): number | null {
  const i = dayIndex(day);
  const first = dayIndex(DAILY_EPOCH) as number;
  return i === null || i < first ? null : i - first + 1;
}

/** The date `n` days after `day` (negative: before). */
export function addDays(day: string, n: number): string {
  const i = dayIndex(day);
  if (i === null) throw new Error(`not a day: ${day}`);
  return new Date((i + n) * 86_400_000).toISOString().slice(0, 10);
}

/**
 * The day's seed: a hash of the date (FNV-1a, then a finaliser so that consecutive days land far apart). Fixed for
 * ever: changing it would deal yesterday's challenges differently from what their players saw.
 */
export function dailySeed(day: string): number {
  let h = 2166136261;
  for (const c of `tamalou:daily:${day}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b);
  h ^= h >>> 16;
  return h >>> 0;
}

export interface DailyChallenge extends ChallengeTable {
  day: string;
  number: number;
}

/** The challenge of a day (from DAILY_EPOCH on). */
export function dailyChallenge(day: string): DailyChallenge {
  const number = dayNumber(day);
  if (number === null) throw new Error(`no challenge on ${day}`);
  return { ...DAILY_SETUP, seed: dailySeed(day), day, number };
}

// ---------------------------------------------------------------- the strip of turns

/**
 * What a player did, move by move, in the order it happened (the owner's pick «la frise», B): never which card. A turn
 * keeps the drawn card (`kept`), throws it (`thrown`) or plays its power (`power`); between turns a quick discard lands
 * (`quick`) or costs a penalty (`penalty`); `call` is a Tamalou called.
 */
export type StripMark = 'kept' | 'thrown' | 'power' | 'quick' | 'penalty' | 'call';

/** The strip of `me`'s moves over these events (a whole game: the challenge is one round). */
export function turnStrip(events: readonly GameEvent[], me: PlayerId): StripMark[] {
  const marks: StripMark[] = [];
  for (const e of events) {
    if (!('player' in e) || e.player !== me) continue;
    if (e.type === 'swapped') marks.push('kept');
    else if (e.type === 'discarded') marks.push('thrown');
    else if (e.type === 'powerUsed' && marks.at(-1) === 'thrown') marks[marks.length - 1] = 'power';
    else if (e.type === 'quickDiscard') marks.push('quick');
    else if (e.type === 'quickDiscardFailed') marks.push('penalty');
    else if (e.type === 'tamalouCalled' && !e.empty) marks.push('call');
  }
  return marks;
}

/** How a strip is shared: one square per move, as Wordle does, so a chat shows it without any image. */
export const STRIP_EMOJI: Record<StripMark, string> = {
  kept: '🟦',
  thrown: '⬜',
  power: '🟪',
  quick: '⚡',
  penalty: '🟥',
  call: '📣',
};

const CODE: Record<StripMark, string> = { kept: 'k', thrown: 't', power: 'p', quick: 'q', penalty: 'x', call: 'c' };
const MARK = Object.fromEntries(Object.entries(CODE).map(([m, c]) => [c, m])) as Record<string, StripMark>;
/** A strip longer than this is cut (a round rarely lasts 30 turns). */
export const STRIP_MAX = 60;

/** A strip as a short word, to be kept with the game («Mes parties»). */
export function stripCode(marks: readonly StripMark[]): string {
  return marks
    .slice(0, STRIP_MAX)
    .map((m) => CODE[m])
    .join('');
}

/** A kept strip read back; null when the word is not one. */
export function readStripCode(code: unknown): StripMark[] | null {
  if (typeof code !== 'string' || code.length > STRIP_MAX) return null;
  const marks: StripMark[] = [];
  for (const c of code) {
    const m = MARK[c];
    if (!m) return null;
    marks.push(m);
  }
  return marks;
}

export const stripEmoji = (marks: readonly StripMark[]) => marks.map((m) => STRIP_EMOJI[m]).join('');
