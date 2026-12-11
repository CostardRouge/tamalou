import type { LandingText } from './fr.ts';

/** The home page in Japanese (fr.ts is the source; docs/i18n/ja.md). */
const ja: LandingText = {
  title: 'Tamalou — 記憶とブラフのトランプゲーム、ブラウザで無料プレイ',
  description:
    'Tamalou（タマルー）の最初のラウンドを、このページで1分で体験。裏向きの4枚のカード、記憶力とブラフ、合計がいちばん少ない人の勝ち。ひとりでボットと、1台をみんなで、Wi-Fiでもオンラインでも。無料、アカウント不要。',
  navAria: 'セクション',
  navRound: 'ラウンド',
  navValues: 'カードの点数',
  navLessons: 'レッスン',
  navModes: 'モード',
  navPlay: 'プレイ',
  navRules: 'ルール',
  langMenu: '言語：{lang}',

  eyebrow: '遊びながら覚える · 1分',
  heroTitle: 'Tamalouの最初のラウンドを、<em>今ここで。</em>',
  heroLead:
    'ルールを読む必要はありません。あまり賢くないボットのMaloが待っています。ガイドに従って、合計がいちばん少ないと思ったら「Tamalou！」を宣言しましょう。',

  roundAria: 'ボットとの練習ラウンド',
  bot: 'Malo',
  you: 'あなた',
  piles: ['山札', '捨て札'],
  splash: 'Tamalou！',
  where: ['いちばん左', '左から2番目', '右から2番目', 'いちばん右'],
  yourSlot: '自分のカード（{where}）',
  botSlot: 'Maloのカード（{where}）',
  points: '{who}：{n}',

  tagTurn: 'あなたの番 · {n}',
  tagBot: 'Maloの番',
  tagLast: '最後の一巡',
  tagEnd: 'ラウンド終了',
  peekTitle: '右の2枚を覚えましょう',
  peekText: 'タップして見てください。まもなく裏返ります：記憶力こそがこのゲームのすべてです。',
  waitTitle: 'よく覚えて…',
  waitText: '見えているのは、ほんの少しのあいだだけです。',
  calledTitle: 'Tamalou！',
  calledText: 'Maloが最後の一巡をプレイしてから、すべて表にします。',
  turnTitle: 'あなたの番です',
  turnFirst: '山札から知らないカードを引くか、捨て札の見えているカードを取りましょう：{card}、{value}点です。',
  turnNext: '山札から引く、捨て札（{card}）を取る、または合計がいちばん少ないと思ったら「Tamalou！」を宣言。',
  lowTitle: '山札がもうすぐなくなります',
  lowText: 'この練習ラウンドでは、今がそのときです：「Tamalou！」を宣言しましょう。',
  takeTitle: '{card}を取りました',
  takeText: '捨て札から取ったカードは手札に入れます：入れ替えるカードをタップしてください。',
  drawTitle: '{card}を引きました',
  drawPeekOwn:
    'すぐに捨てましょう：その効果で自分のカードを1枚見られます。手札に入れるなら、カードをタップしてください。',
  drawPeekOther: '捨ててMaloのカードを1枚見るか、自分のカードをタップして手札に入れましょう。',
  drawLow: '小さいカードです：手札に入れましょう。まだ知らない左のカードをタップしてください。',
  drawOther: '入れ替えるカードをタップして手札に入れるか、捨てましょう。',
  powerOwnTitle: '効果：自分のカードを1枚見る',
  powerOwnText: 'まだ知らないカードをタップしてください。',
  powerOtherTitle: '効果：Maloのカードを1枚見る',
  powerOtherText:
    'Maloのカードを1枚タップしてください。何を隠しているかがわかれば、Tamalouを宣言するタイミングを選びやすくなります。',
  quickTitle: '早捨て！',
  quickText: 'Maloが{card}を捨てました。同じ数字のカードがあなたにもあって、場所もわかっています：急いでタップ！',
  botTitle: 'Maloがプレイ中…',
  botText: '山札から引いて、手札に入れるか捨てます。',
  winTitle: '勝ち！{me}対{bot}',
  winText:
    '合計がいちばん少ないのはあなた：このラウンドはあなたのものです。本番のゲームでは、100点になるまでラウンドを続けます。',
  loseTitle: '失敗：{me}対{bot}',
  loseText: '合計がいちばん少なくないのにTamalouを宣言すると、+10点です。リベンジしますか？',
  winLine: '本物のテーブルに挑戦しますか？',
  loseLine: 'リベンジが待っています。',

  noteSwapOut: 'あなたのカードは捨て札へ：{card}でした。',
  noteQuickHit: '手札が1枚減りました！Maloはまったく気づいていません。',
  noteQuickMiss: '違うカードでした。本番ならペナルティカードを1枚もらいますが、今回は見逃します。',
  noteBotSwap: 'Maloがカードを交換し、{card}を捨てます。',
  noteBotDiscard: 'Maloが{card}を捨てます。',

  actDraw: '引く',
  actTake: '捨て札を取る',
  actCall: 'Tamalou！',
  actDiscard: '捨てる',
  actPass: '見送る',
  actReplay: 'このラウンドをもう一度',
  play: '本番のゲームをプレイ',
  roundLessons: '効果を覚える',

  movesTitle: 'Tamalouの動き：',
  moves: ['見る', '引く', '交換する', '捨てる', '効果', '早捨て', 'Tamalou！'],

  // How a card is named in a sentence.
  cardAce: 'エース',
  cardNumber: '{n}',
  cardJack: 'ジャック',
  cardQueen: 'クイーン',
  cardKing: '{color}のキング',
  red: '赤',
  black: '黒',

  quizKicker: 'ミニテスト',
  quizTitle: 'この手札は何点？',
  quizSub:
    '絵札は10点、エースは1点、ほかは数字どおり。では赤のキングは？0点です。合計がいちばん少ない人がラウンドの勝ち。',
  quizAria: 'あなたの答え',
  quizAsk: '計算してから選んでください。',
  quizRightKing: '正解！赤のキングが0点なのも、ちゃんと覚えていましたね。',
  quizRight: '正解！テーブルの準備はばっちりです。',
  quizWrongKing: '残念：{n}点です。赤のキングは10点ではなく0点です。',
  quizWrong: '残念：{n}点です。絵札は10点、エースは1点です。',
  quizNext: '次の手札',
  quizScore: '{tries}問中{good}問正解',

  // The way into the game's lessons (ADR-0030): their titles and lines are the game's own words.
  lessonsKicker: '効果は？',
  lessonsTitle: '本物のテーブルで、8つの短いレッスン',
  lessonsSub:
    'カードを見る、ブラインド交換、早捨て、宣言のタイミング：どのレッスンもMaloを相手に一つの動きを教えます。ミスしても大丈夫です。',
  lessonsGo: '最初のレッスンをはじめる',

  // The day's challenge (ADR-0031): the band leads to the game's tile (`#jour`).
  dailyKicker: '今日のチャレンジ',
  dailyTitle: '配られるカードは、全員同じ',
  dailyText:
    '毎日0時に、ボット3体との1ラウンドが用意されます。全員が同じゲームです。スコアと手を共有して（カードは共有しません）、同じカードで友だちに挑戦し、連続記録をのばしましょう。',
  dailyPlay: 'チャレンジする',

  modesTitle: '次は、本番で遊ぼう',
  modesSub: '100点になるまで続くラウンドを、ボットと、人と、または両方が同じテーブルで。',
  modes: [
    {
      icon: 'bot',
      t: 'ひとりでボットと対戦',
      p: '強さは3段階。すべて忘れるボットから、カードを数えるボットまで。',
    },
    {
      icon: 'phone',
      t: '1台をみんなで',
      p: '端末を手渡しで回します。交代のあいだは、画面があなたの手札を隠します。',
    },
    {
      icon: 'home',
      t: '家のネットワークで',
      p: 'それぞれ自分の端末で、インターネットなしで：小さなサーバーとQRコードがあれば遊べます。',
    },
    { icon: 'globe', t: 'オンライン', p: '一時的なルームを、コードかリンクで共有。アカウントは不要です。' },
  ],

  bandTitle: '自分のルール、自分のテーブル',
  bandText:
    'うちではジャックの効果が違う？ルールはすべてゲーム前に設定でき、リンクで共有できます。無料、アカウント不要、オフラインでも遊べます。',
  bandPlay: '今すぐプレイ',

  footBy: 'Tamalou、<a href="{url}">{name}</a>のゲーム',
  footAria: 'フッター',
  footSource: 'ソースコード',
  footLegal: '法的情報',
  footRules: 'Tamalouのルール',
  rulesLine:
    'やっぱり読んでおきたいですか？<a href="{rules}">Tamalouのルール</a>を、図つきでわかりやすくまとめています。',

  notFoundTitle: 'ページが見つかりません — Tamalou',
  notFoundEyebrow: 'エラー404',
  notFoundHeading: 'このカードはデッキにありません。',
  notFoundText:
    'このアドレスはTamalouのどのページにもつながっていません。変更されたか、入力ミスがあるのかもしれません。',
  notFoundPlay: 'プレイ',
  notFoundHome: 'ホーム',
};

export default ja;
