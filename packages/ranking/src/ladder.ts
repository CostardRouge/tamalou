import { BOT_LEVELS, type BotLevel } from '@tamalou/bots';
import { type Avatar, AvatarSchema, parseAvatar } from '@tamalou/shared';
import { z } from 'zod';
import { type Level, levelOf } from './levels.ts';
import { parseName } from './names.ts';
import { botsFor, type Rating, rateGame } from './rating.ts';

// The ladder's storage (ADR-0029): ranked players in SQLite, the online Worker's `LadderObject` running it over its
// Durable Object storage, the tests over node:sqlite. Nothing here knows Cloudflare.
//
// Kept per player: the hash of their secret, the generated name, the avatar, the rating (OpenSkill's μ and σ), the
// number of ranked games, and three dates. Per ranked game (R1, against bots): who, the bots' levels, when, the
// player's place and their rating before and after. A player with no ranked game for 13 months (or, never having
// played, 13 months after they were created) is deleted with their games; so is one who asks; a game is deleted after
// 13 months. Unlike the usage statistics, the ladder is backed up: a JSON export the owner downloads from /admin/,
// which `importFile` reads back.
//
// A ranked game goes `ready` (the room is made) → `playing` (the player came in and it was dealt) → `done`. One that
// never started is `void` and counts for nothing; one left `playing` is a game abandoned, counted as last place
// (ADR-0029: leaving to avoid a loss is a loss). So is a game still open when the same player opens another.

/** What both SQLite flavours offer: run a statement with its bindings, iterate the rows it returns. */
export interface Sql {
  exec<T extends Record<string, string | number | null>>(
    query: string,
    ...bindings: (string | number | null)[]
  ): Iterable<T>;
}

/** OpenSkill's starting rating (Weng-Lin): μ 25, σ 25/3. */
export const INITIAL_MU = 25;
export const INITIAL_SIGMA = 25 / 3;
/** How long a player who stopped playing is kept, as the usage statistics are. */
export const KEEP_MONTHS = 13;

/** A player as stored and exported: everything, the secret's hash included (it cannot give the secret back). */
export const StoredPlayerSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{16}$/),
  hash: z.string().regex(/^[0-9a-f]{64}$/),
  name: z.string().refine((s) => parseName(s) !== null),
  avatar: AvatarSchema.nullable(),
  mu: z.number().finite(),
  sigma: z.number().finite().positive(),
  games: z.number().int().min(0),
  created: z.string().datetime(),
  lastGame: z.string().datetime().nullable(),
  seen: z.string().datetime(),
});
export type StoredPlayer = z.infer<typeof StoredPlayerSchema>;

export const GAME_STATUSES = ['ready', 'playing', 'done', 'void'] as const;
export type GameStatus = (typeof GAME_STATUSES)[number];

/** A ranked game as stored and exported. */
export const StoredGameSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{16}$/),
  player: z.string().regex(/^[A-Za-z0-9_-]{16}$/),
  status: z.enum(GAME_STATUSES),
  bots: z.array(z.enum(BOT_LEVELS)).min(1).max(9),
  created: z.string().datetime(),
  ended: z.string().datetime().nullable(),
  /** The player's place, 1 the best; null until it is done. */
  place: z.number().int().min(1).nullable(),
  seats: z.number().int().min(2),
  before: z.object({ mu: z.number().finite(), sigma: z.number().finite().positive() }),
  after: z.object({ mu: z.number().finite(), sigma: z.number().finite().positive() }).nullable(),
});
export type StoredGame = z.infer<typeof StoredGameSchema>;

/** How a finished game moved a player: their place and their level before and after. */
export interface GameOutcome {
  id: string;
  place: number;
  seats: number;
  ended: string;
  before: Level;
  after: Level;
}

/** A player as they see themselves: their level, never their rating. */
export type LadderPlayer = Omit<StoredPlayer, 'hash' | 'mu' | 'sigma' | 'seen'> & {
  level: Level;
  /** Their last finished ranked game. */
  last: GameOutcome | null;
};

/** One line of the leaderboard (R2): what any ranked player may see of another, never an id nor a rating. */
export interface BoardRow {
  position: number;
  /** The generated name, as stored. */
  name: string;
  avatar: Avatar | null;
  level: Level;
  games: number;
  /** The player asking. */
  me: boolean;
}

export interface Board {
  /** The asking player's place, null until their first ranked game. */
  me: { position: number; total: number } | null;
  /** The players around them; the top of the ladder while they have no place. */
  rows: BoardRow[];
  /** Everyone with a place. */
  total: number;
}

/** How many players the board shows on each side of the asking one. */
export const BOARD_SPAN = 5;

export const LADDER_FORMAT = 'tamalou-ladder';
export const LadderFileSchema = z.object({
  format: z.literal(LADDER_FORMAT),
  version: z.literal(1),
  at: z.string().datetime(),
  players: z.array(StoredPlayerSchema),
  /** Since R1; an export made before has none. */
  games: z.array(StoredGameSchema).optional(),
});
export type LadderFile = z.infer<typeof LadderFileSchema>;

type Row = {
  id: string;
  hash: string;
  name: string;
  avatar: string | null;
  mu: number;
  sigma: number;
  games: number;
  created: string;
  last_game: string | null;
  seen: string;
};

const COLUMNS = 'id, hash, name, avatar, mu, sigma, games, created, last_game, seen';

type GameRow = {
  id: string;
  player: string;
  status: string;
  bots: string;
  created: string;
  ended: string | null;
  place: number | null;
  seats: number;
  mu_before: number;
  sigma_before: number;
  mu_after: number | null;
  sigma_after: number | null;
};

const GAME_COLUMNS =
  'id, player, status, bots, created, ended, place, seats, mu_before, sigma_before, mu_after, sigma_after';

/** A game that was made but never dealt is forgotten after this long (the room is gone by then). */
export const READY_MS = 2 * 60 * 60 * 1000;
/** A game still playing after this long was abandoned (a ranked game lasts about a quarter of an hour). */
export const PLAYING_MS = 3 * 60 * 60 * 1000;

function storedGame(r: GameRow): StoredGame {
  let bots: BotLevel[] = [];
  try {
    const parsed: unknown = JSON.parse(r.bots);
    if (Array.isArray(parsed))
      bots = parsed.filter((b): b is BotLevel => (BOT_LEVELS as readonly unknown[]).includes(b));
  } catch {
    bots = [];
  }
  return {
    id: r.id,
    player: r.player,
    status: (GAME_STATUSES as readonly string[]).includes(r.status) ? (r.status as GameStatus) : 'void',
    bots,
    created: r.created,
    ended: r.ended,
    place: r.place,
    seats: r.seats,
    before: { mu: r.mu_before, sigma: r.sigma_before },
    after: r.mu_after === null || r.sigma_after === null ? null : { mu: r.mu_after, sigma: r.sigma_after },
  };
}

function stored(r: Row): StoredPlayer {
  let avatar: Avatar | null = null;
  try {
    avatar = r.avatar ? parseAvatar(JSON.parse(r.avatar)) : null;
  } catch {
    avatar = null;
  }
  return {
    id: r.id,
    hash: r.hash,
    name: r.name,
    avatar,
    mu: r.mu,
    sigma: r.sigma,
    games: r.games,
    created: r.created,
    lastGame: r.last_game,
    seen: r.seen,
  };
}

/** A finished game as its player is shown it. */
export function outcomeOf(g: StoredGame, gamesBefore: number): GameOutcome | null {
  if (g.status !== 'done' || !g.after || g.place === null || !g.ended) return null;
  return {
    id: g.id,
    place: g.place,
    seats: g.seats,
    ended: g.ended,
    before: levelOf(g.before, gamesBefore),
    after: levelOf(g.after, gamesBefore + 1),
  };
}

/** What a player is shown of themselves, with their last finished game. */
export function publicPlayer(p: StoredPlayer, last: StoredGame | null = null): LadderPlayer {
  return {
    id: p.id,
    name: p.name,
    avatar: p.avatar,
    games: p.games,
    created: p.created,
    lastGame: p.lastGame,
    level: levelOf(p, p.games),
    last: last ? outcomeOf(last, p.games - 1) : null,
  };
}

/** The ISO instant `months` months before `now`. */
export function monthsBefore(now: Date, months = KEEP_MONTHS): string {
  const d = new Date(now);
  d.setUTCMonth(d.getUTCMonth() - months);
  return d.toISOString();
}

export class Ladder {
  private readonly sql: Sql;

  constructor(sql: Sql) {
    this.sql = sql;
    sql.exec(
      `CREATE TABLE IF NOT EXISTS players (
        id TEXT PRIMARY KEY, hash TEXT NOT NULL UNIQUE, name TEXT NOT NULL, avatar TEXT,
        mu REAL NOT NULL, sigma REAL NOT NULL, games INTEGER NOT NULL DEFAULT 0,
        created TEXT NOT NULL, last_game TEXT, seen TEXT NOT NULL)`,
    );
    sql.exec('CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
    sql.exec(
      `CREATE TABLE IF NOT EXISTS games (
        id TEXT PRIMARY KEY, player TEXT NOT NULL, status TEXT NOT NULL, bots TEXT NOT NULL,
        created TEXT NOT NULL, ended TEXT, place INTEGER, seats INTEGER NOT NULL,
        mu_before REAL NOT NULL, sigma_before REAL NOT NULL, mu_after REAL, sigma_after REAL)`,
    );
    sql.exec('CREATE INDEX IF NOT EXISTS games_player ON games (player, created)');
  }

  private one(query: string, ...bindings: (string | number | null)[]): Row | null {
    for (const r of this.sql.exec<Row>(query, ...bindings)) return r;
    return null;
  }

  private meta(key: string): string | null {
    for (const r of this.sql.exec<{ value: string }>('SELECT value FROM meta WHERE key = ?', key)) return r.value;
    return null;
  }

  private setMeta(key: string, value: string): void {
    this.sql.exec('INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)', key, value);
  }

  /** A new player; null when this secret already has one. */
  create(p: { id: string; hash: string; name: string; avatar: Avatar | null; now: string }): StoredPlayer | null {
    if (this.byHash(p.hash)) return null;
    this.sql.exec(
      `INSERT INTO players (${COLUMNS}) VALUES (?, ?, ?, ?, ?, ?, 0, ?, NULL, ?)`,
      p.id,
      p.hash,
      p.name,
      p.avatar ? JSON.stringify(p.avatar) : null,
      INITIAL_MU,
      INITIAL_SIGMA,
      p.now,
      p.now,
    );
    return this.byId(p.id);
  }

  byHash(hash: string): StoredPlayer | null {
    const r = this.one(`SELECT ${COLUMNS} FROM players WHERE hash = ?`, hash);
    return r ? stored(r) : null;
  }

  byId(id: string): StoredPlayer | null {
    const r = this.one(`SELECT ${COLUMNS} FROM players WHERE id = ?`, id);
    return r ? stored(r) : null;
  }

  /** The player came back: when, and the avatar their device now shows (kept as it was when none is sent). */
  touch(id: string, avatar: Avatar | null | undefined, now: string): void {
    if (avatar === undefined) this.sql.exec('UPDATE players SET seen = ? WHERE id = ?', now, id);
    else
      this.sql.exec('UPDATE players SET seen = ?, avatar = ? WHERE id = ?', now, avatar && JSON.stringify(avatar), id);
  }

  rename(id: string, name: string): void {
    this.sql.exec('UPDATE players SET name = ? WHERE id = ?', name, id);
  }

  /** A player and all their games. */
  remove(id: string): void {
    this.sql.exec('DELETE FROM games WHERE player = ?', id);
    this.sql.exec('DELETE FROM players WHERE id = ?', id);
  }

  // ------------------------------------------------------------ ranked games

  game(id: string): StoredGame | null {
    for (const r of this.sql.exec<GameRow>(`SELECT ${GAME_COLUMNS} FROM games WHERE id = ?`, id)) return storedGame(r);
    return null;
  }

  /** A player's games, newest first. */
  gamesOf(player: string): StoredGame[] {
    return [
      ...this.sql.exec<GameRow>(`SELECT ${GAME_COLUMNS} FROM games WHERE player = ? ORDER BY created DESC, id`, player),
    ].map(storedGame);
  }

  /**
   * The leaderboard as one player sees it (ADR-0029, the owner's pick B): the players around them. A place goes to
   * whoever played a ranked game, ordered by the conservative score μ − 3σ (the one the levels read), then by games
   * played, then by seniority, so no two share a position and a newcomer, still uncertain, starts low.
   */
  board(player: string, span = BOARD_SPAN): Board {
    type Ranked = Row & { position: number };
    const ranked = `WITH ranked AS (
      SELECT ${COLUMNS}, ROW_NUMBER() OVER (ORDER BY mu - 3 * sigma DESC, games DESC, created, id) AS position
      FROM players WHERE games > 0)`;
    let total = 0;
    for (const r of this.sql.exec<{ n: number }>('SELECT COUNT(*) AS n FROM players WHERE games > 0')) total = r.n;
    let mine: number | null = null;
    for (const r of this.sql.exec<{ position: number }>(`${ranked} SELECT position FROM ranked WHERE id = ?`, player))
      mine = r.position;
    // Around the player, keeping the window full at either end of the ladder; the top while they have no place.
    const width = 2 * span + 1;
    const from = mine === null ? 1 : Math.max(1, Math.min(mine - span, total - width + 1));
    const rows = [
      ...this.sql.exec<Ranked>(
        `${ranked} SELECT * FROM ranked WHERE position >= ? AND position < ? ORDER BY position`,
        from,
        from + width,
      ),
    ].map((r) => {
      const p = stored(r);
      return {
        position: r.position,
        name: p.name,
        avatar: p.avatar,
        level: levelOf(p, p.games),
        games: p.games,
        me: p.id === player,
      };
    });
    return { me: mine === null ? null : { position: mine, total }, rows, total };
  }

  /** A player's last finished game. */
  lastDone(player: string): StoredGame | null {
    for (const r of this.sql.exec<GameRow>(
      `SELECT ${GAME_COLUMNS} FROM games WHERE player = ? AND status = 'done' ORDER BY ended DESC LIMIT 1`,
      player,
    ))
      return storedGame(r);
    return null;
  }

  /**
   * Opens a ranked game against the bots this player's rating calls for (rating.ts), after settling any game they
   * still had open: one never dealt counts for nothing, one in play is a game abandoned.
   */
  openGame(player: string, id: string, now: Date): StoredGame | null {
    const p = this.byId(player);
    if (!p) return null;
    for (const g of this.gamesOf(player)) if (g.status === 'ready' || g.status === 'playing') this.settle(g, now);
    const bots = botsFor(p);
    this.sql.exec(
      `INSERT INTO games (${GAME_COLUMNS}) VALUES (?, ?, 'ready', ?, ?, NULL, NULL, ?, ?, ?, NULL, NULL)`,
      id,
      player,
      JSON.stringify(bots),
      now.toISOString(),
      bots.length + 1,
      p.mu,
      p.sigma,
    );
    return this.game(id);
  }

  /** The game was dealt: from now on, leaving it loses it. */
  startGame(id: string): void {
    this.sql.exec("UPDATE games SET status = 'playing' WHERE id = ? AND status = 'ready'", id);
  }

  /** A game that will not be played (its room could not be made): it counts for nothing. */
  voidGame(id: string, now: Date): void {
    this.sql.exec(
      "UPDATE games SET status = 'void', ended = ? WHERE id = ? AND status = 'ready'",
      now.toISOString(),
      id,
    );
  }

  /**
   * A game ended: the player's place and the bots' (in the order they were opened), 1 the best. Rates the player and
   * returns how it moved them; null when the game is unknown or already settled.
   */
  endGame(id: string, place: number, botPlaces: readonly number[], now: Date): GameOutcome | null {
    const g = this.game(id);
    if (!g || (g.status !== 'playing' && g.status !== 'ready')) return null;
    const p = this.byId(g.player);
    if (!p) return null;
    const after: Rating = rateGame(
      { mu: p.mu, sigma: p.sigma },
      place,
      g.bots.map((level, i) => ({ level, place: botPlaces[i] ?? 1 })),
    );
    const at = now.toISOString();
    this.sql.exec(
      "UPDATE games SET status = 'done', ended = ?, place = ?, mu_before = ?, sigma_before = ?, mu_after = ?, sigma_after = ? WHERE id = ?",
      at,
      place,
      p.mu,
      p.sigma,
      after.mu,
      after.sigma,
      id,
    );
    this.sql.exec(
      'UPDATE players SET mu = ?, sigma = ?, games = games + 1, last_game = ? WHERE id = ?',
      after.mu,
      after.sigma,
      at,
      p.id,
    );
    const done = this.game(id);
    return done ? outcomeOf(done, p.games) : null;
  }

  /** A game left open: void if never dealt, last place if abandoned in play. */
  private settle(g: StoredGame, now: Date): void {
    if (g.status === 'ready') this.voidGame(g.id, now);
    else if (g.status === 'playing')
      this.endGame(
        g.id,
        g.seats,
        g.bots.map(() => 1),
        now,
      );
  }

  /** Settles the games left open too long: the rooms behind them are gone. */
  settleStale(now: Date): void {
    const ready = new Date(now.getTime() - READY_MS).toISOString();
    const playing = new Date(now.getTime() - PLAYING_MS).toISOString();
    const stale = [
      ...this.sql.exec<GameRow>(
        `SELECT ${GAME_COLUMNS} FROM games WHERE (status = 'ready' AND created < ?) OR (status = 'playing' AND created < ?)`,
        ready,
        playing,
      ),
    ].map(storedGame);
    for (const g of stale) this.settle(g, now);
  }

  count(): number {
    for (const r of this.sql.exec<{ n: number }>('SELECT COUNT(*) AS n FROM players')) return r.n;
    return 0;
  }

  /** Deletes the players gone for 13 months; the number deleted. */
  prune(now: Date): number {
    const cutoff = monthsBefore(now);
    const before = this.count();
    this.sql.exec('DELETE FROM players WHERE COALESCE(last_game, created) < ?', cutoff);
    this.sql.exec('DELETE FROM games WHERE created < ? OR player NOT IN (SELECT id FROM players)', cutoff);
    return before - this.count();
  }

  /** Prunes at most once a (UTC) day: on the first request of the day. */
  pruneDaily(now: Date): void {
    const day = now.toISOString().slice(0, 10);
    if (this.meta('pruned') === day) return;
    this.setMeta('pruned', day);
    this.prune(now);
  }

  /** The whole ladder as a file, and the moment remembered as the last export. */
  exportFile(now: Date): LadderFile {
    const players = [...this.sql.exec<Row>(`SELECT ${COLUMNS} FROM players ORDER BY created, id`)].map(stored);
    const games = [...this.sql.exec<GameRow>(`SELECT ${GAME_COLUMNS} FROM games ORDER BY created, id`)].map(storedGame);
    const at = now.toISOString();
    this.setMeta('exported', at);
    return { format: LADDER_FORMAT, version: 1, at, players, games };
  }

  /** When the ladder was last exported, or null. */
  lastExport(): string | null {
    return this.meta('exported');
  }

  /**
   * Reads an export back, adding only the players this ladder does not have (by id or by secret), with their games:
   * restoring never overwrites a player who kept playing. The number of players added, or null when the file is not an
   * export.
   */
  importFile(raw: unknown): number | null {
    const file = LadderFileSchema.safeParse(raw);
    if (!file.success) return null;
    let added = 0;
    for (const p of file.data.players) {
      if (this.byId(p.id) || this.byHash(p.hash)) continue;
      this.sql.exec(
        `INSERT INTO players (${COLUMNS}) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        p.id,
        p.hash,
        p.name,
        p.avatar ? JSON.stringify(p.avatar) : null,
        p.mu,
        p.sigma,
        p.games,
        p.created,
        p.lastGame,
        p.seen,
      );
      added++;
      for (const g of file.data.games ?? []) {
        if (g.player !== p.id || this.game(g.id)) continue;
        this.sql.exec(
          `INSERT INTO games (${GAME_COLUMNS}) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          g.id,
          g.player,
          g.status,
          JSON.stringify(g.bots),
          g.created,
          g.ended,
          g.place,
          g.seats,
          g.before.mu,
          g.before.sigma,
          g.after?.mu ?? null,
          g.after?.sigma ?? null,
        );
      }
    }
    return added;
  }
}
