import { tableFits } from '@tamalou/engine';
import { type ChallengeTable, type PlayerId, type RuleSet, rulesOf } from '@tamalou/shared';
import type { SeatSpec } from './table.ts';

// A challenge's table (packages/shared challenge.ts) as the host seats it: the human first, then the bots in order.
// The seats' order and levels, the seed and the rules are what make two devices deal the same game (the bots' seeds come
// from their place); names and ids do not change a card, so each device names its bots in its own language.

export interface ChallengeSeating {
  seed: number;
  rules: RuleSet;
  seats: SeatSpec[];
}

export function challengeSeating(
  challenge: ChallengeTable,
  human: { id: PlayerId; name: string },
  botName: (i: number) => string,
): ChallengeSeating {
  return {
    seed: challenge.seed >>> 0,
    rules: rulesOf(challenge.rules),
    seats: [
      { id: human.id, name: human.name, kind: 'human' },
      ...Array.from({ length: challenge.bots }, (_, i) => ({
        id: `bot${i + 1}`,
        name: botName(i),
        kind: 'bot' as const,
        level: challenge.level,
      })),
    ],
  };
}

/** Whether a table can be dealt: a link's rules may be valid yet hold too few cards for its players. */
export const challengeFits = (challenge: ChallengeTable): boolean =>
  tableFits(challenge.bots + 1, rulesOf(challenge.rules));
