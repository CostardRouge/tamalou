import type { Rank } from '@tamalou/shared';

// The level a player sees (ADR-0029, the owner's pick A on the canvas): never OpenSkill's μ and σ, but thirteen
// levels named after the cards, Deux to As, with how far the player is towards the next one. The level reads the
// conservative score μ − 3σ, which only climbs with games played; the first ten games say «en calibrage».
//
// The scale is set by the bots' fixed ratings (rating.ts): a player as good as the medium bots, once settled (σ ≈ 2),
// stands at Huit; as good as the hard ones, at Dame; the Roi and the As are for those who beat the hard bots.

export const LEVEL_RANKS: readonly Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
export const CALIBRATION_GAMES = 10;
/** Where the Deux's span starts (anything lower is a Deux too), and the width of each level. */
export const LEVEL_BASE = -8.75;
export const LEVEL_STEP = 4.625;

export interface Level {
  /** 0 (Deux) to 12 (As). */
  tier: number;
  /** How far towards the next level, 0 to 1 (1 at the top of the As). */
  progress: number;
  /** Fewer than ten ranked games: the level is still moving fast. */
  calibrating: boolean;
}

export function levelOf(r: { mu: number; sigma: number }, games: number): Level {
  const x = (r.mu - 3 * r.sigma - LEVEL_BASE) / LEVEL_STEP;
  const last = LEVEL_RANKS.length - 1;
  const tier = Math.max(0, Math.min(last, Math.floor(x)));
  const progress = x < 0 ? 0 : Math.max(0, Math.min(1, x - tier));
  return { tier, progress, calibrating: games < CALIBRATION_GAMES };
}
