import type { ReadyLang } from '@tamalou/shared';
import de from './de.ts';
import en from './en.ts';
import es from './es.ts';
import fr, { type RulebookText } from './fr.ts';
import it from './it.ts';
import ja from './ja.ts';
import pt from './pt.ts';
import zhHans from './zh-Hans.ts';
import zhHant from './zh-Hant.ts';

export type { Power, RulebookText } from './fr.ts';

/** The rules page of every language that has pages, for the build (src/rulebook/markup.ts) and the tests. */
export const RULEBOOK: Record<ReadyLang, RulebookText> = {
  fr,
  en,
  es,
  it,
  pt,
  de,
  ja,
  'zh-Hans': zhHans,
  'zh-Hant': zhHant,
};
