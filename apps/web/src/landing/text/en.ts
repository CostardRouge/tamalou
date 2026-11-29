import type { LandingText } from './fr.ts';

/** The home page in English (fr.ts is the source). */
const en: LandingText = {
  title: 'Tamalou — the memory and bluffing card game, to play online',
  description:
    'Play your first round of Tamalou in one minute, right here: four face-down cards, memory and bluff, the lowest total wins. Solo against bots, around one device, on your Wi-Fi or online. Free, no account.',
  navAria: 'Sections',
  navRound: 'The round',
  navValues: 'Card values',
  navLessons: 'Lessons',
  navModes: 'Modes',
  navPlay: 'Play',
  langMenu: 'Language: {lang}',

  eyebrow: 'Learn by playing · one minute',
  heroTitle: 'Your first round of Tamalou, <em>right here.</em>',
  heroLead:
    'No rules to read: Malo, a not-so-clever bot, is waiting. Follow the guide, and call “Tamalou!” when you think your total is the lowest.',

  roundAria: 'A practice round against a bot',
  bot: 'Malo',
  you: 'You',
  piles: ['Deck', 'Discard'],
  splash: 'Tamalou!',
  where: ['far left', 'middle left', 'middle right', 'far right'],
  yourSlot: 'Your card {where}',
  botSlot: 'Malo’s card {where}',
  points: '{who}: {n}',

  tagTurn: 'Your turn · {n}',
  tagBot: 'Malo’s turn',
  tagLast: 'Last turn',
  tagEnd: 'End of the round',
  peekTitle: 'Remember your two right-hand cards',
  peekText: 'Tap them to look. They will turn back over: memory is the whole game.',
  waitTitle: 'Remember…',
  waitText: 'What you see will not stay on screen for long.',
  calledTitle: 'Tamalou!',
  calledText: 'Malo plays one last turn, then every card is turned over.',
  turnTitle: 'Your move',
  turnFirst: 'Draw an unknown card, or take the visible one on the discard pile: {card}, worth {value}.',
  turnNext: 'Draw, take the discard ({card}), or call “Tamalou!” if you think your total is the lowest.',
  lowTitle: 'The deck is nearly empty',
  lowText: 'In this practice round, now is the time: call “Tamalou!”.',
  takeTitle: 'You take {card}',
  takeText: 'A card taken from the discard must be kept: tap the card it replaces.',
  drawTitle: 'You draw {card}',
  drawPeekOwn: 'Discard it right away: its power lets you look at one of your cards. Or keep it by tapping a card.',
  drawPeekOther: 'Discard it to look at one of Malo’s cards, or keep it by tapping one of yours.',
  drawLow: 'A low card: keep it. Tap one of your left-hand cards, the ones you do not know.',
  drawOther: 'Keep it by tapping the card it replaces, or discard it.',
  powerOwnTitle: 'Power: look at one of your cards',
  powerOwnText: 'Tap one you do not know yet.',
  powerOtherTitle: 'Power: look at one of Malo’s cards',
  powerOtherText: 'Tap one of his cards. Knowing what he hides helps you pick the moment to say Tamalou.',
  quickTitle: 'Quick discard!',
  quickText: 'Malo just threw {card}. You have one of the same rank and you know where: tap it, quick.',
  botTitle: 'Malo is playing…',
  botText: 'He draws, then keeps or throws.',
  winTitle: 'You win, {me} to {bot}!',
  winText: 'Yours is the lowest total: the round is yours. A real game chains rounds up to 100 points.',
  loseTitle: 'Missed: {me} to {bot}',
  loseText: 'Calling Tamalou without the lowest total costs +10. Rematch?',
  winLine: 'Ready for a real table?',
  loseLine: 'Your rematch is waiting.',

  noteSwapOut: 'Your card goes to the discard pile: it was {card}.',
  noteQuickHit: 'One card fewer! Malo never saw it coming.',
  noteQuickMiss: 'Not that one. In a real game, that is a penalty card; this time it is forgiven.',
  noteBotSwap: 'Malo swaps a card and discards {card}.',
  noteBotDiscard: 'Malo discards {card}.',

  actDraw: 'Draw',
  actTake: 'Take the discard',
  actCall: 'Tamalou!',
  actDiscard: 'Discard',
  actPass: 'Let it go',
  actReplay: 'Play this round again',
  play: 'Play a real game',
  roundLessons: 'Learn the powers',

  movesTitle: 'The moves of Tamalou:',
  moves: ['Peek', 'Draw', 'Swap', 'Discard', 'A power', 'Quick discard', 'Tamalou!'],

  cardAce: 'an ace',
  cardNumber: 'a {n}',
  cardJack: 'a Jack',
  cardQueen: 'a Queen',
  cardKing: 'a {color} King',
  red: 'red',
  black: 'black',

  quizKicker: 'Quick test',
  quizTitle: 'What is this hand worth?',
  quizSub:
    'Face cards are worth 10, the ace 1, the rest their number. And the red King? Zero. The lowest total wins the round.',
  quizAria: 'Your answer',
  quizAsk: 'Add it up, then pick.',
  quizRightKing: 'Right! And you remembered the red King is worth zero.',
  quizRight: 'Right! You are ready for the table.',
  quizWrongKing: 'Missed: {n}. The red King is worth zero, not 10.',
  quizWrong: 'Missed: {n}. Face cards are worth 10, the ace 1.',
  quizNext: 'Next hand',
  quizScore: '{good} out of {tries}',

  lessonsKicker: 'And the powers?',
  lessonsTitle: 'Eight short lessons, on the real table',
  lessonsSub:
    'Look at a card, swap blind, the quick discard, the right time to call: each lesson shows one move, against Malo. A mistake is forgiven.',
  lessonsGo: 'Start the first lesson',

  dailyKicker: 'Today’s challenge',
  dailyTitle: 'One deal, the same for everyone',
  dailyText:
    'Every day at midnight, one round against three bots, the same for all. Share your score and your moves, never your cards, challenge a friend on the same deal and keep your streak.',
  dailyPlay: 'Take the challenge',

  modesTitle: 'Then play for real',
  modesSub: 'Rounds that follow one another up to 100 points, against bots or humans, or both at the same table.',
  modes: [
    {
      icon: 'bot',
      t: 'Solo against bots',
      p: 'Three levels, from the bot who forgets everything to the one who counts cards.',
    },
    { icon: 'phone', t: 'Around one device', p: 'Pass the device around. A screen hides your hand between players.' },
    {
      icon: 'home',
      t: 'On your home network',
      p: 'Everyone on their own device, no internet: a small server and a QR code.',
    },
    { icon: 'globe', t: 'Online', p: 'A short-lived room, a code or a link to share. No account.' },
  ],

  bandTitle: 'Your rules, your table',
  bandText:
    'The Jack does something else at your place? Every rule can be set before the game, and shared with a link. Free, no account, works offline.',
  bandPlay: 'Play now',

  footBy: 'Tamalou, a game by <a href="{url}">{name}</a>',
  footAria: 'Footer',
  footSource: 'Source code',
  footLegal: 'Legal notice',

  notFoundTitle: 'Page not found — Tamalou',
  notFoundEyebrow: 'Error 404',
  notFoundHeading: 'This card is not in the deck.',
  notFoundText: 'This address leads to no page of Tamalou: it may have changed, or a letter slipped into it.',
  notFoundPlay: 'Play',
  notFoundHome: 'Home page',
};

export default en;
