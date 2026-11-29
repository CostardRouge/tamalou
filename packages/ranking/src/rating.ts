import type { BotLevel } from '@tamalou/bots';
import { rate } from 'openskill';

// The rating (ADR-0029): OpenSkill's Weng-Lin model, Plackett-Luce on a game's final order, each seat a team of one.
// Bots are fixed points of the scale: each level has the rating below, measured once by `cli/anchors.ts` (medium pinned
// at 25, a new player's μ) and never updated, so the ladder against bots and against people is one ladder, and beating
// bots far below you earns next to nothing.

export interface Rating {
  mu: number;
  sigma: number;
}

/** Measured 2026-11-29 with cli/anchors.ts (4,000 ranked-format games of four): the easy bots drift lower the longer it
 *  runs (they almost never win), the medium–hard gap holds at about 18.5. */
export const BOT_RATINGS: Record<BotLevel, Rating> = {
  easy: { mu: -18, sigma: 2 },
  medium: { mu: 25, sigma: 2 },
  hard: { mu: 43.5, sigma: 2 },
};

/** The tables a player meets, weakest to strongest: neighbouring levels only. */
export const BOT_TABLES: readonly (readonly BotLevel[])[] = [
  ['easy', 'easy', 'easy'],
  ['easy', 'easy', 'medium'],
  ['easy', 'medium', 'medium'],
  ['medium', 'medium', 'medium'],
  ['medium', 'medium', 'hard'],
  ['medium', 'hard', 'hard'],
  ['hard', 'hard', 'hard'],
];

const meanMu = (t: readonly BotLevel[]) => t.reduce((s, l) => s + BOT_RATINGS[l].mu, 0) / t.length;

/** The bots a player meets: the table whose mean rating is nearest theirs (a new player meets three medium bots). */
export function botsFor(me: Rating): BotLevel[] {
  let best = BOT_TABLES[3] ?? [];
  for (const t of BOT_TABLES) if (Math.abs(meanMu(t) - me.mu) < Math.abs(meanMu(best) - me.mu)) best = t;
  return [...best];
}

/** The player's rating after a game against bots, from everyone's place (1 the best, ties allowed). */
export function rateGame(me: Rating, place: number, bots: readonly { level: BotLevel; place: number }[]): Rating {
  const teams = [[me], ...bots.map((b) => [BOT_RATINGS[b.level]])];
  const [[after] = []] = rate(teams, { rank: [place, ...bots.map((b) => b.place)], limitSigma: true });
  return after ? { mu: after.mu, sigma: after.sigma } : me;
}
