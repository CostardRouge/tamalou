import type { RulesChoice } from '@tamalou/shared';

// A ranked game's rules (ADR-0029): the same for everyone, nobody's to change. Classique, the quick discard on, the
// journal's last lap, 30 seconds a turn (then a stand-in plays it), and five rounds where the lowest total wins.

export const RANKED_RULES: RulesChoice = {
  preset: 'classic',
  overrides: {
    quickDiscard: { enabled: true },
    gameEnd: { mode: 'rounds', rounds: 5 },
    pace: { turnTimerSeconds: 30 },
    assist: { log: 'recent', discardStory: false, confirmMoves: false, showKnownCards: false },
  },
};

/** Bots at a ranked table against bots: the player and three. */
export const RANKED_BOTS = 3;
