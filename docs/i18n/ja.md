# Style guide — 日本語 (`ja`)

Defaults from `docs/plans/languages.md` § 4 and § 2.7, to settle at step **L3**. Read with `docs/i18n/glossary.md`.

## Register

- **Polite and short**: です／ます in sentences; **noun phrases on buttons** (`山札から引く` → `引く`, `次のラウンド`), never a full polite sentence on a button.
- The player is not named by a pronoun (no あなた where the sentence works without it).

## Punctuation and typography

- Full-width **「」、。！？** in sentences; no ASCII `,.!?` there (a test will hold it, plan § 5). No spaces between words.
- Numbers and Latin letters in half-width («30秒», «J Q K»).
- `:lang(ja)` gives the system fonts, `word-break: auto-phrase`, no italic, no forced capitals; never under 12 px.

## Cards

- エース, 2–10, ジャック, クイーン, キング, ジョーカー; corner letters **J Q K**; スペード、ハート、ダイヤ、クラブ.
- «Tamalou» stays in Latin letters (the brand); the call is `Tamalou！`. A katakana transcription (タマルー) only on the home page, once a native confirms it.

## Traps

- Plurals: Japanese has one form; `_one` and `_other` are written alike (Intl answers `other`).
- The call's onomatopoeia and the bots' humour do not carry: prefer a plain, warm tone.

## For a native reviewer, first

- The buttons' noun phrases, the line breaks (auto-phrase), the bots' names.
- Reviewed by a native: nothing yet.
