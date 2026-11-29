import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import {
  BOT_RATINGS,
  botsFor,
  CALIBRATION_GAMES,
  Ladder,
  type LadderFile,
  LEVEL_RANKS,
  ladderRequest,
  levelOf,
  monthsBefore,
  PLAYING_MS,
  placesOf,
  RANKED_BOTS,
  RANKED_RULES,
  READY_MS,
  rankedPlaces,
  rankedTable,
  rateGame,
  type Sql,
} from '../src/server.ts';

function memoryLadder(): { ladder: Ladder; db: DatabaseSync } {
  const db = new DatabaseSync(':memory:');
  const sql: Sql = {
    exec: <T>(query: string, ...bindings: (string | number | null)[]) =>
      db.prepare(query).all(...bindings) as unknown as Iterable<T>,
  };
  return { ladder: new Ladder(sql), db };
}

const NOW = new Date('2026-11-29T12:00:00.000Z');
const later = (ms: number) => new Date(NOW.getTime() + ms);
const SECRET = '0123456789ABCDEFGHJKMNPQR';

/** A ladder with one player, made through the API as the Worker does. */
async function withPlayer() {
  const { ladder, db } = memoryLadder();
  const made = await ladderRequest(ladder, 'create', { secret: SECRET }, NOW, () => 0);
  const id = (made.body as { player: { id: string } }).player.id;
  return { ladder, db, id };
}

describe('levels', () => {
  it('names thirteen levels, Deux to As, from the conservative score', () => {
    expect(LEVEL_RANKS).toHaveLength(13);
    expect(levelOf({ mu: 25, sigma: 25 / 3 }, 0)).toMatchObject({ tier: 1, calibrating: true });
    // As good as a bot level, once settled.
    expect(levelOf({ mu: BOT_RATINGS.easy.mu, sigma: 2 }, 50).tier).toBe(0);
    expect(levelOf({ mu: BOT_RATINGS.medium.mu, sigma: 2 }, 50)).toMatchObject({ tier: 6, calibrating: false });
    expect(levelOf({ mu: BOT_RATINGS.hard.mu, sigma: 2 }, 50).tier).toBe(10);
    expect(levelOf({ mu: 90, sigma: 1 }, 50)).toMatchObject({ tier: 12, progress: 1 });
    expect(levelOf({ mu: -80, sigma: 1 }, 50)).toMatchObject({ tier: 0, progress: 0 });
    const mid = levelOf({ mu: 27, sigma: 2 }, CALIBRATION_GAMES);
    expect(mid.progress).toBeGreaterThan(0);
    expect(mid.progress).toBeLessThan(1);
  });
});

describe('the rating', () => {
  it('seats a new player with three medium bots, a weak one lower, a strong one higher', () => {
    expect(botsFor({ mu: 25, sigma: 8 })).toEqual(['medium', 'medium', 'medium']);
    expect(botsFor({ mu: -30, sigma: 2 })).toEqual(['easy', 'easy', 'easy']);
    expect(botsFor({ mu: 5, sigma: 2 })).toEqual(['easy', 'medium', 'medium']);
    expect(botsFor({ mu: 60, sigma: 2 })).toEqual(['hard', 'hard', 'hard']);
    expect(botsFor({ mu: 2, sigma: 2 })).toHaveLength(RANKED_BOTS);
  });

  it('raises a winner, lowers a loser, and gives little for beating bots far below', () => {
    const me = { mu: 25, sigma: 25 / 3 };
    const medium = ['medium', 'medium', 'medium'] as const;
    const won = rateGame(
      me,
      1,
      medium.map((level) => ({ level, place: 2 })),
    );
    const lost = rateGame(
      me,
      4,
      medium.map((level) => ({ level, place: 1 })),
    );
    expect(won.mu).toBeGreaterThan(me.mu);
    expect(lost.mu).toBeLessThan(me.mu);
    expect(won.sigma).toBeLessThan(me.sigma);
    const settled = { mu: 40, sigma: 2 };
    const easyWin = rateGame(
      settled,
      1,
      ['easy', 'easy', 'easy'].map((level) => ({ level: level as 'easy', place: 2 })),
    );
    expect(easyWin.mu - settled.mu).toBeLessThan(0.05);
  });

  it('orders a finished table: winners first, then by total, ties sharing, the one who left last', () => {
    const places = placesOf(
      [
        { id: 'me', total: 12, away: false },
        { id: 'a', total: 3, away: false },
        { id: 'b', total: 12, away: false },
        { id: 'c', total: 30, away: false },
      ],
      ['a'],
    );
    expect(Object.fromEntries(places)).toEqual({ a: 1, me: 2, b: 2, c: 4 });
    const left = placesOf(
      [
        { id: 'me', total: 0, away: true },
        { id: 'a', total: 3, away: false },
      ],
      ['me'],
    );
    expect(Object.fromEntries(left)).toEqual({ a: 1, me: 2 });
  });

  it('plays the ranked rules: Classique, five rounds, 30 s a turn, the quick discard on', () => {
    expect(RANKED_RULES).toMatchObject({
      preset: 'classic',
      overrides: {
        gameEnd: { mode: 'rounds', rounds: 5 },
        pace: { turnTimerSeconds: 30 },
        quickDiscard: { enabled: true },
      },
    });
  });
});

describe('ranked games', () => {
  it('goes from ready to playing to done, rating the player and counting the game', async () => {
    const { ladder, id } = await withPlayer();
    const g = ladder.openGame(id, 'gggggggggggggggg', NOW);
    expect(g).toMatchObject({ status: 'ready', bots: ['medium', 'medium', 'medium'], seats: 4, place: null });
    ladder.startGame('gggggggggggggggg');
    expect(ladder.game('gggggggggggggggg')?.status).toBe('playing');
    const out = ladder.endGame('gggggggggggggggg', 1, [2, 3, 4], later(900_000));
    expect(out).toMatchObject({ place: 1, seats: 4, before: { calibrating: true }, after: { calibrating: true } });
    const p = ladder.byId(id);
    expect(p?.games).toBe(1);
    expect(p?.mu).toBeGreaterThan(25);
    expect(p?.lastGame).toBe(later(900_000).toISOString());
    // Settled once: a second end changes nothing.
    expect(ladder.endGame('gggggggggggggggg', 4, [1, 1, 1], later(901_000))).toBeNull();
    expect(ladder.endGame('nonenonenonenone', 1, [], NOW)).toBeNull();
    expect(ladder.openGame('nobodynobodynobo', 'hhhhhhhhhhhhhhhh', NOW)).toBeNull();
  });

  it('counts a game left in play as last place, and forgets one never dealt', async () => {
    const { ladder, id } = await withPlayer();
    ladder.openGame(id, 'aaaaaaaaaaaaaaaa', NOW);
    ladder.openGame(id, 'bbbbbbbbbbbbbbbb', NOW); // the first was never dealt
    expect(ladder.game('aaaaaaaaaaaaaaaa')?.status).toBe('void');
    ladder.startGame('bbbbbbbbbbbbbbbb');
    ladder.openGame(id, 'cccccccccccccccc', later(60_000)); // the second was abandoned
    expect(ladder.game('bbbbbbbbbbbbbbbb')).toMatchObject({ status: 'done', place: 4 });
    expect(ladder.byId(id)?.mu).toBeLessThan(25);
    ladder.voidGame('cccccccccccccccc', later(61_000));
    expect(ladder.game('cccccccccccccccc')?.status).toBe('void');
  });

  it('settles the games left open too long', async () => {
    const { ladder, id } = await withPlayer();
    ladder.openGame(id, 'aaaaaaaaaaaaaaaa', NOW);
    ladder.settleStale(later(READY_MS - 1));
    expect(ladder.game('aaaaaaaaaaaaaaaa')?.status).toBe('ready');
    ladder.settleStale(later(READY_MS + 1));
    expect(ladder.game('aaaaaaaaaaaaaaaa')?.status).toBe('void');
    ladder.openGame(id, 'bbbbbbbbbbbbbbbb', NOW);
    ladder.startGame('bbbbbbbbbbbbbbbb');
    ladder.settleStale(later(PLAYING_MS + 1));
    expect(ladder.game('bbbbbbbbbbbbbbbb')).toMatchObject({ status: 'done', place: 4 });
  });

  it('shows the player their level and their last game, never their rating', async () => {
    const { ladder, id } = await withPlayer();
    ladder.openGame(id, 'gggggggggggggggg', NOW);
    ladder.startGame('gggggggggggggggg');
    ladder.endGame('gggggggggggggggg', 1, [2, 2, 2], NOW);
    const me = await ladderRequest(ladder, 'me', { secret: SECRET }, later(1000));
    const player = (me.body as { player: Record<string, unknown> }).player;
    expect(player).toMatchObject({
      games: 1,
      level: { calibrating: true },
      last: { id: 'gggggggggggggggg', place: 1 },
    });
    expect(player).not.toHaveProperty('mu');
    expect(player).not.toHaveProperty('sigma');
  });

  it('opens a game through the API, and hands over the games with the data', async () => {
    const { ladder } = await withPlayer();
    const play = await ladderRequest(ladder, 'play', { secret: SECRET }, NOW);
    expect(play.status).toBe(200);
    const game = (play.body as { game: { id: string; bots: string[] } }).game;
    expect(game.bots).toEqual(['medium', 'medium', 'medium']);
    const data = await ladderRequest(ladder, 'data', { secret: SECRET }, NOW);
    expect((data.body as { games: { id: string; status: string }[] }).games).toEqual([
      expect.objectContaining({ id: game.id, status: 'ready' }),
    ]);
  });

  it('deletes a player with their games, prunes old games, and carries games in the export', async () => {
    const { ladder, id } = await withPlayer();
    ladder.openGame(id, 'gggggggggggggggg', NOW);
    ladder.startGame('gggggggggggggggg');
    ladder.endGame('gggggggggggggggg', 2, [1, 3, 4], NOW);
    const file = JSON.parse(JSON.stringify(ladder.exportFile(NOW))) as LadderFile;
    expect(file.games).toHaveLength(1);

    const copy = memoryLadder().ladder;
    expect(copy.importFile(file)).toBe(1);
    expect(copy.game('gggggggggggggggg')).toEqual(ladder.game('gggggggggggggggg'));
    // An export from before R1 has no games.
    const { games: _games, ...old } = file;
    expect(memoryLadder().ladder.importFile(old)).toBe(1);

    ladder.remove(id);
    expect(ladder.game('gggggggggggggggg')).toBeNull();

    const { ladder: l2, id: id2 } = await withPlayer();
    l2.openGame(id2, 'oooooooooooooooo', new Date(monthsBefore(NOW, 14)));
    l2.openGame(id2, 'nnnnnnnnnnnnnnnn', NOW);
    l2.prune(NOW);
    expect(l2.game('oooooooooooooooo')).toBeNull();
    expect(l2.game('nnnnnnnnnnnnnnnn')).not.toBeNull();
  });

  it('reads a game it can no longer parse as void with no bots', async () => {
    const { ladder, db, id } = await withPlayer();
    ladder.openGame(id, 'gggggggggggggggg', NOW);
    db.prepare("UPDATE games SET bots = '{oops', status = 'weird'").run();
    expect(ladder.game('gggggggggggggggg')).toMatchObject({ status: 'void', bots: [] });
  });
});

describe('a ranked table', () => {
  it('takes the device name, avatar and bot names, but never the levels', () => {
    expect(
      rankedTable({ name: '  Steeve  ', avatar: { color: 'teal', icon: 'moon' }, botNames: ['Ada', '', 7, 'Basile'] }, [
        'medium',
        'hard',
        'easy',
      ]),
    ).toEqual({
      name: 'Steeve',
      avatar: { color: 'teal', icon: 'moon' },
      bots: [
        { name: 'Ada', level: 'medium' },
        { name: 'Bot 2', level: 'hard' },
        { name: 'Bot 3', level: 'easy' },
      ],
    });
    expect(rankedTable(null, ['medium'])).toEqual({ name: 'Joueur', bots: [{ name: 'Bot 1', level: 'medium' }] });
    expect(rankedTable({ name: 'x'.repeat(40), avatar: 'blue' }, []).name).toHaveLength(20);
  });

  it('reads the player’s place and the bots’ from the end of the game', () => {
    const seats = [
      { id: 's1', kind: 'human' as const, total: 10, away: false },
      { id: 's2', kind: 'bot' as const, total: 4, away: false },
      { id: 's3', kind: 'bot' as const, total: 20, away: false },
    ];
    expect(rankedPlaces(seats, ['s2'])).toEqual({ place: 2, botPlaces: [1, 3] });
    expect(rankedPlaces([{ ...seats[0], away: true } as (typeof seats)[number], ...seats.slice(1)], ['s1'])).toEqual({
      place: 3,
      botPlaces: [1, 2],
    });
  });
});

describe('the leaderboard', () => {
  /** A ladder of `n` players who played, the first the strongest, and one who never played. */
  async function ladderOf(n: number) {
    const { ladder, db } = memoryLadder();
    const ids: string[] = [];
    for (let i = 0; i < n; i++) {
      const id = `player${String(i).padStart(10, '0')}`;
      ladder.create({
        id,
        hash: String(i).padStart(64, '0'),
        name: `${i % 13}.0.${i}`,
        avatar: null,
        now: NOW.toISOString(),
      });
      db.prepare('UPDATE players SET mu = ?, sigma = 2, games = 12 WHERE id = ?').run(40 - i, id);
      ids.push(id);
    }
    ladder.create({
      id: 'newcomer00000000',
      hash: 'f'.repeat(64),
      name: '1.1.1',
      avatar: null,
      now: NOW.toISOString(),
    });
    return { ladder, db, ids };
  }

  it('places the players by conservative score and shows the five on each side', async () => {
    const { ladder, ids } = await ladderOf(30);
    const b = ladder.board(ids[14] ?? '');
    expect(b.me).toEqual({ position: 15, total: 30 });
    expect(b.rows.map((r) => r.position)).toEqual([10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
    expect(b.rows.find((r) => r.me)).toMatchObject({ position: 15, name: '1.0.14', games: 12 });
    expect(b.rows[0]?.level.tier).toBeGreaterThan(b.rows[10]?.level.tier ?? 99);
    expect(b.rows[0]).not.toHaveProperty('id');
    expect(b.rows[0]).not.toHaveProperty('mu');
  });

  it('keeps the window full at the top and at the bottom of the ladder', async () => {
    const { ladder, ids } = await ladderOf(30);
    expect(ladder.board(ids[0] ?? '').rows.map((r) => r.position)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(ladder.board(ids[29] ?? '').rows.map((r) => r.position)).toEqual([
      20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30,
    ]);
    const small = await ladderOf(3);
    expect(small.ladder.board(small.ids[1] ?? '').rows).toHaveLength(3);
  });

  it('shows the top to a player without a place yet, and breaks ties by games played', async () => {
    const { ladder, db, ids } = await ladderOf(15);
    const b = ladder.board('newcomer00000000');
    expect(b.me).toBeNull();
    expect(b.total).toBe(15);
    expect(b.rows.map((r) => r.position)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    db.prepare('UPDATE players SET mu = 40, games = 20 WHERE id = ?').run(ids[1] ?? '');
    expect(ladder.board(ids[1] ?? '').me?.position).toBe(1);
    expect(memoryLadder().ladder.board('nobody').rows).toEqual([]);
  });

  it('answers through the API, to a ranked player only', async () => {
    const { ladder, id } = await withPlayer();
    ladder.openGame(id, 'gggggggggggggggg', NOW);
    ladder.startGame('gggggggggggggggg');
    ladder.endGame('gggggggggggggggg', 1, [2, 3, 4], NOW);
    const r = await ladderRequest(ladder, 'board', { secret: SECRET }, NOW);
    expect(r.body).toMatchObject({ board: { me: { position: 1, total: 1 }, rows: [{ position: 1, me: true }] } });
    expect((await ladderRequest(ladder, 'board', { secret: 'ZZZZZZZZZZZZZZZZZZZZZZZZZ' }, NOW)).status).toBe(404);
  });
});
