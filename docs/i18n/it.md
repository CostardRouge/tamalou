# Style guide — Italiano (`it`)

Defaults from `docs/plans/languages.md` § 4, to settle at step **L2** (the `/translate` skill updates this file with what the translation reveals). Read with `docs/i18n/glossary.md`.

## Register

- **«tu»**, imperatives in «tu» (`Pesca`, `Tocca`, `Scegli`). Standard Italian, no regionalisms.

## Punctuation and typography

- Quotes **« »**, no inner spaces; no space before `: ; ! ?`.
- Ordinals `1º`, `2º` (masculine: «posto»); `1ª` when the noun is feminine.
- Accents on capitals written out («È», never «E'»).

## Traps

- **Elisions inside templates**: «l'asso», «un'altra», «dell'avversario». A placeholder whose value starts with a vowel or changes gender («{card}», «{name}») cannot take an elided article: rephrase («prende dagli scarti: {card}») or add a key variant for every language (the skill's step 3).
- «mano» is both a hand and a round: the glossary keeps «mano» for a round («una mano») as Italian card players say, and «le tue carte» where the hand of cards is meant, to avoid «la mano della mano».

## Cards

- Asso, 2–10, Fante, Regina, Re, Jolly; corner letters **J Q K** (the French-suited deck sold in Italy); picche, cuori, quadri, fiori.

## For a native reviewer, first

- The glossary's choices (`chiamare Tamalou`, `pescare`, `mano` for a round), the bots' names.
- Reviewed by a native: nothing yet.
