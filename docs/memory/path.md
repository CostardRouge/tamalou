# The solo path

Read before touching `packages/path`, `apps/web/src/path/`, the launch screen's path card and counts, the locked effects in «Tes cartes», or the streak. The decision is ADR-0032; the owner's picks are on the canvases https://claude.ai/artifact/ESFZs7hnC7jhg2s2JG9fmV (the options) and https://claude.ai/artifact/NwszCRWCPC4SEV6YbzZLgu (his combination), both private to him.

## Shape (2026-11-29, step P1)

- **The owner's picks**: map A (a winding road, chapter banners, the next step ringed and tagged); the sheet = sheet A's head (the bots' avatars, «Chapitre 2 · Étape 8», the title, «Basile et Cosette, bots moyens») over poster B's lower half (three goal tiles side by side, pills, what it gives), opening from the bottom, «Jouer»; the end = reveal A (dark, stars springing in, the new effect on the player's own back); achievements = medals A (P2, below); launch screen = the path card first (A), the streak and stars under «Bonjour» (C), the last game's block (already the launch screen's `LastGame`), «Ou une autre partie» as a bento (B: `.mode-tiles` two columns, the solo tile two rows tall). He also said: lock Irisé and Holo, 15 steps, lessons in chapter 1, a streak with a joker.
- **Data, not code**: `packages/path/src/steps.ts` holds the 15 steps (ids stored on devices: never rename one), `goals.ts` reads goals from the events the player received, `progress.ts` folds games into `PathProgress` (`stars` bit per goal, `days`, `kept`). The lessons' goal is never stored: `starsOf` adds it live when the step's lessons are in `tamalou-lessons`. A step's rules are a `RulesChoice`; its bots name themselves by index into `botNames`, so «Basile» is the café's in every language (and the table's avatars match `avatarsFor` with the player first).
- **In the web app**: `path/store.ts` (`tamalou-path`, `recordPathGame` once per `gameEnded` by a WeakMap so a redrawn panel counts once, `usableDeck`), `PathScreen.tsx` (map + `StepSheet`), `StepEnd.tsx` (passed to `GameScreen` as `ending`, so it draws over the end-of-game panel; «Voir les points» hides it), `PathCard.tsx` (launch card + `ProfileStats`), `words.ts` (every number from the step or its rules, never from a dictionary). `App.tsx`: `newStepGame` seats the player first, a fresh random seed per try; a game's `step` routes its quit and replay back to the path; a lesson opened from a sheet returns to the path (`lessonFromPath`).
- **Locked effects**: `DeckPicker` disables Irisé/Holo until `unlockedRewards`, says where they are won (`effectLocked`), and the app draws every card through `usableDeck`, so a stored effect still to win shows plain backs. The first read of the path on a device copies a used effect into `kept`: an existing player keeps what they chose.
- **One streak**: `useStreak` (`challenge/Daily.tsx`) and `usePlayStreak` (`path/PathScreen.tsx`) both feed `streakOf` the day's-challenge days from «Mes parties» plus `path.days`. Keep them the same if one changes.
- **Saved file**: `historyFile(list, ranked, { path, lessons })`; `HistoryScreen`'s restore calls `restorePath` and `restoreLessons` (merges: stars OR-ed, days united, a lesson's earliest day kept).

## The achievements (2026-11-29, step P2)

- `packages/path/src/feats.ts`: `FEATS` (13 ids, stored: never rename), `gameFeats(events, me)` (per round from `roundStarted`), `stateFeats(facts)`, `earnFeats` (first day kept, merge keeps the earlier day). Web: `earnGameFeats` in `path/store.ts`, cached per `gameEnded` (WeakMap), called by **both** `StepEnd` and `RoundOver`'s game-over effect — StepEnd is a child of RoundOver, so its effect runs first, after `recordPathGame`, and a chapter just won counts in the same game; RoundOver then gets the same list. `syncFeats()` on the medals' screen catches what changed elsewhere (a lesson passed). `path/Feats.tsx`: the screen, `FEAT_LOOK` (colour + icon per id), `FeatChips`.
- They count for every mode, a shared table only for the player with the device's name (as «Mes parties»).

## Difficulty (2026-11-29)

`pnpm path` plays a reference bot at every step's table. Measured with medium as the player (150 games a step): chapter 1 99 % (the easy bot is no match, by design: the chapter teaches), chapter 2 from 49–51 % down to 33–35 % (two medium bots), chapter 3 from 25–27 % to 13, 12 and 9 % (three hard bots, three rounds); as hard: 75 % → 25 %. The steps were reordered by these numbers within each chapter (cafeJokers before cafeRounds, clubDouble before clubThree). **Open (P3)**: the jump from chapter 1 to 2 is steep for a learner (the easy bot plays at random); a bot between easy and medium, tuned in `PROFILES` without adding a `BotLevel` (the ranked anchors and the protocol name three levels), would smooth it.

## Traps (2026-11-29)

- jsdom has no `scrollIntoView` (the map calls it as `?.()`), and **Chromium's returns a promise**: an effect written `useEffect(() => el.scrollIntoView())` hands React a promise as its cleanup and the screen crashes («destroy is not a function»). Effects stay in braces.
- A locked node's label starts with «Étape n» like the others, so tests (and screen readers) find every step by its number.
- `pathMinutes` («≈ {n} min») is in `SAME_EVERYWHERE` (`build/i18n.ts`).
