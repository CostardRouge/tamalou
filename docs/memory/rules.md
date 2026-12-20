# Rules and the RuleSet

The rules of record are `docs/SPEC.md` §2 (defaults) and §3 (what must be configurable). This file keeps what the brief did not settle and how the engine resolves it.

## Defaults chosen for unspecified points (2026-10-16)

Each is a `RuleSet` field; the value below is the default (ADR-0006). The owner was told and did not object; any of them can be flipped without touching the engine.

- **A caller's tie** (`tamalou.onTie`): the brief's «strictement» made it a failure, written in the engine; 2026-11-26 it became a field and **`'made'` by default** (the owner, ADR-0027; the win bonus applies). The summary says it in its own line («À égalité…»).
- **An empty hand** (`round.emptyHand`, ADR-0027, 2026-11-26): **`'callsTamalou'` by default** (the owner's idea): `checkEmptyHand` makes that player the caller through the same `call()` as `callTamalou` (event `tamalouCalled` with `empty: true`), the turn in progress counting as its player's last; the empty player's own turn ends if not begun (step `draw` or `callDecision`). `'endsRound'` stops at once, `'nothing'` plays on. **Trap**: `checkEmptyHand` returns true only when it took over the turn flow (`endTurn` stops there); after a call made mid-turn it returns false so the turn finishes.
- **A power resolves before any quick discard** on the card that triggered it: the power's owner acts first, then the quick-discard window opens on that card.
- **A penalty card opens a new slot** in the grid (the hand grows beyond 2×2), face down, unseen by its owner.
- **The Tamalou caller may still quick-discard** during the last round, and their locked cards stay untouchable by others' powers (`lockCallerCards`, default on).
- **Game-end ties**: tied players share the win (no tie-break round).
- **`minTurnsBeforeCall` = 0**: the brief asks for the parameter without a value.
- **Penalty cards the pile cannot give are skipped** (`penaltySkipped` event), after the discard has been reshuffled in. Provisional: unasked edge case, to confirm with the owner.
- **One missed quick discard per card** (`quickDiscard.oneMissPerCard`, ADR-0034, 2026-12-20): on by default after the owner's table emptied the pile with repeated wrong claims. `s.missed` is optional on `GameState` (states kept before it read as nobody); it is keyed by the top card's id, so a successful claim (new top) frees the missed player without an explicit reset, and the draw clears it.
- **A turn with nothing to draw passes** (event `turnPassed`, 2026-12-20): pile empty, one card on the discard and the player unable to take it (an empty hand under `mustSwap`). The property test found it once missed claims stopped cycling forever; a full lap of passes ends the round.
- **A quick discard's power** (`powers.onQuickDiscard`, off, ADR-0035): played by interrupting the turn (`interrupted` saves `{ current, step }`), so nothing outside the engine needed a change. **Trap**: reset `interrupted` wherever `pendingPower` is reset (deal, round ending).
- **A drawn card goes into a filled slot only**: a slot emptied by a quick discard cannot take a swap, and taking the discard is refused (`mustSwap`) to a player with no card left.

## Quick discard window (2026-10-16)

Owner's pick (ADR-0005): the window opens when a card lands face up on the discard and closes when the **next player draws**, with a minimum (`quickDiscard.minWindowMs`, 3 s since 2026-10-25, 2 s before: the owner had no time to read the table) so a fast bot or player cannot shut it instantly. On a screen that shows the moves (solo, pass-and-play) the minimum counts from when the card is down on screen (`Table.setShowing`), and a human's draw is held only while someone else may still claim (another human, or a bot with a claim planned): the minimum is for the others, and a held draw goes the moment the last possible claimer has claimed. In pass-and-play it is **off by default** (one screen cannot show a hidden race fairly) and can be turned on. With quick discard off, the host waits for no window at all (`Table.windowRemaining()` is 0): the first pass-and-play run showed "Un instant…" before every draw and every round end for a rule nobody could use (fixed 2026-10-16). Concurrent claims: the authority accepts the first one it processes; the others see a changed top card and are cancelled without penalty (brief §2). **2026-11-21**: an opponent's card may be claimed by default, and the card given is chosen after the match (`giveCard`, ADR-0022): while `owedGive` is set the engine refuses everything else, `hostAction` owes nothing, and the `Table` holds a deferred draw and times a human's give with the turn timer. **Trap**: an event field named `to` makes it private (`isVisibleTo`), hence `cardGiven.into`. **2026-11-21**: the card the deal turns over opens no window by default (`quickDiscard.onDealtCard`, ADR-0021; the owner's players lost a card to it before the first move). Tests that claim at the start of play set it on (`DEALT` in `table.test.ts`, `window: true` in the engine's `rig`).

## RuleSet shape (2026-10-16)

`packages/shared/src/rules.ts`: Zod 4, version 1. Nested objects use `.prefault({})`, not `.default()`: a Zod 4 default short-circuits parsing, a prefault is parsed, so `parseRules({})` is "Classique" and any partial input (a preset, an imported JSON, one rank's value) gets every other default. Per-rank values and powers are objects with one defaulted field per rank for the same reason (a `z.record` over an enum is exhaustive in Zod 4). A preset is a partial input; `rulesFromPreset(id, overrides)` deep-merges (arrays replaced) and parses. **How to apply**: a new rule is a field with a default here, a test in `packages/shared/test/rules.test.ts`, and an ADR if it settles something the brief left open.

## How the engine resolves a turn (2026-10-16)

- Steps within `play`: `draw` → `place` → (`power` → `reveal`) → (`callDecision` in endOfTurn timing) → next player. Phases: `initialPeek` → `play` → `roundEnding` → `roundOver` → … → `gameOver`.
- **The engine has no clock.** The quick-discard window is a boolean in the state (`window`): opened when a card lands face up (or the power on it resolves), closed by the next draw. `quickDiscard.minWindowMs` and `pace.turnTimerSeconds` are the HOST's to enforce (hold a draw back, have a bot play on timeout). `roundEnding` keeps the window open after the last turn until the host sends `endRound`; the host also sends `nextRound`. `hostAction(state)` says which one is owed.
- **A claim names the top card it was aimed at** (`expectTop`). A different top → `staleTop`, refused with no penalty: that is how "the first claim the server validates wins" holds without the engine knowing about concurrency.
- A failed claim shows the claimed card to everyone (it went to the discard and came back), so it becomes public knowledge.

## Moving rules around (2026-10-16)

`packages/shared/src/rulesIO.ts` (ADR-0011). A table's rules are a `RulesChoice`: a preset id and the smallest diff from it (`diffRuleInputs`, arrays compared and replaced whole). The share link is `#rules=<base64url JSON {p, o}>`, read once at startup and removed from the address; `decodeRulesChoice` refuses an unknown preset or rules the schema refuses. The exported file is the full rules plus `"format": "tamalou-rules"`, readable by a person; import accepts any partial object and fills defaults. **Trap**: the tag was first `"tamalou": "rules"`, which overwrote the RuleSet's own `tamalou` section (the call rules) on export and deleted it on import; TypeScript caught the duplicate key. Never tag a rules object with a key the RuleSet uses.
