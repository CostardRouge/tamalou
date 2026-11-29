import { z } from 'zod';
import type { PlayerId } from './actions.ts';
import { type Avatar, AvatarSchema } from './avatar.ts';
import type { GameEvent } from './events.ts';
import { checkRulesChoice, fromBase64Url, type RulesChoice, toBase64Url } from './rulesIO.ts';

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

// ---------------------------------------------------------------- a table's name

/** FNV-1a over a text, 32 bits. */
function fnv(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

/**
 * A short name for a table: its seed and a hash of everything else that deals the game (rules, bots, level). Two games
 * of one table share it, so «Mes parties» finds the result of a deal a friend sends back.
 */
export function tableId(t: ChallengeTable): string {
  const setup = JSON.stringify([t.rules.preset, t.rules.overrides, t.bots, t.level]);
  return `${(t.seed >>> 0).toString(36)}.${fnv(setup).toString(36)}`;
}

// ---------------------------------------------------------------- «Défie un ami»

/**
 * A challenge sent to a friend (the owner's pick A, 2026-11-27): the table to play and the sender's result, shown as
 * soon as the link opens. The day's challenge travels as its date alone; any other table as its seed, rules (a preset
 * and a diff, as `#rules=`), bots and level. The name and avatar are the sender's own, chosen by them; nothing here
 * is checked against a server: a score in a link is the sender's word.
 */
export interface FriendChallenge {
  table: ChallengeTable;
  /** The day, when the table is that day's challenge. */
  day?: string;
  from: { name: string | null; avatar: Avatar | null };
  score: { total: number; place: number; players: number };
}

const LEVELS = ['easy', 'medium', 'hard'] as const;

/** What `#defi=` carries, once its base64url is undone: short keys, the link is pasted in chats. */
const FriendLinkSchema = z
  .object({
    v: z.literal(1),
    d: z.string().max(10).optional(),
    s: z.number().int().min(0).max(0xffffffff).optional(),
    p: z.string().max(24).optional(),
    o: z.record(z.string(), z.unknown()).optional(),
    b: z.number().int().min(1).max(9).optional(),
    l: z.enum(LEVELS).optional(),
    n: z.string().max(60).optional(),
    a: AvatarSchema.optional(),
    t: z.number().int().min(-1000).max(100_000),
    pl: z.number().int().min(1).max(10),
    np: z.number().int().min(2).max(10),
  })
  .refine((x) => x.pl <= x.np);

/** A name as a friend's screen shows it: no control character, 20 characters at most, null when empty. */
function cleanName(name: string | undefined): string | null {
  const control = (c: string) => {
    const k = c.codePointAt(0) ?? 0;
    return k < 32 || (k >= 127 && k < 160);
  };
  const clean = [...(name ?? '')]
    .filter((c) => !control(c))
    .join('')
    .trim()
    .slice(0, 20);
  return clean || null;
}

/** The code of a `#defi=<code>` link. */
export function encodeFriendChallenge(c: FriendChallenge): string {
  const table = c.day
    ? { d: c.day }
    : { s: c.table.seed >>> 0, p: c.table.rules.preset, o: c.table.rules.overrides, b: c.table.bots, l: c.table.level };
  const name = cleanName(c.from.name ?? undefined);
  return toBase64Url(
    JSON.stringify({
      v: 1,
      ...table,
      ...(name ? { n: name } : {}),
      ...(c.from.avatar ? { a: c.from.avatar } : {}),
      t: c.score.total,
      pl: c.score.place,
      np: c.score.players,
    }),
  );
}

/**
 * The challenge a link carries, checked as `#rules=` is: the schema, a known preset with rules the schema accepts, a
 * day that has a challenge, a table size matching the result. Null for anything else; garbage never throws.
 */
export function decodeFriendChallenge(code: string): FriendChallenge | null {
  let raw: unknown;
  try {
    raw = JSON.parse(fromBase64Url(code));
  } catch {
    return null;
  }
  const parsed = FriendLinkSchema.safeParse(raw);
  if (!parsed.success) return null;
  const x = parsed.data;
  let table: ChallengeTable;
  let day: string | undefined;
  if (x.d !== undefined) {
    if (dayNumber(x.d) === null) return null;
    const daily = dailyChallenge(x.d);
    table = { seed: daily.seed, rules: daily.rules, bots: daily.bots, level: daily.level };
    day = x.d;
  } else {
    if (x.s === undefined || x.p === undefined || x.b === undefined || x.l === undefined) return null;
    const rules = checkRulesChoice({ preset: x.p, overrides: x.o ?? {} });
    if (!rules) return null;
    table = { seed: x.s, rules, bots: x.b, level: x.l };
  }
  if (x.np !== table.bots + 1) return null;
  return {
    table,
    ...(day ? { day } : {}),
    from: { name: cleanName(x.n), avatar: x.a ?? null },
    score: { total: x.t, place: x.pl, players: x.np },
  };
}

/** Who did better on one table: lower points win; equal points are a draw. */
export function compareScores(mine: number, theirs: number): 'win' | 'lose' | 'draw' {
  return mine < theirs ? 'win' : mine > theirs ? 'lose' : 'draw';
}

// ---------------------------------------------------------------- the streak

/** Monday of a day's week (weeks run Monday to Sunday, as in France). */
export function weekOf(day: string): string {
  const weekday = (new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7;
  return addDays(day, -weekday);
}

export type StreakState = 'played' | 'joker' | 'missed' | 'open' | 'future';

export interface Streak {
  /** Days of the day's challenge played in a row up to today (or yesterday, today still to play); jokers do not count. */
  current: number;
  best: number;
  /** The missed days a joker covered, within a streak that went on after them. */
  jokers: string[];
  /** This week's joker is still there. */
  jokerLeft: boolean;
  playedToday: boolean;
  /** Today's week, Monday first. */
  week: { day: string; state: StreakState }[];
}

/**
 * The streak of the day's challenge (the owner's pick B: a count and one joker a week). A missed day breaks the
 * streak unless that week's joker is still unused, in which case the joker covers it on its own; the joker comes back
 * on Monday. A joker only counts inside a streak — never before its first day, and given back when the streak breaks
 * right after it. Today, not yet played, breaks nothing. `days` are the days played (YYYY-MM-DD, any order).
 */
export function streakOf(days: readonly string[], today: string): Streak {
  const played = new Set(days.filter((d) => dayNumber(d) !== null && d <= today));
  const used = new Map<string, string>();
  const covered: string[] = [];
  let run = 0;
  let best = 0;
  let pending: string | null = null;
  const sorted = [...played].sort();
  for (let d = sorted[0]; d !== undefined && d <= today; d = addDays(d, 1)) {
    if (played.has(d)) {
      run++;
      best = Math.max(best, run);
      if (pending) covered.push(pending);
      pending = null;
    } else if (d === today) {
      // Still to play today.
    } else if (run > 0 && !pending && !used.has(weekOf(d))) {
      used.set(weekOf(d), d);
      pending = d;
    } else {
      // The streak breaks: a joker spent just before it saved nothing and comes back.
      if (pending) used.delete(weekOf(pending));
      pending = null;
      run = 0;
    }
  }
  const jokers = pending ? [...covered, pending] : covered;
  const monday = weekOf(today);
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(monday, i);
    const state: StreakState = played.has(day)
      ? 'played'
      : jokers.includes(day)
        ? 'joker'
        : day === today
          ? 'open'
          : day > today
            ? 'future'
            : 'missed';
    return { day, state };
  });
  return { current: run, best, jokers, jokerLeft: !used.has(monday), playedToday: played.has(today), week };
}
