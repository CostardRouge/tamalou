# Style guide — 繁體中文 (`zh-Hant`)

Defaults from `docs/plans/languages.md` § 4 and § 2.7, to settle at step **L3**: **Taiwan's** usage and vocabulary. Read with `docs/i18n/glossary.md`.

## How it is made

- Drafted from the Simplified Chinese by **OpenCC** in its Taiwan variant with phrases (`s2twp`; `opencc-js`, a development tool, never shipped), then **re-read key by key**: the conversion gets some words wrong (one simplified character for several traditional ones), and Taiwan says some things differently (設定 not 設置, 裝置 not 設備, 影片 not 視頻, 軟體 not 軟件).

## Register

- **你**, never 您. Short sentences; buttons are verbs or short phrases.

## Punctuation and typography

- Full-width **「」，。！？：；** (Taiwan's corner quotes); no ASCII `,.!?` in sentences.
- `:lang(zh-Hant)` gives the system fonts (PingFang TC, Microsoft JhengHei, Noto Sans TC), no italic, never under 12 px.

## Cards

- A, 2–10, J, Q, K, 鬼牌 for the joker (Taiwan); 黑桃、紅心、方塊、梅花.
- «Tamalou» stays in Latin letters; the call is `Tamalou！`.

## For a native reviewer, first

- What OpenCC converted, the Taiwan vocabulary, the bots' names; Hong Kong readers may differ a little.
- Reviewed by a native: nothing yet.
