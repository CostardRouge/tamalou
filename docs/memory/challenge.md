# The daily challenge and the friend's challenge

Read before touching `packages/shared/src/challenge.ts`, `packages/room/src/challenge.ts`, `apps/web/src/challenge/`, the day's tile on the launch screen or the challenge's end in `RoundOver.tsx`. The decision and the owner's picks are ADR-0030; the canvas is https://claude.ai/artifact/A7zR26WdcxrCrp62YhWBTK (private to him).

## What makes two devices deal the same game (2026-11-29)

A table is `ChallengeTable` (seed, `RulesChoice`, bot count, level). `Table` derives the deck from the seed and each bot's seed from `seed` and its **seat index**, so `challengeSeating` must keep the order human first, bots after; names and ids change no card (each device names its bots in its own language). `packages/room/test/challenge.test.ts` plays the day twice with different names and compares every event; the browser check opened `play/#jour` in a second context (another phone profile) and read the same two peeked cards and discard. **How to apply**: never reorder the seats, change `dailySeed`'s hash or the Table's bot-seed formula — past challenges (and the `#defi=` links to come) would deal differently from what their players saw. A change to the engine's shuffle or to a bot's decisions changes every future deal too: acceptable, but the shared links of the day before then no longer compare.

## The day (2026-11-29)

The device's local date (`localDay`), numbered from `DAILY_EPOCH` 2026-11-29 = n° 1; a device whose clock is before it shows no tile (`todayChallenge` returns null, `dailyChallenge` throws). Rules are Classique + `{gameEnd: {mode: 'rounds', rounds: 1}}`: the game ends after one round and the score is the total. **The result is the first finished game of the day** (`dailyResult`: the oldest line with that `daily`); an unfinished one can be started again, a known limit while nothing is ranked.

## The strip and the shared text (2026-11-29)

`turnStrip(events, me)` reads only my own `swapped` / `discarded` (+ `powerUsed` turns it into `power`) / `quickDiscard` / `quickDiscardFailed` / `tamalouCalled` (not `empty`); kept on the history line as a word (`stripCode`, `k t p q x c`). The share text is four lines (`dailyShareHead`, `resultLine`, emoji, `dailyLink()` = this page's folder + `#jour`); `#jour` only opens the game's home (dropped from the address), where the tile is first. On screen the call's square is `--b` (the Tamalou badge's colour), never green: a failed call showed green in the first cut. «Partager» uses the share sheet, else the clipboard («Copié !»).

## Traps (2026-11-29)

- The challenge's ADR is **0030**: the ranked mode took 0029 in a parallel session the same week; renumbered at the merge. Check the last ADR number on `main` before writing one.
- Its texts follow ADR-0028's strict sync: a French key added or changed is translated in every ready language and stamped (`pnpm i18n:stamp en …`) in the same PR; reuse an existing key when the words are the same (`points_one/_other`, not a copy). A Playwright check of a French screen needs `locale: 'fr-FR'` on the context since L0, or the game opens in the browser's English.
