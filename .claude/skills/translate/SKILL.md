---
name: translate
description: Translate Tamalou's French texts into the other languages and keep them in step (ADR-0028). Run `/translate` for every language, or `/translate es` for one. Use it whenever a French text of the game, the home page or the legal notice changed, before the commit; it translates what is missing or stale, has an independent sub-agent back-translate and review it, stamps lock.json and checks the screens.
---

# /translate — Tamalou's texts in every language

French is the source of every text (ADR-0028). Each language has four files typed against French: the game's `apps/web/src/i18n/<code>.ts`, the home page's `apps/web/src/landing/text/<code>.ts`, the legal notice's `apps/web/src/legal/text/<code>.ts`, the rules page's `apps/web/src/rulebook/text/<code>.ts`. `apps/web/src/i18n/lock.json` records the French each key was translated from; a key whose French changed is **stale** and fails `pnpm check`. The plan is `docs/plans/languages.md` (§ 3); what the code already does is `docs/memory/languages.md`.

**Argument**: a language code (`es`, `it`, `pt`, `de`, `ja`, `zh-Hans`, `zh-Hant`, `en`) or nothing for all of them. Never `fr`: French is written by hand, it is the source.

Work in this order, one language at a time, and do not skip a step: the review (4) is what stands in for a native speaker.

## 1. What to translate

```sh
pnpm i18n:status <code>
```

It lists per catalog (game, landing, legal, rulebook): **missing** keys (in French, not in the language), **stale** ones (French changed since the stamp), **unstamped** ones, and texts **identical to French** that are not on the allowed lists. A language with no file yet: copy the English file's shape (`export default`, typed against `Messages` / `LandingText` / `LegalText` / `RulebookText`) and translate everything.

## 2. Read before writing

- `docs/i18n/glossary.md`: the game's words in every language. Use **these** words, no synonym. «Tamalou» and the call «Tamalou !» are never translated (only their punctuation follows the language).
- `docs/i18n/<code>.md`: the language's style guide (register, punctuation, quotes, card letters, traps, length).
- For a stale key, `git log -p -S '<key>' -- apps/web/src/i18n/fr.ts` (or the landing/legal file) shows what changed in French: translate the change, not a new text from scratch.

## 3. Translate, with each key's context

For every missing or stale key:

- **Find where it shows**: `grep -rn "'<key>'\|<key>" apps/web/src --include=*.tsx --include=*.ts` (keys built from parts, such as `rule_${id}`, `power_${p}`, `_you` variants, are found by their prefix). A button, a caption under an icon (`bar*`: one short word), a sentence of the journal, a screen-reader label (`aria-label`), the home page's script (texts drawn by `landing/*.tsx`).
- **Keep every `{placeholder}`** exactly (the tests check them), the inline markup of the landing and legal texts (`<em>`, `<b>`, `<a href>`), `\n` in `reportBody`.
- **Plurals** are `_one` / `_other` (by `Intl.PluralRules`): write both even when the language has one form. **Ordinals** are `ordinal_one/two/few/other`. A `_you` key is the same line when the player is "you": conjugate it, never put «you» in a `{name}` slot.
- **Same length as French** or shorter for a button; the action bar's captions are one word.
- **When the grammar does not fit the French template** (an article or an agreement with a `{placeholder}`'s gender, a case after a preposition, an elision before a vowel): first try a wording that needs no agreement (a colon, a different verb: Spanish `toma del descarte: {card}`). If none reads well, **add a key variant for every language** — the French one too, in `fr.ts`, then every other file — and choose it in the code, as the `_you` keys did; never ship a form that is wrong half the time. Record it in the style guide's traps.
- A text identical to French is usually a forgotten translation. When it is right (a word both languages share: «Total», «Bot»), add the key to `SAME_IN.<code>` in `apps/web/build/i18n.ts` with a comment saying it was checked.
- Names are lists per language, written for the language, never translated: the bots (`botNames`: nine old-fashioned, faintly comic first names, A to I, alternating), the ranked names' words (`packages/ranking/src/names.ts`, `NAME_WORDS`). A new language also needs its row in `OG_IMAGES`, `CARD_COPY` and `MANIFEST_TEXT` (`apps/web/build/site.ts`): the typecheck says so once it is `ready`.

## 4. The independent review (back-translation)

A sub-agent that **did not see the translation being made** checks it. Prepare its files, then start it with the Agent tool (general-purpose), giving it only the paths below, never your reasoning nor the French in the prompt:

```sh
pnpm i18n:review <code> <scratchpad>/review            # what was just translated (unstamped or stale keys)
pnpm i18n:review <code> <scratchpad>/review --all      # everything (a new language)
```

`<code>.json` holds the language's texts only; `fr.json` the French of the same keys. Split a large file (more than about 300 keys) into parts and start one reviewer per part, in parallel. The reviewer's brief:

1. Read `docs/i18n/glossary.md` and `docs/i18n/<code>.md`.
2. Translate every text of `<code>.json` **back into French**, key by key, writing the result to a file — before opening `fr.json`.
3. Then open `fr.json` and compare each back-translation with the French source. Report **every** gap, one per line, as `key — kind — what is wrong — suggested text`: a change of **meaning** (something added, lost or different), a wrong **register** (vous/usted/Sie where the guide says tu/du; too formal or too casual), a **glossary** word not used, a **grammar** or spelling error, a broken **placeholder** or markup, punctuation against the guide (¡ ¿ in Spanish, „ “ in German, full-width in CJK), a text much longer than the French for a button. Not a gap: a wording that differs from French but means the same and reads naturally.
4. Say «no gap» when there is none.

Fix what is right in the report (a reviewer can be wrong: keep a choice the glossary or the guide made, and say why). Then **run the review again** on the keys you changed (`pnpm i18n:review <code> <dir> game.key landing.key…`), with a new sub-agent, until a round reports no gap. The rounds are part of the pull request's story: say in the commit body how many there were and what they changed.

## 5. Stamp, test, look

```sh
pnpm i18n:stamp <code>          # records the French each key was translated from (every key of the files)
pnpm i18n:status <code>         # must say «up to date» for game, landing and legal
pnpm test                        # same keys and placeholders, nothing stale
pnpm i18n:shots <code>          # the game's screens, phone and computer, light and dark, in apps/web/shots/<code>/
```

Never stamp a key you did not translate: the stamp says «this text says what today's French says». `pnpm i18n:shots` exits 1 on a page wider than the window, a text wider or cut in its button, and lists them: shorten the text (or fix the layout if French would overflow too). **Look at the captures** of the screens the changed keys show on (at least a phone and a computer shot, both themes), not only at the report. For the static pages (home page, legal notice): `pnpm build`, then `vite preview` and a look at `/<dir>/` and its legal notice in Chromium at phone size.

## 6. Traditional Chinese

`zh-Hant` starts from `zh-Hans`, converted by OpenCC in its Taiwan variant with phrases (`npm i --no-save opencc-js`, a development tool, never a dependency of the game; `OpenCC.Converter({ from: 'cn', to: 'twp' })`), then **every key is re-read**: the conversion picks the wrong character for some words and Taiwan says some things differently (`docs/i18n/zh-Hant.md`). Then steps 4 and 5 as for any language.

## Making a language ready

A language reaches players only with `ready: true` in `packages/shared/src/languages.ts`. Before that, it is reachable with `?lang=<code>` for the work. Making it ready also takes: its two page shells (`apps/web/<dir>index.html`, `apps/web/<dir>legal/index.html`, copies of English's with the `lang` changed), its social card (`OG_IMAGES` + `CARD_COPY`, drawn by `npm i --no-save sharp && node apps/web/scripts/card.mjs`, the PNG committed), its manifest words (`MANIFEST_TEXT`), its bots' and ranked names, its `SAME_IN` reviewed, a `CHANGELOG.md` line under `Unreleased`, and `docs/memory/languages.md` updated.

## What this skill corrects about itself

When a language reveals something these steps did not foresee (a grammar the templates cannot hold, a check that missed an error), change this file in the same pull request, and the style guide of the language. Spanish (L1, 2026-11-29) added: the `i18n:review` command and the split of a large review; the colon instead of an article before `{card}`; `SAME_IN` reviewed with a comment. Italian, Portuguese and German (L2, 2026-11-29) added:

- **Several languages at once**: one translator sub-agent per language, in parallel in the same checkout, each writing only its own files, its guide, and a scratchpad JSON of what goes into shared files (`NAME_WORDS`, `MANIFEST_TEXT`, `OG_IMAGES` + `CARD_COPY`, its `SAME_IN` list with reasons, glossary changes); the lead applies the shared files and the glossary, then starts the reviewers (two per language for a full catalog: half the game, then the other half with the home page and the legal notice).
- **A review's finding may hold for the languages already shipped**: Italian's reviewer saw that the home page's «de même rang» had become "same value" (a Jack and a King are both worth 10 and do not match); Spanish and Portuguese had the same slip. Check the other languages' line whenever a meaning gap is found, and re-review it there.
- **The shots do not see everything**: `i18n:shots` checks the game's screens only. Also look at the home page and the legal notice in each language (phone and computer), and read the shots themselves: German's hyphenation cut «Ende» into «End-e» on a preset card and «Tamalou» into «Tama-lou» in the home page's title, and Italian's wider column titles wrapped a hand in the end-of-round table, none of which the report flags.
- **After adding a language file, clear Vitest's cache** (`rm -rf node_modules/.vitest-cache`): it kept `import.meta.glob`'s old list, and the tests did not see the new dictionaries.

Japanese and both Chinese (L3, 2026-11-29) added:

- **Traditional follows Simplified**: once `zh-Hant` exists, every fix made to a `zh-Hans` key is carried over the same way it was drafted (OpenCC `s2twp`, 「」 for “”, then a look: 宣佈→宣布, 臺→台, 記錄→紀錄 for the journal) and reviewed in both. A one-off script reading the key from `zh-Hans.ts` and writing it into `zh-Hant.ts` is enough; keep it in the scratchpad.
- **Two buttons on one screen must not say the same thing**: Chinese gave «开始» to both «Jouer» and the lessons' «Commencer»; a player (and `i18n:shots`, which clicks by name) could not tell them apart. The launch button became «开局».
- **CJK checks**: `i18n:shots` now reports Han or kana text under 12 px (`styles/lang.css` raises the few small labels); a highlighted phrase in a title stays whole (`h1 em`, no break inside «今ここで。»); the social cards need `fonts-noto-cjk` (`apt-get install -y fonts-noto-cjk`), `card.mjs` sets a smaller title for these scripts, and a word that must not split takes a word joiner (`\u2060`) in `CARD_COPY`.
- **Code that joins words** must join them the language's way: `joinList()` (key `listComma`: «, », «、») replaced the `join(', ')` of ranks, places and winners.
- **The lowest total wins**: «faire mieux», «battre» a score is never «go above» («超过», «超える»): say «win against» («赢过», «勝てる»). Found by the zh-Hant review of the daily challenge.

The launch screen in tabs (2026-11-30, ADR-0033) added:

- **`i18n:shots` follows the launch screen**: it shoots the four tabs (`home`, `challenges`, `progress`, `me`) before the settings and a mode's sheet, and skips screen-reader-only text (`.sr-only`, clipped on purpose). It also caught a real bug there: the tab bar covered a sheet's «Jouer» on a phone.
- **A tab is one short word**: when the glossary's word does not fit a phone's tab (German «Herausforderungen»), the tab may take the word the language's apps use («Challenges»), written as an exception in the glossary and the style guide so a later review does not «fix» it.
- **Counting games in Chinese**: «局» is a round, «场» / «場» a game; «{n} parties» is «{n}场».
