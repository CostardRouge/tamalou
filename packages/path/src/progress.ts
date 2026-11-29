import { lessonsPassed } from './goals.ts';
import { type Reward, STEPS, type Step, stepById } from './steps.ts';

// What the device keeps of the path (ADR-0032): the stars won per step, the days a step's game was finished (they count
// in the streak, with the day's challenge) and the effects this device used before they became rewards. A star once
// won stays; the lessons' star is read from the lessons' progress whenever it is drawn. Pure: the web app stores it.

const REWARDS: readonly Reward[] = ['iris', 'holo'];
const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** More than a year of days is never needed for a streak. */
const MAX_DAYS = 400;

export interface PathProgress {
  /** Per step id, one bit per goal won: 1 the first, 2 the second, 4 the third. */
  stars: Record<string, number>;
  /** Days (YYYY-MM-DD) a step's game was finished, oldest first. */
  days: string[];
  /** Effects this device had chosen before the path made them rewards: they stay its own. */
  kept: Reward[];
  /** Achievements won (feats.ts), by id, with the day each was first won. */
  feats: Record<string, string>;
}

export const emptyProgress = (): PathProgress => ({ stars: {}, days: [], kept: [], feats: {} });

const tidyDays = (days: Iterable<string>) =>
  [...new Set(days)]
    .filter((d) => DAY.test(d))
    .sort()
    .slice(-MAX_DAYS);

/** A stored or restored progress, each part checked on its own; anything not understood is left out. */
export function readProgress(raw: unknown): PathProgress {
  const p = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const stars: Record<string, number> = {};
  if (p.stars && typeof p.stars === 'object') {
    for (const [id, bits] of Object.entries(p.stars as Record<string, unknown>)) {
      // Unknown ids are kept: a newer build may have written them.
      if (/^\w{1,24}$/.test(id) && typeof bits === 'number' && Number.isInteger(bits) && bits > 0 && bits < 8) {
        stars[id] = bits;
      }
    }
  }
  const days = Array.isArray(p.days) ? tidyDays(p.days.filter((d): d is string => typeof d === 'string')) : [];
  const kept = Array.isArray(p.kept) ? REWARDS.filter((r) => (p.kept as unknown[]).includes(r)) : [];
  const feats: Record<string, string> = {};
  if (p.feats && typeof p.feats === 'object') {
    for (const [id, day] of Object.entries(p.feats as Record<string, unknown>)) {
      if (/^\w{1,24}$/.test(id) && typeof day === 'string' && DAY.test(day)) feats[id] = day;
    }
  }
  return { stars, days, kept, feats };
}

/** Two progresses as one (a saved file restored on a phone that played too): every star and day of both. */
export function mergeProgress(a: PathProgress, b: PathProgress): PathProgress {
  const stars = { ...a.stars };
  for (const [id, bits] of Object.entries(b.stars)) stars[id] = (stars[id] ?? 0) | bits;
  return {
    stars,
    days: tidyDays([...a.days, ...b.days]),
    kept: REWARDS.filter((r) => a.kept.includes(r) || b.kept.includes(r)),
    feats: earliest(a.feats, b.feats),
  };
}

/** Each id once, at the earlier of its two days. */
function earliest(a: Record<string, string>, b: Record<string, string>): Record<string, string> {
  const out = { ...a };
  for (const [id, day] of Object.entries(b)) {
    const known = out[id];
    if (!known || day < known) out[id] = day;
  }
  return out;
}

const bitsOf = (met: readonly boolean[]) => met.reduce((n, ok, i) => (ok ? n | (1 << i) : n), 0);
export const countStars = (bits: number): number => (bits & 1) + ((bits >> 1) & 1) + ((bits >> 2) & 1);

/** A step's stars: those its games won, and the lessons' one when its lessons are passed. */
export function starsOf(p: PathProgress, step: Step, lessonsDone: ReadonlySet<string> = new Set()): number {
  const stored = p.stars[step.id] ?? 0;
  const live = step.goals.reduce(
    (n, g, i) =>
      g.kind === 'lessons' && step.lessons.length > 0 && lessonsPassed(step, lessonsDone) ? n | (1 << i) : n,
    0,
  );
  return stored | live;
}

/** Won: its first goal (winning the game) met once. That opens the next step. */
export const isWon = (p: PathProgress, step: Step): boolean => ((p.stars[step.id] ?? 0) & 1) === 1;

export type StepStatus = 'won' | 'open' | 'locked';

/** The first step is open; each next one opens when the one before it is won. */
export function statusOf(p: PathProgress, index: number): StepStatus {
  const step = STEPS[index];
  if (!step) return 'locked';
  if (isWon(p, step)) return 'won';
  const before = STEPS[index - 1];
  return !before || isWon(p, before) ? 'open' : 'locked';
}

/** The step to play next: the first not won yet, else the last one. */
export function currentStep(p: PathProgress): Step {
  return STEPS.find((s) => !isWon(p, s)) ?? (STEPS.at(-1) as Step);
}

export function totalStars(p: PathProgress, lessonsDone: ReadonlySet<string> = new Set()): number {
  return STEPS.reduce((n, s) => n + countStars(starsOf(p, s, lessonsDone)), 0);
}

/** The path is done: every step won. */
export const pathDone = (p: PathProgress): boolean => STEPS.every((s) => isWon(p, s));

/** The effects this device may use: the rewards of the steps it won, and those it kept from before. */
export function unlockedRewards(p: PathProgress): Reward[] {
  return REWARDS.filter((r) => p.kept.includes(r) || STEPS.some((s) => s.reward === r && isWon(p, s)));
}

/** Where a reward is won, for a locked effect's hint. */
export const rewardStep = (r: Reward): Step | undefined => STEPS.find((s) => s.reward === r);

export interface StepOutcome {
  progress: PathProgress;
  /** This game's goals, as met. */
  met: boolean[];
  /** Goals won for the first time by this game, by index. */
  fresh: number[];
  /** The step was won for the first time. */
  firstWin: boolean;
  /** A reward this game gave (its step won for the first time). */
  reward?: Reward;
}

/** A step's game, finished on `day`: its goals added to the stars, the day to the days played. */
export function recordStep(p: PathProgress, stepId: string, met: readonly boolean[], day: string): StepOutcome {
  const step = stepById(stepId);
  const before = p.stars[stepId] ?? 0;
  // The lessons' goal is never stored: it is read live from the lessons.
  const bits = step ? bitsOf(met.map((ok, i) => ok && step.goals[i]?.kind !== 'lessons')) : 0;
  const after = before | bits;
  const progress: PathProgress = {
    stars: after > 0 ? { ...p.stars, [stepId]: after } : { ...p.stars },
    days: DAY.test(day) ? tidyDays([...p.days, day]) : p.days,
    kept: p.kept,
    feats: p.feats,
  };
  const fresh = [0, 1, 2].filter((i) => (after & (1 << i)) !== 0 && (before & (1 << i)) === 0);
  const firstWin = (before & 1) === 0 && (after & 1) === 1;
  const reward = firstWin && step?.reward ? step.reward : undefined;
  return { progress, met: [...met], fresh, firstWin, ...(reward ? { reward } : {}) };
}

/** An effect this device already used when the path came: kept as its own (it relied on it). */
export function keepReward(p: PathProgress, r: string): PathProgress {
  const reward = REWARDS.find((x) => x === r);
  return reward && !p.kept.includes(reward) ? { ...p, kept: [...p.kept, reward] } : p;
}
