import { type Lesson, type ParamValue, resolveParams, startLesson } from '@tamalou/lessons';
import type { Power } from '@tamalou/shared';
import { fr } from '../i18n/fr.ts';
import { cardName, currentLocale, type Key, plural, rankName, t } from '../i18n/index.ts';

// The lessons' words (French first, every language typed against it, ADR-0028). A step's sentence is
// `lesson_<id>_<say>`, or the shared `lesson_<say>` when the lesson has none of its own; every value in it comes from
// the lesson run (packages/lessons: cards from the deal, points and powers from the rules), formatted here.

const has = (key: string): key is Key => key in fr;

/** The key of a step's sentence: the lesson's own, else the shared one. */
export function sayKey(id: string, say: string): Key {
  if (say === 'wrong') return 'lessonWrong';
  if (say === 'wait') return 'lessonWait';
  const own = `lesson_${id}_${say}`;
  if (has(own)) return own;
  const shared = `lesson_${say}`;
  if (has(shared)) return shared;
  throw new Error(`no words for ${own}`);
}

export function formatParam(v: ParamValue): string {
  if ('card' in v) return cardName(v.card);
  if ('ranks' in v) {
    const names = v.ranks.map((r) => rankName({ rank: r }));
    return new Intl.ListFormat(currentLocale(), { type: 'disjunction' }).format(names);
  }
  return v.unit === 'points' ? plural('points', v.n) : plural('lessonCards', v.n);
}

/** The buttons a sentence may name, in their own words on screen. */
const buttons = () => ({
  ready: t('actReady'),
  end: t('actEndReveal'),
  call: t('actCall'),
  keep: t('actKeep'),
  malo: t('lessonBot'),
});

export function lessonSay(id: string, say: string, params: Record<string, ParamValue>): string {
  const values: Record<string, string> = { ...buttons() };
  for (const [k, v] of Object.entries(params)) values[k] = formatParam(v);
  return t(sayKey(id, say), values);
}

export const lessonTitle = (id: string) => t(`lessonTitle_${id}` as Key);

/** The line under a lesson's title: the ranks of its power, or its own words. */
export function lessonSub(lesson: Lesson): string {
  const own = `lessonSub_${lesson.id}`;
  if (has(own)) return t(own);
  return t('lessonSubPower', { ranks: formatParam({ ranks: ranksOf(lesson.power as Power, lesson) }) });
}

function ranksOf(power: Power, lesson: Lesson) {
  const { run } = startLesson(lesson, { you: '', malo: '' });
  const r = resolveParams(run, { r: { ranks: power } }).r;
  return r && 'ranks' in r ? r.ranks : [];
}

/** The end-of-lesson card's rule and tip (the owner's pick K). */
export function lessonFiche(lesson: Lesson): { rule: string; tip: string } {
  const { run } = startLesson(lesson, { you: '', malo: '' });
  const params = resolveParams(run, lesson.fiche.with);
  const values: Record<string, string> = { ...buttons() };
  for (const [k, v] of Object.entries(params)) values[k] = formatParam(v);
  return { rule: t(`lessonRule_${lesson.id}` as Key, values), tip: t(`lessonTip_${lesson.id}` as Key, values) };
}
