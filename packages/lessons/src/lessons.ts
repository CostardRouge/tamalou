import { type AutoStep, type Lesson, MALO, type Target, YOU } from './types.ts';

// The eight lessons, in the order the owner chose on the 2026-11-29 canvas (one gesture each). Every deal is fixed so
// each lesson meets exactly what it teaches; the cards' points and powers are read from the rules at play time (the
// default ones, Classique), and a test holds every deal to them. The words are in the dictionaries
// (`lesson_<id>_<say>`), with the values given by `with`.

const MALO_ALL: Target = { who: MALO, slot: [0, 1, 2, 3] };
const slot = (who: Target['who'], s: Target['slot']) => ({ slot: { who, slot: s } });

/** The opening every lesson shares: look at the two cards the deal shows, then say so. */
const peek = (a: string, b: string) =>
  ({
    who: YOU,
    move: { type: 'ready' },
    say: 'peek',
    show: [slot(YOU, 2), slot(YOU, 3), { act: 'ready' }],
    with: { a: { card: a }, b: { card: b }, pa: { points: a }, pb: { points: b } },
  }) as const;
const draw = (say = 'draw') =>
  ({ who: YOU, move: { type: 'draw', from: 'deck' }, say, show: ['deck', { act: 'deck' }] }) as const;
const maloPlays = (say = 'malo'): AutoStep[] => [
  { who: MALO, move: { type: 'draw', from: 'deck' }, say },
  { who: MALO, move: { type: 'discardDrawn' }, say },
];

export const LESSONS: readonly Lesson[] = [
  {
    id: 'peekOwn',
    power: 'peekOwn',
    deal: {
      you: ['10-S', '6-H', '4-C', 'A-H'],
      malo: ['5-C', 'J-H', '3-D', '9-C'],
      discard: 'K-C',
      pile: ['7-H', '2-S'],
    },
    steps: [
      peek('4-C', 'A-H'),
      draw(),
      {
        who: YOU,
        move: { type: 'discardDrawn' },
        say: 'throw',
        show: ['drawn', 'discard', { act: 'discard' }],
        with: { card: { card: '7-H' }, ranks: { ranks: 'peekOwn' } },
      },
      {
        who: YOU,
        move: { type: 'usePower', targets: [{ who: YOU, slot: 'unseen' }] },
        say: 'pick',
        wrong: 'pickWrong',
        show: [slot(YOU, 'unseen')],
      },
      {
        who: YOU,
        move: { type: 'endReveal' },
        say: 'look',
        show: [{ act: 'end' }],
        with: { card: { revealed: true } },
      },
    ],
    fiche: { card: '7-H', with: { ranks: { ranks: 'peekOwn' } } },
  },
  {
    id: 'peekOther',
    power: 'peekOther',
    deal: {
      you: ['5-S', 'J-C', '2-H', '8-S'],
      malo: ['K-S', '4-D', 'Q-H', '6-S'],
      discard: '3-C',
      pile: ['9-H', '2-D'],
    },
    steps: [
      peek('2-H', '8-S'),
      draw(),
      {
        who: YOU,
        move: { type: 'discardDrawn' },
        say: 'throw',
        show: ['drawn', 'discard', { act: 'discard' }],
        with: { card: { card: '9-H' }, ranks: { ranks: 'peekOther' } },
      },
      {
        who: YOU,
        move: { type: 'usePower', targets: [MALO_ALL] },
        say: 'pick',
        show: [{ slot: MALO_ALL }],
      },
      {
        who: YOU,
        move: { type: 'endReveal' },
        say: 'look',
        show: [{ act: 'end' }],
        with: { card: { revealed: true } },
      },
    ],
    fiche: { card: '9-H', with: { ranks: { ranks: 'peekOther' } } },
  },
  {
    id: 'blindSwap',
    power: 'blindSwap',
    deal: {
      you: ['3-C', '7-D', 'K-S', 'A-D'],
      malo: ['2-S', '6-D', '9-S', '4-H'],
      discard: '5-H',
      pile: ['J-D', '8-C'],
    },
    steps: [
      peek('K-S', 'A-D'),
      draw(),
      {
        who: YOU,
        move: { type: 'discardDrawn' },
        say: 'throw',
        show: ['drawn', 'discard', { act: 'discard' }],
        with: { card: { card: 'J-D' }, ranks: { ranks: 'blindSwap' } },
      },
      {
        who: YOU,
        move: { type: 'usePower', targets: [{ who: YOU, slot: 2 }, MALO_ALL] },
        say: 'give',
        wrong: 'giveWrong',
        show: [slot(YOU, 2), { slot: MALO_ALL }],
        with: { card: { card: 'K-S' }, points: { points: 'K-S' } },
      },
    ],
    fiche: { card: 'J-D', with: { ranks: { ranks: 'blindSwap' } } },
  },
  {
    id: 'peekSwap',
    power: 'peekThenSwap',
    deal: {
      you: ['8-H', '5-D', '9-C', '2-C'],
      malo: ['A-S', '10-D', '6-C', 'J-S'],
      discard: '4-S',
      pile: ['Q-D', '3-H'],
    },
    steps: [
      peek('9-C', '2-C'),
      draw(),
      {
        who: YOU,
        move: { type: 'discardDrawn' },
        say: 'throw',
        show: ['drawn', 'discard', { act: 'discard' }],
        with: { card: { card: 'Q-D' }, ranks: { ranks: 'peekThenSwap' } },
      },
      {
        who: YOU,
        move: { type: 'usePower', targets: [{ who: MALO, slot: 0 }] },
        say: 'pick',
        wrong: 'pickWrong',
        show: [slot(MALO, 0)],
      },
      {
        who: YOU,
        move: { type: 'queenDecide', swapWith: { who: YOU, slot: 2 } },
        say: 'decide',
        wrong: 'decideWrong',
        show: [slot(YOU, 2)],
        with: {
          seen: { card: 'A-S' },
          seenPoints: { points: 'A-S' },
          mine: { card: '9-C' },
          minePoints: { points: '9-C' },
        },
      },
    ],
    fiche: { card: 'Q-D', with: { ranks: { ranks: 'peekThenSwap' } } },
  },
  {
    id: 'quickOwn',
    deal: {
      you: ['J-H', '3-S', '5-C', 'A-C'],
      malo: ['2-D', '8-C', '10-H', 'K-D'],
      discard: '9-S',
      pile: ['6-D', '5-H', '4-C'],
    },
    steps: [
      peek('5-C', 'A-C'),
      draw(),
      {
        who: YOU,
        move: { type: 'discardDrawn' },
        say: 'throw',
        show: ['drawn', 'discard', { act: 'discard' }],
        with: { card: { card: '6-D' } },
      },
      ...maloPlays(),
      {
        who: YOU,
        move: { type: 'quickDiscard', target: { who: YOU, slot: 2 } },
        say: 'quick',
        wrong: 'quickWrong',
        show: [slot(YOU, 2), 'discard'],
        with: { card: { card: '5-H' }, mine: { card: '5-C' } },
      },
    ],
    fiche: { card: '5-C' },
  },
  {
    id: 'quickOther',
    deal: {
      you: ['4-S', '7-C', 'Q-S', '2-D'],
      malo: ['3-C', '9-D', '6-H', '8-H'],
      discard: 'A-D',
      pile: ['10-C', '3-H', '5-S'],
    },
    steps: [
      peek('Q-S', '2-D'),
      draw(),
      {
        who: YOU,
        move: { type: 'discardDrawn' },
        say: 'throw',
        show: ['drawn', 'discard', { act: 'discard' }],
        with: { card: { card: '10-C' }, ranks: { ranks: 'peekOther' } },
      },
      {
        who: YOU,
        move: { type: 'usePower', targets: [{ who: MALO, slot: 0 }] },
        say: 'pick',
        wrong: 'pickWrong',
        show: [slot(MALO, 0)],
      },
      {
        who: YOU,
        move: { type: 'endReveal' },
        say: 'look',
        show: [{ act: 'end' }],
        with: { card: { revealed: true } },
      },
      ...maloPlays(),
      {
        who: YOU,
        move: { type: 'quickDiscard', target: { who: MALO, slot: 0 } },
        say: 'quick',
        wrong: 'quickWrong',
        show: [slot(MALO, 0), 'discard'],
        with: { card: { card: '3-H' } },
      },
      {
        who: YOU,
        move: { type: 'giveCard', slot: 2 },
        say: 'give',
        wrong: 'giveWrong',
        show: [slot(YOU, 2)],
        with: { card: { card: 'Q-S' }, points: { points: 'Q-S' } },
      },
    ],
    fiche: { card: '3-C' },
  },
  {
    id: 'quickMiss',
    deal: {
      you: ['K-C', '9-H', '7-S', '4-D'],
      malo: ['2-C', '5-S', 'J-D', '10-S'],
      discard: 'A-S',
      pile: ['3-H', '6-C', '2-H'],
    },
    steps: [
      peek('7-S', '4-D'),
      draw(),
      {
        who: YOU,
        move: { type: 'discardDrawn' },
        say: 'throw',
        show: ['drawn', 'discard', { act: 'discard' }],
        with: { card: { card: '3-H' } },
      },
      ...maloPlays(),
      {
        who: YOU,
        move: { type: 'quickDiscard', target: { who: YOU, slot: 0 } },
        say: 'risk',
        wrong: 'riskWrong',
        show: [slot(YOU, 0), 'discard'],
        with: { card: { card: '6-C' } },
      },
    ],
    fiche: { card: '6-C', with: { penalty: { penalty: 'quick' } } },
  },
  {
    id: 'call',
    deal: {
      you: ['2-S', 'K-H', 'A-C', '3-H'],
      malo: ['J-S', '10-D', '9-C', '7-D'],
      discard: '4-D',
      pile: ['7-C', '5-D', '8-S', '4-C', '6-S'],
    },
    steps: [
      peek('A-C', '3-H'),
      draw(),
      {
        who: YOU,
        move: { type: 'discardDrawn' },
        say: 'throw',
        show: ['drawn', 'discard', { act: 'discard' }],
        with: { card: { card: '7-C' } },
      },
      {
        who: YOU,
        move: { type: 'usePower', targets: [{ who: YOU, slot: 'unseen' }] },
        say: 'pick',
        wrong: 'pickWrong',
        show: [slot(YOU, 'unseen')],
      },
      { who: YOU, move: { type: 'endReveal' }, say: 'look', show: [{ act: 'end' }], with: { known: { known: true } } },
      ...maloPlays(),
      draw('draw2'),
      {
        who: YOU,
        move: { type: 'discardDrawn' },
        say: 'throw2',
        show: ['drawn', 'discard', { act: 'discard' }],
        with: { card: { card: '8-S' } },
      },
      {
        who: YOU,
        move: { type: 'usePower', targets: [{ who: YOU, slot: 'unseen' }] },
        say: 'pick2',
        wrong: 'pickWrong',
        show: [slot(YOU, 'unseen')],
      },
      {
        who: YOU,
        move: { type: 'endReveal' },
        say: 'look2',
        show: [{ act: 'end' }],
        with: { known: { known: true } },
      },
      ...maloPlays(),
      {
        who: YOU,
        move: { type: 'callTamalou' },
        say: 'call',
        wrong: 'callWrong',
        show: [{ act: 'call' }],
        with: { known: { known: true }, penalty: { penalty: 'call' } },
      },
      ...maloPlays('last'),
      { who: 'host', move: { type: 'endRound' }, say: 'count' },
    ],
    fiche: { card: 'K-H', with: { points: { points: 'K-H' }, penalty: { penalty: 'call' } } },
  },
];

export const LESSON_IDS: readonly string[] = LESSONS.map((l) => l.id);

export const lessonById = (id: string): Lesson | undefined => LESSONS.find((l) => l.id === id);
