# Style guide — 日本語 (`ja`)

Read with `docs/i18n/glossary.md` before translating into Japanese (the `/translate` skill does). Settled at step L3 (2026-11-29); no native speaker has reviewed it yet (ADR-0028): the list at the bottom says what one should look at first.

## Register

- **Polite and short**: です／ます in sentences («山札から1枚引いてください。», «ランクを計算中…»); instructions in «〜してください», advice in «〜しましょう».
- **Buttons are noun phrases or a bare verb**, never a polite sentence: `引く`, `捨て札を取る`, `次のラウンド`, `覚えた`, `OK` (`actEndReveal`, «C’est noté»), `確定`. The action bar's captions (`bar*`) are one short word: `捨て札`, `早捨て`, `パス`, `そのまま`, `続ける`, `取消`, `戻す`.
- **あなた only where a subject is needed**: the seat label, «あなたの番です», the journal's `_you` lines (a log line without a subject reads as nobody's: «あなたが山札から引きます。»), «（あなた）» in the scores. Elsewhere the subject is dropped or is «自分» («自分のカード{n}», «自分のカードを1枚見てください。»). Never «君», «お前».
- The journal and the bubbles are in the polite present («{name}が{card}を捨てます。»), like a live commentary; a result in the past («{name}はTamalouに成功しました。»).
- No さん after `{name}` (names are often Latin and the player's own choice).

## Punctuation and typography

- Full-width **「」、。！？：（）** in sentences; **never ASCII `, . ! ? : ;` next to kana or kanji** (`test/i18n.test.ts` holds it, and so does a `grep -P` with `LC_ALL=C.UTF-8`). The one exception is `botNames`, a comma-separated list the code splits on `,` (the test skips that key).
- Button names in a sentence are in 「」: «「{ready}」をタップしてください。», «「Tamalou！」を宣言しましょう。».
- **No spaces between Japanese words**, nor between Japanese and a placeholder, a Latin word or a number: «{name}の番», «Tamalouを宣言», «ボット{n}体», «30秒». A space stays only around the UI's `·` separator («効果 · {ranks}», «{n}ゲーム · {won}勝») and before a time («今日 {time}»).
- Numbers and Latin letters half-width; ranges with `〜` («1〜9体», «2〜10»). Counters: カード «枚», ボット «体», people «人», rounds «ラウンド», points «点», seconds «秒», months «か月».
- Ordinals `{n}位` (all four `ordinal_*`); «{seats}人中{place}», «{total}人中{position}です。».
- No italics and no capitals to lean on: `:lang(ja)` removes both.
- The French no-break spaces are dropped.

## Cards and words of the game

- Ranks: **エース, 2–10, ジャック, クイーン, キング, ジョーカー**; corner letters **J Q K**. Suits **スペード、ハート、ダイヤ、クラブ**; face cards «絵札».
- A card's name (`cardOf`) is **`{suit}の{rank}`**: «ハートのクイーン», «スペードの7», «赤のキング» (the home page's `cardKing`: «{color}のキング»).
- **No article**: «C’est un {card}.» is «{card}です。», «Un {card} !» is «{card}です！». A value goes before the card it qualifies, with の: «{points}の{card}» («10点のキング»), «{seenPoints}の{seen}です！».
- **«même valeur» / «même rang» is «同じ数字»** (quick discard, rules, home page): Japanese players count J Q K as 11 12 13, so «同じ数字» matches a rank and never mixes a Jack with a King, which «同じ点数» would (both 10).
- «山札» the draw pile, «捨て札» the discard, «引く» to draw (from the pile; «山札から引く» when the sentence needs it), «捨てる» to discard, «早捨て» the quick discard, «デッキ» the 52-card pack (rules: «デッキの数»).
- «効果» a power («効果 · {ranks}», «{ranks}の効果で»), «交換» to swap, «ブラインド交換» the blind swap, «手札» the hand, «裏向き／表向き».
- «手番» a player's turn, «手» a move («最初の手»), **«最後の一巡» the last lap** (never «最後のラウンド»: «ラウンド» is a round), «ゲーム» a game, «ラウンド» a round.
- «ホスト» the game master, «ルーム» a room, «観戦» watching, «ボット», «相手» an opponent («対戦相手» as a heading).
- «ログ» the journal, «捨て札の履歴» the discard's story, «プリセット», «初心者モード».
- Gestures: «タップ» for a touch, «ドラッグ» for a drag (never «スライド», which reads as a swipe).
- Ranked: the mode is **«ランク戦»** (its profile «ランク戦のプロフィール»), the level «ランク» («クイーンランク», «1ランクアップ»), the leaderboard «ランキング», calibrating «判定中», the recovery code «復元コード». The bots' easy/medium/hard are their «強さ» («かんたん／ふつう／むずかしい»), never «ランク».
- «Tamalou» stays in Latin letters, the call is `Tamalou！`, «Tamalouを宣言する», «Tamalou成功／失敗».
- The daily challenge (2026-11-29): «la Partie du jour» is **«デイリーゲーム»** (not «今日のゲーム»: a friend's link names a past one, «デイリーゲーム第{n}回、{date}»), its number «第{n}回»; «un défi» **«チャレンジ»**, «défier» «挑戦する» («友だちに挑戦», «{name}からの挑戦状»); the home page's band «今日のチャレンジ». «la donne» of a challenge is said as what was dealt, «配られたカード» («全員に同じカードが配られます»), never a noun of its own. «Faire mieux» is «受けて立つ», «Égalité parfaite» «まったくの同点», the margins «{n}点差であなたの勝ち／{name}の勝ち». The share texts (`friendInvite*`) are the one casual register, read in a chat: «Tamalouで勝負しよう！私の結果：{result}。私に勝てる？»
- The streak: «la série» **«連続記録»**, «d'affilée» «{n}日連続», «record» «最高記録：{n}日»; its joker is «ジョーカー» like the card (the French pun kept), «ジョーカーでカバー» a day it saved.
- The solo path (glossary): «le Parcours» **«ジャーニー»**, «une étape» **«ステージ»** («ステージ{n}», «ステージクリア！»), «un chapitre» «第{n}章» («章クリア！»), «une étoile» «星» counted with «個» («星{n}個（全{max}個）»); the chapters «基本を学ぶ», «カフェ», «クラブ»; a step's bots «{names}（強さ：かんたん）» (the level's own word, singular and plural alike); a reward «虹色エフェクト», «ホロエフェクト» (`effectIris`, `effectHolo` + «エフェクト» of `deckEffect`); «clear» is «クリア» (a lesson, a step), a star «獲得»; the end's tag «nouvelle» is «NEW», as Japanese games print it.

## Traps (L3's)

- **A placeholder's count must match French**, so a Japanese rewording cannot repeat `{malo}` to make a subject explicit (`lesson_quickOther_quick` says «同じカードがもう1枚あるのを、あなたは知っています！» rather than naming Malo twice).
- **`winTitle`'s `{me}`/`{bot}` on the home page are scores**, not names: «勝ち！{me}対{bot}».
- `{ranks}` is an `Intl.ListFormat` disjunction («7または8»): «{ranks}の効果で», «{ranks}を引いてすぐ捨てると».
- `rc_power` joins its ranks with an ASCII «, » in code (`RulesCards.tsx`): between digits and katakana, it does not trip the test, but a native may prefer «、».
- `_one` and `_other` are written alike (Intl answers `other`); a French `_one` without `{n}` stays without it.

## Length

Japanese is the shortest language here, about half of French in characters, but each character is wide: a button keeps to about six characters. Check `pnpm i18n:shots ja`, and that `word-break: auto-phrase` does not cut a word (it needs Chromium 119+; elsewhere the browser breaks anywhere, `line-break: strict` keeping punctuation off a line's start).

## Names

- Bots (`botNames`): nine old-fashioned, gently comic Japanese first names, alternating women and men, as a Japanese player reads them: grandmothers' names in katakana (ウメ, キク, トメ, ハナ, ツル) and folk-tale or period-drama men's names in kanji (権兵衛, 熊五郎, 与作, 八兵衛 — the last, «うっかり八兵衛», the clumsy sidekick of a TV jidaigeki).
- Ranked names (`packages/ranking` `NAME_WORDS.ja`): «{adj}{card} {num}», the adjective before the card in its attributive form, no gender («ずる賢いクイーン 057», «のんびりしたエース 412»); the cards in katakana, ツー to エース.

## The home page

- `title`: «Tamalou — 記憶とブラフのトランプゲーム、ブラウザで無料プレイ», written for Japanese search («トランプゲーム», «無料», «ブラウザ»); `description` opens with **«Tamalou（タマルー）»**, the one place the katakana reading appears (plan § 2.6), so a reader knows how to say it and a search for タマルー finds the page.
- Malo is «あまり賢くないボット».

## The legal notice

Translated in full; it opens with «正文はフランス語版です». «Mentions légales» is «法的情報». «RGPD» is **GDPR**, explained once («GDPR（EU一般データ保護規則、フランス語ではRGPD）»). The French law's name stays French and is explained once («フランスの法律（Loi pour la confiance dans l’économie numérique、デジタル経済における信頼のための法律、第6条III）»), the CNIL as «フランスのデータ保護機関». The addresses stay in Latin letters, the country after them in brackets («（米国）»).

## For a native reviewer, first

- The buttons' noun phrases and bare verbs (`覚えた`, `OK`, `続ける`, `効果をパス`), and the polite present of the journal.
- `同じ数字` for «même valeur», `早捨て`, `最後の一巡`, `ランク戦` / `ランク` / `強さ`, `1台をみんなで` for pass-and-play.
- The line breaks (auto-phrase) on a phone, and the 12 px minimum.
- «ジャーニー» for the path (a loanword few Japanese games use: «ステージモード» or «ソロモード» may read better), «デイリーゲーム», «受けて立つ», and the casual share texts.
- The bots' names and the ranked nicknames («辛抱強いツー»?): funny, or merely odd?
- The home page's title and description for search, and the katakana «タマルー».
- Reviewed by a native: nothing yet.
