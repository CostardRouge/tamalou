# Style guide — Deutsch (`de`)

Defaults from `docs/plans/languages.md` § 4, to settle at step **L2**. German is the **longest** language (about 30 % longer than English): it is the test of the one-line action bar, the buttons and the rules' tiles on a phone. Read with `docs/i18n/glossary.md`.

## Register

- **«du»**, lower case («du ziehst», «deine Karten»), imperatives in «du» (`Zieh`, `Tippe`, `Wähle`).

## Punctuation and typography

- Quotes **„…“**; no space before `: ; ! ?`.
- Ordinals `1.`, `2.` (`ordinal_*` all `{n}.`).
- Nouns capitalised, as German writes them; compound nouns can be long: `styles/lang.css` hyphenates German buttons and titles, and the shots show what still overflows.

## Cards

- Ass, 2–10, Bube, Dame, König, Joker; corner letters **B D K** (the French-suited deck sold in Germany); Pik, Herz, Karo, Kreuz.

## Traps

- **Cases around a placeholder**: «{name}» after a preposition needs a case («mit {name}» is fine, «{name}s Karte» is not always): prefer «die Karte von {name}», or add a key variant for every language (the skill's step 3).
- Captions under the action bar's icons are one word, and German words are long: pick the short one («Ablegen», not «Ablagestapel»).

## For a native reviewer, first

- The action bar and the rules' tiles on a phone, `Tamalou rufen`, the bots' names.
- Reviewed by a native: nothing yet.
