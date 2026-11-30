# The daily challenge and the friend's challenge

Read before touching `packages/shared/src/challenge.ts`, `packages/room/src/challenge.ts`, `apps/web/src/challenge/`, the day's tile (on the launch screen's «Défis» tab since 2026-11-30, ADR-0033, and the top card of the hand on «Jouer» while it waits) or the challenge's end in `RoundOver.tsx`. The decision and the owner's picks are ADR-0031; the canvas is https://claude.ai/artifact/A7zR26WdcxrCrp62YhWBTK (private to him).

## What makes two devices deal the same game (2026-11-29)

A table is `ChallengeTable` (seed, `RulesChoice`, bot count, level). `Table` derives the deck from the seed and each bot's seed from `seed` and its **seat index**, so `challengeSeating` must keep the order human first, bots after; names and ids change no card (each device names its bots in its own language). `packages/room/test/challenge.test.ts` plays the day twice with different names and compares every event; the browser check opened `play/#jour` in a second context (another phone profile) and read the same two peeked cards and discard. **How to apply**: never reorder the seats, change `dailySeed`'s hash or the Table's bot-seed formula — past challenges (and the `#defi=` links to come) would deal differently from what their players saw. A change to the engine's shuffle or to a bot's decisions changes every future deal too: acceptable, but the shared links of the day before then no longer compare.

## The day (2026-11-29)

The device's local date (`localDay`), numbered from `DAILY_EPOCH` 2026-11-29 = n° 1; a device whose clock is before it shows no tile (`todayChallenge` returns null, `dailyChallenge` throws). Rules are Classique + `{gameEnd: {mode: 'rounds', rounds: 1}}`: the game ends after one round and the score is the total. **The result is the first finished game of the day** (`dailyResult`: the oldest line with that `daily`); an unfinished one can be started again, a known limit while nothing is ranked.

## The strip and the shared text (2026-11-29)

`turnStrip(events, me)` reads only my own `swapped` / `discarded` (+ `powerUsed` turns it into `power`) / `quickDiscard` / `quickDiscardFailed` / `tamalouCalled` (not `empty`); kept on the history line as a word (`stripCode`, `k t p q x c`). The share text is four lines (`dailyShareHead`, `resultLine`, emoji, `dailyLink()` = this page's folder + `#jour`); `#jour` only opens the game's home (dropped from the address), where the tile is first. On screen the call's square is `--b` (the Tamalou badge's colour), never green: a failed call showed green in the first cut. «Partager» uses the share sheet, else the clipboard («Copié !»).

## «Défie un ami» (2026-11-29)

`#defi=` (ADR-0031, amended): `encodeFriendChallenge` / `decodeFriendChallenge` in `packages/shared`, `challengeFits` in `packages/room` (shared cannot import the engine), `friendFromLink` in `apps/web/src/challenge/daily.ts` reads it at start-up **and on `hashchange`** (a link followed while the installed game is open only changes the fragment); the invitation shows on the launch screen only, so a player in a game sees it when back at the menu. A result is found by `tableId` on the history line (`resultOn`: the oldest), never by the sender's name. **Solo games are challengeable because `newGame` seats as `challengeSeating` does** (human first, bots in order, `MODE_DEFAULTS.solo` empty, the seed now chosen in `App.play` and kept): `test/friend.test.tsx` holds a solo game and its friend's copy to the same deal; if solo ever gets a mode default, `soloTable` returns null and the button goes. The two-phone Playwright check (`navigator.share` stubbed to capture the text) played the same moves on both sides and got the same score: the deal and the bots are identical, the games part only on different moves.

## The streak (2026-11-29)

`streakOf(days, today)` is one forward pass from the first day played: a played day adds one; a miss with this week's joker unused and a streak running spends it as `pending`, committed when a later day is played, given back if the next day breaks the streak (so the week strip never shows a joker that saved nothing); today unplayed is skipped. Days come from the history lines' `daily` (a friend's link to today's challenge sets it too); `useStreak(day)` adds the day just played, since the end panel draws before `recordGame` keeps the line. **Traps**: a test or a Playwright check whose days are relative to the real clock can fall before `DAILY_EPOCH` and count nothing — pin the date (`vi.setSystemTime`, `page.clock.install`); the joker's line and a week day's state both wanted the class `streak-joker` — the line is `streak-jokerline`.

## The band and the statistics (2026-11-29)

The home page's band (`landing/markup.ts`, `#defi`, texts in `landing/text/`) is static and links `play/#jour`; the game's tile does the rest. Statistics (ADR-0031's last amendment): `ShareButton` takes a `report` (`result` / `invite` / `reply`) and reports only when the share sheet or the clipboard took the text; `opened()` in `App.tsx` reports each `#defi=` link read, at start-up and on `hashchange`. `summarizeUsage`'s room-join branch used to be a bare `else`: a new event kind must get its own branch there, or it is counted as a way into a room.

## Traps (2026-11-29)

- The challenge's ADR is **0031**: the ranked mode took 0029 and the lessons 0030 in parallel sessions the same week; renumbered at each merge. Check the last ADR number on `main` before writing one.
- Its texts follow ADR-0028's strict sync: a French key added or changed is translated in every ready language and stamped (`pnpm i18n:stamp en …`) in the same PR; reuse an existing key when the words are the same (`points_one/_other`, not a copy). A Playwright check of a French screen needs `locale: 'fr-FR'` on the context since L0, or the game opens in the browser's English.
- **Six languages since L1–L2 merged (2026-11-29)**: the challenge's texts were translated into es, it, pt, de with `/translate` (one translator sub-agent per language in parallel, then back-translation reviews: three rounds) and their words added to `docs/i18n/glossary.md` (Partie du jour, défi, donne d'un défi, série, joker, record). Any new challenge text goes through the same. German hyphenation cut «Tama-lou!» in the tile's result line: `:lang(de) .daily-tile h2.daily-score { hyphens: manual }`. A Playwright check of another language passes `?lang=<code>` (and the locale); a seeded history line needs `table: tableId(dailyChallenge(day))` for the comparison to show.

