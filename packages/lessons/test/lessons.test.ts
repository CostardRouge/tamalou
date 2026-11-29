import { cardValue } from '@tamalou/engine';
import { type GameEvent, parseRules } from '@tamalou/shared';
import { describe, expect, it } from 'vitest';
import {
  autoAction,
  cardOfSpec,
  guideOf,
  isDone,
  LESSON_IDS,
  LESSONS,
  type LessonRun,
  lessonById,
  lessonRules,
  MALO,
  playAuto,
  resolveParams,
  solution,
  startLesson,
  stepOf,
  submit,
  YOU,
} from '../src/index.ts';

const names = { you: 'Toi', malo: 'Malo' };

/** Plays a lesson through: the learner's expected moves and the lesson's own, every event kept. */
function playThrough(id: string): { run: LessonRun; events: GameEvent[] } {
  const lesson = lessonById(id);
  if (!lesson) throw new Error(id);
  let { run, events } = startLesson(lesson, names);
  for (let i = 0; i < 40 && !isDone(run); i++) {
    const a = solution(run);
    const r = a ? submit(run, a) : playAuto(run);
    if (!r.ok) throw new Error(`${id}: step ${run.at} refused`);
    run = r.run;
    events = [...events, ...r.events];
  }
  return { run, events };
}

describe('the lessons', () => {
  it('keep their ids, in the order the owner chose', () => {
    // These ids are stored on the device and named by the solo path: never renamed.
    expect(LESSON_IDS).toEqual([
      'peekOwn',
      'peekOther',
      'blindSwap',
      'peekSwap',
      'quickOwn',
      'quickOther',
      'quickMiss',
      'call',
    ]);
  });

  it.each(LESSON_IDS)('%s plays through to its end on the engine', (id) => {
    const { run } = playThrough(id);
    expect(isDone(run)).toBe(true);
    expect(stepOf(run)).toBeNull();
  });

  it('teach each power with a card that carries it under the default rules', () => {
    const rules = parseRules();
    for (const lesson of LESSONS.filter((l) => l.power)) {
      const drawn = cardOfSpec(lesson.deal.pile[0] as string, rules);
      expect(rules.powers.byRank[drawn.rank], lesson.id).toBe(lesson.power);
      expect(rules.powers.byRank[cardOfSpec(lesson.fiche.card, rules).rank], lesson.id).toBe(lesson.power);
    }
  });

  it('end on what they teach', () => {
    const last = (id: string) => playThrough(id).events;
    expect(last('peekOwn').some((e) => e.type === 'peeked' && e.target.player === YOU)).toBe(true);
    expect(last('peekOther').some((e) => e.type === 'peeked' && e.target.player === MALO)).toBe(true);
    expect(last('blindSwap').some((e) => e.type === 'cardsSwapped' && e.power === 'blindSwap')).toBe(true);
    expect(last('peekSwap').some((e) => e.type === 'cardsSwapped' && e.power === 'peekThenSwap')).toBe(true);
    expect(last('quickOwn').some((e) => e.type === 'quickDiscard' && e.target.player === YOU)).toBe(true);
    const other = last('quickOther');
    expect(other.some((e) => e.type === 'quickDiscard' && e.target.player === MALO)).toBe(true);
    expect(other.some((e) => e.type === 'cardGiven')).toBe(true);
    const miss = last('quickMiss').find((e) => e.type === 'quickDiscardFailed');
    expect(miss?.type === 'quickDiscardFailed' && miss.penalty.length).toBe(parseRules().quickDiscard.penaltyCards);
    const ended = last('call').find((e) => e.type === 'roundEnded');
    expect(ended?.type === 'roundEnded' && ended.result.caller).toBe(YOU);
    expect(ended?.type === 'roundEnded' && ended.result.callerFailed).toBe(false);
  });

  it('show the learner, at the start, the two cards the guide names', () => {
    const rules = lessonRules();
    for (const lesson of LESSONS) {
      const { run } = startLesson(lesson, names);
      const shown = run.state.knows[YOU]?.map((id) => run.state.cards[id]);
      const guide = guideOf(run);
      expect(guide?.say).toBe('peek');
      const a = guide?.params.a;
      const b = guide?.params.b;
      expect(a && 'card' in a && shown?.some((c) => c?.id === a.card.id), lesson.id).toBe(true);
      expect(b && 'card' in b && shown?.some((c) => c?.id === b.card.id), lesson.id).toBe(true);
      // The points named are the rules' own.
      expect(guide?.params.pa).toEqual({ n: a && 'card' in a ? cardValue(a.card, rules) : -99, unit: 'points' });
    }
  });
});

describe('a lesson in play', () => {
  const lesson = lessonById('peekOwn');
  if (!lesson) throw new Error('peekOwn');

  it('refuses another move kindly, the table unchanged', () => {
    const { run } = startLesson(lesson, names);
    const r1 = submit(run, { type: 'ready', by: YOU });
    expect(r1.ok).toBe(true);
    if (!r1.ok) return;
    // Taking the discard is a legal move in the game, not the one this lesson waits for.
    const r2 = submit(r1.run, { type: 'draw', by: YOU, from: 'discard' });
    expect(r2.ok).toBe(false);
    expect(r2.run.state).toBe(r1.run.state);
    expect(r2.run.refused).toEqual({ say: 'wrong', step: 1 });
    // The step's own word for a wrong move, when it has one.
    const drawn = submit(r1.run, { type: 'draw', by: YOU, from: 'deck' });
    if (!drawn.ok) throw new Error('draw');
    const r3 = submit(drawn.run, { type: 'discardDrawn', by: YOU });
    expect(r3.ok).toBe(true);
    if (!r3.ok) return;
    const own = submit(r3.run, { type: 'usePower', by: YOU, targets: [{ player: YOU, slot: 3 }] });
    expect(own.ok).toBe(false);
    expect(own.run.refused?.say).toBe('pickWrong');
    const unseen = submit(r3.run, { type: 'usePower', by: YOU, targets: [{ player: YOU, slot: 1 }] });
    expect(unseen.ok).toBe(true);
  });

  it('waits for the learner, and plays Malo and the host itself', () => {
    const { run } = startLesson(lesson, names);
    expect(autoAction(run)).toBeNull();
    expect(playAuto(run).ok).toBe(false);
    const quick = lessonById('quickOwn');
    if (!quick) throw new Error('quickOwn');
    let q = startLesson(quick, names).run;
    while (!autoAction(q)) {
      const a = solution(q);
      if (!a) throw new Error('stuck');
      const r = submit(q, a);
      if (!r.ok) throw new Error('refused');
      q = r.run;
    }
    expect(autoAction(q)).toEqual({ type: 'draw', by: MALO, from: 'deck' });
    // While Malo plays, a move of the learner's is refused with "wait".
    expect(submit(q, { type: 'draw', by: YOU, from: 'deck' }).run.refused?.say).toBe('wait');
  });

  it('names the ranks of a power from the rules, so a changed rule changes the words', () => {
    const { run } = startLesson(lesson, names);
    expect(resolveParams(run, { r: { ranks: 'peekOwn' } }).r).toEqual({ ranks: ['7', '8'] });
    const variant = { ...run, rules: parseRules({ powers: { byRank: { '7': 'none', K: 'peekOwn' } } }) };
    expect(resolveParams(variant, { r: { ranks: 'peekOwn' } }).r).toEqual({ ranks: ['8', 'K'] });
    expect(resolveParams(variant, { p: { penalty: 'call' } }).p).toEqual({ n: 10, unit: 'points' });
    expect(resolveParams(run, { k: { known: true } }).k).toEqual({ n: 4 + 1, unit: 'points' });
  });
});
