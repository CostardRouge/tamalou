# Style guide — 简体中文 (`zh-Hans`)

Read with `docs/i18n/glossary.md` before translating into Simplified Chinese (the `/translate` skill does). Settled at step L3 (2026-11-29); no native speaker has reviewed it yet (ADR-0028): the list at the bottom says what one should look at first. Standard Mainland Chinese, no internet slang: Traditional Chinese (`zh-Hant`) is converted from this text by OpenCC (Taiwan variant), then re-read (`docs/i18n/zh-Hant.md`), so a word that only Mainland forums use costs twice.

## Register

- **你**, never 您: a game between friends, as French says «tu». Plain, short sentences; the imperative is the bare verb («摸一张牌», «点它», «把它弃掉»), «请» only where French is polite too (the legal notice, «请刷新页面»).
- Generic players and Malo are **他** (the generic pronoun), as French writes «il»; a sentence about `{name}` avoids a pronoun where it can («{name}摸到后弃掉了»).
- The home screen's «Bienvenue» (`helloNobody`) is «欢迎», «Bonjour {name}» is «你好，{name}».

## Punctuation and typography

- Full-width **“ ”，。！？：；（）** in sentences; never ASCII `, . ! ? : ;` next to a Han character (the test checks it). «…» is the single ellipsis character `…`, as in French. Button names inside a sentence are in “ ”: «点“{end}”», «宣布“{call}”».
- **No spaces** between Han characters, nor between Han and Latin words or figures: «宣布Tamalou», «第3局», «30秒», «红心Q», «Malo弃掉{card}». The `·` separator keeps its spaces (`技能 · {ranks}`), as French.
- Numbers in Arabic figures; counted things take their measure word: «4张牌», «5局», «3名玩家», «2副牌», «13个月». Points are «分» («10分», «+10分»), seconds «秒».
- Ordinals: all four `ordinal_*` are «第{n}名»; the round is «第{n}局», a card in a hand «第{n}张牌», a lesson «第{n}课».
- Dates: «2026年11月27日». Placeholders `{date}`/`{time}` come from `Intl` already in Chinese.
- A few ASCII characters remain where Latin text is: the postal addresses of the legal notice, `/` in `{n}/{max}`, and **`botNames`, which the code splits on an ASCII comma** (the typography test needs to except that key).
- `:lang(zh-Hans)` gives the system fonts (PingFang SC, Microsoft YaHei, Noto Sans SC), no italic, never under 12 px.

## Cards and words of the game

- Ranks: **A, 2–10, J, Q, K** (the letters on the cards; Chinese players say them as letters), **鬼牌** for the joker. Suits **黑桃、红心、方块、梅花**.
- A card's name (`cardOf`) is **`{suit}{rank}`**: «红心Q», «黑桃A», «方块7», «梅花10»; a joker «鬼牌». Chinese has no article and no gender, so `{card}` slots anywhere: «{name}弃掉{card}», «这是{card}», «你的{mine}». The home page's `cardWords` carry a measure word («一张A», «一张7», «一张红色K»), since they go after a verb («你拿了一张7», «Malo刚弃了一张Q»).
- «点数相同» is the **same rank** (a J and a K, both worth 10, are not 点数相同), «分值»/«值…分» the points a card is worth. Never «价值相同» for the quick discard.
- The glossary's words, with the ones that recur: 牌堆 (draw pile), 摸牌 (draw), 弃牌堆 (discard), 弃牌/弃掉 (discard), 拿弃牌 (take the discard), 快速弃牌, 技能 (power), 查看 (look at), 交换, 盲换, 记住, 手牌, 背面朝上, 一局/第{n}局 (round), 一场 (game), 回合 (turn), 最后一轮 (last lap), 罚分 / 罚牌, 淘汰线, 淘汰, 总分, 房主 (game master), 房间, 房间码, 机器人, 对手, 观众, 规则, 预设, 记录 (journal), 弃牌记录 (the discard's story), 回合计时, 排位赛, 排行榜, 段位 (`rankedLevel` «段位：{rank}» with the rank's letter or figure), 定级中, 恢复码, 我的对局, 设置, 显示.
- «Tamalou» stays in Latin letters; the call is `Tamalou！` (`actCall`, the splash, the lessons). «宣布Tamalou» is the verb; a call that succeeds or fails is «Tamalou成功 / 失败».
- «人头牌» for the face cards (the quiz), «高分牌 / 分最高的牌» for a costly card (never «贵»: a card is not bought).

## Length

Chinese is much shorter than French; the risk is the opposite one, a label so short it is unclear. The action bar's captions (`bar*`) are **two characters**, three where two would mislead: `拿弃牌` (not `拿牌`, which reads as drawing), `快弃`, `跳过`, `保留`, `继续`, `取消`, `放回` (their full words are in the `aria-label`). Buttons are verb phrases of two to four characters (`摸牌`, `拿弃牌`, `记住了`, `知道了`, `全部保留`). Check `pnpm i18n:shots zh-Hans`, and that no text falls under 12 px.

## Names

- Bots (`botNames`): nine old-fashioned, homely given names, alternating women and men, the kind a Chinese reader smiles at fondly (grandparents' generation, the names of TV sketches), never a group's caricature: 翠花, 铁柱, 秀兰, 富贵, 桂芬, 大壮, 淑珍, 来福, 美玲.
- Ranked names (`packages/ranking` `NAME_WORDS['zh-Hans']`): «{adj}的{card} {num}», the card in Chinese numerals for 2–10 and its letter for J, Q, K, A («淡定的K 057», «调皮的七 003»). Chinese has no gender: both adjective forms are the same.

## The legal notice

Translated in full; it opens with «本译文仅供参考；以法文版本为准。». The French law's name stays French and is explained once («Loi pour la confiance dans l’économie numérique，即《数字经济信任法》»), the RGPD as «RGPD（即欧盟《通用数据保护条例》，GDPR）», the CNIL as «法国的数据保护机构CNIL». «Cookie» stays in Latin letters, as Chinese sites write it.

## Notes

- The site has no ICP licence: reachable from mainland China but slow; nothing is promoted there.
- The home page's `title` and `description` are written for Chinese search («纸牌游戏», «记忆», «虚张声势», «免费在线玩»), «Tamalou» in Latin letters; no transcription in characters until a native suggests one.

## The daily challenge and the path (2026-11-29)

- «Partie du jour» is **每日对局**, numbered by issue like a daily puzzle: «每日对局 · 第{n}期»; the home page's «défi du jour» is **每日挑战**. «Défier un ami» **挑战好友**, «{name} te défie» «{name}向你发起挑战»; «Jouer le défi» / «Relever le défi» «接受挑战», «Faire mieux» «赢过对方».
- The deal («donne») is **发牌** («同样的发牌», «人人发到一样的牌»); the result line is «4分 · 4人中第1名 · Tamalou成功» (`dailyPlace` «{players}人中{place}», the place already «第{n}名»); a win by n points «以{n}分之差获胜». The share text stays short, no emoji added beyond French's.
- The streak («série», «d’affilée») is **连续记录** / «连续{n}天» (the launch screen's caption under the number: «连续天数»), its record «最高纪录»; the streak's joker is **补签卡** (the make-up card of Chinese check-in apps), never 鬼牌, which stays the card (a path step plays with 鬼牌).
- The solo path («Parcours») is **闯关**, a step **第{n}关**, a chapter **第{n}章** («第2章 · 第8关»); chapters 学玩法 (as the lessons' screen), 咖啡馆, 俱乐部; a cleared step «过关！», the whole path «全部通关！». Stars take 颗: «{n}颗星，共{max}颗», «已得星 / 待得星». The rewards «虹彩效果», «全息效果» (the deck's 虹彩, 全息).
- Buttons: the path card's «开始闯关 / 继续闯关 / 查看关卡», the step sheet's «开局», the step end's «前往第{n}关», «重玩本关», «查看分数», «再看星星».

## Labels that must not collide (L3 review)

- The device profile is «个人档案», the ranked one «排位资料» («删除排位资料», «找回排位资料»), its data download «下载我的数据»: never two labels reading "my data" on one screen.
- The launch button is «开局», the lessons' «开始»; the take-the-discard caption «拿弃牌» («拿牌» reads as drawing).

## For a native reviewer, first

- 宣布Tamalou, 房主, 排位赛, 段位, 鬼牌, 快速弃牌 (and its caption 快弃), 拿弃牌.
- 闯关 for the path, 补签卡 for the streak's joker, 每日对局 · 第{n}期.
- The bots' names: warm and funny, or only rustic? The ranked nicknames («调皮的七 003»).
- The card names «红心Q» in the journal and the lessons, and «一张红色K» on the home page.
- The home page's guided round (`src/landing/text/zh-Hans.ts`): the tone of Malo («一个不太聪明的机器人»).
- Reviewed by a native: nothing yet.
