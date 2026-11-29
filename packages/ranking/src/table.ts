import type { BotLevel } from '@tamalou/bots';
import { type Avatar, MAX_NAME_LENGTH, parseAvatar } from '@tamalou/shared';

// The seats of a ranked table against bots, from what the player's device sends (ADR-0029): the name it plays under
// at home (no stranger sits at this table), its avatar, and the bots' names in its language. The levels are the
// ladder's choice, never the device's.

export interface RankedTable {
  name: string;
  avatar?: Avatar;
  bots: { name: string; level: BotLevel }[];
}

const clean = (x: unknown): string | null => {
  if (typeof x !== 'string') return null;
  const s = x.trim().slice(0, MAX_NAME_LENGTH);
  return s.length > 0 ? s : null;
};

export function rankedTable(raw: unknown, levels: readonly BotLevel[]): RankedTable {
  const body = (raw && typeof raw === 'object' ? raw : {}) as { name?: unknown; avatar?: unknown; botNames?: unknown };
  const names = Array.isArray(body.botNames) ? body.botNames : [];
  const avatar = parseAvatar(body.avatar);
  return {
    name: clean(body.name) ?? 'Joueur',
    ...(avatar ? { avatar } : {}),
    bots: levels.map((level, i) => ({ name: clean(names[i]) ?? `Bot ${i + 1}`, level })),
  };
}
