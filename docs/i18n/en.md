# Style guide — English (`en`)

Read with `docs/i18n/glossary.md` before translating into English. English shipped before the skill (M8, kept in step since L0); this guide writes down what it already does.

## Register and variety

- Plain, friendly British-leaning English that reads well in the US too: "you", short imperatives (`Draw`, `Tap`, `Pick`). Spelling: `-ise` (memorise), "colour"; game words that differ (draw pile, discard) follow the glossary.
- Second person for the player; French's `_you` keys are "You draw", "You call Tamalou!".

## Punctuation and typography

- No space before `: ; ! ?`; the French no-break spaces are dropped.
- Quotes “…” (curly), apostrophe ’.
- Ordinals 1st, 2nd, 3rd, 4th (`ordinal_one/two/few/other`).
- Title case nowhere: sentence case for buttons and titles ("Next round").

## Cards

- Ace, 2–10, Jack, Queen, King, Joker; corner letters **J Q K**; spades, hearts, diamonds, clubs.
- "the red King": capital for the card used as a name, as French does.

## Known words kept as French writes them

`SAME_IN.en` in `apps/web/build/i18n.ts`: «Bot», «Total», «Menu», «Pause», «Violet», «Normal»… each checked by hand.

## For a native reviewer, first

- The home page's guided round and the rules' summaries (`sum_*`).
- Reviewed by a native: nothing yet.
