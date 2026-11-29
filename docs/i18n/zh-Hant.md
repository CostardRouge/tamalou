# Style guide — 繁體中文 (`zh-Hant`)

Read with `docs/i18n/glossary.md` and `docs/i18n/zh-Hans.md` before translating into Traditional Chinese (the `/translate` skill does). **Taiwan's** usage and vocabulary. Settled at step L3 (2026-11-29); no native speaker has reviewed it yet (ADR-0028): the list at the bottom says what one should look at first.

## How it is made

- Drafted from the Simplified Chinese (`zh-Hans`) by **OpenCC** in its Taiwan variant with phrases (`s2twp`; `opencc-js`, a development tool, never shipped), then **re-read key by key** (the skill's step 6). Everything `zh-Hans.md` says about register, punctuation, spacing, measure words, ordinals, card names and length holds here; this file lists only what differs.
- A French change reaches `zh-Hant` the same way: translate `zh-Hans`, convert the changed keys, then re-read them against the list below.

## What OpenCC got wrong (L3's re-reading)

Fix these after every conversion; a grep finds most of them.

- **Characters**: 宣佈 → **宣布** (the Ministry of Education's form; 宣佈 is Hong Kong's), 臺 → **台** (correct but formal; written 一台裝置, 這台手機), 硃紅 → **朱紅**, 瞭解 → **了解**, 玩傢 → **玩家**, 牌里 → **牌裡**, 身份 → **身分**, 敢拼 → **敢拚**.
- **Words it turned the wrong way**: 查看 → 檢視 (a menu word; a player **查看** a card), 记录 → 記錄 (the journal is the noun **紀錄**), 发布 → 釋出 (software release; a publisher is **發布者**), 声明 → 宣告 (the legal notice is **法律聲明**), 运行 → 執行 (a site **架設在** / **運作於** a server), 代码 → 程式碼 (a secret code is **代碼**; only source code is 原始碼; 还原代码 became 還原始碼), 类型 → 型別 (a programming word; a device type is **類型**), 调用 → 呼叫 (**請求** / **查詢**).
- **Mainland words it left**: 二维码 → **QR Code**, 账号 → **帳號**, 邮箱 → **電子郵件（地址）**, 恢复 → **還原**, 恢复码 → **復原碼**, 生成 → **產生**, 振动 → **震動**, 布局 → **排列**, 跟踪 → **追蹤**, 访问 (a visit) → **造訪** (the GDPR's right of access: **查閱**), 地址 (a web address) → **網址**, IP地址 → **IP位址**, 局域网 → **區域網路**, 数字 (digital) → **數位**, 当前 → **目前**, 自定义 → **自訂**, 标签页 → **分頁**, 响应 → **回應**, 丢失 → **消失**, 应用 → **App**, 水平相当 → **實力相當**, 会话 → **工作階段**, 许可证 → **授權條款**, 投诉 → **提出申訴**, 令牌 → **權杖**, 本地存储 → **本機儲存空間**, 隐私政策 → **隱私權政策**, 报告 (a translation problem) → **回報**, 哪儿 / 一会儿 → **哪裡** / **一下** (Taiwan rarely writes the 兒 suffix).
- **iOS's own words** in `installIos`: «分享», then «加入主畫面» (the Taiwan iPhone's label, not 添加到主屏幕).

## The daily challenge and the path (2026-11-29)

- As `zh-Hans.md`'s section, converted: 每日對局 · 第{n}期, 挑戰好友, 連續{n}天 / 連續天數, 最高紀錄; the path **闖關**, 第{n}關, 第{n}章, 過關！, 全部通關！; the rewards «虹彩效果», «**雷射**效果» (the deck's words, never 全息).
- The streak's joker is **補簽卡** (簽 of 簽到; OpenCC wrote 補籤卡); it «每週一重新發放», not 恢復. A friend's score sent back: **回傳** («回傳給{name}», «回傳我的分數»). 自定 → **自訂** («自訂規則»). 併 → **並** («宣布Tamalou並成功»).
- Looking at a card is **查看** (a step «查看», a goal «用技能查看一張牌»); the buttons «查看分數», «查看關卡», as the file's other «查看規則».

## Register

- **你**, never 您, as `zh-Hans`.

## Punctuation and typography

- Full-width **「」，。！？：；（）** in sentences; corner quotes **「」** (and 『』 inside them), never “ ” (the test checks it). Button names inside a sentence are in 「」: «點「{end}」», «宣布「{call}」».
- No spaces between Han characters, nor between Han and Latin words or figures, as `zh-Hans` («宣布Tamalou», «第3局», «掃描QR Code»). `botNames` stays a list split on ASCII commas.
- `:lang(zh-Hant)` gives the system fonts (PingFang TC, Microsoft JhengHei, Noto Sans TC), no italic, never under 12 px.

## Cards and words of the game

- A, 2–10, J, Q, K, **鬼牌** for the joker; **黑桃、紅心、方塊、梅花**; a card is `{suit}{rank}` («紅心Q»).
- The glossary's 繁體中文 column, with 宣布Tamalou, 查看, 紀錄 / 棄牌紀錄, 復原碼, 設定, 一台裝置, 預設, 資料, 連結, 螢幕, 網路, 線上.
- «Tamalou» stays in Latin letters; the call is `Tamalou！`.
- The holographic card effect is **雷射** («雷射膜»), as Taiwan's collectors call a holo card 雷射卡; the oil-slick one is **虹彩**.

## Names

- Bots (`botNames`): the same nine homely names as `zh-Hans`, in traditional characters: 翠花, 鐵柱, 秀蘭, 富貴, 桂芬, 大壯, 淑珍, 來福, 美玲. They read as old-fashioned in Taiwan too, a little more Mainland-rural; a native may suggest Taiwan's own (阿嬌, 阿土…).
- Ranked names (`NAME_WORDS['zh-Hant']`): «{adj}的{card} {num}», as `zh-Hans`, converted («沉著的K 057», «敢拚的七 003»).

## The legal notice

As `zh-Hans`: it opens with «本譯文僅供參考；以法文版本為準。», the French law explained once («即《數位經濟信任法》»), the CNIL as «法國的資料保護機構CNIL», «Cookie» in Latin letters.

## Labels that must not collide (L3 review)

- The action bar's take-the-discard caption is «拿棄牌», three characters: «拿牌» reads as drawing.
- The device profile is «個人檔案», the ranked one «排位檔案» («刪除排位檔案», «找回排位檔案»), its data download «下載我的資料»: three different words, never «我的資料» twice on one screen.
- The launch button is «開局», the lessons' «開始».

## For a native reviewer, first

- 摸牌 (kept from the glossary; Taiwan's card tables also say **抽牌**, mahjong says 摸牌): which one a Taiwan player expects for "draw".
- 宣布Tamalou, 房主, 排位賽, 段位, 定級中, 快速棄牌 and its caption 快棄, 拿棄牌.
- The bots' names: do they amuse in Taiwan, or read as Mainland?
- 雷射 for the holographic effect, 造訪統計 for the visit counter, 權杖 for a room's token, in the legal notice.
- Hong Kong readers may differ a little (宣佈, 網上, 設定 / 設置): Taiwan's usage is the choice.
- Reviewed by a native: nothing yet.
