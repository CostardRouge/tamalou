import { CHAPTERS, type Goal, type Reward, type Step, stepNumber } from '@tamalou/path';
import { PRESETS, rulesOf } from '@tamalou/shared';
import { currentLocale, type Key, plural, presetText, t } from '../i18n/index.ts';

// The path's words (ADR-0032): every number in a sentence comes from the step's data or its rules, never from the
// dictionary, so a step changed in packages/path says the right thing in every language.

const CHAPTER_KEY: Record<string, Key> = {
  learn: 'pathChapter_learn',
  cafe: 'pathChapter_cafe',
  club: 'pathChapter_club',
};

export function chapterName(id: number): string {
  const key = CHAPTERS.find((c) => c.id === id)?.key;
  const k = key ? CHAPTER_KEY[key] : undefined;
  return k ? t(k) : String(id);
}

export const stepTitle = (s: Step): string => t(`pathStep_${s.id}` as Key);

const GOAL_KEY: Record<Exclude<Goal['kind'], 'under' | 'lessons'>, Key> = {
  win: 'pathGoal_win',
  call: 'pathGoal_call',
  look: 'pathGoal_look',
  swap: 'pathGoal_swap',
  quick: 'pathGoal_quick',
  steal: 'pathGoal_steal',
};

export function goalText(g: Goal, s: Step): string {
  if (g.kind === 'under') return g.points <= 1 ? t('pathGoal_zero') : t('pathGoal_under', { n: g.points });
  if (g.kind === 'lessons') return plural('pathGoal_lessons', s.lessons.length);
  return t(GOAL_KEY[g.kind]);
}

/**
 * «Basile et Cosette, bots moyens», with the language's own bot names; bots of different levels each say theirs
 * («Basile, bot apprenti et Cosette, bot moyen»: the café's fourth step, since P3).
 */
export function botsLine(s: Step): string {
  const names = t('botNames').split(',');
  const nameOf = (b: Step['bots'][number]) => names[b.name] ?? t('botName', { n: b.name + 1 });
  const list = (items: string[]) => new Intl.ListFormat(currentLocale(), { type: 'conjunction' }).format(items);
  const levels = new Set(s.bots.map((b) => b.level));
  if (levels.size > 1) {
    return list(s.bots.map((b) => plural(`pathBots_${b.level}` as 'pathBots_easy', 1, { names: nameOf(b) })));
  }
  const level = s.bots[0]?.level ?? 'medium';
  return plural(`pathBots_${level}` as 'pathBots_easy', s.bots.length, { names: list(s.bots.map(nameOf)) });
}

/** The step's rules in a few pills: the preset, the bots, the rounds, what the diff adds, the time it takes. */
export function rulePills(s: Step): string[] {
  const preset = PRESETS.find((p) => p.id === s.rules.preset);
  const rules = rulesOf(s.rules);
  const pills = [preset ? presetText(preset.id, preset).name : s.rules.preset];
  pills.push(plural('pathRounds', rules.gameEnd.rounds));
  if (rules.deck.jokers) pills.push(t('pathRuleJokers'));
  if (rules.tamalou.failPenalty.mode === 'double') pills.push(t('pathRuleDouble'));
  pills.push(t('pathMinutes', { n: s.minutes }));
  return pills;
}

const REWARD_NAME: Record<Reward, Key> = { iris: 'pathReward_iris', holo: 'pathReward_holo' };
export const rewardName = (r: Reward): string => t(REWARD_NAME[r]);

/** «Chapitre 2 · Étape 8». */
export const stepKicker = (s: Step): string => t('pathStepKicker', { chapter: s.chapter, n: stepNumber(s.id) });
