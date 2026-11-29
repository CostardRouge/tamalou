# The ranked mode

ADR-0029 decides it, `docs/plans/ranking.md` holds the evaluation, the owner's picks and the steps R0–R3. This file keeps
what the code does not say.

## R0, the ranked profile (2026-11-27)

**Shipped**: `packages/ranking` (identity, names, `Ladder`, `ladderRequest`), the Worker's `LadderObject` and
`/api/ladder/:op`, the `/admin/` card (players, last export, `ladder.json`, `ladder/import`), the «Classé» tile and
screen (`apps/web/src/ranked/`), the legal notice's «Profil classé» section (`#classement`).

- **The secret is drawn on the device, the server keeps SHA-256 of it.** 25 symbols of Crockford base 32 (125 bits):
  no slow hash needed, it is not a chosen password. Typed back, case, spaces, dashes, O/I/L are forgiven
  (`normalizeCode`). It travels only in POST bodies, never in a path. **How to apply**: never log a request body on
  `/api/ladder/*`; never add a «send me my code» path (there is no contact to send it to, by design).
- **The name is stored as three numbers** («card.adjective.number», e.g. `10.0.57`) and written per language by
  `nameText` (`NAME_WORDS`, French gendered: «Dame Rusée», "Sly Queen"). **Why**: nine languages are coming
  (ADR-0028) and a stored French string would show in French everywhere. **How to apply**: a new language adds its
  13 cards and 16 adjectives to `NAME_WORDS` (the test checks every list has as many); never let a player type the
  name strangers see.
- **The player sees no μ/σ**; the data download has them (it is their data). The ladder's export keeps the hashes,
  so a restored ladder still opens with everyone's code; `importFile` adds only players missing by id or hash, never
  overwrites.
- **Retention**: `pruneDaily` on the first call of a UTC day deletes players whose `COALESCE(last_game, created)` is
  13 months old (`endGame` sets `last_game`); games go 13 months after they were opened, or with their player.
- **The screen shows only on the online Worker** (`serverMode() === 'online'`, App's `server` state): the LAN server
  and GitHub Pages have no ladder. A profile the server no longer knows (deleted elsewhere, pruned) is forgotten on
  the device with a notice.

## R1, ranked games against bots (2026-11-29)

**Shipped**: OpenSkill (`rating.ts`, `@tamalou/ranking/server` only), the levels (`levels.ts`), the games table and its
states, `/api/ladder/play` → a ranked `Room` on the Worker (`RoomOptions.ranked`), «Contre les bots», the level card
(`ranked/LevelCard.tsx`, a card of the card theme) and the place and level in the end-of-game panel
(`RankedResult`, through `GameScreen`'s `ending`), «Encore une partie classée». The choices made while building it are
ADR-0029's 2026-11-29 amendment.

- **The anchors are measured, not chosen**: `pnpm anchors` rates many bot-only ranked games and prints μ per level,
  medium pinned at 25. Easy keeps drifting lower the longer it runs (it almost never wins); medium–hard holds at
  ≈18.5. **How to apply**: re-run it and update `BOT_RATINGS`, then `LEVEL_BASE`/`LEVEL_STEP` (medium settled → Huit,
  hard → Dame) whenever a bot's `PROFILES` change; players' ratings are relative to these.
- **Settling**: `ready` → `void` after 2 h or when another game opens; `playing` → last place after 3 h or when
  another opens. `ladderRequest` calls `settleStale` on every call. **Why**: the room may die without telling anyone
  (eviction), and leaving must not dodge a loss.
- **Known limit**: on workerd (and so on Cloudflare) a room whose only socket closed was evicted within minutes and
  answered `notFound`; its game stays `playing` until settled as lost. A phone that loses the network for long loses
  its ranked game. Remedy if it bites: ADR-0014's snapshot of the room in storage.
- **A ranked room has no game master** (`gm` null): every game-master message is refused, so no pause, no rules, no
  replay; the initial peek and «Manche suivante» still wait for the player (the turn timer covers turns only), so an
  idle player stalls the game until it is settled as lost.

## R2, the leaderboard (2026-11-29)

**Shipped**: `Ladder.board` (a `ROW_NUMBER()` window over μ − 3σ, games, created, id; players with a game only),
`/api/ladder/board`, `ranked/Leaderboard.tsx` (the glimpse on «Classé», the whole window behind «Voir autour de
moi»), the legal notice's sentence on what other ranked players see. ADR-0029's R2 amendment holds the choices.

- **A board line carries no id and no rating** (`BoardRow`): position, name key, avatar, level, games. **How to
  apply**: R3's «Croisés récemment» needs games with several humans (the games table has one player per game today);
  add them without ever sending another player's id to a device.
- **A player's own name shows twice** on «Classé» (profile and board): tests look for both.

## Traps

- **RPC and `unknown`**: a Durable Object method returning `{ body?: unknown }` types as `never` on the stub
  (Workers' serialisable types). `LadderObject` returns JSON **text** (`handle` → `{ status, json }`, `exportFile` →
  string, `importFile(text)`).
- **`node:sqlite` in tests**: `Ladder` runs over a two-method `Sql` interface; the package tests use `DatabaseSync`
  (`prepare(q).all(...b)` also runs DML), with Node's ExperimentalWarning in the output (harmless, Node 22 in the
  container). In a **jsdom** test Vite refuses to bundle a Node built-in: `process.getBuiltinModule('node:sqlite')`
  at run time (`apps/web/test/ranked.test.tsx`, which runs the real `ladderRequest` behind a stubbed `fetch`).
- **`openskill` brings ~150 small packages** (ramda, @stdlib): it is imported only by `rating.ts`, behind the
  `./server` export. `index.ts` (what `apps/web` imports) must never reach `ladder.ts`, `api.ts` or `rating.ts`, even
  through a re-export; types the browser needs live in browser-safe files (`ops.ts`, `levels.ts`).
- **Playing a whole ranked game in a test**: a Node WebSocket client on the room protocol, calling Tamalou on each
  turn, finishes five rounds in a minute against `wrangler dev`; Playwright clicking «C'est mémorisé», «Tamalou !» and
  «Manche suivante» in a loop does it in about two. Kill `wrangler dev` before rebuilding: a rebuild under it left
  `/play/` answering 404.
- **Parameter properties** (`constructor(private sql)`) fail `erasableSyntaxOnly`: assign fields by hand.
- **Checked 2026-11-27** with `wrangler dev` (create, 409 on the same secret, a loose code, rename, data, delete,
  405/400) and Playwright at 390 px in both themes against it (create, the code, «C'est noté», a second context
  restoring by the code, delete). **Not checked live**: `/admin/ladder.json` and the import form (no Sésame stand-in
  this time; the page itself is unit-tested).
- Running a Playwright script by absolute path from the repo writes its relative `shots/` **into the repo**: `cd` to
  the scratchpad first.
