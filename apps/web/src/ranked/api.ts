import type { LadderOp, Level } from '@tamalou/ranking';
import { type Avatar, parseAvatar } from '@tamalou/shared';
import { apiUrl } from '../connection/remote.ts';

// The ranked profile's calls to the online Worker (packages/ranking api.ts). The secret travels in the body of a POST,
// never in an address.

export interface RankedPlayer {
  id: string;
  /** The generated name, as stored ("10.0.57"): written in the reader's language by nameText. */
  name: string;
  avatar: Avatar | null;
  games: number;
  created: string;
  lastGame: string | null;
  level: Level;
  /** Their last finished ranked game: their place and their level before and after. */
  last: { id: string; place: number; seats: number; ended: string; before: Level; after: Level } | null;
}

export type RankedError = 'unknown' | 'exists' | 'badCode' | 'slowDown' | 'offline';
export type Answer<T> = { ok: true; value: T } | { ok: false; error: RankedError };

async function call(op: LadderOp, body: object): Promise<{ status: number; body: unknown } | null> {
  try {
    const res = await fetch(apiUrl(`ladder/${op}`), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null };
  } catch {
    return null;
  }
}

function failure(r: { status: number; body: unknown } | null): { ok: false; error: RankedError } {
  if (!r) return { ok: false, error: 'offline' };
  if (r.status === 404) return { ok: false, error: 'unknown' };
  if (r.status === 409) return { ok: false, error: 'exists' };
  if (r.status === 429) return { ok: false, error: 'slowDown' };
  if (r.status === 400) return { ok: false, error: 'badCode' };
  return { ok: false, error: 'offline' };
}

const readLevel = (raw: unknown): Level => {
  const l = (raw ?? {}) as Partial<Level>;
  return {
    tier: typeof l.tier === 'number' ? l.tier : 0,
    progress: typeof l.progress === 'number' ? l.progress : 0,
    calibrating: l.calibrating !== false,
  };
};

function readLast(raw: unknown): RankedPlayer['last'] {
  const g = raw as Record<string, unknown> | null;
  if (!g || typeof g.id !== 'string' || typeof g.place !== 'number' || typeof g.seats !== 'number') return null;
  return {
    id: g.id,
    place: g.place,
    seats: g.seats,
    ended: typeof g.ended === 'string' ? g.ended : '',
    before: readLevel(g.before),
    after: readLevel(g.after),
  };
}

/** A player as the server sent it; null when it is not one. */
export function readPlayer(raw: unknown): RankedPlayer | null {
  const p = (raw as { player?: Record<string, unknown> } | null)?.player;
  if (!p || typeof p.id !== 'string' || typeof p.name !== 'string' || typeof p.games !== 'number') return null;
  return {
    id: p.id,
    name: p.name,
    avatar: parseAvatar(p.avatar),
    games: p.games,
    created: typeof p.created === 'string' ? p.created : '',
    lastGame: typeof p.lastGame === 'string' ? p.lastGame : null,
    level: readLevel(p.level),
    last: readLast(p.last),
  };
}

async function player(op: LadderOp, body: object, ok: number): Promise<Answer<RankedPlayer>> {
  const r = await call(op, body);
  const p = r?.status === ok ? readPlayer(r.body) : null;
  return p ? { ok: true, value: p } : failure(r);
}

export const createProfile = (secret: string, avatar: Avatar | null) => player('create', { secret, avatar }, 201);
/** The profile behind a secret, telling the server the avatar this device shows (also how a typed code is checked). */
export const fetchProfile = (secret: string, avatar?: Avatar | null) =>
  player('me', avatar === undefined ? { secret } : { secret, avatar }, 200);
export const renameProfile = (secret: string) => player('rename', { secret }, 200);

/** Everything the server keeps about the player, as the text of a file to save. */
export async function profileData(secret: string): Promise<Answer<string>> {
  const r = await call('data', { secret });
  return r?.status === 200 ? { ok: true, value: JSON.stringify(r.body, null, 2) } : failure(r);
}

export async function deleteProfile(secret: string): Promise<Answer<true>> {
  const r = await call('delete', { secret });
  return r?.status === 204 ? { ok: true, value: true } : failure(r);
}

/** A ranked game against bots: the room the server made for it, and the token that takes its seat. */
export async function playRanked(
  secret: string,
  table: { name: string; avatar: Avatar | null; botNames: string[] },
): Promise<Answer<{ code: string; token: string; gameId: string }>> {
  const r = await call('play', { secret, ...table });
  const b = r?.body as { code?: unknown; token?: unknown; game?: { id?: unknown } } | null;
  if (r?.status === 201 && typeof b?.code === 'string' && typeof b.token === 'string' && typeof b.game?.id === 'string')
    return { ok: true, value: { code: b.code, token: b.token, gameId: b.game.id } };
  return failure(r);
}

/** One line of the leaderboard: another ranked player as anyone may see them. */
export interface BoardRow {
  position: number;
  name: string;
  avatar: Avatar | null;
  level: Level;
  games: number;
  me: boolean;
}

export interface Board {
  me: { position: number; total: number } | null;
  rows: BoardRow[];
  total: number;
}

function readBoard(raw: unknown): Board | null {
  const b = (raw as { board?: Record<string, unknown> } | null)?.board;
  if (!b || !Array.isArray(b.rows) || typeof b.total !== 'number') return null;
  const me = b.me as { position?: unknown; total?: unknown } | null;
  return {
    me:
      me && typeof me.position === 'number' && typeof me.total === 'number'
        ? { position: me.position, total: me.total }
        : null,
    total: b.total,
    rows: b.rows
      .map((r: Record<string, unknown>) =>
        typeof r?.position === 'number' && typeof r.name === 'string'
          ? {
              position: r.position,
              name: r.name,
              avatar: parseAvatar(r.avatar),
              level: readLevel(r.level),
              games: typeof r.games === 'number' ? r.games : 0,
              me: r.me === true,
            }
          : null,
      )
      .filter((r): r is BoardRow => r !== null),
  };
}

/** The players around this one (R2), or the top while they have no place. */
export async function fetchBoard(secret: string): Promise<Answer<Board>> {
  const r = await call('board', { secret });
  const board = r?.status === 200 ? readBoard(r.body) : null;
  return board ? { ok: true, value: board } : failure(r);
}
