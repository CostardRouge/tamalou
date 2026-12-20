import type { RulebookText } from './fr.ts';

/** The rules page in English (fr.ts is the source). */
const en: RulebookText = {
  title: 'Tamalou rules — how to play the French memory card game',
  description:
    'How to play Tamalou: four face-down cards, the draw and the discard, the powers from 7 to Queen, the quick discard and the “Tamalou!” call. Then play free in your browser, no account.',

  eyebrow: 'Rules of the game',
  h1: 'How to play Tamalou',
  lead: 'Tamalou is a French card game for 2 to 10 players with a 52-card deck. Everyone keeps four cards face down, looks at two of them at the start, and tries to end the round with the lowest total. Here are the classic rules, as people play them at home, then what each table can change.',
  playNow: 'Play now',
  learn: 'Learn by playing a round',
  playNote: 'Free, no account, in your browser.',

  tocAria: 'Contents',
  briefTitle: 'In short',
  brief: [
    'Four cards face down, two of them seen at the start.',
    'On your turn, draw a card, then keep it or throw it away.',
    'Thrown at once, some cards have a power: look, swap.',
    'A card of the same rank as the discard’s can be thrown at any time.',
    'Call “Tamalou!” when you think your total is the lowest.',
  ],

  goalTitle: 'The goal',
  goal: 'End the round with as few points as possible. You hardly ever see your own cards: remember the ones you saw, guess the others, and pick the right moment to call “Tamalou!”.',

  setupTitle: 'Setting up',
  setup1:
    'Each player gets four cards face down, laid out in front of them in a two-by-two square, without looking at them. The rest of the deck is the draw pile. Its first card is turned over to start the discard.',
  setup2:
    'At the start of the round, everyone looks once at their two bottom cards, the closest to them, then puts them back face down. Remember them: you will only see them again with a power.',
  setupFig: 'Your hand at the start: you saw the two bottom cards, not the top ones.',
  back: 'A face-down card',

  valuesTitle: 'What the cards are worth',
  values1:
    'An Ace is worth 1 point, cards from 2 to 10 their number, the Jack, Queen and King 10 points. The <b>red King</b>, of hearts or diamonds, is worth <b>0</b>: it is the best card in the game.',
  values2: 'Jokers are not in the deck. A table that adds them gives them −1 point.',
  valuesFig: 'The points of a few cards.',

  turnTitle: 'A turn',
  turn1:
    '<b>1. Draw.</b> Take the top card of the draw pile, which only you look at, or the top card of the discard, which everyone sees.',
  turn2:
    '<b>2. Keep or throw.</b> Keep the card by swapping it with one of yours: the card it replaces goes face up onto the discard. Or throw the card you drew straight onto the discard.',
  turn3: 'A card taken from the discard must be kept: you cannot throw it straight back.',
  turnFig: 'You draw a 2: you keep it instead of a Queen, which goes onto the discard.',

  powersTitle: 'The powers',
  powers1:
    'A card taken from the draw pile and thrown straight onto the discard gives a power. A card that goes onto the discard after a swap gives none. You may always choose not to use it.',
  powers: [
    { cards: ['7-H', '8-S'], t: '7 and 8', p: 'Look at one of your cards.' },
    { cards: ['9-D', '10-C'], t: '9 and 10', p: 'Look at one of an opponent’s cards.' },
    {
      cards: ['J-S'],
      t: 'Jack',
      p: 'Swap one of your cards with one of an opponent’s, without looking at either.',
    },
    {
      cards: ['Q-H'],
      t: 'Queen',
      p: 'Look at any card, yours or an opponent’s, then decide whether to swap it.',
    },
    { cards: ['K-S'], t: 'King, Ace to 6', p: 'No power.' },
  ],

  quickTitle: 'The quick discard',
  quick1:
    'As soon as a card lands face up on the discard, any player, even out of turn, may throw one of their cards of the <b>same rank</b> onto it. They have one card fewer, so fewer points. The first one to do it wins; the others keep their card, with no penalty.',
  quick2:
    'If the card thrown is not of the same rank, it goes back to its place and the player takes a penalty card, face down, without looking at it. They cannot try again until another card lands on the discard.',
  quick3:
    'You may also throw an opponent’s card when you know it matches. You then give them one of your own cards, of your choice.',
  quick4:
    'The quick discard stays open until the next player draws. It does not apply to the card turned over at the start of the round.',
  quickFig: 'An 8 lands on the discard: if you know where your 8 is, throw it at once.',

  callTitle: 'Calling “Tamalou!”',
  call1:
    'At the start of your turn, instead of playing, you may call “Tamalou!” if you think you have the lowest total at the table. Every other player then plays one last turn.',
  call2:
    'During that last turn your cards are protected: the others’ powers can neither look at them nor swap them. You can still make quick discards.',
  call3:
    'You may call from the very first turn. A player with no card left scores 0 and calls “Tamalou!” automatically.',
  callFig: 'A red King and an Ace: 1 point. Time to call “Tamalou!”.',

  scoreTitle: 'Scoring and the end of the game',
  score1: 'After the last turn, every card is turned over and everyone counts their points.',
  score2:
    'If the caller has the lowest total, or is tied for it, the call is made. Otherwise they take a <b>10-point penalty</b> on top of their cards.',
  score3:
    'Points add up from round to round. A player who reaches <b>100 points</b> is out, and the last one still in wins the game.',
  score4: 'If the draw pile runs out, the discard, except its top card, is shuffled into a new draw pile.',

  variantsTitle: 'Variants',
  variants1:
    'Every table has its habits. In the game, the game master sets everything before starting, and anyone can read the rules again during the game:',
  variants: [
    'the value of each card, and jokers;',
    'the power of each card, and whether it also works from the discard;',
    'the number of cards in hand, and which ones you look at first;',
    'the quick discard, its penalty, and an opponent’s card;',
    'the penalty for a failed Tamalou (+10 or a doubled score), ties, a bonus for the winner;',
    'the end of the game: a points threshold or a number of rounds;',
    'two decks beyond four players, a time limit per turn.',
  ],
  variants2:
    'Three presets are ready: <b>Classic</b>, the rules on this page; <b>Quick</b>, out at 50 and the game ends at the first player out; <b>Beginner</b>, where the cards already seen stay shown, to learn without working your memory.',

  faqTitle: 'Questions people ask',
  faq: [
    {
      q: 'How many players can play Tamalou?',
      a: 'From 2 to 10. Beyond four, you can play with two decks.',
    },
    {
      q: 'Can you call “Tamalou!” on the first turn?',
      a: 'Yes, in the classic rules. The game master can ask for a few turns before the first call.',
    },
    {
      q: 'What happens in a tie?',
      a: 'If the caller is tied with the lowest total, the call is made. At the end of a game, tied players share the win.',
    },
    {
      q: 'What is the red King worth?',
      a: '0 points. The Kings of hearts and diamonds are the best cards in the game; the black Kings are worth 10.',
    },
    {
      q: 'What if I get a quick discard wrong?',
      a: 'Your card goes back to its place and you take a penalty card, face down, without looking at it.',
    },
    {
      q: 'Can I play alone, or offline?',
      a: 'Yes. You can play alone against bots, or with others on a single phone, even offline, as long as the game has been opened before. Online, you join a room with a code or a link, no account needed.',
    },
  ],

  bandTitle: 'Ready for a game?',
  bandText:
    'Solo against bots, around one device, on your Wi-Fi or online. The rules on this page are the game’s, and each one can be changed.',
  bandPlay: 'Play now',
};

export default en;
